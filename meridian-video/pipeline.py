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
            "out/Meridian.wav",
            "out/Meridian.mid",
            "out/Meridian-4K.mp4",
            "out/Meridian-1080p.mp4",
        ]
        for f in files:
            Path(f).unlink(missing_ok=True)
        for f in Path("build").glob("shot[0-9]*.jpg"):
            if f.stem[4:].isdecimal():
                f.unlink()
        sys.exit()
    if sys.argv[1:] not in ([], ["--amf"], ["--proof"]):
        sys.exit("Options are --amf, --proof or --clean")
    for scene in ["caldera", "city", "fjord", "sands", "spring", "tempest"]:
        if not Path("assets", scene + ".png").is_file():
            sys.exit(f"Please restore assets/{scene}.png as documented in PLATES.md")
    run("assets.py")
    run("play.py")
    run("render.py", *sys.argv[1:])
    run("covers.py")
    if "--proof" not in sys.argv:
        run("verify.py")
