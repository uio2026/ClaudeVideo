"""Shot list and blocking shared by Blender and the orbital compositor."""

from math import cos, pi, sin

import numpy as np

V = lambda *v: np.array(v, dtype=float)


def unit(v):
    return v / max(1e-9, np.linalg.norm(v))


def move(p=(0, 0, 0), s=1):
    m = np.eye(4)
    m[:3, 3] = p
    m[:3, :3] *= s
    return m


def rot(k, a):
    m = np.eye(4)
    i = (k + 1) % 3
    j = (k + 2) % 3
    m[i, i] = m[j, j] = cos(a)
    m[i, j] = -sin(a)
    m[j, i] = sin(a)
    return m


def X(a):
    return rot(0, a)


def Y(a):
    return rot(1, a)


def Z(a):
    return rot(2, a)


def ease(t):
    a = min(max(t, 0), 1)
    return a * a * (3 - 2 * a)


def blend(a, b, t):
    return (1 - t) * a + t * b


def path(t):
    f = t - 51
    g = ease(-f / 7)
    return V(
        g * (7 * sin(f * 1.29) + 3 * sin(f * 0.59)),
        -275 + f * 14 - min(f, 0) ** 2 * 0.41,
        g * (4 * cos(f * 1.42) + 1.8 * sin(f * 0.6)),
    )


def ship(t):
    f = t - 51
    g = ease(-f / 7)
    p = path(t)
    s = ease((t - 68) / 5)
    a = max(0, t - 68)
    p += V(0.86 * a * a, -0.46 * a * a, -1.25 * a * a)
    roll = g * (0.61 * sin(f * 1.29) + 0.18 * sin(f * 0.75)) + 1.32 * ease((t - 67.4) / 6)
    return (
        move(p)
        @ Z(-g * 0.21 * cos(f * 1.29) - s * 0.81)
        @ X(-g * 0.145 * sin(f * 1.42) - s * 0.6)
        @ Y(roll)
    )


def seed(t):
    if t <= 68:
        return (ship(t) @ move((0, -0.96, 1.29)))[:3, 3]
    a = min(1, (t - 68) / 13)
    return V(0, (-37.96) * (1 - a) ** 2.9, 1.29 * (1 - a) + 3.5 * sin(pi * a))


def camera(eye, aim, angle, roll):
    z = unit(eye - aim)
    x = unit(np.cross(V(0, 0, 1), z))
    y = np.cross(z, x)
    m = move(eye)
    m[:3, :3] = np.stack([x, y, z], 1)
    return m @ Z(roll), angle


cuts = {
    0: "Winter",
    11: "The spark / Cycles insert",
    20: "Courier",
    29: "The belt",
    37: "Passage",
    43: "Slingshot",
    51: "The heliostat",
    59: "Alignment",
    66: "Separation",
    71: "Freefall",
    76: "Catch",
    81: "Hold",
    84: "Fusion",
    94: "Unfurl",
    102: "First light",
    114: "Title",
    116: "Credits",
}


def scene(t):
    objects = {}

    def cam(*args):
        return camera(*args), objects

    if t < 20:
        return cam(
            V(0, 0, 0), V(0.14 - 0.018 * t, 1, 0.067 - 0.005 * t), 64 - t * 0.72, -0.23 + 0.009 * t
        )
    if t >= 102:
        u = (t - 102) / 12
        p = V(-9 + u * 16, 11 + u * 56, 2 + u * 5)
        objects["Peregrine"] = move(p) @ Z(-0.26 + 0.2 * u) @ X(0.038) @ Y(-0.47 + 0.5 * u)
        return cam(V(0, 0, 0), V(-0.07 + 0.13 * u, 1, 0.158 - 0.10 * u), 69 - 9 * u, 0.12 - 0.12 * u)
    p = ship(t)[:3, 3]
    s = seed(t)
    if t < 77:
        objects["Peregrine"] = ship(t)
    if t < 81:
        objects["Ember"] = move(s) @ Z(t * 0.95) @ X(0.6 * t)
    if t >= 43:
        u = ease((t - 84) / 9)
        objects["Socket"] = move((0, 7.43, 0)) @ Y(-t * 0.15)
        objects["Crown"] = Y(0.036 * t)
        objects["Dial"] = Y(-0.09 * t) @ X(0.26 * sin(t * 0.21))
        objects["Orbit"] = Y(0.2 * t) @ Z(0.59 + sin(t * 0.2) * 0.245)
        for j in range(3):
            objects["Gate%d" % j] = move((0, -151 + 47 * j, 0), 1.2 - j * 0.17) @ Y(
                t * (0.15 if j != 1 else -0.18) + j * 1.3
            )
        for j in range(16):
            objects["Mirror%02d" % j] = (
                Y(2 * pi * j / 16 + 0.036 * t)
                @ move((0, 0, 32))
                @ X(-1.73 + 2.66 * ease((t - 84 - j * 0.09) / 8))
            )
    if t < 51:
        g = ease((51 - t) / 5)
        p += V(0.07 * sin(18 * t) + 0.048 * cos(10 * t), 0.08 * sin(14 * t), 0.085 * cos(15.5 * t)) * g
    if t < 29:
        u = (t - 20) / 9
        a = -1.14 + 2.26 * u
        return cam(
            p + V(18 * sin(a), 18 * cos(a), 4.2 + 3 * sin(4 * u)),
            p + V(1.4 - 3 * u, 0, 0),
            64 - 15 * u,
            0.26 - 0.55 * u,
        )
    if t < 37:
        u = (t - 29) / 8
        return cam(
            p + V(6.3 - 9 * u, -10 - 11 * u, 3.6 + 2 * sin(4 * u)),
            p + V(0.1, 2, 0.02),
            76 - 17 * u,
            -0.18 * cos(2 * t),
        )
    if t < 43:
        u = (t - 37) / 6
        return cam(
            p + V(-13 - 13 * sin(pi * u), 11 - 25 * u, -3.4 + 10 * u),
            p + V(0, 2, 0),
            49,
            0.33 * sin(2 * u),
        )
    if t < 51:
        u = (t - 43) / 8
        return cam(
            p + V(3 * cos(5 * u), -13 - 9 * u, 2.55 + 5 * u),
            p + V(0, 3, 0.32 + 1.71 * u),
            75 - 11 * u,
            0.23 * sin(1.55 * t) * (1 - u),
        )
    if t < 59:
        u = (t - 51) / 8
        return cam(
            V(58 + 106 * u, -300 + 174 * u, 22 + 48 * u),
            V(-4, -87 + 75 * u, 2),
            61 - 18 * u,
            -0.28 + 0.48 * u,
        )
    if t < 66:
        u = (t - 59) / 7
        return cam(
            p + V(4.2 * cos(4 * u), -11.5 - 5 * u, 3), p + V(0, 5, 1.44), 73 + 16 * u, -0.35 + 1.09 * u
        )
    if t < 71:
        u = (t - 66) / 5
        return cam(
            s + V(-6.4 - 6 * u, -3.7 + 7 * u, 2.81 - 4 * u),
            blend(p, s, 0.56 + 0.44 * ease(u)),
            61 - u * 13,
            -0.34 + 0.52 * u,
        )
    if t < 76:
        u = (t - 71) / 5
        return cam(
            s + V(3.6 - 2 * u, -8 + 4 * u, 1.7),
            s + V(0.81 - 0.81 * u, 0, -0.28),
            66 - 18 * u,
            -0.27 + 0.65 * u,
        )
    if t < 81:
        u = (t - 76) / 5
        return cam(s + V(0.69 - 0.52 * u, -3.7 + 2.61 * u, 0.65 - u), s, 56 + 12 * u, 0.18 - 0.75 * u)
    if t < 84:
        return cam(V(0, -42, 0), V(0, 0, 0), 60, 0)
    if t < 94:
        u = (t - 84) / 10
        return cam(V(-57 + 103 * u, -74 - 49 * u, -17 + 54 * u), V(0, 0, 0), 57 + 24 * u, 0.41 - 0.5 * u)
    u = (t - 94) / 8
    return cam(V(168 - 51 * u, -89 - 163 * u, 48 + 32 * u), V(0, 0, 0), 64 - 12 * u, -0.32 + 0.41 * u)


def belt(rng):
    positions = []
    sizes = []
    for i in range(3200):
        time = rng.uniform(15, 51)
        a = rng.random() * pi * 2
        size = 10 ** rng.uniform(-0.9, 1.25)
        r = 29 + size * 1.4 + rng.uniform(0, 143) ** 1.09
        if i % 8 == 0:
            size *= 0.065
            r = 11 + size * 2 + rng.random() * 19
        positions.append(path(time) + V(r * cos(a), 0, r * sin(a)))
        sizes.append(size)
    for t, a, r, s in [
        (30.2, -0.14, 18, 9),
        (31.5, 3.6, 15, 7),
        (33.6, 5.4, 22, 13),
        (35.7, 0.28, 19, 11),
        (38.3, 0.9, 21, 12),
        (41, 1.8, 18, 11),
        (44, 3, 20, 10),
        (45.7, 5.68, 15, 7),
        (47.4, 3.35, 18, 9),
        (48.3, -0.44, 22, 15),
    ]:
        positions.append(path(t) + V(r * cos(a), 0, r * sin(a)))
        sizes.append(s)
    return np.stack(positions), np.array(sizes), rng.random((len(sizes), 3))
