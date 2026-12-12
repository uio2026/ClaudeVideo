"""A quiet score built around a rising sixth and the sound of moving water."""

import json
import os
from math import pi
from pathlib import Path

import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt

os.chdir(Path(__file__).resolve().parent)
sr = 24000
story = json.loads(Path("build/timeline.json").read_text(encoding="utf8"))
rng = np.random.default_rng(165)
out = np.zeros((round(story["duration"] * sr), 2), dtype="f")


def add(t, y, pan):
    a = round(t * sr)
    b = min(len(out), a + len(y))
    if b <= a:
        return
    out[a:b] += y[: b - a, None] * np.sqrt([0.5 - 0.5 * pan, 0.5 + 0.5 * pan])


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def pad(t, dur, notes, amp):
    a = np.arange(round(dur * sr), dtype="f") / sr
    e = np.sin(pi * a / dur) ** 1.52
    for j, n in enumerate(notes):
        p = 2 * pi * hz(n) * a + 0.29 * np.sin(2.4 * a + j)
        y = np.sin(p) + 0.54 * np.sin(p * 1.0031) + 0.17 * np.sin(p * 2.001) + 0.07 * np.sin(p * 3.01)
        add(t, y * e * amp / (1 + j * 0.28), [-0.15, 0.43, -0.57, 0.33][j])


def pluck(t, k, amp, pan):
    a = np.arange(sr * 6, dtype="f") / sr
    phase = a * 2 * pi * hz(k)
    y = (
        np.sin(phase)
        + 0.31 * np.sin(phase * 2.003) * np.exp(-a * 2.1)
        + 0.069 * np.sin(phase * 3.98) * np.exp(-a * 0.99)
    )
    y *= amp * (1 - np.exp(-a * 47)) * np.exp(-a * 1.17)
    for j in range(4):
        add(t + 0.285 * j, y * (0.32**j), pan * (-1) ** j)


def wave(t, dur, lo, hi, amp):
    a = np.arange(round(sr * dur), dtype="f") / sr
    for channel in (-1, 1):
        y = sosfilt(
            butter(2, [lo, hi], btype="bandpass", fs=sr, output="sos"), rng.standard_normal(len(a))
        )
        add(t, y / y.std() * amp * np.sin(pi * a / dur) ** 2, 0.69 * channel)


chords = [
    [38, 45, 52, 53],
    [34, 41, 50, 57],
    [41, 48, 55, 57],
    [36, 43, 50, 52],
    [31, 43, 50, 58],
    [33, 45, 52, 55],
]
for i, sc in enumerate(story["scenes"]):
    t = sc["start"]
    dur = sc["end"] - t
    key = sc["id"]
    dark = key in ["a6", "extinction", "a3"]
    ocean = key in ["0.0", "a7", "a9", "a4", "a1", "7.0", "a0"]
    j = [0, 1, 2, 3, 4, 0, 1, 3][i % 8]
    if dark:
        j = 5
    if key == "a7":
        j = 2
    if ocean:
        wave(t, dur, 102, 980, 0.005)
    if dark:
        wave(t, dur, 35, 117, 0.009)
    if key in ["a6", "a3"]:
        wave(t, 4.9, 42, 126, 0.031)
    dur2 = dur / 2
    for b in range(2):
        n = chords[j if b == 0 or dark or key == "a7" else (j + 2) % 5]
        at = t + b * dur2
        pad(max(0, at - 2.1), dur2 + 4.7, n, 0.013 if not dark else 0.016)
        if not dark and (b == 0 or i % 3 == 0):
            for k, note in enumerate([n[1] + 12, n[3] + 12, n[2] + 12, n[0] + 24][: 2 + i % 3]):
                pluck(
                    at + 0.35 + k * (1.09 if i % 2 else 1.46),
                    note,
                    0.027 / (k + 1) ** 0.42,
                    (-1) ** k * 0.38,
                )
    if i == 0 or sc["chapter"] != story["scenes"][i - 1]["chapter"] or key == "a7":
        for dt, k in zip([0, 0.79, 2.03, 3.6], [57, 65, 64, 60]):
            pluck(t + 0.04 + dt, k, 0.038 if i else 0.065, 0.15)
for i, k in enumerate([53, 60, 69, 72]):
    pluck(story["duration"] - 6.7 + i * 0.61, k, 0.061, 0.36 * (-1) ** i)
out[-sr * 4 :] *= np.linspace(1, 0, sr * 4)[:, None]
write("build/score.wav", sr, (np.clip(out, -1, 1) * 32767).astype("int16"))
