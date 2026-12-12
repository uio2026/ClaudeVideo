"""One-command build from original source. Use --clean for expendable files."""

import os
import shutil
import subprocess as sp
import sys
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)


def clean():
    # The Blender projects and their rolling backups can contain hand edits.
    files = [
        "cover.jpg",
        "cover-vertical.jpg",
        "out/Daybreak.wav",
        "out/Daybreak.mp4",
        "out/Daybreak-compact.mp4",
    ]
    files += [
        "build/" + s
        for s in [
            "reels.txt",
            "heart-progress.txt",
            "geometry.npz",
            "proof.jpg",
            "c1080.jpg",
            "c1920.jpg",
        ]
    ]
    files += [
        "build/" + r + ext
        for r in ["winter", "spark", "flight"]
        for ext in [".mp4", "-small.mp4", ".log"]
    ]
    files += ["build/cycles/%04d.png" % i for i in range(1, 217)]
    for filename in files:
        file = Path(filename)
        if file.resolve().is_relative_to(Path.cwd()) and not file.is_symlink():
            file.unlink(missing_ok=True)


def run(*args):
    print(*args, flush=True)
    sp.run(args, check=True)


def build():
    blender = os.environ.get("BLENDER") or shutil.which("blender")
    if not blender:
        raise SystemExit("Set BLENDER to the Blender executable or add it to PATH.")
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            raise SystemExit("Missing " + tool)
    Path("build/cycles").mkdir(parents=True, exist_ok=True)
    Path("out").mkdir(exist_ok=True)
    for part in ["forge", "heart"]:
        run(
            blender,
            "-b",
            "--factory-startup",
            "--disable-autoexec",
            "--python-exit-code",
            "1",
            "-P",
            part + ".py",
            "--",
            "all",
        )
    run(sys.executable, "score.py")
    run(sys.executable, "orbit.py", "covers", "winter", "spark", "flight", "compact", "assemble")
    run(
        blender,
        "-b",
        "--factory-startup",
        "--disable-autoexec",
        "--python-exit-code",
        "1",
        "-P",
        "edit.py",
    )
    run(sys.executable, "verify.py")
    run(sys.executable, "bundle.py")


if __name__ == "__main__":
    if sys.argv[1:] == ["--clean"]:
        clean()
    elif len(sys.argv) == 1:
        build()
    else:
        raise SystemExit("Use --clean or omit options for a full build.")
