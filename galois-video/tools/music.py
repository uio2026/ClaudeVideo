"""Original score for "Why There Is No Quintic Formula", synthesized sample by sample (no samples or recordings).

A calm, contemplative 66 BPM piece in D minor for a long proof: a felt piano walking through each
chord, a slow string pad, a soft low bass, and glass bells. It follows build/timeline.json: every
chapter starts on a bar line with its own progression, opens with a five-note motif (five roots,
five notes), the argument that S5 is not solvable gathers a quiet pulse, and the conclusion turns
from D minor to D major. The music ducks while the narrator speaks.

    python tools/music.py   -> build/music.wav
"""
import json, os
import numpy as np
from scipy.signal import oaconvolve, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SR = 48000
rng = np.random.default_rng(5)

with open(os.path.join(BUILD, 'timeline.json'), encoding='utf-8') as f:
    tl = json.load(f)
VDUR = tl['duration']
DUR = VDUR + 0.5
N = int(DUR * SR)
BPM = 66.0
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
    """'D' -> 2, 'Bb' -> 10, 'F#' -> 6"""
    return (NOTE[s[0]] + (1 if s[1:2] == '#' else -1 if s[1:2] == 'b' else 0)) % 12


def chord(name):
    """'Dm', 'Bbmaj7', 'Gm7', 'A7', 'Asus4', 'Cadd9', 'F/A' -> (root pitch class, intervals, bass pitch class)"""
    bass = None
    if '/' in name:
        name, b = name.split('/')
        bass = pc(b)
    acc = 2 if len(name) > 1 and name[1] in '#b' else 1
    r = pc(name[:acc])
    iv = {'': [0, 4, 7], 'm': [0, 3, 7], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10],
          'sus4': [0, 5, 7], 'add9': [0, 4, 7, 14], 'm9': [0, 3, 7, 14], 'sus2': [0, 2, 7]}[name[acc:]]
    return r, iv, r if bass is None else bass


# ---------------------------------------------------------------- instruments
def piano(f, dur, vel=1.0):
    """felt piano: a soft hammer, slightly inharmonic partials, long gentle decay"""
    n = int((dur + 2.4) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.008) * np.exp(-t * 1.25)
    s = np.zeros(n)
    for k, (a, d) in enumerate(((1.0, 0.0), (0.42, 0.9), (0.18, 1.8), (0.08, 2.6), (0.04, 3.4)), start=1):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        s += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * d)
    release = np.clip((dur + 2.4 - t) / 0.6, 0, 1)
    return (s * env * release * vel * 0.2).astype(np.float32)


def strings(freqs, dur, cut=1400, level=1.0):
    """slow string pad: detuned saws, low-passed, with a slow bow-like swell"""
    n = int((dur + 2.0) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.07, 0.0, 0.07):
            vib = 1 + 0.0025 * np.sin(2 * np.pi * (4.8 + rng.random()) * t + rng.random() * 6)
            ph = np.cumsum(f * 2 ** (d / 12) * vib) / SR + rng.random()
            s += 2 * (ph % 1.0) - 1
    s = sosfilt(butter(2, cut, fs=SR, output='sos'), s)
    env = np.minimum(1, t / 1.6) ** 1.6 * np.clip((dur + 2.0 - t) / 2.0, 0, 1) ** 1.5
    return (s * env * level * 0.012).astype(np.float32)


def bass(f, dur):
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.03) * np.exp(-t * 0.5) * np.clip((dur + 0.6 - t) / 0.6, 0, 1)
    s = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return (s * env * 0.34).astype(np.float32)


def pulse():
    """a soft low heartbeat (no drum kit)"""
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = 42 + 40 * np.exp(-t * 18)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 0.6).astype(np.float32)


def bell(f):
    n = int(4.5 * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 0.9), (2.76, 0.4, 1.8), (5.4, 0.2, 3.2), (8.93, 0.1, 5)))
    return (s * np.minimum(1, t / 0.002) * 0.13).astype(np.float32)


def swell(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    sos = butter(2, [300, 4000], btype='band', fs=SR, output='sos')
    return (sosfilt(sos, rng.standard_normal(n)) * (t / dur) ** 3 * 0.05).astype(np.float32)


# ---------------------------------------------------------------- the plan: one section per scene
SECTION = {  # progression (one chord per bar), energy 0..1
    'intro':       (['Dm', 'Bbmaj7', 'Fmaj7', 'C'], 0.25),
    'formulas':    (['Dm', 'Bbmaj7', 'Gm7', 'A'], 0.32),
    'groups':      (['Fmaj7', 'C', 'Dm', 'Bbmaj7'], 0.3),
    'fields':      (['Gm7', 'C', 'Fmaj7', 'Dm'], 0.3),
    'splitting':   (['Dm', 'Am7', 'Bbmaj7', 'F'], 0.3),
    'galois':      (['Bbmaj7', 'F', 'Gm7', 'Dm'], 0.34),
    'artin':       (['Dm', 'Gm7', 'Bbmaj7', 'A'], 0.3),
    'fundamental': (['Fmaj7', 'Am7', 'Dm', 'Bbmaj7'], 0.36),
    'radicals':    (['Gm7', 'Dm', 'Bbmaj7', 'Asus4'], 0.34),
    'general':     (['Dm', 'Fmaj7', 'Cadd9', 'Gm7'], 0.34),
    'five':        (['Dm', 'Bbmaj7', 'Gm7', 'A7'], 0.4),
    'conclusion':  (['Bbmaj7', 'F', 'Gm7', 'A', 'Bbmaj7', 'C', 'Dsus4', 'D'], 0.38),
    'end':         (['Dmaj7', 'Dmaj7'], 0.2),
}
scenes = tl['scenes']
bar_of = lambda t: int(np.ceil(t / BAR - 0.05))
starts = [bar_of(sc['start']) for sc in scenes]
nbars = int(np.ceil(DUR / BAR)) + 1


def scene_at_bar(b):
    k = 0
    for i, s in enumerate(starts):
        if s <= b:
            k = i
    return scenes[k]


# moments of extra weight: the proof that S_n is not solvable, the assembled proof, the turn to D major
lifts = []
for sc in scenes:
    ls = sc['lines']
    if sc['id'] == 'five':
        lifts.append((ls[13]['start'], sc['end'], 0.16))
    if sc['id'] == 'conclusion':
        lifts.append((ls[0]['start'], ls[5]['start'], 0.1))
        lifts.append((ls[12]['start'], sc['end'], 0.08))


def energy(t, base):
    e = base
    for a, b, d in lifts:
        if a <= t < b:
            e += d
    return min(1.0, e)


major = False
for b in range(nbars):
    t0 = b * BAR
    if t0 >= DUR:
        break
    sc = scene_at_bar(b)
    prog, base = SECTION.get(sc['id'], SECTION['groups'])
    k = b - starts[scenes.index(sc)]
    name = prog[k % len(prog)] if sc['id'] != 'end' else prog[min(k, len(prog) - 1)]
    if sc['id'] == 'conclusion' and k >= len(prog):           # after the first pass, settle in the major
        name = ['Gm7', 'D', 'Bbmaj7', 'D', 'Gm7', 'A', 'D', 'Dsus4'][k % 8] if k < 16 else ['Dmaj7', 'Bbmaj7', 'Dmaj7', 'Asus4'][k % 4]
    r, iv, bs = chord(name)
    e = energy(t0, base)
    off = (r - 2) % 12
    # strings
    fr = [mtof(50 + off + i) for i in iv]
    add(t0, strings(fr, BAR, cut=700 + 1400 * e, level=0.9), 0, 1.0, 0.5)
    # felt piano: a walking arpeggio, quarters with an eighth-note turn on the last beat
    tones = [62 + off + i for i in iv] + [74 + off + iv[0]]
    pattern = [(0, 0), (1, 2), (2, 1), (3, 3)] if b % 2 == 0 else [(0, 0), (1, 1), (2, 2), (3, 4)]
    for beat, idx in pattern:
        m = tones[idx % len(tones)]
        vel = (0.8 if beat == 0 else 0.55) * (0.75 + 0.5 * e)
        add(t0 + beat * BEAT + 0.008 * rng.standard_normal(), piano(mtof(m), BEAT, vel), -0.3 + 0.15 * beat, 1.0, 0.45)
    if e > 0.3 and b % 4 == 3:
        add(t0 + 3.5 * BEAT, piano(mtof(tones[2 % len(tones)] + 12), BEAT / 2, 0.35), 0.35, 1.0, 0.5)
    # bass: one long note per bar
    add(t0, bass(mtof(38 + (bs - 2) % 12), BAR * 0.95), 0, 0.85 * (0.7 + 0.4 * e), 0.05)
    # a quiet pulse once the argument tightens
    if e > 0.45:
        add(t0, pulse(), 0, 0.35 * (e - 0.35), 0.05)
        add(t0 + 2 * BEAT, pulse(), 0, 0.22 * (e - 0.35), 0.05)

# chapter openings: a swell, then the five-note motif on bells (five roots, five notes)
MOTIF = [0, 7, 3, 5, 12]   # D A F G D in D minor; raised third in the conclusion
for i, sc in enumerate(scenes):
    if i == 0 or sc['id'] == 'end':
        continue
    t = starts[i] * BAR
    add(t - 2.2, swell(2.2), 0, 0.8, 0.6)
    notes = [m + (1 if sc['id'] == 'conclusion' and m == 3 else 0) for m in MOTIF]
    for j, m in enumerate(notes):
        add(t + j * BEAT * 0.5, bell(mtof(74 + m)), -0.4 + 0.2 * j, 0.7, 0.7)
# the opening title: the motif slowly, on piano
for j, m in enumerate(MOTIF):
    add(1.0 + j * BEAT, piano(mtof(62 + m), BEAT * 1.5, 0.7), -0.2 + 0.1 * j, 1.0, 0.6)

# ---------------------------------------------------------------- reverb, ducking under the voice, master
ir_n = int(3.0 * SR); ti = np.arange(ir_n) / SR
ir = np.stack([rng.standard_normal(ir_n) * np.exp(-ti * 2.3), rng.standard_normal(ir_n) * np.exp(-ti * 2.3)]) * 0.011
ir = sosfilt(butter(1, 4500, fs=SR, output='sos'), ir, axis=1)
wet = np.stack([oaconvolve(VERB[c], ir[c])[:N] for c in range(2)])
mix = L + wet.astype(np.float32)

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
print(f'music -> build/music.wav ({DUR:.1f}s, {nbars} bars at {BPM:.0f} BPM)')
