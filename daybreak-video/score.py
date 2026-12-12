"""After Winter / 120 seconds. An original score and effects built from oscillators and noise."""

import math
import os
from pathlib import Path

import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, oaconvolve, sosfilt

os.chdir(Path(__file__).resolve().parent)
R = 48000
rng = np.random.default_rng(9411)
music = np.zeros((120 * R, 2), "f")
effects = music.copy()
pi = math.pi


def grid(d):
    return np.arange(round(R * d), dtype=np.float32) / R


def env(x, a, r):
    return (
        np.sin(np.minimum(1, x / max(a, 0.0001)) * pi / 2) ** 2
        * np.sin(np.minimum(1, (x[-1] - x) / max(r, 0.0001)) * pi / 2) ** 2
    )


def filt(z, frequency, typ="lowpass", order=2):
    return sosfilt(butter(order, frequency, btype=typ, fs=R, output="sos"), z).astype("f")


def put(t, y, gain, pan=0, buf=music):
    i = round(R * t)
    n = min(len(y), len(buf) - i)
    if n <= 0:
        return
    z = y[:n] * gain
    for ch, w in enumerate([1 - pan, 1 + pan]):
        buf[i : i + n, ch] += z * math.sqrt(w * 0.5)


def hiss(x, lo, hi):
    y = filt(rng.standard_normal(len(x)).astype("f"), [lo, hi], "bandpass")
    return y / (1e-7 + y.std())


def pitch(note):
    return 440 * 2 ** ((note - 69) / 12)


def tone(t, n, d, g, kind, pan=0):
    hz = pitch(n)
    if kind == "bell":
        x = grid(d)
        v = 2 * pi * hz * x
        y = sum(
            a * np.sin(k * v) * np.exp(-b * x / d)
            for k, a, b in [
                (1, 1, 4),
                (2.004, 0.28, 7),
                (2.98, 0.23, 10),
                (4.17, 0.089, 18),
                (6.036, 0.033, 21),
            ]
        )
        put(t, y * env(x, 0.009, 0.32), g, pan)
        return
    if kind in ("pulse", "bow", "reed"):
        x = grid(d)
        a = 0.008 if kind == "pulse" else 0.025 if kind == "bow" else 0.19
        k = 2 * pi * hz * x + 0.024 * np.sin(32 * x)
        y = (
            np.sin(k + 0.34 * np.sin(k))
            + 0.41 * np.sin(2 * k + 0.18)
            + 0.153 * np.sin(3 * k)
            + 0.072 * np.sin(5 * k)
        )
        if kind != "pulse":
            y += 0.29 * np.sin(2 * pi * hz * 1.005 * x) + 0.27 * np.sin(2 * pi * hz * 0.994 * x)
        if kind == "bow":
            y += 0.15 * hiss(x, 1000, 3400) * np.exp(-x * 17)
        if kind == "reed":
            y += 0.04 * hiss(x, 1550, 3100)
        put(t, y * env(x, a, d * 0.49) * np.exp(-x / d * (2 if kind == "pulse" else 0.44)), g, pan)
        return
    if kind == "sub":
        x = grid(d)
        p = 2 * pi * hz * x
        y = np.sin(p) + 0.38 * np.sin(2 * p) + 0.15 * np.sin(3.008 * p) + 0.083 * np.sin(4.01 * p)
        put(t, y * env(x, 0.083, min(0.52, d * 0.37)), g, pan)
        return
    # Ensembles have independent entrances, tuning, bow changes, vibrato and timbre.
    horn = kind == "horn"
    choir = kind == "vowel"
    x = grid(d)
    atk = min(0.21 if horn else 0.7 if choir else 0.56, d * 0.34)
    shape = env(x, atk, min(0.74, d * 0.34))
    for side in [-1, 1]:
        layer = 0
        for cents in [-6.5, 0, 6.5]:
            rate = rng.uniform(4.34, 5.9)
            v = hz * (2 ** ((cents + rng.uniform(-2, 2)) / 1200))
            phase = (
                2 * pi * v * x
                + rng.random() * 6.28
                + 0.00051 * v * np.sin(x * (2 * pi * rate) + rng.random() * 6.0)
                + 0.17 * np.sin(x * rng.uniform(2, 4))
            )
            if horn:
                z = np.sin(phase + (0.22 + 0.54 * shape) * np.sin(phase)) + shape * (
                    0.3 * np.sin(phase * 2) + 0.18 * np.sin(phase * 3) + 0.093 * np.sin(phase * 4)
                )
            elif choir:
                z = np.sin(phase) + sum(
                    np.sin(k * phase)
                    * (
                        0.39 * math.exp(-(((k * hz - 810) / 204) ** 2))
                        + 0.19 * math.exp(-(((k * hz - 1330) / 167) ** 2))
                        + 0.092 / k
                    )
                    for k in range(2, 10)
                )
            else:
                z = ((phase / pi + 1.0) % 2.0 - 1.0) + 0.54 * np.sin(phase + 2.4)
            layer += z * (0.91 + 0.09 * np.sin(6.0 * x + rng.random() * 5.0))
        if not (choir or horn):
            layer = filt(layer, min(4100, max(1300, hz * 5.3))) + 0.033 * hiss(x, 1280, 4100)
        put(
            t + 0.022 * rng.random(),
            layer * shape * (0.83 - 0.19 * np.cos(x * pi / d * 2)),
            g * 0.41,
            pan * 0.48 + 0.51 * side,
        )


def harmony(t, d, notes, g, brass=0, chorus=0):
    root, *voices = notes
    tone(t, root, d + 0.23, 0.22 * g, "sub")
    for j, n in enumerate(voices):
        pan = [0.42, -0.64, 0.12, -0.36, 0.7][j]
        tone(t + j * 0.018, n, d + 0.44, g * (0.119 if j < 2 else 0.095), "silk", pan)
        if brass and j < 3:
            tone(t + 0.01 * j, n, d + 0.23, g * brass * 0.117, "horn", pan)
        if chorus and j >= 1:
            tone(t + 0.032 * j, n + 12 * (n < 56), d + 0.65, g * chorus * 0.07, "vowel", pan)


def drum(t, g, p=55, pan=0):
    x = grid(1.67)
    k = 2 * pi * p * (x + 0.016 * (1 - np.exp(-63 * x)))
    z = (np.sin(k) + 0.49 * np.sin(1.49 * k + 0.11) + 0.25 * np.sin(2.08 * k)) * np.exp(-4.69 * x)
    z += hiss(x, 95, 560) * 0.38 * np.exp(-13 * x) + hiss(x, 940, 5900) * 0.16 * np.exp(-34 * x)
    put(t, z * env(x, 0.002, 0.19), g * (1.04 if 81 < t < 84 else 1.38), pan)


def air(t, d, g, lo, hi, pan=0, attack=0.52, buf=effects):
    x = grid(d)
    z = hiss(x, lo, hi) * env(x, d * attack, d * (1 - attack))
    put(t, z, g, pan, buf)


def boom(t, g):
    drum(t, g * 0.7, 42)
    x = grid(5.4)
    k = 2 * pi * (30 * x + 14 * (1 - np.exp(-1.9 * x)))
    put(
        t,
        env(x, 0.012, 0.45) * (np.sin(k) + 0.44 * np.sin(k * 2)) * np.exp(-1.23 * x),
        0.54 * g,
        0,
        effects,
    )
    for side in [-1, 1]:
        air(t, 4.2, 0.17 * g, 25, 136, side * 0.52, 0.021)
        air(t, 3.7, 0.05 * g, 131, 1570, side * 0.78, 0.004)
        air(t, 4, 0.029 * g, 4390, 13000, side * 0.67, 0.008)


def sweep(t, d, g, pan):
    x = grid(d)
    u = x / d
    ph = 2 * pi * d * (173 * u - 65 * u * u)
    z = (
        hiss(x, 47, 431) * 0.77
        + 0.35 * np.sin(ph)
        + 0.22 * np.sin(ph * 1.505)
        + 0.14 * hiss(x, 900, 6400)
    ) * env(x, d * 0.53, d * 0.47)
    for w in [-1, 1]:
        put(t - d * 0.53, z * (u if w > 0 else 1 - u), g, w * pan, effects)


def wash(t, d, g):
    for side in [-1, 1]:
        air(t, d, g * 0.28, 2900, 12700, side * 0.82, 0.98)
        air(t, d, g, 109, 590, side * 0.5, 0.93)


def melody(at, seq, vel=1, lead="reed", octave=0):
    for start, n, d in seq:
        tone(at + start, n + octave, d + 0.13, 0.167 * vel, lead, -0.13)
        if lead == "horn":
            tone(at + start, n + octave + 12, d + 0.3, 0.087 * vel, "silk", 0.32)
            tone(at + start, n + octave - 12, d + 0.16, 0.09 * vel, "reed", 0.37)


D = [26, 45, 50, 53, 64]
B = [34, 41, 50, 57, 65]
F = [29, 41, 48, 57, 64]
C = [24, 43, 48, 52, 62]
G = [31, 43, 50, 58, 65]
A = [33, 40, 49, 57, 64]
sun = [26, 45, 50, 54, 64]
sky = [31, 43, 50, 59, 66]
sea = [35, 42, 50, 57, 66]
rise = [33, 45, 52, 61, 64]
# An incomplete call, answered only at sunrise.
harmony(0.3, 7, D, 0.48, 0, 0.42)
harmony(7, 4, B, 0.46)
air(0.15, 12, 0.05, 36, 131, -0.12, 0.34)
call = [(0, 69, 1.3), (1.5, 74, 1.0), (2.5, 76, 1.8), (4.5, 77, 1.35), (6.0, 74, 2.0)]
for u, n, d in call:
    tone(1.64 + u, n, 4, 0.084, "bell", 0.31 * math.cos(u))
tone(5.5, 45, 5.1, 0.083, "horn")
wash(8.1, 2.86, 0.066)
harmony(11, 4, D, 0.63, 0, 0.55)
harmony(15, 3, C, 0.59)
harmony(18, 2, A, 0.66, 0.32)
for i, n in enumerate([62, 69, 74, 76, 69, 74, 76, 81, 77, 76, 72, 67, 71, 74, 76, 73, 69, 76]):
    tone(11 + i * 0.5, n, 2.3, 0.086, "bell", 0.43 * math.cos(i * 2.3))
for t in [11.01, 13.23, 16.8, 19.7]:
    drum(t, 0.27, 53)
    drum(t + 0.23, 0.12, 66)
wash(16.8, 3.2, 0.113)
# Flight. Four-beat cells alternate with a three-beat hinge.
for i, chord in enumerate([D, B, F, C, G, B, D, A, D, B, C, G, B, C, A]):
    t = 20 + 2 * i
    g = 0.73 + i * 0.022
    harmony(t, 2, chord, g, 0.57 if i > 3 else 0.19)
    r = chord[0]
    while r < 29:
        r += 12
    for k, n in enumerate([r, r + 12, r + 7, r + 12, r, r + 7, r + 12, r + 7]):
        tone(
            t + k * 0.25 + rng.random() * 0.012,
            n,
            0.32,
            0.147 * g * (1.34 if k in [0, 3, 6] else 0.81),
            "bow",
            -0.28,
        )
        if i >= 4:
            tone(t + k * 0.25, chord[[2, 3, 2, 1, 2, 3, 4, 3][k]] + 12, 0.24, 0.073 * g, "bow", 0.47)
    for k in [0, 3, 6] if i < 5 else [0, 2, 3, 5, 6, 7]:
        drum(
            t + k * 0.25,
            0.15 * g if k else 0.33 * g,
            [52, 88, 84, 61, 91, 116, 74, 105][k],
            0.39 * math.sin(k),
        )
    if i % 4 == 0:
        boom(t, 0.54)
melody(20, [(0, 57, 1.41), (1.5, 62, 1.0), (2.5, 65, 1.4), (4.0, 64, 1.7), (6, 60, 1.42)], 0.97, "horn")
melody(
    28,
    [
        (0, 62, 2.1),
        (2.5, 65, 1.5),
        (4, 69, 2.13),
        (6.5, 64, 1.4),
        (8, 65, 1.9),
        (10, 62, 1.47),
        (11.5, 65, 0.4),
        (12, 67, 2.8),
        (15, 62, 0.9),
        (16, 70, 2.2),
        (18.5, 72, 1.27),
        (20, 73, 2.22),
    ],
    1.12,
    "horn",
)
harmony(50, 1, A, 0.97, 0.9)
wash(46.55, 4.39, 0.108)
for i in range(8):
    drum(50 + i * 0.125, 0.128 + 0.028 * i, 85 - i * 4, (-1) ** i * 0.37)
# Rock passes and the turbine rumble.
for t, d, g, w in [
    (20.34, 1.69, 0.26, -0.86),
    (23.45, 1.59, 0.12, 0.77),
    (28.92, 2, 0.21, -0.92),
    (30.8, 1.15, 0.173, 0.93),
    (32.21, 1.42, 0.16, -0.91),
    (34.32, 0.92, 0.18, 0.72),
    (36.89, 1.11, 0.22, 0.83),
    (40.32, 1.26, 0.19, -0.84),
    (43, 1, 0.19, 0.8),
    (45.56, 1.41, 0.23, -0.94),
    (47.63, 1.22, 0.21, 0.91),
    (49.4, 1.7, 0.16, -0.5),
]:
    sweep(t, d, g, w)
for t, d in [(19.47, 31.64), (58.41, 10.8), (102.1, 7.4)]:
    x = grid(d)
    u = x / d
    ph = 2 * pi * (77 * x + 0.34 * np.sin(x * 4.6) + 1.32 * np.sin(2 * x))
    z = (
        hiss(x, 41, 189) * 0.089
        + hiss(x, 1100, 6400) * 0.012
        + 0.039 * np.sin(ph)
        + 0.011 * np.sin(5.005 * ph)
    )
    put(t, z * env(x, 0.52, 1.16), 0.94, 0.04, effects)

# The dial appears. Slow, high overtone voices against the machinery.
boom(51, 0.92)
harmony(51, 4, B, 1.18, 0.91, 0.88)
harmony(55, 4, C, 0.93, 0.71, 0.81)
melody(51, [(0, 65, 2.6), (3, 62, 0.89), (4, 67, 2.3), (6.5, 64, 1.33)], 1.1, "horn")
for i, n in enumerate([74, 77, 81, 88, 86, 81, 77, 74, 76, 79, 84, 86, 79, 76, 74, 72]):
    tone(51 + i * 0.5, n, 3, 0.075, "bell", 0.57 * math.sin(i))
wash(57.34, 1.64, 0.075)
for t, ch in zip([59, 61, 63, 65], [G, B, D, C]):
    harmony(t, 2, ch, 0.9, 0.58)
    for i in range(12):
        tone(t + i / 6, ch[[1, 3, 2, 3, 4, 3][i % 6]], 0.193, 0.145 if i % 3 == 0 else 0.073, "bow", 0.24)
    for i in (0, 3, 6, 7, 9):
        drum(t + i / 6, 0.27 if not i else 0.14, 64 + i * 6)
for t in [60.72, 64.27, 67.38]:
    sweep(t, 1.66, 0.24, 0.88)
    drum(t, 0.36, 47)
    for f in [49, 61, 73, 76]:
        tone(t, f, 2.0, 0.075, "bell")
harmony(67, 1, A, 0.7)
sweep(68.57, 1.75, 0.154, -0.72)
for i in range(4):
    air(68 + i * 0.087, 0.207, 0.058, 774, 5342, 0.18, 0.06)
drum(68.1, 0.4, 95)
for t, n, d in [
    (68, 81, 3.8),
    (68.24, 86, 4),
    (69.6, 88, 3.4),
    (71, 89, 3.8),
    (73.6, 86, 4.1),
    (76, 81, 4.8),
]:
    tone(t, n, d, 0.12, "bell", -0.28)
for t, ch in zip([68, 71, 74, 77], [D, F, B, A]):
    harmony(t, 3, ch, 0.62 + (t - 68) * 0.047, 0, 0.88)
melody(68, call, 0.74, "reed", -12)
for j in range(23):
    t = 71 + 9.84 * (1 - (1 - j / 23) ** 1.56)
    tone(
        t,
        [50, 57, 62, 65, 69, 74, 77, 81, 86, 89, 93, 97][j // 2],
        0.6,
        0.053 + j * 0.001,
        "pulse",
        0.54 * math.sin(j),
    )
wash(75.3, 5.6, 0.151)
for side in [-1, 1]:
    x = grid(6)
    put(74.97, np.sin(2 * pi * (61 * x + 4 * x * x)) * env(x, 5.8, 0.21), 0.09, side * 0.6, effects)
# Cut the hall tail at contact. Let one low double beat through.
drum(82.29, 0.33, 47)
drum(82.61, 0.144, 66)
tone(82.32, 86, 2.27, 0.051, "bell", 0.12)
wash(83.45, 0.55, 0.068)
# Ignition and the return of the call, now in D major.
anthem = [
    (0, 57, 1.32),
    (1.5, 62, 0.97),
    (2.5, 64, 1.41),
    (4.0, 66, 1.7),
    (6.0, 62, 1.78),
    (8.0, 69, 2.13),
    (10.5, 66, 0.92),
    (11.5, 64, 0.47),
    (12.0, 62, 1.94),
    (14.0, 59, 1.43),
    (15.5, 61, 0.45),
    (16.0, 64, 1.9),
]
melody(84, anthem, 1.61, "horn")
for t, ch in zip(range(84, 102, 2), [sun, sky, sea, sky, sun, rise, sea, sky, rise]):
    harmony(t, 2, ch, 1.23, 0.92, 1.0)
    for i in range(8):
        n = ch[[2, 3, 4, 3, 2, 1, 2, 3][i]] + 12
        tone(t + i / 4, n, 0.42, 0.078, "bow", 0.44)
        if i % 2 == 0:
            tone(t + i / 4, n + 12, 2.6, 0.049, "bell", -0.37)
    for k in (0, 3, 6):
        drum(t + k / 4, 0.32 if k == 0 else 0.18, 54 + k * 5, 0.35 * math.cos(k))
boom(84.12, 1.22)
boom(88.02, 0.73)
boom(94.0, 0.65)
sweep(88.46, 4.7, 0.184, 0.83)
wash(99, 3, 0.128)
for side in [-1, 1]:
    air(84.17, 12.8, 0.114, 33, 157, 0.65 * side, 0.062)
    air(84.24, 10, 0.028, 2000, 9800, 0.84 * side, 0.073)
boom(102, 0.64)
sweep(103.1, 2.74, 0.19, -0.86)
harmony(102, 4, sun, 1.14, 0.81, 1.16)
harmony(106, 4, sky, 0.92, 0.31, 0.91)
harmony(110, 5, [26, 45, 50, 54, 61, 64], 0.8, 0.19, 0.98)
melody(102, [(0, 62, 3.8), (4, 59, 2.76), (7.0, 61, 0.96), (8, 62, 3.94)], 1.28, "horn")
for t, n in [
    (102, 81),
    (104, 78),
    (106, 74),
    (108, 71),
    (109, 73),
    (110, 74),
    (112, 81),
    (113, 86),
    (116, 74),
]:
    tone(t, n, 5, 0.126 if t < 112 else 0.074, "bell", 0.14)


# Concert-hall response. Early side reflections followed by diffuse filtered tails.
def hall(src, width):
    out = np.empty_like(src)
    for ch in range(2):
        x = grid(4.5)
        ir = hiss(x, 175, 6450) * np.exp(-x * 1.63) * np.minimum(1, x * 9)
        ir[:1100] = 0
        ir *= width / np.linalg.norm(ir)
        for j, ms in enumerate((33, 54, 79, 135, 257, 414)):
            ir[round(R * (ms + ch * 8 + 3 * math.sin(j)) * 0.001)] += 0.17 * 0.77**j
        other = src[:, 1 - ch]
        out[:, ch] = oaconvolve(0.71 * src[:, ch] + 0.29 * other, ir)[: len(src)]
    return out


wet = music + hall(music, 0.53) + effects + hall(effects, 0.26)
x = grid(120)
gate = np.interp(
    x, [0, 0.4, 80.83, 81.04, 82.2, 82.28, 118.0, 119.98], [0, 1.0, 1.0, 0.0, 0.0, 1.0, 1.0, 0.0]
)
for ch in range(2):
    wet[:, ch] = filt(wet[:, ch], 27, "highpass", 3) * gate
# Slow stereo-linked gain riding into a gentle final saturator.
rms = np.sqrt(np.mean(wet.reshape(-1, 2400, 2) ** 2, axis=(1, 2)))
shape = np.hanning(25)
shape /= shape.sum()
control = np.convolve(rms, shape, mode="same")
gain = np.interp(x * 20, np.arange(len(control)), 1.23 / (0.69 + control * 1.93))
final = 0.79 * np.tanh(wet * gain[:, None])
write("out/Daybreak.wav", R, (32767 * final).astype("int16"))
print("Stereo peak", abs(final).max(), "RMS", np.mean(final**2) ** 0.5)
