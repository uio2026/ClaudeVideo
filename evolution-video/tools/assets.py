"""Fetch credited original files only if absent, with conservative request pacing."""

import json
import time
import urllib.request
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parents[1]
(root / "assets").mkdir(exist_ok=True)
for i in range(1, 4):
    if not (root / f"assets/plate{i}.png").is_file():
        raise SystemExit("Supply the three original plates first. See ART.md.")
for item in json.loads((root / "media.json").read_text(encoding="utf8")):
    out = root / item["path"]
    if not out.exists():
        print("Downloading", item["title"])
        req = urllib.request.Request(
            item["url"], headers={"User-Agent": "EvolutionFilm/1.0 (educational history documentary)"}
        )
        with urllib.request.urlopen(req, timeout=80) as response:
            data = response.read()
        out.write_bytes(data)
        time.sleep(6)
    with Image.open(out) as im:
        im.verify()
