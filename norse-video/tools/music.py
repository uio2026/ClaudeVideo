"""Original score for "Twilight of the Gods", synthesized sample by sample (no samples or recordings).

Dark Nordic folk colours at 72 BPM in D: a low drone, a bowed-string voice (in the manner of a tagelharpa),
a plucked lyre, frame and deep drums, a horn and a wordless choir. It follows build/timeline.json:
each chapter has its own progression and weight; the seeress's theme sounds on every "Would you know
more?"; Heimdall's horn answers the line about the Gjallarhorn; Ragnarök drives on deep drums; the
world's rising turns to D major with the choir. Each scene is levelled toward a common loudness
(Ragnarök a little louder, the rising a little softer), and the music ducks while the narrator speaks.

    python tools/music.py   -> build/music.wav
"""
import json, os
import numpy as np
from scipy.signal import oaconvolve, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SR = 48000
rng = np.random.default_rng(11)

with open(os.path.join(BUILD, 'timeline.json'), encoding='utf-8') as f:
    tl = json.load(f)
VDUR = tl['duration']
DUR = VDUR + 0.5
N = int(DUR * SR)
BPM = 72.0
BEAT = 60 / BPM
BAR = 4 * BEAT
L = np.zeros((2, N), np.float32)
VERB = np.zeros((2, N), np.float32)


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
    """'Dm', 'Bb', 'C', 'Asus4', 'D5' (open fifth) -> (root pitch class, intervals)"""
    acc = 2 if len(name) > 1 and name[1] in '#b' else 1
    return pc(name[:acc]), {'': [0, 4, 7], 'm': [0, 3, 7], 'sus4': [0, 5, 7], 'sus2': [0, 2, 7], '5': [0, 7, 12], 'm7': [0, 3, 7, 10]}[name[acc:]]


def saw(f, t, ph=0.0):
    return 2 * ((f * t + ph) % 1.0) - 1


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f):
    return sosfilt(butter(2, f, fs=SR, output='sos'), x)


# ---------------------------------------------------------------- instruments
def drone(freqs, dur, level=1.0):
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    s = sum(saw(f * 2 ** (d / 1200), t, rng.random()) for f in freqs for d in (-6, 0, 6))
    s = lp(s, 380)
    env = np.minimum(1, t / 2.0) * np.clip((dur + 2.5 - t) / 2.5, 0, 1)
    return (s * env * level * 0.03).astype(np.float32)


def bowed(f, dur, vel=1.0):
    """a bowed, slightly rough string: vibrato, formants of a wooden body"""
    n = int((dur + 0.8) * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.6)
    ph = np.cumsum(f * vib) / SR
    s = 2 * (ph % 1.0) - 1 + 0.04 * rng.standard_normal(n)
    s = 0.6 * bp(s, 250, 900) + 0.5 * bp(s, 1000, 1700) + 0.25 * bp(s, 2300, 3400)
    env = np.minimum(1, t / 0.28) * np.clip((dur + 0.8 - t) / 0.8, 0, 1)
    return (s * env * vel * 0.22).astype(np.float32)


def lyre(f, dur, vel=1.0):
    """a plucked lyre: bright attack, upper partials dying first"""
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0007 * k * k) * t) * np.exp(-t * d)
            for k, (a, d) in enumerate(((1, 1.4), (0.55, 2.6), (0.35, 4.0), (0.18, 6), (0.1, 8)), start=1))
    env = np.minimum(1, t / 0.003)
    return (s * env * vel * 0.16).astype(np.float32)


def framedrum(vel=1.0):
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = 80 + 70 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    skin = bp(rng.standard_normal(n), 300, 2500) * np.exp(-t * 35) * 0.35
    return ((body + skin) * vel * 0.6).astype(np.float32)


def deepdrum(vel=1.0):
    n = int(1.4 * SR); t = np.arange(n) / SR
    f = 42 + 50 * np.exp(-t * 14)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    thud = lp(rng.standard_normal(n), 400) * np.exp(-t * 25) * 0.6
    return ((body + thud) * vel * 0.85).astype(np.float32)


def horn(f, dur, vel=1.0):
    """a long horn: brass-like saw, brightening as it swells"""
    n = int((dur + 0.8) * SR); t = np.arange(n) / SR
    ph = np.cumsum(f * (1 + 0.003 * np.sin(2 * np.pi * 4.5 * t))) / SR
    s = 2 * (ph % 1.0) - 1
    env = np.minimum(1, t / 0.5) ** 1.5 * np.clip((dur + 0.8 - t) / 0.8, 0, 1)
    dark, bright = lp(s, 700), lp(s, 2600)
    return ((dark + (bright - dark) * env) * env * vel * 0.3).astype(np.float32)


def choir(freqs, dur, level=1.0):
    """wordless 'aah': saws through vowel formants, slow swell"""
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-9, 0, 9):
            vib = 1 + 0.003 * np.sin(2 * np.pi * (5 + rng.random()) * t + rng.random() * 6)
            s += 2 * ((np.cumsum(f * 2 ** (d / 1200) * vib) / SR + rng.random()) % 1.0) - 1
    s = bp(s, 650, 950) + 0.7 * bp(s, 1050, 1300) + 0.3 * bp(s, 2600, 3200)
    env = np.minimum(1, t / 2.2) ** 1.5 * np.clip((dur + 2.5 - t) / 2.5, 0, 1)
    return (s * env * level * 0.035).astype(np.float32)


def wind(dur, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + 1)) * np.minimum(1, t / 3) * np.clip((dur - t) / 3, 0, 1)
    return (s * level * 0.05).astype(np.float32)


# ---------------------------------------------------------------- the plan: one section per scene
# progression (a chord per bar), energy 0..1, voices
SECTION = {
    'opening':  (['D5', 'D5', 'Bb', 'C'], 0.2, {'wind'}),
    'void':     (['Dm', 'Dm', 'Bb', 'A'], 0.3, {'lyre_slow'}),
    'tree':     (['Dm', 'C', 'Bb', 'C'], 0.32, {'lyre'}),
    'wisdom':   (['Dm', 'Am', 'Bb', 'C'], 0.36, {'lyre', 'frame'}),
    'loki':     (['Dm', 'F', 'C', 'Am'], 0.42, {'lyre', 'frame'}),
    'fenrir':   (['Dm', 'Dm', 'Bb', 'A'], 0.48, {'bowed', 'deep'}),
    'hammer':   (['D5', 'C', 'D5', 'Am'], 0.5, {'lyre', 'frame'}),
    'baldr':    (['Dm', 'Bb', 'F', 'A'], 0.3, {'bowed'}),
    'bound':    (['Dm', 'Dm', 'Bb', 'A'], 0.25, {'wind'}),
    'ragnarok': (['Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A', 'A'], 0.82, {'bowed', 'deep', 'frame'}),
    'rising':   (['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'], 0.35, {'choir', 'lyre'}),
    'epilogue': (['Dm', 'Bb', 'C', 'Dm'], 0.25, {'lyre_slow'}),
    'end':      (['D', 'D'], 0.2, {'choir'}),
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


for b in range(nbars):
    t0 = b * BAR
    if t0 >= DUR:
        break
    sc = scene_at_bar(b)
    prog, e, voices = SECTION[sc['id']]
    k = b - starts[scenes.index(sc)]
    name = prog[k % len(prog)] if sc['id'] != 'end' else prog[min(k, len(prog) - 1)]
    r, iv = chord(name)
    off = (r - 2) % 12
    # the drone: the chord's root and fifth, low
    add(t0, drone([mtof(38 + off), mtof(45 + off)], BAR, 0.8 + 0.6 * e), 0, 1.0, 0.3)
    tones = [62 + off + i for i in iv] + [74 + off + iv[0]]
    if 'lyre' in voices:
        pat = [(0, 0), (1, 2), (1.5, 1), (2, 3), (3, 2), (3.5, 1)] if e >= 0.4 else [(0, 0), (1, 1), (2, 2), (3, 3)]
        for beat, idx in pat:
            add(t0 + beat * BEAT + 0.006 * rng.standard_normal(), lyre(mtof(tones[idx % len(tones)]), BEAT, 0.7 + 0.4 * e), -0.3 + 0.12 * beat, 1.0, 0.45)
    if 'lyre_slow' in voices:
        for beat, idx in ((0, 0), (2, 2)):
            add(t0 + beat * BEAT, lyre(mtof(tones[idx % len(tones)] - 12), 2 * BEAT, 0.7), -0.2, 1.0, 0.6)
    if 'bowed' in voices:
        add(t0, bowed(mtof(tones[1 if b % 2 else 2] - 12), BAR * 0.95, 0.55 + 0.4 * e), 0.25, 1.0, 0.5)
    if 'choir' in voices:
        add(t0, choir([mtof(50 + off + i) for i in iv], BAR, 0.9), 0, 1.0, 0.6)
    if 'wind' in voices and k % 4 == 0:
        add(t0, wind(BAR * 4), 0, 1.0, 0.2)
    if 'frame' in voices:
        for beat, v in ((0, 1.0), (1.5, 0.5), (2, 0.8), (3, 0.6), (3.5, 0.45)):
            add(t0 + beat * BEAT, framedrum(v * (0.6 + 0.5 * e)), 0.1, 0.55, 0.15)
    if 'deep' in voices:
        add(t0, deepdrum(0.6 + 0.5 * e), 0, 0.8, 0.2)
        if e > 0.6:
            add(t0 + 2 * BEAT, deepdrum(0.5 + 0.4 * e), 0, 0.7, 0.2)
            add(t0 + 3.5 * BEAT, deepdrum(0.4), 0, 0.5, 0.2)

# the seeress's theme, on every refrain (and at the very start)
THEME = [(62, 1.5), (65, 1), (64, 0.5), (62, 1), (60, 1), (62, 2), (57, 2)]   # D F E D C D A, in beats


def theme(t, gain=1.0):
    for m, d in THEME:
        add(t, bowed(mtof(m), d * BEAT, 0.75), -0.15, gain, 0.6)
        t += d * BEAT


theme(2.0)
for sc in scenes:
    for ln in sc['lines']:
        if 'Would you know more?' in ln['en']:
            theme(ln['end'] + 0.2, 1.1)
        if 'Gjallarhorn' in ln['en']:          # Heimdall's horn answers the line
            t = ln['end'] + 0.3
            add(t, horn(mtof(50), 2.6, 1.0), -0.2, 1.0, 0.7)
            add(t + 2.4, horn(mtof(57), 3.6, 1.0), -0.2, 1.0, 0.7)

# chapter openings: a deep drum and a low lyre fifth
for i, sc in enumerate(scenes):
    if sc.get('chapter'):
        t = starts[i] * BAR
        add(t, deepdrum(0.9), 0, 0.9, 0.4)
        add(t + 0.02, lyre(mtof(50), BAR, 0.8), -0.2, 1.0, 0.6)
        add(t + 0.04, lyre(mtof(57), BAR, 0.7), 0.2, 1.0, 0.6)

# ---------------------------------------------------------------- reverb, ducking under the voice, master
ir_n = int(3.4 * SR); ti = np.arange(ir_n) / SR
ir = np.stack([rng.standard_normal(ir_n) * np.exp(-ti * 2.0), rng.standard_normal(ir_n) * np.exp(-ti * 2.0)]) * 0.011
ir = sosfilt(butter(1, 4000, fs=SR, output='sos'), ir, axis=1)
wet = np.stack([oaconvolve(VERB[c], ir[c])[:N] for c in range(2)])
mix = L + wet.astype(np.float32)

# level each scene toward its target (Ragnarök louder, the rising softer), easing across scene boundaries
TARGET = {'ragnarok': 3.0, 'rising': -2.0, 'end': -4.0}
rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
levels = {sc['id']: rms_db(mix[:, int(sc['start'] * SR): int(sc['end'] * SR)]) for sc in scenes}
ref = float(np.median([v for k, v in levels.items() if k not in TARGET]))
gain_db = np.zeros(N, np.float32)
for sc in scenes:
    gdb = float(np.clip(ref + TARGET.get(sc['id'], 0.0) - levels[sc['id']], -8, 8))
    gain_db[int(sc['start'] * SR): int(min(sc['end'], DUR) * SR)] = gdb
k = int(2.0 * SR)                                   # 2 s crossfade between scene gains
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
print(f'music -> build/music.wav ({DUR:.1f}s, {nbars} bars at {BPM:.0f} BPM)')
