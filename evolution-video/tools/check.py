"""Check the muxed streams, caption boundaries and chapter markers, then extract samples."""

import json
import os
import subprocess
from pathlib import Path

from PIL import Image

os.chdir(Path(__file__).resolve().parents[1])
source = "out/the-hand-in-the-flipper.mp4"
timeline = json.loads(Path("build/timeline.json").read_text(encoding="utf8"))
probe = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_chapters", "-of", "json", source]
    )
)
v, a = probe["streams"][:2]
assert (v["width"], v["height"], v["r_frame_rate"]) == (1920, 1080, "24/1")
assert int(v["nb_frames"]) == round(timeline["duration"] * 24)
assert a["channels"] == 2 and a["sample_rate"] == "48000"
assert abs(float(v["duration"]) - float(a["duration"])) < 0.05
assert len(probe["chapters"]) == len(set(s["chapter"] for s in timeline["scenes"]))
cues = []
for scene in timeline["scenes"]:
    for line in scene["lines"]:
        for i, cue in enumerate(line["chunks"]):
            assert cue["s"] < cue["e"] and cue["en"] and cue["zh"]
            if cues:
                assert cue["s"] >= cues[-1]["e"]
            if i:
                word = min(line["words"], key=lambda w: abs(w["t"] - cue["s"] - 0.1))
                assert cue["en"].lower().startswith(word["w"].lower().strip(",.!?")), cue
            cues.append(cue)
print(
    len(cues),
    "caption pairs;",
    len(probe["chapters"]),
    "chapters;",
    v["nb_frames"],
    "frames;",
    a["duration"],
    "seconds",
)
for i, c in enumerate(
    [
        cues[0],
        min(cues, key=lambda c: c["e"] - c["s"]),
        max(cues, key=lambda c: len(c["en"])),
        cues[len(cues) // 2],
        cues[-1],
    ]
):
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-ss",
            str((c["s"] + c["e"]) / 2),
            "-i",
            source,
            "-vf",
            "scale=960:540",
            "-frames:v",
            "1",
            "-q:v",
            "2",
            f"build/review{i}.jpg",
        ],
        check=True,
    )
for name, size in [("cover", (1920, 1080)), ("cover-vertical", (1080, 1920))]:
    with Image.open(name + ".jpg") as im:
        assert im.size == size and all(l[1:3] == (1, 1) for l in im.layer)
