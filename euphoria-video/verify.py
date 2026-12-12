"""Check the delivered files against the performance used by the renderer."""

import json
import subprocess
import wave

import numpy as np
from PIL import Image, JpegImagePlugin

from piano import Geometry, camera, vec
from play import SR, compose, mido
from render import FPS, duration, frames, music, times


def verify_performance():
    assert json.loads(json.dumps(compose())) == music
    mid = mido.MidiFile("out/Euphoria.mid")
    heard = []
    t = 0
    for msg in mid:
        t += msg.time
        if msg.type == "note_on":
            heard.append((t, msg.note, msg.velocity))
    assert len(heard) == len(music["notes"])
    model = Geometry()
    model.populate()
    for (a, b, k, v, hand), (start, pitch, velocity) in zip(music["notes"], heard):
        assert (pitch, velocity) == (k, v) and abs(a - start) < 0.0003
        held = [n for x, y, n, _, h in music["notes"] if x <= a < y and hand == h]
        assert max(held) - min(held) <= 12
        # Project the played key into the frame nearest its attack.
        t = round(a * FPS) / FPS
        i = max(0, np.searchsorted(times, t, side="right") - 1)
        _, m = camera(
            t,
            np.interp(t, music["bars"], np.arange(len(music["bars"]))),
            i,
            (t - times[i]) / (times[i + 1] - times[i]),
        )
        p = m @ vec(model.xs[k - 21], 0, 2 if k % 12 in [1, 3, 6, 8, 10] else 4.8, 1)
        assert max(abs(p[0] / p[3]), abs(p[1] / p[3])) < 0.99, (t, k, p)
    with wave.open("out/Euphoria.wav", "rb") as wav:
        assert (
            wav.getnframes() == round(duration * SR)
            and wav.getnchannels() == 2
            and wav.getframerate() == SR
        )
    print(len(heard), "attacks checked against MIDI and camera")


def verify_exports():
    for file, w, h in [("out/Euphoria.mp4", 1920, 1080), ("out/Euphoria-compact.mp4", 1920, 1080)]:
        streams = json.loads(
            subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", file])
        )["streams"]
        video, audio = streams
        assert video["codec_name"] == "h264" and (video["width"], video["height"]) == (w, h)
        assert video["avg_frame_rate"] == f"{FPS}/1" and int(video["nb_frames"]) == frames
        assert audio["codec_name"] == "aac" and audio["channels"] == 2
        for s in streams:
            assert abs(float(s["duration"]) - duration) < 0.03
        print(file, video["nb_frames"], "frames,", audio["duration"], "seconds of stereo sound")
    for f, size in [("cover.jpg", (1920, 1080)), ("cover-vertical.jpg", (1080, 1920))]:
        with Image.open(f) as im:
            assert im.size == size and JpegImagePlugin.get_sampling(im) == 0


if __name__ == "__main__":
    verify_performance()
    verify_exports()
