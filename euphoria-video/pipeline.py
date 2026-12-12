"""Build from source or remove only known outputs."""

import os
import subprocess
import sys
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)


def run(*args):
    subprocess.run([sys.executable, *args], check=True)


if __name__ == "__main__":
    if sys.argv[1:] == ["--clean"]:
        files = [
            "cover.jpg",
            "cover-vertical.jpg",
            "build/progress.log",
            "build/performance.json",
            "build/test.jpg",
            "out/Euphoria.wav",
            "out/Euphoria.mid",
            "out/Euphoria.mp4",
            "out/Euphoria-compact.mp4",
        ]
        for f in files:
            Path(f).unlink(missing_ok=True)
        for f in Path("build").glob("shot[0-9]*.jpg"):
            if f.stem[4:].isdecimal():
                f.unlink()
        sys.exit()
    if sys.argv[1:] not in ([], ["--amf"], ["--proof"]):
        sys.exit("Options are --amf, --proof or --clean")
    for scene in ["hall", "islands", "lagoon", "sun"]:
        if not Path("assets", scene + ".png").is_file():
            sys.exit(f"Please restore assets/{scene}.png as documented in ART.md")
    run("assets.py")
    run("play.py")
    run("render.py", *sys.argv[1:])
    run("covers.py")
    if "--proof" not in sys.argv:
        subprocess.run(
            (
                "ffmpeg -v error -xerror -y -i out/Euphoria.mp4 -c:v libx264 -crf 20 -preset veryfast -threads 9 -c:a copy -movflags +faststart out/Euphoria-compact.mp4"
            ).split(),
            check=True,
        )
        run("verify.py")
