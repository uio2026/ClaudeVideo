"""Remove only known generated files in this production."""

from pathlib import Path

root = Path(__file__).resolve().parent
for pattern in (
    "build/frame[0-9]*.jpg",
    "build/proof.jpg",
    "build/card.jpg",
    "build/card-vertical.jpg",
    "build/picture.mp4",
    "build/music.wav",
    "out/are-you-awake-4K.mp4",
    "out/are-you-awake-1080p.mp4",
    "cover.jpg",
    "cover-vertical.jpg",
):
    for item in root.glob(pattern):
        if item.is_file() and item.resolve().is_relative_to(root):
            item.unlink()
