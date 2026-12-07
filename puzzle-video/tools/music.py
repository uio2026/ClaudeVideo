"""Original score for "Rubik's Cube Solving Tutorial", synthesized sample by sample (no samples or recordings).

A warm 90 BPM groove in D major: electric-piano arpeggios, a soft pad, a round bass and light drums.
It follows build/timeline.json: every chapter starts on a bar line with its own chord progression,
energy and a small bell chime, the Megaminx time-lapse lifts the energy, the outro resolves, and the
music ducks while the narrator speaks.

    python tools/music.py   -> build/music.wav
"""
import json, os
import numpy as np
from scipy.signal import oaconvolve, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SR = 48000
rng = np.random.default_rng(7)

with open(os.path.join(BUILD, 'timeline.json'), encoding='utf-8') as f:
    tl = json.load(f)
VDUR = tl['duration']
DUR = VDUR + 0.5
N = int(DUR * SR)
BPM = 90.0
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


def add(t, sig, pan=0.0, gain=1.0, send=0.3):
    put(L, t, sig, pan, gain)
    if send:
        put(VERB, t, sig, pan, gain * send)


mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def chord(name):
    """'D', 'Bm', 'Gmaj7', 'A/C#', 'Em7', 'Asus4' -> (root pitch class, intervals, bass pitch class)"""
    bass = None
    if '/' in name:
        name, b = name.split('/')
        bass = NOTE[b[0]] + (1 if '#' in b else 0)
    r = NOTE[name[0]] + (1 if len(name) > 1 and name[1] == '#' else 0)
    q = name[1:].lstrip('#')
    iv = {'': [0, 4, 7], 'm': [0, 3, 7], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10],
          'sus4': [0, 5, 7], 'add9': [0, 4, 7, 14], 'sus2': [0, 2, 7], '6': [0, 4, 7, 9]}[q]
    return r, iv, r if bass is None else bass


# ---------------------------------------------------------------- instruments
def epiano(f, dur, vel=1.0):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR
    env = np.exp(-t * 2.6) * np.minimum(1, t / 0.004)
    tine = np.exp(-t * 9) * 0.35
    s = (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
         + tine * np.sin(2 * np.pi * 7.02 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 5))
    trem = 1 + 0.06 * np.sin(2 * np.pi * 4.6 * t)
    return (s * env * trem * vel * 0.22).astype(np.float32)


def pad(freqs, dur, cut=1800, level=1.0):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.08, 0.0, 0.08):
            ph = rng.random()
            s += 2 * ((f * 2 ** (d / 12) * t + ph) % 1.0) - 1
    sos = butter(2, cut, fs=SR, output='sos')
    s = sosfilt(sos, s)
    env = np.minimum(1, t / 0.9) * np.clip((dur + 1.5 - t) / 1.5, 0, 1) ** 1.5
    return (s * env * level * 0.018).astype(np.float32)


def bass(f, dur):
    n = int((dur + 0.2) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.01) * np.exp(-t * 0.9) * np.clip((dur + 0.2 - t) / 0.2, 0, 1)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    return (np.tanh(s * 1.4) * env * 0.42).astype(np.float32)


def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 7.5) * 0.9).astype(np.float32)


def snare():
    n = int(0.3 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sos = butter(2, [1200, 7000], btype='band', fs=SR, output='sos')
    s = sosfilt(sos, noise) * np.exp(-t * 16) * 0.5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22) * 0.35
    return s.astype(np.float32)


def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR
    sos = butter(2, 7500, btype='high', fs=SR, output='sos')
    return (sosfilt(sos, rng.standard_normal(n)) * np.exp(-t * (14 if open_ else 60)) * 0.22).astype(np.float32)


def bell(f):
    n = int(3.5 * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 1.3), (2.76, 0.45, 2.4), (5.4, 0.25, 4), (8.93, 0.12, 6)))
    return (s * np.minimum(1, t / 0.002) * 0.16).astype(np.float32)


def swell(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    sos = butter(2, [400, 6000], btype='band', fs=SR, output='sos')
    return (sosfilt(sos, rng.standard_normal(n)) * (t / dur) ** 2.5 * 0.08).astype(np.float32)


# ---------------------------------------------------------------- the plan: one section per scene
SECTION = {  # progression (one chord per bar), energy 0..1 (drums appear above 0.4), octave of the arpeggio
    'intro':   (['Dmaj7', 'Gmaj7', 'Bm7', 'Asus4'], 0.25),
    'basics':  (['D', 'A/C#', 'Bm', 'G'], 0.42),
    'cross':   (['D', 'A/C#', 'Bm', 'G'], 0.55),
    'corners': (['G', 'D', 'Em7', 'A'], 0.58),
    'middle':  (['Bm', 'G', 'D', 'A'], 0.6),
    'ycross':  (['D', 'G', 'Bm', 'A'], 0.6),
    'yedges':  (['G', 'A', 'F#m', 'Bm'], 0.62),
    'cplace':  (['Em7', 'G', 'D', 'A'], 0.62),
    'twist':   (['Bm', 'G', 'Em7', 'A'], 0.66),
    'pyra':    (['G', 'D', 'Em7', 'C'], 0.62),
    'mega':    (['Bm', 'G', 'D', 'A'], 0.72),
    'outro':   (['G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'], 0.45),
    'end':     (['Gmaj7', 'Dmaj7'], 0.2),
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


# moments of extra energy: the Megaminx time-lapse, the "solved" moments
lifts = []
for sc in scenes:
    if sc['id'] == 'mega':
        ls = sc['lines']
        lifts.append((ls[6]['start'], ls[8]['start'], 0.22))
    if sc['id'] in ('twist', 'pyra', 'mega'):
        ls = sc['lines']
        lifts.append((ls[-1]['start'], sc['end'], 0.12))


def energy(t, base):
    e = base
    for a, b, d in lifts:
        if a <= t < b:
            e += d
    return min(1.0, e)


arp_pattern = [0, 1, 2, 3, 2, 1, 2, 3]   # index into the chord's tones, eighth notes
for b in range(nbars):
    t0 = b * BAR
    if t0 >= DUR:
        break
    sc = scene_at_bar(b)
    prog, base = SECTION.get(sc['id'], SECTION['basics'])
    k = b - starts[scenes.index(sc)]
    name = prog[k % len(prog)]
    if sc['id'] == 'end':
        name = prog[min(k, len(prog) - 1)]
    r, iv, bs = chord(name)
    e = energy(t0, base)
    # pad
    fr = [mtof(50 + ((r - 2) % 12) + i) for i in iv]
    add(t0, pad(fr, BAR, cut=900 + 1600 * e, level=0.9), 0, 1.0, 0.45)
    # electric piano arpeggio (eighths), a little sparser when calm
    tones = [62 + ((r - 2) % 12) + i for i in iv] + [74 + ((r - 2) % 12) + iv[0]]
    for j in range(8):
        if e < 0.35 and j % 2:
            continue
        m = tones[arp_pattern[j] % len(tones)]
        vel = (0.85 if j % 4 == 0 else 0.6) * (0.7 + 0.5 * e)
        add(t0 + j * BEAT / 2 + 0.006 * rng.standard_normal(), epiano(mtof(m), BEAT / 2, vel), -0.35 + 0.1 * (j % 4), 1.0, 0.35)
    # bass on beats 1 and 3 (and a pickup when there's energy)
    if e >= 0.3:
        fb = mtof(38 + ((bs - 2) % 12))
        add(t0, bass(fb, BEAT * 1.8), 0, 0.9 * (0.6 + 0.5 * e), 0.05)
        add(t0 + 2 * BEAT, bass(fb, BEAT * 1.4), 0, 0.75 * (0.6 + 0.5 * e), 0.05)
        if e > 0.55:
            add(t0 + 3.5 * BEAT, bass(fb * 2 ** (7 / 12) / 2 * 2, BEAT * 0.45), 0, 0.5, 0.05)
    # drums
    if e > 0.4:
        dg = (e - 0.4) / 0.6
        add(t0, kick(), 0, 0.55 + 0.35 * dg, 0.05)
        add(t0 + 2.5 * BEAT, kick(), 0, 0.35 + 0.3 * dg, 0.05)
        for s_ in (1, 3):
            add(t0 + s_ * BEAT, snare(), 0.05, 0.25 + 0.3 * dg, 0.25)
        for j in range(8):
            add(t0 + j * BEAT / 2, hat(open_=(j == 7 and e > 0.6)), 0.3, (0.18 if j % 2 else 0.28) * (0.5 + dg), 0.1)

# chapter changes: a swell into a bell chime on the chapter's first bar
for i, sc in enumerate(scenes):
    if i == 0 or sc['id'] == 'end':
        continue
    t = starts[i] * BAR
    add(t - 1.6, swell(1.6), 0, 0.8, 0.5)
    r, iv, _ = chord(SECTION.get(sc['id'], SECTION['basics'])[0][0])
    for j, x in enumerate(iv[:3]):
        add(t + j * 0.07, bell(mtof(81 + ((r - 2) % 12) + x)), -0.3 + 0.3 * j, 0.8, 0.6)

# ---------------------------------------------------------------- reverb, ducking under the voice, master
ir_n = int(2.2 * SR); ti = np.arange(ir_n) / SR
ir = np.stack([rng.standard_normal(ir_n) * np.exp(-ti * 3.1), rng.standard_normal(ir_n) * np.exp(-ti * 3.1)]) * 0.012
sos = butter(1, 5000, fs=SR, output='sos')
ir = sosfilt(sos, ir, axis=1)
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
