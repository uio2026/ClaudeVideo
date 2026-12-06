"""Original score for "Attention Is All You Need, Explained", synthesized sample by sample (no samples or recordings).

Calm and precise, for thinking rather than drama: an 80 BPM piece in A minor in soft electronic colours.
Sine-and-FM pads hold each chord, a mallet walks the chord in eighth notes, a quiet clock-like tick
keeps time, and a sine sub bass sits underneath. It follows build/timeline.json: every chapter starts
on a bar line with its own progression and opens with an eight-note motif on glass bells. In the
multi-head chapter the motif enters in eight voices, one beat apart, one for each head, and the voices
meet on one chord when the heads are concatenated. The score is levelled scene by scene and ducks
while the narrator speaks.

    python tools/music.py   -> build/music.wav
"""
import json, os
import numpy as np
from scipy.signal import oaconvolve, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SR = 48000
rng = np.random.default_rng(1706)

with open(os.path.join(BUILD, 'timeline.json'), encoding='utf-8') as f:
    tl = json.load(f)
VDUR = tl['duration']
DUR = VDUR + 0.5
N = int(DUR * SR)
BPM = 80.0
BEAT = 60 / BPM
BAR = 4 * BEAT
L = np.zeros((2, N), np.float32)      # dry mix
VERB = np.zeros((2, N), np.float32)   # reverb send


def put(buf, t, sig, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if i >= N or gain == 0:
        return
    if i < 0:
        sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    a = (pan + 1) * np.pi / 4
    buf[0, i:i + len(sig)] += sig * np.cos(a) * gain
    buf[1, i:i + len(sig)] += sig * np.sin(a) * gain


def add(t, sig, pan=0.0, gain=1.0, send=0.4):
    put(L, t, sig, pan, gain)
    if send:
        put(VERB, t, sig, pan, gain * send)


mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def pc(s):
    return (NOTE[s[0]] + (1 if s[1:2] == '#' else -1 if s[1:2] == 'b' else 0)) % 12


def chord(name):
    """'Am9', 'Fmaj7', 'Gsus4', 'E' -> (root pitch class, intervals)"""
    acc = 2 if len(name) > 1 and name[1] in '#b' else 1
    r = pc(name[:acc])
    iv = {'': [0, 4, 7], 'm': [0, 3, 7], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10],
          'sus4': [0, 5, 7], 'add9': [0, 4, 7, 14], 'm9': [0, 3, 7, 14], 'sus2': [0, 2, 7]}[name[acc:]]
    return r, iv


# ---------------------------------------------------------------- instruments
def fm_pad(freqs, dur, level=1.0, bright=0.5):
    """a soft FM pad: sine carriers gently modulated at twice their frequency, detuned, slow swell"""
    n = int((dur + 1.8) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.04, 0.04):
            fc = f * 2 ** (d / 12)
            idx = (0.35 + 0.6 * bright) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.15 * t + rng.random() * 6))
            s += np.sin(2 * np.pi * fc * t + idx * np.sin(2 * np.pi * 2 * fc * t))
    s = sosfilt(butter(2, 1800 + 1800 * bright, fs=SR, output='sos'), s)
    env = np.minimum(1, t / 1.2) ** 1.5 * np.clip((dur + 1.8 - t) / 1.8, 0, 1) ** 1.5
    return (s * env * level * 0.018).astype(np.float32)


def mallet(f, vel=1.0):
    """a soft mallet: fundamental plus the bright, quickly fading partials of a struck bar"""
    n = int(1.6 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.32 * np.sin(2 * np.pi * 3.98 * f * t) * np.exp(-t * 10)
         + 0.1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 18))
    return (s * np.minimum(1, t / 0.002) * vel * 0.15).astype(np.float32)


def glass(f, vel=1.0):
    """a glass bell: FM at an inharmonic ratio, the brightness fading faster than the tone"""
    n = int(4.0 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t * 2.5) * np.sin(2 * np.pi * 3.5 * f * t))
    return (s * np.minimum(1, t / 0.002) * np.exp(-t * 1.1) * vel * 0.1).astype(np.float32)


_tick_hp = butter(2, 2500, btype='high', fs=SR, output='sos')


def tick(vel=1.0):
    """a quiet clock tick"""
    n = int(0.06 * SR); t = np.arange(n) / SR
    s = sosfilt(_tick_hp, rng.standard_normal(n)) * np.exp(-t * 140) * 0.5 + np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 90) * 0.4
    return (s * vel * 0.05).astype(np.float32)


def sub(f, dur):
    n = int((dur + 0.5) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.08) * np.exp(-t * 0.35) * np.clip((dur + 0.5 - t) / 0.5, 0, 1)
    return (np.sin(2 * np.pi * f * t) * env * 0.3).astype(np.float32)


def swell(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (sosfilt(butter(2, [400, 5000], btype='band', fs=SR, output='sos'), rng.standard_normal(n)) * (t / dur) ** 3 * 0.035).astype(np.float32)


# ---------------------------------------------------------------- the plan: one section per scene
SECTION = {  # progression (one chord per bar), energy 0..1
    'opening':   (['Am9', 'Fmaj7', 'Cmaj7', 'Gsus4'], 0.22),
    'problem':   (['Dm7', 'Am7', 'Fmaj7', 'Esus4'], 0.28),
    'tokens':    (['Am7', 'Fmaj7', 'C', 'Gsus4'], 0.28),
    'attention': (['Fmaj7', 'G', 'Am7', 'Em7'], 0.34),
    'heads':     (['Am9', 'Fmaj7', 'Dm9', 'Esus4'], 0.36),
    'layer':     (['Cmaj7', 'Am7', 'Fmaj7', 'Gsus4'], 0.3),
    'order':     (['Am7', 'Dm7', 'Fmaj7', 'E'], 0.3),
    'decoder':   (['Fmaj7', 'Am7', 'Dm7', 'Gsus4'], 0.34),
    'training':  (['Am7', 'Fmaj7', 'C', 'Gsus4'], 0.32),
    'why':       (['Dm7', 'Fmaj7', 'Am7', 'Esus4'], 0.3),
    'results':   (['Fmaj7', 'G', 'Am7', 'Cmaj7'], 0.38),
    'after':     (['Fmaj7', 'Cmaj7', 'Gsus4', 'Am9'], 0.3),
    'end':       (['Cmaj7', 'Cmaj7'], 0.2),
}
scenes = tl['scenes']
bar_of = lambda t: int(np.ceil(t / BAR - 0.05))
starts = [bar_of(sc['start']) for sc in scenes]
nbars = int(np.ceil(DUR / BAR)) + 1
SC = {sc['id']: sc for sc in scenes}


def scene_at_bar(b):
    k = 0
    for i, s in enumerate(starts):
        if s <= b:
            k = i
    return scenes[k]


# the eight heads: from the split into heads to their concatenation the mallet steps aside for the canon
heads = SC['heads']['lines']
CANON = (heads[2]['start'], heads[5]['start'] + 2.0)

for b in range(nbars):
    t0 = b * BAR
    if t0 >= DUR:
        break
    sc = scene_at_bar(b)
    prog, e = SECTION.get(sc['id'], SECTION['layer'])
    k = b - starts[scenes.index(sc)]
    name = prog[k % len(prog)] if sc['id'] != 'end' else prog[min(k, len(prog) - 1)]
    r, iv = chord(name)
    off = (r - 9) % 12                                   # relative to A
    add(t0, fm_pad([mtof(57 + off + i) for i in iv], BAR, 0.9, e), 0, 1.0, 0.55)
    add(t0, sub(mtof(33 + off), BAR * 0.95), 0, 0.8 + 0.4 * e, 0.0)
    if not (CANON[0] - BAR <= t0 < CANON[1]):
        tones = [69 + off + i for i in iv] + [81 + off + iv[0]]
        order = [0, 1, 2, 3, 2, 1, 2, 3] if b % 2 == 0 else [0, 2, 1, 3, 2, 3, 1, 2]
        step = 1 if e >= 0.3 else 2                       # eighths when it is busier, quarters when calm
        for j in range(0, 8, step):
            m = tones[order[j] % len(tones)]
            vel = (0.75 if j == 0 else 0.5 if j % 2 == 0 else 0.38) * (0.7 + 0.6 * e)
            add(t0 + j * BEAT / 2 + 0.004 * rng.standard_normal(), mallet(mtof(m), vel), -0.35 + 0.1 * j, 1.0, 0.45)
    if e >= 0.28 and sc['id'] not in ('end',):
        for beat in range(4):
            add(t0 + beat * BEAT, tick(1.0 if beat == 0 else 0.6), 0.5, 0.9, 0.05)

# chapter openings: a swell, then the motif on glass bells
MOTIF = [0, 2, 3, 7, 5, 3, 2, 0]     # A B C E D C B A: eight notes, eight heads
for i, sc in enumerate(scenes):
    if i == 0 or sc['id'] == 'end':
        continue
    t = starts[i] * BAR
    add(t - 2.0, swell(2.0), 0, 0.8, 0.6)
    for j, m in enumerate(MOTIF):
        add(t + j * BEAT / 2, glass(mtof(81 + m), 0.8), -0.5 + 0.14 * j, 0.7, 0.7)

# the canon: head k enters k beats after head 1, each in its own register and place in the stereo field
c0, c1 = CANON
for kk in range(8):
    pan, reg = -0.8 + kk * 0.23, (69 if kk % 2 == 0 else 57) + (12 if kk in (2, 6) else 0)
    t = c0 + kk * BEAT
    while t < c1 - 2.0:
        for j, m in enumerate(MOTIF):
            tt = t + j * BEAT / 2
            if tt < c1 - 2.0:
                add(tt, mallet(mtof(reg + m), 0.42), pan, 1.0, 0.5)
        t += 8 * BEAT / 2 + 2 * BEAT
# ... and they meet on one chord as the heads are concatenated
for kk, m in enumerate([57, 64, 69, 72, 76, 79, 81, 84]):
    add(c1 - 2.0 + 0.03 * kk, glass(mtof(m), 0.7), -0.8 + kk * 0.23, 0.9, 0.7)
# the opening: the motif slowly, alone
for j, m in enumerate(MOTIF):
    add(1.2 + j * BEAT, glass(mtof(69 + m), 0.9), -0.3 + 0.08 * j, 0.9, 0.6)

# ---------------------------------------------------------------- reverb, levelling, ducking under the voice, master
ir_n = int(3.0 * SR); ti = np.arange(ir_n) / SR
ir = np.stack([rng.standard_normal(ir_n) * np.exp(-ti * 2.2), rng.standard_normal(ir_n) * np.exp(-ti * 2.2)]) * 0.011
ir = sosfilt(butter(1, 5000, fs=SR, output='sos'), ir, axis=1)
wet = np.stack([oaconvolve(VERB[c], ir[c])[:N] for c in range(2)])
mix = L + wet.astype(np.float32)

TARGET = {'results': 1.0, 'end': -4.0}
rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
levels = {sc['id']: rms_db(mix[:, int(sc['start'] * SR): int(sc['end'] * SR)]) for sc in scenes}
ref = float(np.median([v for k, v in levels.items() if k not in TARGET]))
gain_db = np.zeros(N, np.float32)
for sc in scenes:
    gain_db[int(sc['start'] * SR): int(min(sc['end'], DUR) * SR)] = float(np.clip(ref + TARGET.get(sc['id'], 0.0) - levels[sc['id']], -8, 8))
k = int(2.0 * SR)
gain_db = np.convolve(gain_db, np.ones(k, np.float32) / k, mode='same')
mix *= (10 ** (gain_db / 20)).astype(np.float32)

nar_path = os.path.join(BUILD, 'narration.wav')
if os.path.exists(nar_path):
    import wave
    with wave.open(nar_path) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = SR // 100
    nv = min(len(v) // hop, N // hop)
    act = np.array([np.sqrt(np.mean(v[i * hop:(i + 1) * hop] ** 2)) > 0.01 for i in range(nv)], np.float32)
    env = np.zeros(nv)
    a_att, a_rel = 1 - np.exp(-1 / 6), 1 - np.exp(-1 / 45)
    for i in range(nv):
        prev = env[i - 1] if i else 0
        env[i] = prev + (act[i] - prev) * (a_att if act[i] > prev else a_rel)
    g = np.ones(N, np.float32)
    g[: nv * hop] = np.repeat(10 ** (-5.0 * env / 20), hop).astype(np.float32)
    mix *= g

ts = np.arange(N) / SR
mix *= np.minimum(1, ts / 1.5) * np.clip((VDUR - 0.2 - ts) / 3.0, 0, 1)
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) / np.tanh(1.1) * 0.89
from scipy.io import wavfile
wavfile.write(os.path.join(BUILD, 'music.wav'), SR, mix.T.astype(np.float32))
lv = {sc['id']: rms_db(mix[:, int(sc['start'] * SR): int(sc['end'] * SR)]) for sc in scenes}
mid = [v for k2, v in lv.items() if k2 not in TARGET and k2 != 'opening']
print('scene RMS dB: ' + ', '.join(f'{k2} {v:.1f}' for k2, v in lv.items()))
print(f'chapter spread {max(mid) - min(mid):.1f} dB')
print(f'music -> build/music.wav ({DUR:.1f}s, {nbars} bars at {BPM:.0f} BPM)')
