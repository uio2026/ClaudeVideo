"""Meridian, an original solo in 6/8. One event list drives the piano, MIDI and film."""

import json
import math
import os
import random
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

os.chdir(Path(__file__).resolve().parent)
sys.path.insert(0, "build/lib")
import mido

SR = 44100
Path("build").mkdir(exist_ok=True)
Path("out").mkdir(exist_ok=True)
# bass, open fifth (or inversion), octave, inner voice, fifth, colour tone
chords = {
    "dm": [38, 45, 50, 53, 57, 64],
    "bb": [34, 41, 46, 50, 53, 57],
    "fA": [33, 41, 45, 48, 53, 57],
    "cs": [36, 43, 48, 50, 55, 58],
    "gm": [31, 38, 43, 46, 50, 57],
    "dmF": [41, 45, 50, 53, 57, 62],
    "e7b": [28, 34, 40, 46, 50, 55],
    "a7": [33, 40, 45, 49, 52, 55],
    "f": [29, 36, 41, 45, 48, 55],
    "cE": [40, 43, 48, 52, 55, 60],
    "d": [38, 45, 50, 54, 57, 64],
    "eb": [39, 46, 51, 55, 58, 62],
    "dF": [30, 38, 42, 45, 50, 57],
    "bm": [35, 42, 47, 50, 54, 61],
    "g": [31, 38, 43, 47, 50, 57],
    "em": [28, 35, 40, 43, 47, 54],
    "as": [33, 40, 45, 50, 52, 57],
    "cc": [36, 43, 48, 52, 55, 60],
}


def pitch(s):
    return (1 + int(s[-1])) * 12 + "C D EF G A B".index(s[0]) + s.count("#") - s.count("b")


def compose():
    events = []
    starts = []
    titles = []
    pedal = []
    rng = random.Random(281)
    start = 1.55
    for line in Path("meridian.txt").read_text(encoding="utf-8-sig").splitlines():
        if not line or line[0] == "#":
            continue
        if line.startswith("["):
            section = len(titles)
            titles.append((start, line[1:-1]))
            continue
        bpm, v, key, *notes = line.split()
        bar = len(starts)
        starts.append(start)
        v = int(v)
        dur = 120 / int(bpm)

        # Fractional delays at the two points of repose within each bar.
        def at(i):
            return start + dur * (
                i / 6 + 0.004 * math.sin(math.pi * i / 3) + 0.003 * math.sin(math.pi * i)
            )

        def add(hand, i, p, vol, length):
            when = at(i) + rng.uniform(-0.008, 0.008)
            if hand:
                when += 0.016 + 0.009 * math.sin(bar)
            stop = at(i + length) - 0.03
            if type(p) == int:
                p = [p]
            for j, k in enumerate(p):
                a = when + j * (0.023 if len(p) > 2 and i == 0 else 0.009)
                vel = round(vol + rng.gauss(0, 1.65) - (len(p) - 1 - j) * 5)
                events.append([a, max(stop, a + 0.068), k, max(26, min(112, vel)), hand])

        i = 0
        for token in notes:
            n, _, amount = token.partition(":")
            length = float(amount or 1)
            if n != "-":
                add(
                    1,
                    i,
                    [pitch(s) for s in n.split(",")],
                    v + (3 if i in [0, 3] else -2) + 2 * math.sin(i * 0.9),
                    length * 0.94,
                )
            i += length
        assert i == 6, (bar + 1, i)
        c = chords[key]
        # The accompaniment evolves from separated drops through a rolling surf
        # of sixteenths, to the low octave bells at the height of the piece.
        if bar == 67:
            add(0, 0, [38, 45, 50], 39, 4.4)
            add(1, 4.0, [69, 76, 81], 34, 1.68)
        elif section in [0, 8]:
            add(0, 0, c[0], v - 6, 1.82)
            add(0, 1.5, c[1], v - 13, 1.3)
            add(0, 3, [c[2], c[3]], v - 12, 1.7)
            if bar % 2 == 0:
                add(0, 5, c[1], v - 16, 0.85)
        elif section == 2:
            add(0, 0, [c[0], c[2]], v - 8, 1.4)
            add(0, 1.5, c[1], v - 17, 0.78)
            add(0, 2.5, c[2], v - 12, 0.45)
            add(0, 3, [c[2], c[4]], v - 9, 1.24)
            add(0, 4.5, c[3], v - 14, 0.42)
            add(0, 5, c[1], v - 18, 0.84)
        elif section == 4:
            for z, j in enumerate([0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 1]):
                add(0, z * 0.5, c[j], v - 17 + (9 if z % 6 == 0 else 0), 0.57)
        elif section == 5:
            add(0, 0, [c[0] - 12, c[0]] if c[0] >= 33 else [c[0], c[0] + 12], v - 3, 0.91)
            for z, j in [(1, 1), (1.5, 2), (2, 3), (2.5, 4), (4, 3), (4.5, 2), (5, 1)]:
                add(0, z, c[j], v - 15, 0.52)
            add(0, 3, [c[1], c[4]], v - 10, 0.91)
        elif section == 6:
            add(0, 0, c[0], v - 6, 1.25)
            add(0, 1.5, [c[2], c[3]], v - 14, 0.71)
            add(0, 3, c[1], v - 8, 1.23)
            add(0, 4.5, [c[2], c[4]], v - 14, 0.63)
        else:
            pattern = [0, 1, 2, 3, 4, 1] if bar % 2 == 0 else [0, 1, 3, 4, 3, 2]
            for z, j in enumerate(pattern):
                add(0, z, c[j], v - 16 + [9, 0, 3, 5, 0, -3][z], 1.03)
        pedal.extend(
            [(start + 0.063, 108), (start + dur + 0.011 if bar != 67 else start + dur + 2.78, 0)]
        )
        if section in [4, 5, 6] or key == "as":
            pedal.extend([(at(3) + 0.009, 0), (at(3) + 0.091, 107)])
        start += dur
    pedal.sort()
    events.sort()
    last = {}
    for a in events:
        st, off, p, vel, h = a
        if p in last:
            last[p][1] = min(last[p][1], st - 0.046)
        last[p] = a
    assert min(a[1] - a[0] for a in events) > 0.036
    return dict(
        notes=events, sections=titles, bars=starts + [start], pedal=pedal, duration=round(start + 6.5, 3)
    )


def midi(score):
    # 1920 ticks per second, preserving the performed rubato.
    f = mido.MidiFile(ticks_per_beat=960)
    tr = mido.MidiTrack()
    f.tracks.append(tr)
    tr.append(mido.MetaMessage("track_name", name="Meridian - Codex"))
    tr.append(mido.MetaMessage("time_signature", numerator=6, denominator=8))
    tr.append(mido.MetaMessage("set_tempo", tempo=500000))
    messages = [(t, mido.MetaMessage("marker", text=name)) for t, name in score["sections"]]
    for t, x in score["pedal"]:
        messages.append((t, mido.Message("control_change", control=64, value=x)))
    for a, b, p, v, h in score["notes"]:
        messages.extend(
            [
                (a, mido.Message("note_on", note=p, velocity=v)),
                (b, mido.Message("note_off", note=p, velocity=0)),
            ]
        )
    last = 0
    for t, msg in sorted(messages, key=lambda a: a[0]):
        z = round(1920 * t)
        tr.append(msg.copy(time=z - last))
        last = z
    f.save("out/Meridian.mid")


@lru_cache(48)
def voice(p, layer):
    base = round(p / 3) * 3
    name = ["C", "D#", "F#", "A"][(base % 12) // 3] + str(base // 12 - 1)
    rate, y = wavfile.read("assets/piano/" + name + "v" + str(layer) + ".wav")
    assert rate == SR
    y = y[: SR * 11].astype("f") / 32768
    use = np.max(abs(y), axis=1) > 0.002
    onset = max(0, int(use.argmax()) - int(0.003 * SR))
    y = y[onset:]
    if base == p:
        return y
    x = np.arange(0, len(y) - 1, 2 ** ((p - base) / 12))
    j = x.astype(int)
    return y[j] + (y[j + 1] - y[j]) * ((x - j)[:, None].astype("f"))


def master(score):
    out = np.zeros((round(score["duration"] * SR), 2), "f")
    changes = [a for a, x in score["pedal"] if not x]
    for a, b, p, v, h in score["notes"]:
        release = next(t for t in changes if t > b)
        layer = 1 + sum(v > k for k in (26, 34, 36, 43, 46, 50, 56, 64, 72, 80, 88, 96, 104, 112, 120))
        y = voice(p, layer)
        # Lower strings take longer to stop. The upper register has no dampers.
        decay = 1.08 if p > 88 else 0.115 + 0.19 * max(0, 1 - (p - 29) / 60)
        length = min(len(y), int(SR * (release - a + 5 * decay)), len(out) - int(a * SR))
        z = np.arange(length, dtype="f") / SR
        env = np.exp(-np.maximum(0, z - (release - a)) / decay)
        env *= ((v / 76) ** 0.92) * (0.85 if h == 0 else 1.0)
        env[-500:] *= np.linspace(1, 0, 500)
        out[int(a * SR) : int(a * SR) + length] += y[:length] * env[:, None]
    # Early reflections and a diffuse, darker concert room decay.
    rng = np.random.default_rng(342)
    wet = out.copy()
    for ch in [0, 1]:
        x = np.arange(SR * 3) / SR
        ir = sosfilt(
            butter(2, [180, 7100], btype="bandpass", fs=SR, output="sos"), rng.normal(size=len(x))
        )
        ir *= np.exp(-x * 3.16) * np.minimum(1, x / 0.079)
        ir *= 0.185 / np.linalg.norm(ir)
        for dt in [0.023, 0.042, 0.061, 0.087, 0.109]:
            ir[int(SR * (dt + rng.uniform(-0.006, 0.006)))] += 0.085
        wet[:, ch] += fftconvolve(0.69 * out[:, ch] + 0.31 * out[:, 1 - ch], ir.astype("f"))[: len(out)]
    wet = sosfilt(butter(2, 27, btype="highpass", fs=SR, output="sos"), wet, axis=0)
    wet *= 0.97 / np.max(abs(wet))
    wet = np.tanh(wet * 1.71) * 0.942
    wet[-2 * SR :] *= np.linspace(1, 0, 2 * SR)[:, None]
    wavfile.write("out/Meridian.wav", SR, np.round(wet * 32767).astype("int16"))


if __name__ == "__main__":
    score = compose()
    print(len(score["notes"]), score["duration"], score["sections"], flush=True)
    Path("build/performance.json").write_text(json.dumps(score), encoding="utf8")
    midi(score)
    master(score)
