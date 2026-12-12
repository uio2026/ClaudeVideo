"""Make the two posters from supersampled frames of the film."""

from PIL import Image, ImageDraw

from render import Renderer, tracked

if __name__ == "__main__":
    r = Renderer(3840, 2160)
    wide = r.still(9.0, True).resize((1920, 1080), Image.Resampling.LANCZOS)
    tall = r.still(10.18).crop((1346, 0, 2561, 2160)).resize((1080, 1920), Image.Resampling.LANCZOS)
    d = ImageDraw.Draw(tall)
    for s, y, z, gap, it in [
        ("MERIDIAN", 221, 135, 16, False),
        ("An original piano solo by Codex", 352, 47, 2, True),
    ]:
        tracked(d, s, y + 3, z, gap, 1080, (15, 19, 30), it)
        tracked(d, s, y, z, gap, 1080, (255, 231, 185), it)
    for img, name in [(wide, "cover"), (tall, "cover-vertical")]:
        img.save(name + ".jpg", quality=96, subsampling=0)
