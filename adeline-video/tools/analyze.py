"""Turn the recording into the film's timeline: beats, phrases and one time slot per painting.

    python tools/analyze.py [--audio PATH] [--out DIR]

Reads audio.json (the recording) and art/catalog.json (the paintings, `hold` = preferred half-phrases).
Writes web/timeline.js (committed) and build/analysis.json, build/audio.wav (levelled, 48 kHz stereo),
build/preview_mix.m4a.  --audio overrides the recording; --out puts every output in DIR (for tests).
"""
import argparse, json, os, re, subprocess, sys
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 22050
HOP = 512
NFFT = 1024
FPS = SR / HOP
TARGET = dict(I=-16.0, TP=-1.5)             # same targets as norse-video/tools/mix.py
TAIL = 6.0                                  # seconds of picture after the last note
UNIT_BEATS = 8
MIN_OPENING = 6.0                           # the opening portrait must stay up at least this long
END_GATE_DB = 35.0                          # last note = last 0.1 s within this many dB of the body median


def run(args, capture=True, binary=False):
    r = subprocess.run(args, capture_output=capture, text=not binary, **({} if binary else dict(encoding='utf-8', errors='replace')))
    if r.returncode:
        err = r.stderr if not binary else r.stderr.decode('utf-8', 'replace')
        sys.exit(f'command failed: {" ".join(args[:4])} ...\n{err}')
    return r


def decode(path):
    r = run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], binary=True)
    return np.frombuffer(r.stdout, dtype='<f4').astype(np.float64)


def probe_duration(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path])
    return float(r.stdout.strip())


def movavg(x, n):
    n = max(1, int(n))
    pad = np.pad(x, (n // 2, n - 1 - n // 2), mode='edge')
    return np.convolve(pad, np.ones(n) / n, mode='valid')


def to_db(p):
    return 10 * np.log10(np.maximum(p, 1e-12))


def spectral_flux(y):
    """Half-wave-rectified rise of the log spectrum per hop; frame k is centred on k*HOP samples."""
    ypad = np.pad(y, (NFFT // 2, NFFT // 2))
    n = 1 + (len(ypad) - NFFT) // HOP
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(n)[:, None]
    mag = np.abs(np.fft.rfft(ypad[idx] * np.hanning(NFFT), axis=1))
    lm = np.log1p(mag * 10)
    f = np.maximum(0, np.diff(lm, axis=0)).sum(axis=1)
    return np.concatenate([[0], f])


def interp(f, t):
    return np.interp(t * FPS, np.arange(len(f)), f)


def peak_near(f, t, win=0.06):
    """Time of the strongest flux within +-win of t (parabolic sub-frame refinement)."""
    k0 = max(1, int(round((t - win) * FPS)))
    k1 = min(len(f) - 2, int(round((t + win) * FPS)))
    if k1 < k0:
        return t
    k = k0 + int(np.argmax(f[k0:k1 + 1]))
    a, b, c = f[k - 1], f[k], f[k + 1]
    d = a - 2 * b + c
    off = float(np.clip(0.5 * (a - c) / d, -0.5, 0.5)) if d < 0 else 0.0
    return float(np.clip((k + off) / FPS, t - win, t + win))


def track_beats(f, dur):
    # tempo: autocorrelation of the flux, 50-90 BPM
    x = f - f.mean()
    ac = np.correlate(x, x, 'full')[len(x) - 1:]
    lo, hi = int(FPS * 60 / 90), int(np.ceil(FPS * 60 / 50))
    k = lo + int(np.argmax(ac[lo:hi + 1]))
    a, b, c = ac[k - 1], ac[k], ac[k + 1]
    d = a - 2 * b + c
    lag = k + (0.5 * (a - c) / d if d < 0 else 0.0)
    bpm0 = 60 * FPS / lag
    # refine tempo and beat phase together: maximise flux summed over the beat grid
    best = (-1, bpm0, 0.0)
    for bpm in np.arange(bpm0 * 0.97, bpm0 * 1.03, 0.02):
        P = 60 / bpm
        for ph in np.arange(0, P, 0.01):
            tt = ph + P * np.arange(int((dur - ph) / P))
            s = interp(f, tt).sum()
            if s > best[0]:
                best = (s, bpm, ph)
    _, bpm, ph = best
    P = 60 / bpm
    grid = ph + P * np.arange(int((dur - ph) / P))
    beats = np.array([peak_near(f, g) for g in grid])
    return bpm, beats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--audio')
    ap.add_argument('--out')
    args = ap.parse_args()

    with open(os.path.join(ROOT, 'audio.json'), encoding='utf-8') as fh:
        aj = json.load(fh)
    with open(os.path.join(ROOT, 'art', 'catalog.json'), encoding='utf-8') as fh:
        works = json.load(fh)['works']

    audio_file = os.path.abspath(args.audio) if args.audio else aj['file']
    audio_path = os.path.normpath(os.path.join(ROOT, audio_file))
    if not os.path.isfile(audio_path):
        sys.exit(f'recording not found: {audio_path}\n'
                 f'Put the piano recording in the git-ignored music/ folder at the repository root '
                 f'(see audio.json "file") or pass --audio PATH.')

    tl_dir = args.out or os.path.join(ROOT, 'web')
    b_dir = args.out or os.path.join(ROOT, 'build')

    meas_i, meas_tp = measure(audio_path)
    gain_db = min(TARGET['I'] - meas_i, TARGET['TP'] - meas_tp)
    y = decode(audio_path)
    dur_file = probe_duration(audio_path)
    dur_dec = len(y) / SR

    # loudness: 0.1 s RMS in dB, then smoothed versions
    n01 = int(0.1 * SR)
    nb = len(y) // n01
    loud = to_db((y[:nb * n01].reshape(nb, n01) ** 2).mean(axis=1))
    sm2 = movavg(loud, 20)
    sm4 = movavg(loud, 40)
    mid = slice(int(0.2 * nb), int(0.8 * nb))
    body_med = float(np.median(sm2[mid]))
    intro_end = float(np.argmax(sm2 >= body_med - 6)) / 10
    above = np.nonzero(sm4 >= body_med - 6)[0]
    fade_t = (above[-1] + 1) / 10
    sounding = np.nonzero(loud > body_med - END_GATE_DB)[0]
    end_note = float(round((sounding[-1] + 1) / 10, 2))
    end_note = min(end_note, dur_file)

    f = spectral_flux(y)
    bpm, beats = track_beats(f, end_note)
    beat_flux = interp(f, beats)

    # 8-beat units: phase chosen so unit boundaries sit where the flux is lowest
    inbody = (beats >= intro_end) & (beats <= fade_t)
    idx = np.arange(len(beats))
    phase = min(range(UNIT_BEATS), key=lambda p: beat_flux[inbody & (idx % UNIT_BEATS == p)].mean())
    bounds = [i for i in idx if i % UNIT_BEATS == phase]
    first = next(i for i in bounds if beats[i] >= max(intro_end, MIN_OPENING))
    opening_end = float(beats[first])
    later = [i for i in bounds if i > first and beats[i] <= end_note]
    nearest = min(later, key=lambda i: abs(beats[i] - fade_t))
    n_units = (nearest - first) // UNIT_BEATS
    unit_idx = [first + UNIT_BEATS * j for j in range(n_units + 1)]
    units = [[round(float(beats[a]), 3), round(float(beats[b]), 3)] for a, b in zip(unit_idx[:-1], unit_idx[1:])]
    fade_start = units[-1][1]

    # slots: opening portrait, then each painting `hold` half-phrases, trimmed or extended to fill the body
    rest = works[1:]
    if n_units < len(rest):
        sys.exit(f'the body has only {n_units} half-phrases for {len(rest)} paintings')
    hold = [min(2, max(1, int(w['hold']))) for w in rest]
    while sum(hold) > n_units:                     # trim, from the last two-unit entry
        hold[max(i for i, h in enumerate(hold) if h > 1)] -= 1
    while sum(hold) < n_units:                     # extend, from the first entry still at one unit
        hold[min(i for i, h in enumerate(hold) if h < 2)] += 1
    slots = [dict(id=works[0]['id'], t0=0.0, t1=units[0][0])]
    u = 0
    for w, h in zip(rest, hold):
        slots.append(dict(id=w['id'], t0=units[u][0], t1=units[u + h - 1][1]))
        u += h
    slots[-1]['t1'] = end_note

    tl = dict(duration=round(end_note + TAIL, 2), end_note=end_note, bpm=round(float(bpm), 2),
              beats=[round(float(b), 3) for b in beats], units=units, opening=[0.0, units[0][0]],
              fade=[fade_start, end_note], slots=slots, loud=[round(float(v), 1) for v in loud],
              audio=dict(file=audio_file, duration=round(dur_file, 2)),
              credits=dict(performer=aj['performer'], composer=aj['composer'], year=aj['year']),
              scenes=[dict(id='mv', start=0, end=round(end_note + TAIL, 2), lines=[])])

    os.makedirs(tl_dir, exist_ok=True)
    os.makedirs(b_dir, exist_ok=True)
    with open(os.path.join(tl_dir, 'timeline.js'), 'w', encoding='utf-8') as fh:
        fh.write('window.TIMELINE = ' + json.dumps(tl, ensure_ascii=False) + ';\n')
    with open(os.path.join(b_dir, 'analysis.json'), 'w', encoding='utf-8') as fh:
        json.dump(dict(bpm=tl['bpm'], intro_end=intro_end, fade_start_detected=fade_t, body_median_db=body_med,
                       phase=int(phase), measured_lufs=meas_i, measured_true_peak=meas_tp, gain_db=gain_db, decoded_duration=dur_dec, file_duration=dur_file,
                       units=len(units), holds=hold), fh, indent=1)

    level(audio_path, gain_db, tl['duration'], b_dir)
    print(f'{tl["bpm"]} BPM, {len(beats)} beats, opening {tl["opening"][1]:.2f} s, fade {fade_start:.2f}-{end_note:.2f} s, '
          f'{len(units)} half-phrases, duration {tl["duration"]} s')
    for s in slots:
        print(f'  {s["id"]:10s} {s["t0"]:7.2f} {s["t1"]:7.2f}  {s["t1"] - s["t0"]:5.2f} s')


def measure(src):
    """Integrated loudness and true peak of the recording (ffmpeg loudnorm, measuring only)."""
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af',
             'aformat=channel_layouts=stereo,loudnorm=print_format=json', '-f', 'null', '-'])
    m = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr)[-1])
    i, tp = float(m['input_i']), float(m['input_tp'])
    if not np.isfinite(i) or not np.isfinite(tp):
        sys.exit(f'the recording is silent (measured loudness {m["input_i"]}): {src}')
    return i, tp


def level(src, gain_db, dur, b_dir):
    """One static gain (loudness target, limited by the peak ceiling) so the performance is never altered;
    48 kHz stereo, padded with silence to the film's length."""
    af = f'aformat=channel_layouts=stereo,volume={gain_db:.3f}dB,aresample=48000,apad,atrim=0:{dur:.3f}'
    wav = os.path.join(b_dir, 'audio.wav')
    run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le', wav])
    run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '192k',
         os.path.join(b_dir, 'preview_mix.m4a')])


if __name__ == '__main__':
    main()
