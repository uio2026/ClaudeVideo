"""The score: a quiet bed of plucked-string and bell sounds, synthesized from nothing, following the timeline.

    python tools/music.py   -> build/music.wav (48 kHz stereo)

* a low drone on D, breathing slowly, under the whole film;
* a plucked string in the manner of a guqin (Karplus-Strong with a soft body), playing sparse phrases in the
  D shang mode (D E G A C) between spoken lines in the story, and single notes at the start of each paragraph of the letter;
* a bronze bell (inharmonic partials) for each chapter card, the title, and the seal at the end of the letter;
* near silence under the reading itself, so that the voice and the brush carry it.
Everything is deterministic: the same timeline always gives the same score.
"""
import json, os
import numpy as np
from scipy.signal import lfilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
tl = json.load(open(os.path.join(ROOT, "build", "timeline.json"), encoding="utf-8"))
DUR = tl["duration"] + 1.0
N = int(DUR * SR)
L, R = np.zeros(N, np.float32), np.zeros(N, np.float32)
rng = np.random.default_rng(2026)
D2 = 73.416  # D2


def add(sig, t, pan=0.0, gain=1.0):
    s = int(t * SR)
    if s >= N:
        return
    sig = sig[: N - s] * gain
    L[s:s + len(sig)] += sig * np.cos((pan + 1) * np.pi / 4)
    R[s:s + len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)


def pluck(freq, dur=4.0, bright=0.5):
    """Karplus-Strong string with a soft body, like a qin string: one period of filtered noise, averaged as it loops."""
    n, p = int(dur * SR), int(SR / freq)
    out = np.zeros(n)
    out[:p] = lfilter([1 - bright, bright], [1], rng.uniform(-1, 1, p))
    k = 0.4985 + 0.0012 * bright
    for s in range(p, n, p):           # one period at a time
        e = min(s + p, n)
        out[s:e] = k * (out[s - p:e - p] + out[s - p + 1:e - p + 1])
    env = np.exp(-np.arange(n) / (SR * dur * 0.32))
    body = lfilter([1], [1, -0.6], out) * 0.25
    return (out + body) * env * 0.5


def bell(freq, dur=7.0):
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 1.0), (2.0, 0.55, 0.8), (2.76, 0.35, 0.55), (5.4, 0.18, 0.35), (0.5, 0.4, 1.4)]
    sig = sum(a * np.sin(2 * np.pi * freq * r * t + rng.uniform(0, 6)) * np.exp(-t / (dur * d * 0.28)) for r, a, d in parts)
    att = np.minimum(1, t / 0.004)
    return sig * att * 0.22


# the drone: D2 and A2, slow breathing, filtered noise for air
t = (np.arange(N) / SR).astype(np.float32)
breath = 0.6 + 0.4 * np.sin(2 * np.pi * t / 23.0) * np.sin(2 * np.pi * t / 37.0 + 1.0)
drone = (np.sin(2 * np.pi * D2 * t) + 0.5 * np.sin(2 * np.pi * D2 * 1.5 * t + 0.3) + 0.25 * np.sin(2 * np.pi * D2 * 2 * t + 1.1)) * breath
air = (lfilter([0.02], [1, -0.985], rng.normal(0, 1, N)) * 0.8).astype(np.float32)
gain = np.full(N, 0.05)
for sc in tl["scenes"]:            # quieter under the letter
    if sc["kind"] == "letter":
        a, b = int(sc["start"] * SR), int(sc["end"] * SR)
        gain[a:b] = 0.032
cs = np.concatenate([[0.0], np.cumsum(gain)])          # a one-second moving average, so the level glides
idx = np.arange(N)
lo, hi = np.clip(idx - SR // 2, 0, N), np.clip(idx + SR // 2, 0, N)
gain = ((cs[hi] - cs[lo]) / np.maximum(1, hi - lo)).astype(np.float32)
del cs, idx, lo, hi
L += (drone + air) * gain
R += (drone * 0.98 + np.roll(air, 1200)) * gain

SCALE = [D2 * 2 ** (s / 12) for s in (12, 14, 17, 19, 22, 24, 26, 29, 31)]   # D3 E3 G3 A3 C4 D4 E4 G4 A4
for sc in tl["scenes"]:
    if "chapter" in sc or sc["kind"] in ("quote",):
        add(bell(D2 * 2), sc["start"] + 0.25, pan=-0.2, gain=0.9)
    if sc["kind"] == "story":
        lines = sc["lines"]
        for i in range(len(lines) - 1):      # a short phrase in the pause after a line
            gap0, gap1 = lines[i]["end"], lines[i + 1]["start"]
            if gap1 - gap0 < 0.7 or rng.random() < 0.35:
                continue
            notes = rng.choice(len(SCALE), size=rng.integers(1, 4), replace=False)
            for k, ni in enumerate(sorted(notes, reverse=bool(rng.integers(0, 2)))):
                add(pluck(SCALE[ni], 4.5, 0.45), gap0 + 0.08 + k * 0.32, pan=rng.uniform(-0.4, 0.4), gain=0.5)
    if sc["kind"] == "letter":
        add(pluck(SCALE[0], 6.0, 0.35), sc["start"] + 0.4, pan=0.2, gain=0.55)
        add(pluck(SCALE[3], 6.0, 0.35), sc["start"] + 0.9, pan=-0.2, gain=0.4)
    for ln in sc["lines"]:
        sh = ln.get("shot") or {}
        if sh.get("card") == "title":
            add(bell(D2 * 2, 9), ln["start"] + 0.1, gain=1.0)
            add(bell(D2 * 3, 7), ln["start"] + 1.6, pan=0.3, gain=0.5)
        if sh.get("card") == "word":
            add(bell(D2, 8), ln["start"] + 0.9, gain=0.9)
letter = [s for s in tl["scenes"] if s["kind"] == "letter"]
end_line = letter[-1]["lines"][-1]["end"]
add(bell(D2 * 2, 10), end_line + 1.3, gain=1.0)                       # the seal
end = tl["scenes"][-1]
for k, ni in enumerate([5, 3, 1, 0]):                                   # the end card: a falling phrase
    add(pluck(SCALE[ni], 6, 0.4), end["start"] + 0.6 + k * 0.7, pan=(k - 1.5) * 0.2, gain=0.6)

# room: a few early reflections and a soft tail
def room(x):
    y = x.copy()
    for d, g in ((0.031, 0.32), (0.047, 0.26), (0.073, 0.2), (0.11, 0.14), (0.17, 0.1), (0.26, 0.07)):
        s = int(d * SR)
        y[s:] += x[:-s] * g
    return y


L, R = room(L), room(np.roll(R, 240))
fade = np.minimum(1, np.minimum(t / 2.0, (DUR - t) / 3.0)).clip(0, 1)
mix = np.stack([L * fade, R * fade], axis=1)
mix /= max(1e-9, np.abs(mix).max()) / 0.8
pcm = (mix * 32767).astype("<i2")
import wave
with wave.open(os.path.join(ROOT, "build", "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"music: {DUR:.1f} s -> build/music.wav")
