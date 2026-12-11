"""The two covers, rendered from the film's own shots: cover.jpg (1920 x 1080) and cover-vertical.jpg (1080 x 1920),
saved as high-quality JPEG with full colour resolution (4:4:4)."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import captions
import shots  # noqa: F401
from render import Engine, jitters
from timeline import SHOTS, find

HERE = Path(__file__).resolve().parent


def frame(eng, name, t, u=None, look=None, samples=12):
    sh = SHOTS[find(name)]
    states = []
    for j, so in jitters(samples, 0):
        st = sh.state(t + so / 24 * 0.25)
        st.pop('text', None)
        if u:
            st['u'].update(u)
        states.append((st, j))
    lk = dict(sh.state(t).get('look', {}))
    lk.update(look or {})
    lk['seed'] = 3
    eng.accumulate(0, sh, states, 1)
    data = eng.finish(lk)
    return Image.frombytes('RGB', (eng.w, eng.h), data).transpose(Image.Transpose.FLIP_TOP_BOTTOM)


def title(im, lines, glow_color, text_color):
    """lines: (text, font path, size, centre x, baseline y, tracking, weight)."""
    w, h = im.size
    mask = Image.new('L', (w, h))
    d = ImageDraw.Draw(mask)
    for text, path, size, cx, y, track, weight in lines:
        f = captions.load(path, size, weight)
        captions._tracked(d, (cx, y), text, f, 255, track)
    glow = np.asarray(mask.filter(ImageFilter.GaussianBlur(size_px(h, 22)))).astype('f4') / 255
    glow2 = np.asarray(mask.filter(ImageFilter.GaussianBlur(size_px(h, 5)))).astype('f4') / 255
    m = np.asarray(mask).astype('f4') / 255
    base = np.asarray(im).astype('f4') / 255
    base = base * (1 - 0.35 * glow[..., None])
    base = base + np.array(glow_color) * (glow * 0.55 + glow2 * 0.35)[..., None]
    base = base * (1 - m[..., None]) + np.array(text_color) * m[..., None]
    return Image.fromarray((np.clip(base, 0, 1) * 255 + 0.5).astype('u1'))


def size_px(h, v):
    return v * h / 1080


def main():
    # horizontal: Fenrir howls on his crag; the title in the dark sky to his left
    eng = Engine(1920, 1080)
    im = frame(eng, 'fenrir', 6.4, u=dict(u_cam=(-0.52, 0.1, 1.15, 0.0)), look=dict(vignette=0.5))
    s = 1080 / 2160
    im = title(im, [('WOLF-AGE', captions.font_title(500), int(200 * s), 640, 470, 52 * s, None),
                    ('狼的时代', captions.font_cjk(), int(96 * s), 640, 575, 40 * s, 500)],
               (1.0, 0.45, 0.12), (1.0, 0.9, 0.75))
    im.convert('RGB').save(HERE / 'cover.jpg', quality=92, subsampling=0)
    # vertical: the black sun under the aurora, the title beneath it
    eng = Engine(1080, 1920)
    im = frame(eng, 'skywolf', 18.0, u=dict(u_cam=(1.5, 0.05, 1.05, 0.0), u_title=0.0, u_aur=0.6),
               look=dict(vignette=0.45))
    s = 1920 / 2160
    im = title(im, [('WOLF-AGE', captions.font_title(500), int(128 * s), 540, 1340, 30 * s, None),
                    ('狼的时代', captions.font_cjk(), int(84 * s), 540, 1460, 34 * s, 500)],
               (0.55, 0.7, 1.0), (0.92, 0.95, 1.0))
    im.convert('RGB').save(HERE / 'cover-vertical.jpg', quality=92, subsampling=0)
    print('wrote cover.jpg and cover-vertical.jpg')


if __name__ == '__main__':
    main()
