"""Compose a simple, original underscore score on the narration timeline."""
import json, math, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
BPM = 84

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    timeline = json.load(f)
duration = timeline["duration"]
count = int(math.ceil(duration * SR))
left = np.zeros(count, dtype=np.float32)
right = np.zeros(count, dtype=np.float32)
beat = 60 / BPM
bar = beat * 4
progressions = [
    (146.83, 220.00, 293.66, 369.99),
    (116.54, 174.61, 233.08, 293.66),
    (174.61, 220.00, 261.63, 349.23),
    (130.81, 196.00, 261.63, 329.63),
]

def add(start, length, freq, amp, kind="soft"):
    a = max(0, int(start * SR))
    b = min(count, a + int(length * SR))
    if b <= a:
        return
    t = np.arange(b - a, dtype=np.float32) / SR
    if kind == "pad":
        env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (length - t) / 0.65)
        wave_data = np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(2 * np.pi * freq * 2.01 * t)
    elif kind == "bass":
        env = np.minimum(1.0, t / 0.02) * np.exp(-t * 1.5)
        wave_data = np.sin(2 * np.pi * freq * t)
    else:
        env = np.minimum(1.0, t / 0.008) * np.exp(-t * 4.2)
        wave_data = np.sin(2 * np.pi * freq * t) + 0.16 * np.sin(2 * np.pi * freq * 2 * t)
    signal = (amp * env * wave_data).astype(np.float32)
    left[a:b] += signal
    right[a:b] += signal * (0.94 if int(start / bar) % 2 else 1.0)

for bn, start in enumerate(np.arange(0, duration, bar)):
    chord = progressions[(bn // 4) % len(progressions)]
    energy = 0.72 if start > duration * 0.82 else 0.52
    for freq in chord[:3]:
        add(start, bar * 1.04, freq, 0.020 * energy, "pad")
    add(start, beat * 3.7, chord[0] / 2, 0.075 * energy, "bass")
    for step in range(8):
        idx = (step + bn) % len(chord)
        add(start + step * beat / 2, beat * 0.40, chord[idx], 0.030 * energy)
    for pulse in (0, 2):
        add(start + pulse * beat, 0.20, 54.0, 0.05 * energy, "bass")
    for pulse in (1, 3):
        add(start + pulse * beat, 0.055, 2200 + 300 * (bn % 3), 0.009 * energy)

fade = int(2.5 * SR)
left[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
right[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
gain = min(0.85 / peak, 4.0)
stereo = np.column_stack((left * gain, right * gain))
pcm = np.clip(stereo * 32767, -32768, 32767).astype("<i2")
os.makedirs(BUILD, exist_ok=True)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(SR)
    out.writeframes(pcm.tobytes())
print(f"original score -> build/music.wav ({duration:.1f}s)")
