"""Tests for analyze.py on a synthetic recording.  python tools/test_analyze.py"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
PY = [sys.executable, '-I']
SR = 22050
START = 0.5


def pluck(freq, n):
    t = np.arange(n) / SR
    y = sum(np.exp(-t * (3 + 2 * h)) * np.sin(2 * np.pi * freq * h * t) / h for h in (1, 2, 3, 4))
    y[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    return y


def synth(path, BPM=72.0, DUR=120.0):
    y = np.zeros(int(DUR * SR) + SR)
    period = 60 / BPM
    notes = [220, 262, 330, 392]
    k = 0
    while START + k * period < DUR - 1:
        t = START + k * period
        for off, g in ((0, 1.0), (period / 2, 0.3)):
            n = int((t + off) * SR)
            seg = pluck(notes[k % 4] * (1 if off == 0 else 2), SR)
            y[n:n + SR] += g * seg[:len(y) - n]
        k += 1
    y = y[:int(DUR * SR)]
    t = np.arange(len(y)) / SR
    gain = np.where(t < 6, 0.1, 1.0)                                  # quiet start, about -20 dB
    gain = gain * np.where(t > DUR - 10, 10 ** (-30 * (t - (DUR - 10)) / 10 / 20), 1.0)  # fade, -30 dB
    y = 0.3 * y * gain / np.abs(y).max()
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype('<i2').tobytes())


def run(*args):
    return subprocess.run(PY + [os.path.join(HERE, *args[0].split('/'))] + list(args[1:]), capture_output=True, text=True,
                          encoding='utf-8', errors='replace')


def load(path):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


fails = []


def pcm(path, rate=22050):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, dtype='<f4').astype(float)


def levelling(src, dst):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True)
    summ = r.stderr[r.stderr.rfind('Summary'):]
    lufs = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1))
    peak = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', summ).group(1))
    check('levelled to -16 LUFS or peak-limited at -1.5 dBTP', abs(lufs + 16) <= 0.5 or abs(peak + 1.5) <= 0.2,
          f'{lufs} LUFS, {peak} dBFS')
    a, b = pcm(src), pcm(dst)
    w = 22050 * 4
    gains = []
    for t0 in range(22050 * 8, min(len(a), len(b)) - w, w * 2):
        ra, rb = np.sqrt((a[t0:t0 + w] ** 2).mean()), np.sqrt((b[t0:t0 + w] ** 2).mean())
        gains.append(20 * np.log10(rb / ra))
    check('one static gain everywhere (within 0.1 dB)', len(gains) > 5 and max(gains) - min(gains) <= 0.1,
          f'{min(gains):.2f}..{max(gains):.2f}')


def tempo_case(bpm, dur):
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 't.wav')
        synth(wav, bpm, dur)
        out = os.path.join(tmp, 'o')
        r = run('analyze.py', '--audio', wav, '--out', out)
        tj = os.path.join(out, 'timeline.js')
        check(f'{bpm} BPM / {dur} s: analyze runs', r.returncode == 0 and os.path.isfile(tj), r.stdout + r.stderr)
        if r.returncode:
            return
        tl = load(tj)
        check(f'{bpm} BPM / {dur} s: bpm within 1', abs(tl['bpm'] - bpm) <= 1, tl['bpm'])
        true = START + np.arange(0, 400) * 60 / bpm
        worst = max(float(np.min(np.abs(true - b))) for b in tl['beats'])
        check(f'{bpm} BPM / {dur} s: beats within 0.03 s', worst <= 0.03, f'worst {worst:.3f}')
        c = run('check_timeline.py', tj)
        check(f'{bpm} BPM / {dur} s: check_timeline accepts', c.returncode == 0, c.stdout + c.stderr)


def outcome_case(bpm, dur, want_fail=None):
    """A recording the film may not fit.  It must either give a timeline check_timeline accepts, on the true
    tempo, or exit 1 with a message (no traceback) that contains want_fail."""
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 't.wav')
        synth(wav, bpm, dur)
        out = os.path.join(tmp, 'o')
        r = run('analyze.py', '--audio', wav, '--out', out)
        msg = r.stdout + r.stderr
        name = f'{bpm} BPM / {dur} s'
        if r.returncode == 0:
            tl = load(os.path.join(out, 'timeline.js'))
            check(f'{name}: a timeline only on the true tempo (not a 3:2 grid)', abs(tl['bpm'] - bpm) <= 1, tl['bpm'])
            c = run('check_timeline.py', os.path.join(out, 'timeline.js'))
            check(f'{name}: check_timeline accepts', c.returncode == 0, c.stdout + c.stderr)
        else:
            ok = r.returncode == 1 and 'Traceback' not in msg and (want_fail is None or want_fail in msg)
            check(f'{name}: exits 1 with a clear message' + (f' about {want_fail!r}' if want_fail else ''), ok, msg)
            check(f'{name}: writes no timeline on failure', not os.path.exists(os.path.join(out, 'timeline.js')))


def check(name, ok, detail=''):
    print(('ok   ' if ok else 'FAIL ') + name + (f'  {detail}' if detail and not ok else ''))
    if not ok:
        fails.append(name)


with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, 'tmp.wav')
    out = os.path.join(tmp, 'out')
    synth(wav)
    r = run('analyze.py', '--audio', wav, '--out', out)
    check('analyze runs on the synthetic recording', r.returncode == 0, r.stdout + r.stderr)
    tj = os.path.join(out, 'timeline.js')
    if r.returncode == 0 and os.path.isfile(tj):
        tl = load(tj)
        check('bpm within 1 of 72', abs(tl['bpm'] - 72.0) <= 1, tl['bpm'])
        true = START + np.arange(0, 200) * 60 / 72.0
        worst = max(float(np.min(np.abs(true - b))) for b in tl['beats'])
        check('every beat within 0.03 s of a true beat', worst <= 0.03, f'worst {worst:.3f}')
        levelling(wav, os.path.join(out, 'audio.wav'))
        check('audio.wav and preview_mix.m4a written',
              all(os.path.isfile(os.path.join(out, f)) for f in ('audio.wav', 'preview_mix.m4a', 'analysis.json')))
        c = run('check_timeline.py', tj)
        check('check_timeline accepts the timeline', c.returncode == 0, c.stdout + c.stderr)
    else:
        check('timeline written', False)

    miss = os.path.join(tmp, 'nowhere', 'missing.mp3')
    out2 = os.path.join(tmp, 'out2')
    r = run('analyze.py', '--audio', miss, '--out', out2)
    msg = r.stdout + r.stderr
    check('missing audio exits 1 naming file and music/', r.returncode == 1 and 'missing.mp3' in msg and 'music/' in msg, msg)
    check('missing audio writes nothing', not os.path.exists(out2))

tempo_case(56.0, 150.0)
tempo_case(78.0, 125.0)   # 86 BPM cannot work: 8 beats last 5.6 s, under the 6 s minimum slot
tempo_case(65.0, 185.0)   # a longer recording: the surplus half-phrases go to earlier paintings
tempo_case(74.0, 170.0)   # the last painting's budget counts the fade after its half-phrases (20 s at most)
outcome_case(84.0, 150.0, '6 s')            # 8 beats last 5.7 s; must not lock onto 56 BPM (3:2)
outcome_case(80.0, 160.0)                   # 8 beats last just 6 s: fits, or fails cleanly
outcome_case(65.0, 260.0, 'too long')       # more half-phrases than 14 paintings can hold

with tempfile.TemporaryDirectory() as tmp:
    sil = os.path.join(tmp, 'silent.wav')
    with wave.open(sil, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(bytes(2 * SR * 20))
    out3 = os.path.join(tmp, 'out3')
    r = run('analyze.py', '--audio', sil, '--out', out3)
    check('silent input exits 1 with a message and writes nothing',
          r.returncode == 1 and 'silent' in (r.stdout + r.stderr).lower() and not os.path.exists(out3), r.stdout + r.stderr)

print('FAILED: ' + ', '.join(fails) if fails else 'all ok')
sys.exit(1 if fails else 0)
