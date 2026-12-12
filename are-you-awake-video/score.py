"""Original score and Foley. Times in seconds, notes in MIDI semitones."""

import os
from math import pi
from pathlib import Path

import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, fftconvolve, sosfilt

os.chdir(Path(__file__).resolve().parent)
Path("build").mkdir(exist_ok=True)
sr = 48000
rng = np.random.default_rng(1116)
length = 60 * sr
mix = np.zeros((length, 2))
send = mix.copy()


def axis(sec):
    return np.arange(round(sr * sec)) / sr


def ramp(t, d):
    return np.sin(np.minimum(t / d, 1) * pi * 0.5) ** 2


def env(t, a, r):
    return ramp(t, a) * ramp(t[::-1], r)


def hz(key):
    return 440 * 2 ** ((key - 69) / 12)


def noise(t, lo, hi):
    filt = butter(3, [lo, hi], btype="bandpass", fs=sr, output="sos")
    y = sosfilt(filt, rng.normal(size=len(t)))
    return y / (y.std() + 1e-10)


def add(at, y, pan=0, wet=0.34):
    a = round(at * sr)
    l = min(length - a, len(y))
    if l <= 0:
        return
    y = y[:l, None] * np.sqrt([0.5 - 0.48 * pan, 0.5 + 0.48 * pan])
    mix[a : a + l] += y
    send[a : a + l] += y * wet


def felt(at, key, level, pan=0, life=1.0, glass=False):
    f = hz(key)
    decay = life * (330 / f) ** 0.32
    t = axis(5 * decay)
    y = 0
    partials = [(1, 1), (2.005, 0.213), (3.011, 0.099), (4.028, 0.083), (5.072, 0.028)]
    if glass:
        partials = [(1, 1), (2.01, 0.26), (2.996, 0.092), (4.18, 0.084), (6.27, 0.051)]
    for i, (h, a) in enumerate(partials):
        w = 2 * pi * h * f * t
        y += a * np.exp(-t * (1 + i * 0.6) / decay) * (0.68 * np.sin(w) + 0.32 * np.sin(w * 1.0019))
    y += 0.052 * noise(t, 820, 4380) * np.exp(-t * 65)
    add(at, level * y * env(t, 0.004 if glass else 0.009, 0.24), pan, 0.65 if glass else 0.32)


def strings(at, dur, key, level, pan, attack=1.1, release=1.2, choir=False):
    t = axis(dur)
    f = hz(key)
    for i in [-1, 1]:
        phase = rng.uniform(0, 6.28)
        w = (
            2 * pi * f * (1 + i * 0.0026) * t
            + 0.003 * f * np.sin(t * 2.52 + phase)
            + 0.00036 * f * np.sin(2 * pi * 4.7 * t + phase)
        )
        y = np.zeros(len(t))
        for h in range(1, 10):
            power = 1 if h == 1 else 0.52 / h**1.24
            if choir:
                power *= (
                    0.54
                    + 0.96 * np.exp(-(((h * f - 690) / 210) ** 2))
                    + 0.62 * np.exp(-(((h * f - 1240) / 130) ** 2))
                )
            y += np.sin(h * w + phase * h) * power
        y += noise(t, 1200, 3100) * 0.012
        add(
            at,
            level * 0.63 * y * env(t, attack, release) * (0.89 + 0.11 * np.cos(t * 4 + phase)),
            pan + i * 0.19,
            0.48,
        )


def chord(at, dur, keys, gain, attack=1.1, release=1.4):
    for i, k in enumerate(keys):
        strings(
            at + 0.038 * i,
            dur,
            k,
            gain * [1.1, 0.68, 0.66, 0.61, 0.44, 0.36, 0.32][i],
            [-0.02, -0.32, 0.35, -0.54, 0.57, -0.16, 0.29][i],
            attack,
            release,
            i >= 3,
        )


def step(at, pan, intensity=1.0):
    t = axis(0.34)
    y = noise(t, 1750, 7400) * np.exp(-t * 21) * 0.31 + noise(t, 170, 610) * np.exp(-t * 18) * 0.60
    y += noise(t, 65, 168) * np.exp(-t * 32) + 0.56 * np.sin(2 * pi * (177 * t - 260 * t * t)) * np.exp(
        -t * 27
    )
    add(at, 0.085 * y * env(t, 0.004, 0.12) * intensity, pan, 0.18)
    for _ in range(6):
        k = axis(0.045)
        add(
            at + rng.uniform(0.018, 0.125),
            0.008 * noise(k, 1700, 8000) * env(k, 0.001, 0.039) * intensity,
            pan,
        )


def voice(at, tones, dur, amp, pan=0):
    t = axis(dur)
    freq = np.interp(t, np.linspace(0, dur, len(tones)), tones)
    phase = np.cumsum(freq * 2 * pi / sr)
    y = (
        np.sin(phase + 0.18 * np.sin(phase))
        + 0.18 * np.sin(2 * phase)
        + 0.08 * np.sin(3 * phase)
        + 0.023 * noise(t, 650, 3000)
    )
    add(at, amp * env(t, dur * 0.19, dur * 0.46) * y, pan, 0.5)


# Wind in the clearing and the light scrape before each landing.
t = axis(60)
for i in (-1, 1):
    wind = noise(t, 95, 420) * 0.012 + noise(t, 570, 1750) * 0.006 + noise(t, 3100, 6500) * 0.0018
    add(
        0,
        wind
        * env(t, 2, 5)
        * (0.77 + 0.22 * np.sin(0.79 * t + i) + 0.20 * np.cos(1.52 * t))
        * (1 - 0.63 * np.exp(-(((t - 25.5) / 1.2) ** 2))),
        0.82 * i,
        0,
    )
for i in range(15):
    step(0.28 + 0.77 * (i + 0.8), -0.19 + 0.12 * np.cos(i), 0.71 if i < 7 else 1.0)
for k in [26.78, 37.94, 38.49]:
    step(k, -0.22)
# A plucked walking tune leaves the last bar unanswered.
chord(0.1, 7.6, [40, 47, 54, 59, 66], 0.060, 2.6, 2.0)
chord(5.9, 6.9, [36, 48, 55, 59, 64], 0.055, 1.7, 2.3)
chord(10.9, 5.5, [38, 45, 52, 57, 62], 0.045, 1.5, 2.6)
for i, n in enumerate([52, 59, 67, 66, 62, 59, 55, 59, 52, 55, 64, 67, 62, 59, 57]):
    at = 0.89 + 0.77 * i
    felt(at, n, 0.115 + 0.031 * (i % 3 == 0), 0.24 * np.sin(i * 3), 0.59)
    if i in [2, 5, 9, 11]:
        felt(at + 0.39, n + 7, 0.062, 0.4, 0.79, True)
for at, n in [(2.41, 76), (3.18, 79), (5.51, 74), (7.79, 76), (8.22, 74), (9.38, 71), (12.12, 69)]:
    felt(at, n, 0.081, 0.27, 1.45, True)
voice(12.68, [424, 488, 563, 519], 0.51, 0.088, -0.22)
# The signal, a long wait, then one tentative extra glimmer.
for at, k in [(15, 76), (15.5, 79), (16.5, 86), (20.66, 76)]:
    felt(at - 0.013, k, 0.252 if at < 20 else 0.139, -0.18, 1.51, True)
    voice(at - 0.068, [hz(k) * 0.78, hz(k), hz(k) * 1.009], 0.31, 0.062, -0.3)
    felt(at + 0.61, k, 0.025, 0.66, 1.6, True)
felt(22.7, 52, 0.111, -0.14, 1.62)
felt(23.24, 59, 0.074, 0.16, 1.5)
voice(23.55, [451, 418, 359, 315], 0.73, 0.057, -0.08)

# Answer in the same intervals, two octaves below.
for at, k in [(26, 52), (26.6, 55), (27.7, 62)]:
    felt(at - 0.009, k, 0.288, 0.26, 1.55, True)
    felt(at, k - 12, 0.19, 0.08, 1.55)
    voice(at - 0.057, [hz(k) * 0.88, hz(k), hz(k) * 1.003], 0.67, 0.145, 0.34)
voice(26.31, [630, 976, 810], 0.26, 0.071, -0.29)
# Deep breathing, crumbling snow and individual clumps landing.
t = axis(6.5)
add(
    27.77,
    env(t, 1.72, 2.52)
    * (0.084 * noise(t, 37, 91) + 0.031 * noise(t, 115, 480) + 0.021 * noise(t, 940, 5570)),
    0.17,
    0.32,
)
for i in range(29):
    step(29.13 + rng.random() * 3.38, rng.uniform(-0.14, 0.87), rng.uniform(0.16, 0.41))
voice(29.14, [57, 65, 72, 75, 72, 61], 3.62, 0.133, 0.13)
chord(27.65, 6.91, [36, 43, 52, 55, 59, 62, 67], 0.10, 2.05, 2.0)
chord(32.11, 5.07, [35, 47, 50, 55, 62, 67], 0.071, 1.52, 2.03)
for at, n in [(30.63, 64), (31.06, 67), (31.51, 74), (32.21, 76), (33.5, 71), (34.4, 67)]:
    felt(at, n, 0.135, -0.23, 1.11)
voice(35.27, [406, 488, 432, 522], 0.55, 0.096, -0.26)
voice(36.29, [121, 157, 152, 165], 0.83, 0.137, 0.32)
felt(36.43, 55, 0.16, 0.31, 1.25, True)
for at, k in [(37.55, 79), (38.08, 83)]:
    felt(at, k, 0.202, -0.35, 0.8, True)
    voice(at - 0.04, [hz(k) * 0.92, hz(k) * 1.07, hz(k)], 0.27, 0.061, -0.22)
chord(37.72, 5.79, [33, 45, 52, 55, 59, 64], 0.071, 1.52, 2.14)
for i, k in enumerate([57, 64, 67, 71, 74, 76, 79, 81]):
    felt(38.62 + i * 0.54, k, 0.115 - i * 0.006, (-1) ** i * 0.34, 0.95)
chord(41, 3.69, [38, 45, 52, 57, 62, 66], 0.085, 1.65, 0.82)
# Light crosses the gap. The melody passes from one side of the valley to the other.
t = axis(2.4)
add(42.03, noise(t, 620, 4240) * 0.026 * env(t, 2.09, 0.31), 0, 0.8)
for i, k in enumerate([59, 67, 74, 79, 83, 86]):
    felt(44.13 + i * 0.058, k, 0.152, 0.46 * np.sin(i), 1.84, True)
for i in range(24):
    felt(
        44.4 + rng.random() * 2.25,
        rng.choice([79, 83, 86, 88, 91, 95]),
        0.023,
        rng.uniform(-0.9, 0.9),
        0.34,
        True,
    )
for a, d, keys, g in [
    (44.05, 4.72, [31, 43, 50, 55, 59, 62, 67], 0.102),
    (46.98, 4.5, [36, 43, 52, 55, 59, 64, 67], 0.118),
    (49.97, 4.41, [38, 45, 52, 57, 62, 66, 69], 0.111),
    (52.86, 5.63, [31, 43, 50, 55, 59, 62, 67], 0.104),
]:
    chord(a, d, keys, g, 0.92, 1.56)
for i, k in enumerate([55, 62, 71, 74, 76, 79, 84, 83, 81, 76, 74, 69, 76, 78, 81, 86, 83, 79]):
    felt(44.45 + 0.53 * i, k, 0.132, 0.31 * np.cos(i), 1.31)
for j in range(7):
    for i, n in enumerate([64, 67, 74]):
        felt(
            47.34 + 0.95 * j + [0, 0.29, 0.81][i],
            n + [0, 12, -12, 0, 12, 0, 12][j],
            0.059,
            (-1) ** j * (0.27 + j * 0.078),
            1.14,
            True,
        )
for at, k in [(55.44, 76), (55.94, 79), (56.94, 86)]:
    felt(at, k, 0.124, -0.17, 1.19, True)
    felt(at + 0.06, k - 24, 0.128, 0.29, 1.53)
felt(57.1, 43, 0.113, 0, 1.48)

# Decorrelated early reflections and a dark, diffuse tail.
t = axis(4.5)
for ch in range(2):
    ir = noise(t, 130, 5700) * np.exp(-t * 1.63) * ramp(t, 0.085)
    ir *= 0.49 / np.linalg.norm(ir)
    for at in [0.038, 0.071, 0.142, 0.29, 0.44]:
        ir[int((at + rng.uniform(0, 0.021)) * sr)] += 0.19 * np.exp(-at * 2)
    mix[:, ch] += fftconvolve(0.77 * send[:, ch] + 0.23 * send[:, 1 - ch], ir)[:length]
mix = sosfilt(butter(2, 32, fs=sr, btype="highpass", output="sos"), mix, axis=0)
mix *= env(axis(60), 0.72, 1.78)[:, None]
mix = np.tanh(mix * 1.71)
mix *= 0.86 / abs(mix).max()
write("build/music.wav", sr, (mix * 32767).astype("int16"))
