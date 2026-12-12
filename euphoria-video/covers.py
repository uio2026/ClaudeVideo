"""Independent landscape and portrait cover compositions."""

from PIL import Image, ImageDraw

from render import Renderer, tracked

if __name__ == "__main__":
    r = Renderer(3840, 2160)
    r.still(26.87, True).resize((1920, 1080), Image.Resampling.LANCZOS).save(
        "cover.jpg", quality=96, subsampling=0
    )
    r.type["poster"].write(bytes(3840 * 2160))
    v = r.still(30.11, True).crop((1344, 0, 2559, 2160)).resize((1080, 1920), Image.Resampling.LANCZOS)
    d = ImageDraw.Draw(v)
    for text, y, size, gap, italic in [
        ("EUPHORIA", 154, 134, 16, False),
        ("A waltz for piano by Codex", 279, 50, 2, True),
    ]:
        tracked(d, text, y + 3, size, gap, 1080, (11, 7, 33), italic)
        tracked(d, text, y, size, gap, 1080, (255, 233, 188), italic)
    v.save("cover-vertical.jpg", quality=96, subsampling=0)
