"""Compose an original, slowly unfolding documentary score on the narration timeline."""
import json, math, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
BPM = 78

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    timeline = json.load(f)
duration = timeline["duration"]
count = int(math.ceil(duration * SR))
left = np.zeros(count, dtype=np.float32)
right = np.zeros(count, dtype=np.float32)
beat = 60 / BPM
bar = beat * 4
progressions = [
    (146.83, 174.61, 220.00, 261.63),  # Dm, Bb, F, C
    (196.00, 146.83, 220.00, 146.83),  # Gm, Dm, A, Dm
    (174.61, 220.00, 261.63, 146.83),  # Bb, F, C, Dm
    (196.00, 174.61, 146.83, 130.81),  # Gm, Bb, Dm, C
]

def add(start, length, freq, amp, voice="soft", pan=0.0):
    a = max(0, int(start * SR)); b = min(count, a + int(length * SR))
    if b <= a: return
    t = np.arange(b - a, dtype=np.float32) / SR
    if voice == "pad":
        env = np.minimum(1.0, t / 0.7) * np.minimum(1.0, (length - t) / 0.9)
        wave_data = np.sin(2 * np.pi * freq * t) + .22 * np.sin(2 * np.pi * freq * 2.003 * t)
    elif voice == "bass":
        env = np.minimum(1.0, t / 0.035) * np.exp(-t * 1.3)
        wave_data = np.sin(2 * np.pi * freq * t) + .08 * np.sin(2 * np.pi * freq * 2 * t)
    else:
        env = np.minimum(1.0, t / 0.012) * np.exp(-t * 3.0)
        wave_data = np.sin(2 * np.pi * freq * t) + .16 * np.sin(2 * np.pi * freq * 2 * t)
    signal = (amp * env * wave_data).astype(np.float32)
    left[a:b] += signal * math.sqrt((1 - pan) / 2)
    right[a:b] += signal * math.sqrt((1 + pan) / 2)

for bn, start in enumerate(np.arange(0, duration, bar)):
    section = min(3, int((start / max(duration, 1)) * 4))
    chord = progressions[section]
    energy = .62 if start < duration * .82 else .78
    for note in chord[:3]: add(start, bar * 1.08, note, .022 * energy, "pad", pan=.12)
    add(start, beat * 3.8, chord[0] / 2, .055 * energy, "bass", pan=-.08)
    # A restrained arpeggio gives the score a forward pulse without competing with speech.
    for step in range(8):
        idx = (step + bn) % 3
        add(start + step * beat / 2, beat * .34, chord[idx] * 2, .013 * energy,
            "soft", pan=(-.28 if step % 2 == 0 else .28))
    if bn % 2 == 0:
        add(start + beat * 2, beat * 1.7, chord[1] * 1.5, .008 * energy, "pad", pan=.22)

fade = min(int(3.2 * SR), count)
left[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
right[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
gain = min(.82 / peak, 5.0)
stereo = np.column_stack((left * gain, right * gain))
pcm = np.clip(stereo * 32767, -32768, 32767).astype("<i2")
os.makedirs(BUILD, exist_ok=True)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as out:
    out.setnchannels(2); out.setsampwidth(2); out.setframerate(SR); out.writeframes(pcm.tobytes())
print(f"original history score -> build/music.wav ({duration:.1f}s)")
