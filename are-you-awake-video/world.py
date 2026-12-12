"""Miniatures, fur, and blocking for Are You Awake? Coordinates are in metres."""

import math
from math import cos, exp, pi, sin

import numpy as np


def v(*x):
    return np.array(x, dtype="f")


def unit(a):
    return a / np.linalg.norm(a, axis=-1, keepdims=True).clip(1.0e-7)


def S(a, b, t):
    u = min(1, max(0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def bell(a, w, t):
    return exp(-(((t - a) / w) ** 2))


def rotate(y=0, z=0, x=0):
    return (
        v([cos(y), 0, sin(y)], [0, 1, 0], [-sin(y), 0, cos(y)])
        @ v([cos(z), -sin(z), 0], [sin(z), cos(z), 0], [0, 0, 1])
        @ v([1, 0, 0], [0, cos(x), -sin(x)], [0, sin(x), cos(x)])
    )


def xyz(x, y, z):
    return np.stack(np.broadcast_arrays(x, y, z), -1)


def grid(rows, cols):
    return np.mgrid[0 : 1 : complex(rows), 0 : 1 : complex(cols)].astype("f")


def pack(p, n, u):
    return np.concatenate([p, n, u], -1).astype("f").reshape(-1, 9)


def facets(h, w):
    i = np.arange(h * w, dtype="i").reshape(h, w)[:-1, :-1].flatten()
    return (i[:, None] + np.array([0, 1, w, w, 1, w + 1], "i")).ravel()


def ball(rows, cols):
    b, a = grid(rows, cols)
    y = -np.cos(b * pi)
    p = xyz(np.sin(2 * pi * a) * np.sin(pi * b), y, np.cos(2 * pi * a) * np.sin(pi * b))
    return pack(p, p, xyz(a, b, 0)), facets(rows, cols)


def surface(p, uv, flip=1):
    n = unit(np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0))) * flip
    return pack(p, n, uv), facets(*p.shape[:2])


def hairs(count, fine=False):
    rng = np.random.default_rng(13)
    p = unit(rng.normal(size=(count, 3)))
    d = unit(np.cross(p, rng.normal(size=p.shape)))
    strand = unit(p + 0.25 * d + [0, -0.39, 0] + 0.15 * np.sin(p * 33))
    tip = p + strand * rng.uniform(0.024, 0.076, (count, 1)) * (0.72 if fine else 1.0)
    root = p * 0.991
    if fine:
        d *= 0.55
    q = np.stack([root - d * 0.009, root + d * 0.009, tip], 1)
    n = np.stack([p - d * 0.32, p + d * 0.32, p], 1)
    uv = xyz(rng.random((count, 1)), v(0, 0, 1), 0)
    return pack(q, n, uv), None


def cap():
    b, a = grid(90, 260)
    a *= 2 * pi
    f = (1 - b) * (1.16 + 0.035 * np.sin(a * 11) + 0.048 * np.sin(a * 5) + 0.028 * np.cos(19 * a))
    radius = (
        1.06
        + 0.009 * np.sin(a * 18 + f * 4) * np.sin(f) ** 2
        + 0.006 * np.sin(34 * f + np.cos(a * 13))
        - 0.096 * np.exp(-b * 95)
    )
    p = xyz(np.sin(a) * np.sin(f) * radius, np.cos(f) * radius + 0.045, np.cos(a) * np.sin(f) * radius)
    return surface(p, xyz(a, b, 0))


def hill(x, z):
    return (
        0.20 * np.sin(x * 0.54)
        + 0.11 * np.sin(x * 1.2 + z * 0.8)
        + 0.027 * np.sin(z * 2.1 + x * 2.1)
        + 0.16 * np.sin(z * 1.12)
        + (1.4 + 1.3 * np.cos(x * 0.43 + z * 0.21) + 1.5 * np.sin(z * 0.31)) * np.clip((-z - 2) / 9, 0, 1)
        + 0.017 * np.maximum(0, -z - 9) ** 1.63
        + 0.024 * np.maximum(0, abs(x) - 14) ** 1.5
    )


def ground():
    a, b = grid(501, 651)
    x = 2 + 40 * np.sinh(3 * (2 * b - 1)) / np.sinh(3)
    z = 2 - 60 * np.sinh(3 * (2 * a - 1)) / np.sinh(3)
    return surface(xyz(x, hill(x, z), z), xyz(a, b, 0))


def grove():
    rng = np.random.default_rng(98)
    data, indices = [], []
    base = 0
    for j in range(790):
        x = rng.uniform(-39, 39)
        z = rng.uniform(-46, 14)
        if j < 10:
            x, z = [
                (-14, -3.9),
                (-11, -4.9),
                (-7, -4.3),
                (-5.6, -5),
                (-3, -6.1),
                (11, -1),
                (12, 1),
                (-16, 2.5),
                (-15, 4),
                (-16, 5.3),
            ][j]
        if -6 < z < 9 and -18 < x < 10 and j >= 10:
            continue
        if -17 < z < -6 and -3 < x < 11:
            continue
        if -45 < z < -12 and abs(x) < 23 and j % 4:
            continue
        if z >= 8 and -20 < x < 20:
            continue
        h = rng.uniform(1.3, 6.8) * (0.84 if z > -6 else 1.12)
        r = h * rng.uniform(0.12, 0.205)
        y = hill(x, z) - 0.23
        near = abs(x) < 18 and z > -16
        rows, cols = (10, 53) if near else (6, 19)
        b, a = grid(rows, cols)
        a = a * 2 * pi
        for k in range(7):
            off = rng.random() * 6.28
            u = np.clip((b - 0.18) / 0.82, 0, 1)
            rad = np.sin(np.minimum(b * 2.9, 0.5) * pi) * (0.87 * (1 - u) ** 1.65 + 0.13 * (1 - u))
            branch = np.cos(a * 9 + off) + 0.55 * np.sin(a * 13 + off * 3) + 0.27 * np.cos(a * 22)
            rad = rad * (1 + 0.115 * branch) * r * (1 - k * 0.116)
            yy = y + h * (
                0.086
                + 0.126 * k
                + (0.44 - 0.022 * k) * b
                - (0.024 * branch + 0.035 * np.sin(a * 3 + off)) * (1 - b) ** 3
            )
            p = xyz(x + rad * np.sin(a), yy, z + rad * np.cos(a))
            q, i = surface(p, xyz(b, branch, k))
            data.append(q)
            indices.append(i + base)
            base += len(q)
    return np.concatenate(data), np.concatenate(indices)


class Stage:
    def __init__(self, ctx, shader):
        self.ctx = ctx
        self.shader = shader
        self.meshes = {}
        for name, obj in [
            ("sphere", ball(42, 64)),
            ("bead", ball(14, 22)),
            ("fur", hairs(145000)),
            ("fluff", hairs(485000, True)),
            ("cap", cap()),
            ("ground", ground()),
            ("pines", grove()),
        ]:
            self.meshes[name] = self.mesh(*obj)
        self.dynamic = {}

    def mesh(self, data, idx):
        buf = self.ctx.buffer(data)
        index = self.ctx.buffer(idx) if idx is not None else None
        vao = self.ctx.vertex_array(self.shader, [(buf, "3f 3f 3f", "ip", "inn", "iuv")], index)
        vao.vertices_buffer = buf
        return vao

    def draw(self, name, mat, pos, scale=1, rot=None):
        if rot is None:
            rot = np.identity(3)
        m = self.shader
        m["model"].write((rot * np.asarray(scale)).T.astype("f").tobytes())
        m["center"].value = tuple(pos)
        m["mat"].value = mat
        self.meshes[name].render()

    def fabric(self, p, uv, mat, flip=1):
        data, idx = surface(p, uv, flip)
        key = p.shape
        if key not in self.dynamic:
            self.dynamic[key] = self.mesh(data, idx)
        self.meshes["strip"] = self.dynamic[key]
        self.meshes["strip"].vertices_buffer.write(data)
        self.draw("strip", mat, v(0, 0, 0))

    def stem(self, points, r, mat):
        b, a = grid(42, 14)
        p0, p1, p2, p3 = points
        u = b[:, :, None]
        c = p0 * (1 - u) ** 3 + p1 * (3 * u * (1 - u) ** 2) + p2 * (3 * u * u * (1 - u)) + p3 * u**3
        d = unit(np.gradient(c, axis=0))
        f = unit(np.cross(d, [0, 0, 1]))
        g = np.cross(d, f)
        p = c + (f * np.sin(2 * pi * a)[:, :, None] + g * np.cos(2 * pi * a)[:, :, None]) * r * (
            1.28 - 0.45 * u
        )
        self.fabric(p, xyz(a, b, 0), mat)

    def scarf(self, c, R, s, t):
        b, a = grid(34, 116)
        f = b * 2 * pi
        th = a * 2 * pi
        r = 0.939 + 0.131 * np.sin(f) + 0.015 * np.cos(f * 3 + 0.3 * np.sin(th * 4))
        p = xyz(
            r * np.sin(th),
            -0.393 - 0.185 * np.cos(f) + 0.036 * np.sin(th * 2) + 0.036 * np.cos(th),
            r * np.cos(th),
        )
        self.fabric(c + (p * s) @ R.T, xyz(a * 6, b, 0), 4)
        for k in range(2):
            u, w = grid(66, 11)
            l = u * (1.14 + 0.51 * k)
            dx = -0.91 - l
            dy = (
                -0.38
                + 0.09 * u
                - 0.236 * np.sin(pi * u)
                + 0.13 * u * np.sin(l * 6 - t * 4 + k)
                + 0.23 * k * u
                + (w - 0.5) * 0.32
            )
            dz = (
                0.32
                - 0.48 * k
                + u * 0.11 * np.cos(t * 4 - l * 5)
                + (w - 0.5) * 0.19 * np.sin(u * 7 + t * 2)
                + 0.042 * np.cos(w * 2 * pi + u * 9)
            )
            p = xyz(dx, dy, dz)
            self.fabric(c + (p * s) @ R.T, xyz(u, w * 0.29, k + 1), 4)
        self.draw("sphere", 4, c + R @ (s * v(-0.965, -0.405, 0.2)), s * v(0.23, 0.228, 0.255), R)

    def face(self, c, r, R, blink, look, giant=False, small=False):
        for side in (-1, 1):
            th = 0.33 * side
            pt = v(sin(th) * 1.028, 0.112, cos(th) * 1.028)
            eye = R @ rotate(th, 0, -0.1)
            q = c + R @ (pt * r)
            name = "bead" if small else "sphere"
            self.draw(name, 6, q, r * v(0.179, 0.227 * blink, 0.098 * blink), eye)
            if blink > 0.13:
                off = v(look[0] - side * 0.030, look[1] * blink, 0.087 * blink)
                pupil = q + eye @ (off * r)
                self.draw(name, 7, pupil, r * v(0.099, 0.129 * blink, 0.042 * blink), eye)
                self.draw(
                    "bead",
                    8,
                    pupil + eye @ (r * v(-0.034, 0.054 * blink, 0.038 * blink)),
                    r * v(0.028, 0.028 * blink, 0.014 * blink),
                    eye,
                )
                if not small:
                    self.draw(
                        "bead",
                        8,
                        pupil + eye @ (r * v(0.033, -0.012 * blink, 0.042 * blink)),
                        r * 0.011 * blink,
                        eye,
                    )

    def cast(self, t):
        x, y, z, H, walk = travel(t)
        c = v(x, y, z)
        yaw = (
            0.83
            - 0.34 * S(10, 13, t)
            + 0.19 * S(14, 15, t)
            - 1.78 * S(23.6, 25.3, t)
            + 1.82 * S(26.18, 26.95, t)
            + 0.46 * S(38, 40, t)
        )
        tilt = (
            0.18 * S(11, 12, t)
            + 0.1 * S(14, 15, t)
            - 0.55 * S(22, 24.7, t)
            + 0.70 * S(26, 27, t)
            + 0.24 * S(28.8, 32, t)
            - 0.5 * S(39, 44, t)
        )
        roll = (
            0.065 * sin(t * 8) * walk
            + 0.19 * bell(13, 1, t)
            - 0.25 * bell(35.7, 0.81, t)
            + 0.13 * bell(37.8, 0.56, t)
        )
        R = rotate(yaw, roll, -tilt)
        r = 0.61
        s = r * v(1.02 / H**0.5, H, 0.965 / H**0.5)
        light = call(t)
        # The traveller's filament sways a fraction of a beat behind each landing.
        a = c + R @ (s * v(0, 0.87, 0))
        tip = c + R @ (
            s * v(0.34 + 0.08 * sin(t * 3), 1.84 + 0.086 * sin(t * 3.1) + 0.096 * sin(8 * t) * walk, 0.36)
        )
        tip += v(0.17, 0, 0) * S(38, 43, t)
        B = v(
            6.5,
            -3.12
            + 5.24 * S(28.2, 32.3, t)
            + 0.085 * sin(t * 1.9) * S(32, 33, t)
            - 0.38 * S(38, 42, t)
            + 0.36 * S(46, 50, t),
            -3.8,
        )
        G = rotate(-0.84 + 0.065 * sin(t * 0.9), 0.089 * bell(36.7, 0.9, t), 0.065 + 0.044 * S(38, 43, t))
        big = 4.95
        emerge = S(25.5, 30.2, t)
        bend = S(37.7, 43.94, t) - 0.76 * S(46.1, 51, t)
        root = B + v(-1.35, 4.53, 0.6)
        end = B + v(-3.07, 4.84 + 2.10 * emerge + 0.14 * sin(t * 1.8), 1.23)
        end = end * (1 - bend) + bend * (tip + v(0.416, 0.122, -0.012))
        power = reply(t)
        self.lamps = [(tip, 0.122, light), (end, 0.318 * S(25.5, 26.4, t), power)]
        for name, value in [
            ("sun1", (*tip, light)),
            ("sun2", (*end, power)),
            ("hero", (*c, r)),
            ("giant", (*B, big)),
        ]:
            self.shader[name].value = tuple(value)
        self.draw("ground", 0, v(0, 0, 0))
        self.draw("pines", 1, v(0, 0, 0))
        self.draw("sphere", 2, c, s, R)
        self.draw("fur", 3, c, s, R)
        for side in (-1, 1):
            foot = v(0.225 * side, -0.54 * H + 0.025, 0.22 + 0.15 * walk * side * sin(4 * t))
            self.draw(
                "sphere", 5, c + rotate(yaw) @ foot, v(0.153, 0.153, 0.24), rotate(yaw + side * 0.16)
            )
        self.scarf(c, R, s, t)
        self.stem([a, a + v(-0.13, 0.63, 0), tip + v(-0.18, 0.37, 0), tip], 0.024, 5)
        self.draw("sphere", 9, tip, 0.122)
        blink = 1 - 0.966 * max(
            bell(k, 0.084, t)
            for k in [
                3,
                6.26,
                9.76,
                12.41,
                14.54,
                17.72,
                20.4,
                23.1,
                23.38,
                26.03,
                28.14,
                32.52,
                35,
                36.65,
                36.98,
                41.1,
                44.2,
                46,
                50,
            ]
        )
        self.face(
            c,
            s,
            R,
            blink,
            (
                0.042 - 0.075 * S(23.4, 24, t) + 0.082 * S(26, 26.23, t),
                0.044 - 0.092 * S(22, 23, t) + 0.101 * S(26, 26.26, t),
            ),
        )
        self.draw("sphere", 11, B, big, G)
        self.draw("fluff", 12, B, big, G)
        self.draw("cap", 13, B, big, G)
        if t > 28.9:
            blink = S(29.2, 31.6, t) * (
                1 - 0.965 * max(bell(k, 0.205, t) for k in (32.7, 36.9, 42, 46.1, 53))
            )
            self.face(B, big, G, max(0.021, blink), (-0.044, -0.041), True)
        if t > 25.5:
            self.stem(
                [root, root + v(-0.64, 4.78 * emerge, 0), end + v(0.72, 1.7 + 1.55 * bend, 0), end],
                0.121 * S(25.5, 26.4, t),
                5,
            )
            self.draw("sphere", 10, end, 0.318 * S(25.5, 26.4, t))
        self.valley(t)

    def valley(self, t):
        rng = np.random.default_rng(277)
        for j in range(48):
            x = (-1) ** j * (3 + (j % 8 // 2) * 6.5) + rng.uniform(-2, 2)
            z = -13 - (j // 8) * 6 + rng.uniform(-2.8, 2.8)
            r = rng.uniform(2.1, 3.65)
            awake = S(46.8 + j * 0.108, 48.8 + j * 0.108, t)
            c = v(x, hill(x, z) + r * (-0.86 + awake * 1.07), z)
            R = rotate(-0.028 * x)
            self.draw("bead", 11, c, r, R)
            self.draw(
                "cap" if j < 12 else "bead",
                13,
                c + v(0, 0.0 if j < 12 else 0.23 * r, 0),
                r if j < 12 else r * v(0.98, 0.85, 0.98),
                R,
            )
            if awake > 0.05:
                self.face(c, r, R, awake, (0, -0.03), True, True)
                q = c + r * v(-0.48, 1.04 + 0.45 * awake, 0.25)
                self.stem([c, c + v(0, 2 * r, 0), q + v(0.24, 0.4, 0) * r, q], 0.032 * r, 5)
                self.draw("bead", 14, q, 0.104 * r * awake)
                self.lamps.append((q, 0.104 * r * awake, awake))


def travel(t):
    # Each arc has a short planted phase, with weight settling into the snow.
    u = min(15, max(0, (t - 0.28) / 0.77))
    n = math.floor(u)
    p = min(1, (u - n) / 0.8)
    f = 4 * p * (1 - p)
    x = -13.5 + 0.9 * (n + p)
    surprise = bell(26.52, 0.19, t) + 0.77 * bell(37.72, 0.18, t) + 1.24 * bell(38.22, 0.19, t)
    h = (
        1
        + 0.091 * f
        - 0.15 * bell(0.845, 0.102, u - n)
        + 0.02 * sin(4.4 * t)
        + surprise * 0.071
        - 0.10 * bell(23.7, 1.24, t)
    )
    y = hill(x, 0) + 0.694 * h + 0.309 * f + 0.47 * surprise
    return x, y, 0, h, 1 - S(11.4, 12, t)


def pulses(t, at):
    return sum(bell(k, 0.144, t) + 0.29 * bell(k + 0.13, 0.3, t) for k in at)


def call(t):
    return (
        0.43
        + 0.047 * sin(t * 4)
        - 0.33 * S(21, 25, t)
        + 0.42 * S(26.3, 27, t)
        + 0.83 * bell(20.66, 0.21, t)
        + 2.55 * pulses(t, [15, 15.5, 16.5, 37.55, 38.08])
        + 2.9 * bell(44.38, 0.47, t)
    )


def reply(t):
    return 0.46 * S(25.5, 26, t) + 2.5 * pulses(t, [26, 26.6, 27.7, 36.45]) + 2.8 * bell(44.38, 0.47, t)
