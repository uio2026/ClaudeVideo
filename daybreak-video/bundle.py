"""Portable Blender project with linked picture reels and soundtrack."""

import os
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile

os.chdir(Path(__file__).resolve().parent)
with ZipFile("out/Daybreak-Blender.zip", "w", ZIP_STORED) as bundle:
    for path in [
        "out/Daybreak-Edit.blend",
        "out/Daybreak-Spark.blend",
        "out/Daybreak-Flight.blend",
        "out/Daybreak.wav",
        "build/winter.mp4",
        "build/spark.mp4",
        "build/flight.mp4",
        "cover.jpg",
        "cover-vertical.jpg",
        "README.md",
        "CREDITS.md",
    ]:
        bundle.write(path, "Daybreak/" + path)
    for pattern in ["*.py", "*.glsl", "*.ps1", "*.sh"]:
        for src in sorted(Path(".").glob(pattern)):
            bundle.write(src, "Daybreak/" + src.name)
    bundle.write("../meridian-video/assets.py", "meridian-video/assets.py")
    for name in ["LICENSE", "LICENSE-CONTENT.md"]:
        bundle.write("../" + name, name)
with ZipFile("out/Daybreak-Blender.zip") as bundle:
    assert bundle.testzip() is None
