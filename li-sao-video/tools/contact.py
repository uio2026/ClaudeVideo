"""Tile rendered snapshots into one contact sheet for review: python tools/contact.py out.jpg a.jpg b.jpg ..."""
import sys
from PIL import Image
files = sys.argv[2:]
cols = 2
w, h = 960, 540
sheet = Image.new("RGB", (cols * w, ((len(files) + cols - 1) // cols) * h))
for i, f in enumerate(files):
    sheet.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
sheet.save(sys.argv[1], quality=88)
