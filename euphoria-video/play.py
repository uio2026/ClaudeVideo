"""Euphoria, an original solo in 3/4. One event list drives the piano, MIDI and film."""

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

# Bass, intermediate step, three voices of each waltz chord and a top extension.
harmony = {
    "A": [33, 40, 45, 49, 52, 59],
    "AE": [32, 40, 44, 49, 52, 59],
    "D": [38, 45, 50, 54, 57, 61],
    "Dm": [38, 45, 50, 53, 57, 60],
    "F": [30, 37, 45, 49, 54, 56],
    "Es": [28, 35, 45, 47, 52, 57],
    "E": [28, 35, 44, 47, 52, 56],
    "C": [37, 44, 49, 52, 56, 59],
    "B": [35, 42, 47, 50, 54, 57],
    "H": [35, 42, 47, 51, 57, 61],
    "X": [37, 44, 47, 53, 56, 61],
    "Z": [30, 37, 47, 49, 54, 59],
    "Y": [30, 37, 46, 49, 54, 58],
    "T": [35, 42, 47, 51, 54, 61],
    "Ti": [34, 42, 46, 51, 54, 61],
    "Q": [40, 47, 52, 56, 59, 63],
    "Qm": [40, 47, 52, 55, 59, 62],
    "G": [32, 39, 47, 51, 56, 58],
    "J": [39, 46, 51, 54, 58, 61],
    "K": [37, 44, 49, 52, 56, 59],
}


def pitch(s):
    return (int(s[-1]) + 1) * 12 + "C D EF G A B".index(s[0]) + s.count("#")


def compose():
    rand = random.Random(113)
    bars = []
    sections = []
    events = []
    pedal = []
    start = 1.32
    for line in Path("waltz.txt").read_text(encoding="utf-8-sig").splitlines():
        if not line or line.startswith("#"):
            continue
        if line.startswith("["):
            sections.append((start, line[1:-1]))
            scene = len(sections) - 1
            continue
        bpm, v, ch, *phrase = line.split()
        j = len(bars)
        bars.append(start)
        dur = 180 / int(bpm)
        v = int(v)

        # The second beat leans forward, the third hangs back.
        def when(u):
            return start + dur * np.interp(
                u, [0, 1, 2, 3, 4, 5, 6], [0, 0.161, 0.308, 0.491, 0.674, 0.843, 1]
            )

        def play(hand, u, notes, level, length, roll=0.008):
            onset = (
                when(u) + rand.uniform(-0.005, 0.005) + (0.013 + 0.006 * math.sin(j * 1.7) if hand else 0)
            )
            stop = when(min(6, u + length)) - 0.017
            for q, k in enumerate(notes):
                vel = level + rand.gauss(0, 1.5) - (len(notes) - 1 - q) * 4
                t = onset + q * roll
                events.append([t, max(t + 0.052, stop), k, max(27, min(110, round(vel))), hand])

        u = 0
        for slot in phrase:
            name, _, span = slot.partition(":")
            l = float(span or 1)
            if name != "-":
                notes = list(map(pitch, name.split(",")))
                accent = (3 if u == 0 else (-5 if l <= 0.5 else 0)) + 2 * math.sin(u * 0.91)
                play(
                    1,
                    u,
                    notes,
                    v + accent,
                    l * (0.93 if l < 2 else 0.88),
                    0.026 if len(notes) >= 3 and u == 0 else 0.008,
                )
            u += l
        assert u == 6, (j + 1, line, u)
        c = harmony[ch]

        def bass(u, ids, accent, l=1):
            play(0, u, [c[i] for i in ids], v + accent, l)

        if j == 91:
            play(0, 0, [23, 35], 77, 1.45, 0.024)
            play(0, 2, [47, 51, 54], 48, 2.6, 0.055)
        elif j in [39, 51, 67, 88, 90]:
            bass(0, [0, 1], -6, 1.55)
            bass(2, [2, 3, 4], -13, 1.64)
        elif scene == 0 or scene == 4:
            bass(0, [0], -5, 1.55)
            bass(2, [2, 3], -10, 1.5)
            if j % 2 == 0:
                bass(4, [4], -15, 1.4)
        elif scene == 1 or scene == 6 or 84 <= j <= 87:
            if scene >= 6 or j in [16, 20]:
                play(0, 0, [c[0] - 12, c[0]] if c[0] >= 35 else [c[0], c[0] + 12], v - 8, 1.26, 0.012)
            else:
                bass(0, [0], -6, 1.18)
            bass(2, [2, 3, 4], -13, 1.05)
            bass(4, [3, 4] if j % 2 else [2, 3, 4], -17, 0.99)
            if j in [15, 23, 75, 79, 83]:
                bass(5, [1], -14, 0.72)
        elif scene == 2:
            for q, idx in enumerate([0, 1, 2, 3, 4, 3] if j % 2 == 0 else [0, 1, 3, 4, 3, 2]):
                bass(q, [idx], [-5, -17, -12, -15, -12, -17][q], 0.97)
        elif scene == 5:
            bass(0, [0], -5, 1.54)
            for q, ids in enumerate([[2, 3], [4], [2, 3], [4]]):
                bass(q + 2, ids, -12 if q % 2 == 0 else -15, 0.94)
        else:
            for q, idx in enumerate([0, 1, 2, 4, 3, 2]):
                bass(q, [idx], [-5, -13, -12, -14, -15, -17][q], 1.0)
        pedal.extend([(start + 0.058, 108), (start + dur + (0.006 if j < 91 else 0.8), 0)])
        if scene in (2, 6) and j % 4 == 3:
            pedal.extend([(when(3) + 0.006, 0), (when(3) + 0.065, 100)])
        start += dur
    assert len(bars) == 92
    pedal.sort()
    events.sort()
    last = {}
    for event in events:
        a, b, p, vel, h = event
        if p in last:
            last[p][1] = min(last[p][1], a - 0.032)
        last[p] = event
    assert all(b > a + 0.03 for a, b, p, v, h in events)
    return dict(
        notes=events, sections=sections, bars=bars + [start], pedal=pedal, duration=round(start + 6.8, 3)
    )


def midi(score):
    # 1920 ticks per second, preserving the performed rubato.
    f = mido.MidiFile(ticks_per_beat=960)
    tr = mido.MidiTrack()
    f.tracks.append(tr)
    tr.append(mido.MetaMessage("track_name", name="Euphoria - Codex"))
    tr.append(mido.MetaMessage("time_signature", numerator=3, denominator=4))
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
    f.save("out/Euphoria.mid")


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
        release = (
            next(t for t in changes if t > b)
            if max((x for x in score["pedal"] if x[0] <= b), default=(0, 0))[1]
            else b
        )
        layer = 1 + sum(v > k for k in (26, 34, 36, 43, 46, 50, 56, 64, 72, 80, 88, 96, 104, 112, 120))
        y = voice(p, layer)
        # Lower strings take longer to stop. The upper register has no dampers.
        decay = 1.08 if p > 88 else 0.115 + 0.19 * max(0, 1 - (p - 29) / 60)
        length = min(len(y), int(SR * (release - a + 5 * decay)), len(out) - int(a * SR))
        z = np.arange(length, dtype="f") / SR
        env = np.exp(-np.maximum(0, z - (release - a)) / decay)
        env *= ((v / 76) ** 0.92) * (0.81 if h == 0 else 1.0)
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
        ir *= np.exp(-x * 2.67) * np.minimum(1, x / 0.079)
        ir *= 0.231 / np.linalg.norm(ir)
        for dt in [0.023, 0.042, 0.061, 0.087, 0.109]:
            ir[int(SR * (dt + rng.uniform(-0.006, 0.006)))] += 0.085
        wet[:, ch] += fftconvolve(0.69 * out[:, ch] + 0.31 * out[:, 1 - ch], ir.astype("f"))[: len(out)]
    wet = sosfilt(butter(2, 27, btype="highpass", fs=SR, output="sos"), wet, axis=0)
    wet *= 0.97 / np.max(abs(wet))
    wet = np.tanh(wet * 1.71) * 0.942
    wet[-2 * SR :] *= np.linspace(1, 0, 2 * SR)[:, None]
    wavfile.write("out/Euphoria.wav", SR, np.round(wet * 32767).astype("int16"))


if __name__ == "__main__":
    score = compose()
    print(len(score["notes"]), score["duration"], score["sections"], flush=True)
    Path("build/performance.json").write_text(json.dumps(score), encoding="utf8")
    midi(score)
    master(score)
