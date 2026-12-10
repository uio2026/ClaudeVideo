"""Verse captions, the title and the end card, drawn with Pillow.

The verses are new translations from the Old Norse of the Voluspa (Codex Regius) and,
for Fimbulwinter, Snorri's Gylfaginning; both texts are in the public domain.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FS = ROOT / 'node_modules' / '@fontsource'

# (shot, local start, local end, English, Chinese)
VERSES = [
    ('meadow', 2.6, 9.4,
     'They played at tables in the meadow and were glad; they lacked nothing made of gold.',
     '他们在草地上下棋，满心欢喜；黄金，他们样样不缺。'),
    ('winter', 2.4, 9.4,
     'Three winters come together, and no summer between.',
     '三个冬天接踵而来，中间没有夏天。'),
    ('skywolf', 2.0, 7.6,
     'Wind-age, wolf-age, before the world falls.',
     '风的时代，狼的时代，直到世界倾覆。'),
    ('tree', 2.2, 8.8,
     'The old tree groans, and the giant breaks loose.',
     '古老的树发出呻吟，巨人挣脱了束缚。'),
    ('horn', 2.0, 7.6,
     'Loud blows Heimdall; the horn is raised.',
     '海姆达尔高声吹响，号角高高举起。'),
    ('surtr', 2.6, 8.8,
     'Surt comes from the south with fire; a sun shines from his sword.',
     '苏尔特携火从南方而来，他的剑上闪耀着太阳。'),
    ('burning', 3.0, 9.6,
     'Flame plays high against heaven itself.',
     '烈焰腾起，直抵天穹。'),
    ('sinking', 3.0, 9.6,
     'Earth sinks into the sea; the bright stars vanish.',
     '大地沉入大海，明亮的星辰消失。'),
    ('rising', 2.4, 9.4,
     'She sees the earth rise a second time from the sea, evergreen.',
     '她看见大地再一次从海中升起，四季常青。'),
    ('pieces', 2.6, 10.6,
     'In the grass they will find the wondrous golden pieces they had in days of old.',
     '人们将在草丛中，找到那些奇妙的金色棋子，那是远古时他们所拥有的。'),
]

FADE = 0.7


def _first(cands):
    for c in cands:
        if Path(c).exists():
            return str(c)
    sys.exit('Missing font; looked for: ' + ', '.join(map(str, cands)))


def font_latin(weight=500):
    return _first([FS / 'cormorant-garamond' / 'files' / f'cormorant-garamond-latin-{weight}-normal.woff',
                   'C:/Windows/Fonts/constan.ttf', '/System/Library/Fonts/Supplemental/Georgia.ttf',
                   '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'])


def font_title(weight=500):
    return _first([FS / 'cinzel' / 'files' / f'cinzel-latin-{weight}-normal.woff',
                   'C:/Windows/Fonts/constan.ttf', '/System/Library/Fonts/Supplemental/Georgia.ttf',
                   '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'])


def font_cjk():
    return _first(['C:/Windows/Fonts/NotoSerifSC-VF.ttf', 'C:/Windows/Fonts/simsun.ttc',
                   '/System/Library/Fonts/Supplemental/Songti.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
                   '/usr/share/fonts/noto-cjk/NotoSerifCJK-Regular.ttc'])


def load(path, size, weight=None):
    f = ImageFont.truetype(path, size)
    if weight:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


def _tracked(draw, xy, text, font, fill, track=0.0, anchor='ms'):
    """Draw text with letter spacing (track in px), centred on xy."""
    if not track:
        draw.text(xy, text, font=font, fill=fill, anchor=anchor)
        return
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    x = xy[0] - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, xy[1]), ch, font=font, fill=fill, anchor='ls')
        x += w + track


def _fit(draw, text, path, size, maxw, weight=None):
    while size > 10:
        f = load(path, size, weight)
        if draw.textlength(text, font=f) <= maxw:
            return f
        size -= 1
    return load(path, size, weight)


def caption_strip(en, zh):
    """Returns maker(w, h) -> (premultiplied RGBA strip, height fraction)."""
    def make(w, h):
        s = h / 2160
        sh = int(round(380 * s))
        maxw = 3280 * s
        mask_en = Image.new('L', (w, sh))
        mask_zh = Image.new('L', (w, sh))
        de, dz = ImageDraw.Draw(mask_en), ImageDraw.Draw(mask_zh)
        fe = _fit(de, en, font_latin(500), int(round(78 * s)), maxw)
        fz = _fit(dz, zh, font_cjk(), int(round(62 * s)), maxw, weight=500)
        de.text((w / 2, 150 * s), en, font=fe, fill=255, anchor='ms')
        dz.text((w / 2, 252 * s), zh, font=fz, fill=255, anchor='ms')
        text = np.maximum(np.asarray(mask_en), np.asarray(mask_zh)).astype('f4') / 255
        both = Image.fromarray((text * 255).astype('u1'))
        # a soft dark halo hugging the letters (normalised, since thin strokes blur to little)
        wide = np.asarray(both.filter(ImageFilter.GaussianBlur(14 * s))).astype('f4') / 255
        tight = np.asarray(both.filter(ImageFilter.GaussianBlur(2.5 * s))).astype('f4') / 255
        shadow = np.clip(np.clip(wide * 2.6, 0, 1) * 0.5 + np.clip(tight * 2.0, 0, 1) * 0.55, 0, 0.82)
        en_a = np.asarray(mask_en).astype('f4') / 255
        zh_a = np.asarray(mask_zh).astype('f4') / 255
        col = np.zeros((sh, w, 3), 'f4')
        col += en_a[..., None] * np.array([246, 238, 222]) / 255
        col += zh_a[..., None] * np.array([228, 198, 132]) / 255
        a = np.clip(text + shadow * (1 - text), 0, 1)
        rgba = np.dstack([col, a])
        return Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype('u1'), 'RGBA'), sh / h
    return make


def title_mask(w, h, title='WOLF-AGE', zh='狼的时代', y=0.70, size=200, track=62, zsize=92):
    s = h / 2160
    im = Image.new('L', (w, h))
    d = ImageDraw.Draw(im)
    f = load(font_title(500), int(round(size * s)))
    _tracked(d, (w / 2, h * y), title, f, 255, track * s)
    fz = load(font_cjk(), int(round(zsize * s)), weight=400)
    _tracked(d, (w / 2, h * y + 175 * s), zh, fz, 255, 44 * s)
    return im


def end_mask(w, h):
    s = h / 2160
    im = Image.new('L', (w, h))
    d = ImageDraw.Draw(im)
    f = load(font_title(500), int(round(132 * s)))
    _tracked(d, (w / 2, h * 0.47), 'WOLF-AGE', f, 255, 40 * s)
    fz = load(font_cjk(), int(round(70 * s)), weight=400)
    _tracked(d, (w / 2, h * 0.47 + 128 * s), '狼的时代', fz, 230, 34 * s)
    fs = load(font_latin(500), int(round(60 * s)))
    d.text((w / 2, h * 0.47 + 300 * s), 'A film by Uio and Claude', font=fs, fill=215, anchor='ms')
    fv = load(font_latin(400), int(round(46 * s)))
    d.text((w / 2, h * 0.47 + 380 * s), 'Verses from the Völuspá, newly translated', font=fv, fill=150, anchor='ms')
    return im


def active(gt, starts):
    """The verse shown at global time gt: (key, maker, alpha) or None."""
    from timeline import SHOTS, FPS, find
    for i, (name, a, b, en, zh) in enumerate(VERSES):
        try:
            k = find(name)
        except KeyError:
            continue
        t0 = starts[k] / FPS + a
        t1 = starts[k] / FPS + b
        if t0 - FADE <= gt <= t1 + FADE:
            if gt < t0:
                al = 1 - (t0 - gt) / FADE
            elif gt > t1:
                al = 1 - (gt - t1) / FADE
            else:
                al = 1.0
            al = al * al * (3 - 2 * al)
            return ('verse%d' % i, caption_strip(en, zh), al)
    return None
