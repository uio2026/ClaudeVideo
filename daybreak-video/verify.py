"""Check both encodes, including PTS continuity, plus the mix, Blender projects and cover prints."""

import json
import os
import subprocess as sp
import wave
from pathlib import Path

from PIL import Image, JpegImagePlugin

os.chdir(Path(__file__).resolve().parent)
for f in ["out/Daybreak.mp4", "out/Daybreak-compact.mp4"]:
    probe = json.loads(sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", f]))
    v, a = probe["streams"]
    assert (v["width"], v["height"], v["avg_frame_rate"], v["pix_fmt"], v["nb_frames"]) == (
        1920,
        1080,
        "24/1",
        "yuv420p",
        "2880",
    )
    assert (a["sample_rate"], a["channels"], a["codec_name"]) == ("48000", 2, "aac")
    for stream in (v, a):
        assert abs(float(stream["duration"]) - 120) < 0.025
        assert abs(float(stream["start_time"])) < 0.002
    stamps = sp.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v",
            "-show_entries",
            "packet=pts_time",
            "-of",
            "csv=p=0",
            f,
        ]
    )
    pts = sorted(map(float, stamps.splitlines()))
    assert len(pts) == 2880 and max(abs(p - i / 24) for i, p in enumerate(pts)) < 0.001
    sp.run(["ffmpeg", "-loglevel", "error", "-xerror", "-i", f, "-f", "null", "-"], check=True)
    print(f, Path(f).stat().st_size, "bytes, 2880 frames and stereo audio")
with wave.open("out/Daybreak.wav", "rb") as f:
    assert (f.getnframes(), f.getnchannels(), f.getframerate()) == (5760000, 2, 48000)
for f in ["Flight", "Spark", "Edit"]:
    assert Path("out/Daybreak-" + f + ".blend").stat().st_size > 50000
for f, dims in [("cover.jpg", (1920, 1080)), ("cover-vertical.jpg", (1080, 1920))]:
    with Image.open(f) as im:
        im.load()
        assert im.size == dims and JpegImagePlugin.get_sampling(im) == 0
        print(f, im.size, "4:4:4")
