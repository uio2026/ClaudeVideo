"""Compose an original, changing underscore score for this video's timeline."""
import json
import math
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
BPM = 96
beat = 60 / BPM
bar = beat * 4

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    timeline = json.load(f)
duration = timeline["duration"]
count = int(math.ceil(duration * SR))
left = np.zeros(count, dtype=np.float32)
right = np.zeros(count, dtype=np.float32)
rng = np.random.default_rng(2909)

# C, G, A minor, and F centers with bright extensions for a curious, forward feel.
progressions = [
    (130.81, 164.81, 196.00, 261.63),
    (98.00, 123.47, 146.83, 196.00),
    (110.00, 130.81, 164.81, 220.00),
    (87.31, 110.00, 130.81, 174.61),
    (130.81, 164.81, 196.00, 261.63),
    (146.83, 174.61, 220.00, 293.66),
]


def add(start, length, freq, amp, kind="pluck", pan=0.0):
    a = max(0, int(start * SR))
    b = min(count, a + int(length * SR))
    if b <= a:
        return
    t = np.arange(b - a, dtype=np.float32) / SR
    fade_in = np.minimum(1.0, t / (0.008 if kind in ("kick", "snare", "hat") else 0.025))

    if kind == "pad":
        env = np.minimum(1.0, t / 0.6) * np.minimum(1.0, (length - t) / 0.7)
        wave_data = np.sin(2 * np.pi * freq * t) + 0.32 * np.sin(2 * np.pi * freq * 2.005 * t)
    elif kind == "bass":
        env = fade_in * np.exp(-t * 2.2)
        wave_data = np.sin(2 * np.pi * freq * t) + 0.14 * np.sin(2 * np.pi * freq * 2.0 * t)
    elif kind == "kick":
        env = fade_in * np.exp(-t * 18)
        phase = 2 * np.pi * (freq * t + 24 * (1 - np.exp(-t * 25)) / 25)
        wave_data = np.sin(phase)
    elif kind == "snare":
        env = fade_in * np.exp(-t * 27)
        noise = rng.standard_normal(len(t)).astype(np.float32)
        wave_data = 0.75 * noise + 0.25 * np.sin(2 * np.pi * 190 * t)
    elif kind == "hat":
        env = fade_in * np.exp(-t * 68)
        wave_data = rng.standard_normal(len(t)).astype(np.float32)
    else:
        env = fade_in * np.exp(-t * 5.2)
        wave_data = (
            np.sin(2 * np.pi * freq * t)
            + 0.22 * np.sin(2 * np.pi * freq * 2.01 * t)
            + 0.08 * np.sin(2 * np.pi * freq * 3.02 * t)
        )

    signal = (amp * env * wave_data).astype(np.float32)
    pan = max(-1.0, min(1.0, pan))
    left_gain = math.sqrt((1 - pan) / 2)
    right_gain = math.sqrt((1 + pan) / 2)
    left[a:b] += signal * left_gain
    right[a:b] += signal * right_gain


for bar_index, start in enumerate(np.arange(0, duration, bar)):
    progress = start / max(duration, 1e-6)
    chord = progressions[(bar_index // 8) % len(progressions)]

    # A gentle opening, a quieter budgeting section, then a brighter editing lift.
    energy = 0.47 + 0.11 * math.sin(math.pi * progress)
    if 0.34 <= progress < 0.51:
        energy *= 0.78
    if 0.67 <= progress < 0.87:
        energy *= 1.16
    if progress > 0.92:
        energy *= 0.82

    for note in (chord[0], chord[2], chord[3]):
        add(start, bar * 1.05, note, 0.017 * energy, "pad", pan=-0.12)
    add(start, beat * 3.7, chord[0] / 2, 0.075 * energy, "bass", pan=0.08)

    # A small, changing melodic answer keeps the underscore from looping as one block.
    motif = (chord[3] * 2, chord[2] * 2, chord[1] * 2, chord[3] * 2)
    for step in range(8):
        note = motif[(step + bar_index // 4) % len(motif)]
        offset = (step * beat / 2) + (beat * 0.12 if step % 4 == 3 else 0)
        add(start + offset, beat * 0.33, note, 0.021 * energy, "pluck", pan=0.35 if step % 2 else -0.25)

    if not (0.34 <= progress < 0.51):
        for pulse in (0, 2):
            add(start + pulse * beat, 0.20, 52, 0.038 * energy, "kick")
        for pulse in (1, 3):
            add(start + pulse * beat, 0.16, 180, 0.013 * energy, "snare", pan=0.08)
        for step in range(8):
            add(start + step * beat / 2, 0.045, 7200, 0.0045 * energy, "hat", pan=0.18 if step % 2 else -0.18)

fade = min(int(2.8 * SR), count)
if fade:
    ramp = np.linspace(0, 1, fade, dtype=np.float32)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
gain = min(0.82 / peak, 3.5)
stereo = np.column_stack((left * gain, right * gain))
pcm = np.clip(stereo * 32767, -32768, 32767).astype("<i2")
os.makedirs(BUILD, exist_ok=True)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(SR)
    out.writeframes(pcm.tobytes())
print(f"original score -> build/music.wav ({duration:.1f}s, {BPM} BPM)")
