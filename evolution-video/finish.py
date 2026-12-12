"""Make cover layouts or assemble the chaptered documentary."""

import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

from art import Image, ImageDraw, dim, gold, ivory, label

os.chdir(Path(__file__).resolve().parent)


def posters():
    for vertical in [False, True]:
        w, h = (1080, 1920) if vertical else (1920, 1080)
        # Frame the marine quadrant of the original illustration plate.
        plate = Image.open("assets/plate2.png").convert("RGB")
        m = plate.width // 2
        square = (m + 3, m + 3, plate.width - 3, plate.height - 3)
        size = 1220 if not vertical else 1120
        img = Image.new("RGB", (w, h), "#051a24")
        left, top = (-19, 704) if vertical else (700, -45)
        img.paste(plate.resize((size, size), Image.Resampling.LANCZOS, box=square), (left, top))
        yy, xx = np.ogrid[:h, :w]
        f = np.clip((yy - top) / 289 if vertical else (xx - left) / 418, 0, 1)
        f = f * f * (3 - 2 * f) * np.clip((top + size - yy) / 265, 0, 1)
        c = np.zeros((h, w, 3), dtype="f")
        c[:] = [4, 22, 32]
        c += np.exp(-((xx - 0.24 * w) ** 2 + (yy - 0.37 * h) ** 2) / 380000)[:, :, None] * np.array(
            [6, 29, 30]
        )
        img = Image.fromarray((f[:, :, None] * np.asarray(img) + (1 - f[:, :, None]) * c).astype("u1"))
        d = ImageDraw.Draw(img)
        x = 92 if vertical else 113
        y = 146 if vertical else 190
        label(d, x, y, "A HISTORY OF BIOLOGICAL EVOLUTION", 30, gold, 1, "lm", 850)
        d.line((x, y + 69, x + 126, y + 69), fill=gold, width=4)
        label(d, x - 6, y + 214, "The Hand", 175, ivory, 0, "lm", 883)
        label(d, x - 6, y + 391, "in the Flipper", 158, ivory, 4, "lm", 888)
        label(d, x, y + 562, "鲸 鳍 里 的 手    ·    生 物 演 化 史", 43, dim, 3, "lm", 868)
        label(d, x, h - 96, "U I O    /    C O D E X", 24, ivory, 1, "lm")
        name = "cover-vertical.jpg" if vertical else "cover.jpg"
        img.save(name, quality=96, subsampling=0)
        img.resize((w // 2, h // 2)).save("build/" + name, quality=94)


def mix():
    total = (
        round(json.loads(Path("build/timeline.json").read_text(encoding="utf8"))["duration"] * 24) / 24
    )
    audio = (
        "[1:a]highpass=f=66,volume=1.20,pan=stereo|c0=c0|c1=c0[n];"
        "[2:a]aresample=48000,volume=1.24[m];"
        "[n][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.83:level=false:latency=true,"
        f"atrim=duration={total}[a]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            "build/picture.mp4",
            "-i",
            "build/narration.wav",
            "-i",
            "build/score.wav",
            "-i",
            "build/chapters.txt",
            "-filter_complex",
            audio,
            "-map",
            "0:v",
            "-map",
            "[a]",
            "-map_chapters",
            "3",
            "-metadata",
            "title=The Hand in the Flipper | A History of Biological Evolution",
            "-metadata:s:a:0",
            "language=eng",
            "-movflags",
            "+faststart",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "out/the-hand-in-the-flipper.mp4",
        ],
        check=True,
    )


if __name__ == "__main__":
    posters()
    if "--covers" not in sys.argv:
        mix()
