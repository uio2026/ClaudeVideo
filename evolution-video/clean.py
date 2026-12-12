"""Remove only reproducible outputs. Keep the TTS cache, downloads and plates."""

from pathlib import Path

root = Path(__file__).resolve().parent
for pattern in [
    "cover.jpg",
    "cover-vertical.jpg",
    "build/cover*.jpg",
    "build/contact[0-9]*.jpg",
    "build/sample[0-9]*.jpg",
    "build/review[0-9]*.jpg",
    "build/picture.mp4",
    "build/timeline.json",
    "build/narration.wav",
    "build/score.wav",
    "build/chapters.txt",
    "out/subtitles_en.srt",
    "out/subtitles_zh.srt",
    "out/subtitles_bilingual.srt",
    "out/the-hand-in-the-flipper.mp4",
]:
    for item in root.glob(pattern):
        if item.resolve().is_relative_to(root) and item.is_file():
            item.unlink()
