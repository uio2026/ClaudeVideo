"""Concert keyboard mesh. One white-key width is the unit of length."""

from math import cos, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def vec(*a):
    return np.asarray(a, dtype="f")


def unit(a):
    return a / np.linalg.norm(a)


def smooth(a, b, t):
    u = max(0, min(1, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def font(sz, italic=False):
    for f in (
        ["GARAIT.TTF", "georgiai.ttf", "DejaVuSerif-Italic.ttf"]
        if italic
        else ["GARA.TTF", "Georgia.ttf", "DejaVuSerif.ttf"]
    ):
        try:
            return ImageFont.truetype(f, sz)
        except OSError:
            pass
    raise RuntimeError("Install a serif typeface")


def tracked(d, s, y, size, gap, width, c=255, italic=False):
    face = font(size, italic)
    x = (width - sum(face.getlength(ch) for ch in s) - (len(s) - 1) * gap) * 0.5
    for ch in s:
        d.text((x, y), ch, anchor="lm", fill=c, font=face)
        x += face.getlength(ch) + gap


def inlay():
    card = Image.new("L", (2048, 256))
    d = ImageDraw.Draw(card)
    tracked(d, "EUPHORIA", 156, 102, 49, 2048)
    for side in (-1, 1):
        for j in range(2):
            y = 163 + 10 * j
            d.line((1024 + side * 524, y, 1024 + side * (868 - 67 * j), y), fill=198, width=2)
        d.ellipse((1024 + side * 492 - 5, 159, 1024 + side * 492 + 5, 169), fill=255)
    for j in [0, 1]:
        d.ellipse((989 + 7 * j, 12, 1059 - 7 * j, 82), outline=221, width=2)
    d.polygon(
        [(1024, 0), (1031, 40), (1064, 47), (1031, 54), (1024, 95), (1017, 54), (984, 47), (1017, 40)],
        fill=255,
    )
    return card


class Geometry:
    def __init__(self):
        self.vertices = []
        self.ids = []
        self.xs = []

    def box(self, x, y, z, w, h, l, fillet, key, material, slope=0):
        # Six independent grids share a rounded box surface, including its fillets.
        half = vec(w, h, l) / 2
        for axis in range(3):
            a, b = (axis + 1) % 3, (axis + 2) % 3
            for sign in [-1, 1]:

                def limits(k):
                    v = half[k]
                    return [-v, -v + fillet * 0.22, -v + fillet, v - fillet, v - fillet * 0.22, v]

                start = len(self.vertices)
                for j, q in enumerate(limits(b)):
                    for i, p in enumerate(limits(a)):
                        u = vec(0, 0, 0)
                        u[axis] = sign * half[axis]
                        u[a] = p
                        u[b] = q
                        c = np.clip(u, -half + fillet, half - fillet)
                        n = unit(u - c)
                        pos = c + fillet * n + vec(x, y, z)
                        if slope and pos[2] > z:
                            pos[2] -= slope * (pos[1] - y)
                        self.vertices.append([*pos, *n, key, material])
                        base = start + j * 6 + i
                        if i < 5 and j < 5:
                            self.ids.extend([base, base + 1, base + 6, base + 6, base + 1, base + 7])

    def populate(self):
        black = {1, 3, 6, 8, 10}
        x = -26.0
        for k in range(21, 109):
            i = k - 21
            if k % 12 in black:
                offset = {1: -0.082, 3: 0.082, 6: -0.10, 8: 0, 10: 0.10}[k % 12]
                self.xs.append(x + offset)
                self.box(x + offset, 0.184, 1.925, 0.551, 0.735, 4.18, 0.054, i, 1, 0.255)
            else:
                self.xs.append(x + 0.5)
                self.box(x + 0.5, -0.397, 3.055, 0.976, 0.79, 6.42, 0.026, i, 0)
                self.box(x + 0.5, -0.109, 6.225, 0.977, 0.205, 0.142, 0.024, i, 0)
                x += 1
        # Nameboard, mouldings, fall strip, rail, red felt and brass hinge.
        self.box(0, 0.776, -0.37, 52.9, 2.06, 0.65, 0.11, -1, 2)
        self.box(0, 1.84, -0.34, 53.1, 0.19, 1.13, 0.089, -1, 3)
        self.box(0, 2.008, -0.45, 53.1, 0.215, 1.24, 0.083, -1, 2)
        self.box(0, 1.582, -0.003, 52.9, 0.022, 0.033, 0.009, -1, 3)
        self.box(0, 0.129, -0.012, 52.9, 0.117, 0.16, 0.02, -1, 4)
        self.box(0, -1.11, 3, 54, 0.59, 7.34, 0.11, -1, 2)
        self.box(0, -0.995, 6.662, 54, 0.043, 0.07, 0.02, -1, 3)
        self.box(0, -5.19, 3.2, 53.84, 7.54, 6.33, 0.12, -1, 2)
        self.box(0, -1.52, 6.516, 54, 0.4, 0.56, 0.11, -1, 2)
        for sign in [-1, 1]:
            self.box(sign * 26.54, 0.19, 3.055, 1.07, 2.34, 7.4, 0.151, -1, 2)
            self.box(sign * 26.54, 1.371, 3.055, 0.11, 0.025, 7.1, 0.01, -1, 3)
        for i in range(16):
            self.box((i - 7.5) * 3.25, 1.846, 0.225, 0.021, 0.103, 0.026, 0.008, -1, 2)
        return np.array(self.vertices, "f"), np.array(self.ids, "i")


def camera(t, beat, section, u, cover=False):
    # Centre the musical range and change focal length as the dynamics change.
    # The field opens to the full span when the last dance arrives.
    x = [0, 6, 8, 13, 15, 23, 30, 39, 49, 53, 58, 65, 67, 85, 88, 91, 92]
    w = np.interp(beat, x, [44, 44, 42, 41, 46, 46, 44, 44, 44, 42, 42, 44, 51, 51, 49, 51, 52])
    high = 45 + 3.1 * sin(t * 0.175)
    angle = 0.852 + 0.111 * sin(t * 0.21 - 0.6)
    shift = -3.1 + 0.92 * sin(t * 0.191)
    sweep = 3.4 * sin(t * 0.132) + 1.09 * cos(0.34 * t)
    if beat >= 66:
        fade = smooth(66.0, 68.0, beat)
        shift = shift * (1 - fade) - 2.6 * fade
        sweep *= 1.0 - 0.58 * fade
    if cover:
        w, angle, shift, sweep = 39, 0.873, -2, 0
    target = vec(shift, 0.04, 2.05)
    eye = target + vec(sweep, high * sin(angle), high * cos(angle))
    direction = unit(target - eye)
    right = unit(np.cross(direction, vec(0, 1, 0)))
    up = np.cross(right, direction)
    view = np.eye(4, dtype="f")
    view[:3, :3] = vec(right, up, -direction)
    view[:3, 3] = -view[:3, :3] @ eye
    f = 2 * np.linalg.norm(eye - target) / w
    sy = 0.621 + 0.013 * cos(0.34 * t)
    projection = vec([f, 0, 0, 0], [0, f * 16 / 9, sy, 0], [0, 0, -1.001, -0.10005], [0, 0, -1, 0])
    return eye, projection @ view
