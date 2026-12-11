"""Compose an original, warm and quietly optimistic score on the narration timeline.

D major, 92 BPM: a soft pad, a felt-piano arpeggio, a round bass, a light off-beat shaker,
and a small chime on every chapter card. Energy follows the film's sections. A short
algorithmic reverb (FFT overlap-add with a decaying noise tail) gives it air.
Output: build/music.wav (48 kHz stereo).
"""
import json, math, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
BPM = 92
rng = np.random.default_rng(7)

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    timeline = json.load(f)
duration = timeline["duration"] + 1.0
N = int(math.ceil(duration * SR))
L = np.zeros(N, dtype=np.float32)
R = np.zeros(N, dtype=np.float32)
beat = 60 / BPM
bar = beat * 4

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
# chords as MIDI notes (root position triads + colour tone)
CH = {
    'D': [50, 54, 57, 64], 'A': [45, 52, 57, 61], 'Bm': [47, 54, 59, 62], 'G': [43, 50, 55, 59],
    'Em': [40, 52, 55, 59], 'F#m': [42, 49, 54, 57], 'Gmaj7': [43, 50, 54, 59], 'Asus': [45, 52, 57, 62],
}
PROGS = [['D', 'A', 'Bm', 'G'], ['D', 'Bm', 'G', 'Asus'], ['Gmaj7', 'D', 'Em', 'A'], ['Bm', 'G', 'D', 'A']]
# per-scene feel: (progression, energy)
FEEL = {'intro': (0, .85), 'what': (1, .7), 'day': (0, .7), 'listening': (2, .72), 'reading': (3, .66), 'writing': (1, .66),
        'speaking': (2, .74), 'scores': (3, .7), 'prepare': (0, .8), 'testday': (1, .72), 'outro': (0, .95)}

def scene_at(t):
    for sc in timeline["scenes"]:
        if sc["start"] <= t < sc["end"]:
            return sc
    return timeline["scenes"][-1]

def add(start, length, freq, amp, kind, pan=0.0):
    a = max(0, int(start * SR)); b = min(N, a + int(length * SR))
    if b <= a: return
    t = np.arange(b - a, dtype=np.float32) / SR
    if kind == "pad":
        env = np.minimum(1, t / .9) * np.minimum(1, (length - t) / 1.1)
        w = (np.sin(2 * np.pi * freq * t) + .5 * np.sin(2 * np.pi * freq * 1.004 * t + 1) + .18 * np.sin(2 * np.pi * freq * 2.001 * t)) / 1.7
        w *= .85 + .15 * np.sin(2 * np.pi * .23 * t)
    elif kind == "keys":  # felt piano: quick attack, two-stage decay, soft upper partials
        env = np.minimum(1, t / .006) * (.65 * np.exp(-t * 3.2) + .35 * np.exp(-t * .9))
        w = np.sin(2 * np.pi * freq * t) + .32 * np.exp(-t * 6) * np.sin(4 * np.pi * freq * t) + .1 * np.exp(-t * 9) * np.sin(6 * np.pi * freq * t)
    elif kind == "bass":
        env = np.minimum(1, t / .02) * np.exp(-t * 1.1)
        w = np.sin(2 * np.pi * freq * t) + .12 * np.sin(4 * np.pi * freq * t)
    elif kind == "chime":
        env = np.minimum(1, t / .003) * np.exp(-t * 1.6)
        w = np.sin(2 * np.pi * freq * t) + .45 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 2.5) + .2 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t * 4)
    s = (amp * env * w).astype(np.float32)
    L[a:b] += s * math.sqrt((1 - pan) / 2); R[a:b] += s * math.sqrt((1 + pan) / 2)

def shaker(start, amp):
    a = int(start * SR); n = int(.07 * SR)
    if a + n >= N: return
    noise = rng.standard_normal(n).astype(np.float32)
    noise = np.diff(np.concatenate([[0], noise])).astype(np.float32)  # crude high-pass
    env = np.exp(-np.arange(n) / SR * 55).astype(np.float32)
    L[a:a + n] += noise * env * amp * .8; R[a:a + n] += noise * env * amp

# arpeggio patterns (indices into chord, upper octave)
PAT = [0, 2, 1, 3, 2, 1, 3, 2]
t0 = 0.0
bn = 0
while t0 < duration:
    sc = scene_at(t0 + .01)
    prog, energy = FEEL.get(sc["id"], (0, .7))
    name = PROGS[prog][bn % 4]
    notes = CH[name]
    # a breath of space during chapter cards: pad only
    in_card = sc.get("chapter") and sc["lines"] and t0 < sc["lines"][0]["start"] - .2
    fade_in = min(1.0, t0 / 4.0 + .25)
    e = energy * fade_in
    for m in notes[:3]:
        add(t0, bar * 1.1, hz(m + 12), .018 * e, "pad", pan=(m % 3 - 1) * .3)
    add(t0, bar, hz(notes[0] - 12 if notes[0] > 45 else notes[0]), .05 * e, "bass", pan=0)
    if not in_card:
        add(t0 + beat * 2.5, beat * 1.5, hz((notes[0] if notes[0] > 45 else notes[0] + 12) - 12 + 7), .022 * e, "bass")
        for i, idx in enumerate(PAT):
            vel = (.9 if i % 2 == 0 else .62) * (1.0 if i != 0 else 1.15)
            add(t0 + i * beat / 2, beat * 1.6, hz(notes[idx] + 24), .012 * e * vel, "keys", pan=-.35 + .7 * (i / 7))
        if e > .6:
            for i in range(4):
                shaker(t0 + i * beat + beat / 2, .0035 * e)
    # melodic sigh every fourth bar in brighter sections
    if bn % 4 == 3 and energy >= .8 and not in_card:
        add(t0 + beat * 1, beat * 2.6, hz(notes[3] + 24), .009 * e, "keys", pan=.2)
    t0 += bar
    bn += 1

# chapter chimes, timed to each card's big number
for sc in timeline["scenes"]:
    if "chapter" in sc:
        for j, m in enumerate([74, 81]):
            add(sc["start"] + .05 + j * .16, 3.5, hz(m + 12), .03, "chime", pan=-.2 + .4 * j)

# reverb: overlap-add FFT convolution with a decaying stereo noise tail
IRN = int(2.4 * SR)
tt = np.arange(IRN) / SR
irL = (rng.standard_normal(IRN) * np.exp(-tt * 2.6)).astype(np.float32); irR = (rng.standard_normal(IRN) * np.exp(-tt * 2.6)).astype(np.float32)
irL[: int(.012 * SR)] = 0; irR[: int(.017 * SR)] = 0
irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
def convolve(x, ir):
    B = 1 << 18; F = 1 << int(math.ceil(math.log2(B + len(ir))))
    H = np.fft.rfft(ir, F); y = np.zeros(len(x) + len(ir), dtype=np.float32)
    for s in range(0, len(x), B):
        seg = x[s:s + B]
        y[s:s + F] += np.fft.irfft(np.fft.rfft(seg, F) * H, F)[: min(F, len(y) - s)].astype(np.float32)
    return y[: len(x)]
wetL, wetR = convolve(L, irL), convolve(R, irR)
L = L + .22 * wetL; R = R + .22 * wetR

fade = int(3.5 * SR)
L[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32); R[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))), 1e-6)
g = .85 / peak
pcm = np.clip(np.column_stack((L * g, R * g)) * 32767, -32768, 32767).astype("<i2")
os.makedirs(BUILD, exist_ok=True)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"original IELTS score -> build/music.wav ({duration:.1f}s)")
