"""Original animated natural history diagrams. All examples are schematic."""

import math
import random
from functools import lru_cache
from math import cos, pi, sin

from PIL import Image, ImageDraw, ImageFont

ivory = "#fff3d9"
gold = "#f9bd70"
blue = "#72ddcd"
rust = "#f98968"
slate = "#608985"
leaf = "#bbdc8b"
dim = "#a3c9bf"
ink = "#092528"
fonts = [
    ["GARA.TTF", "Georgia.ttf", "DejaVuSerif.ttf"],
    ["seguisb.ttf", "Arial Bold.ttf", "DejaVuSans-Bold.ttf"],
    ["segoeui.ttf", "Arial.ttf", "DejaVuSans.ttf"],
    ["msyhbd.ttc", "PingFang.ttc", "NotoSansCJK-Bold.ttc"],
    ["GARAIT.TTF", "georgiai.ttf", "DejaVuSerif-Italic.ttf"],
]


@lru_cache(None)
def font(size, style):
    for f in fonts[style]:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    raise RuntimeError("Missing font " + str(fonts[style]))


def label(d, x, y, s, sz=28, color=ivory, style=1, align="mm", width=980, shadow=0):
    while font(sz, style).getlength(s) > width:
        sz -= 1
    d.text(
        (x, y),
        s,
        font=font(sz, style),
        fill=color,
        anchor=align,
        stroke_width=shadow,
        stroke_fill="#051419",
    )


def S(a, b, t):
    k = min(1, max(0, (t - a) / (b - a)))
    return k * k * (3 - 2 * k)


def mix(a, b, x):
    r = lambda c: [int(c[i : i + 2], 16) for i in [1, 3, 5]]
    return tuple(round(u + (v - u) * x) for u, v in zip(r(a), r(b)))


def chart(key, u, t, late):
    W, H = 1050, 730
    im = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(im)
    rng = random.Random(17)

    def dot(x, y, r, c=gold, edge=None, w=2, ratio=1):
        d.ellipse((x - r, y - r * ratio, x + r, y + r * ratio), fill=c, outline=edge, width=w)

    def line(a, b, c=slate, w=3, z=1):
        d.line((a, (a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z)), fill=c, width=w)

    def txt(x, y, s, c=ivory, k=28):
        label(d, x, y, s, k, c)

    def tick(y, s):
        txt(515, y, s, gold, 24)

    def curve(pts, c, w=3):
        d.line(pts, fill=c, width=w, joint="curve")

    def bone(a, b, w, c):
        line(a, b, c, int(1.22 * w))
        for x, y in [a, b]:
            dot(x, y, w, c)
        line(a, b, ivory, 2)

    def branch(a, b, p, q, c):
        path = []
        for i in range(61):
            z = min(i / 60, S(p, q, u))
            path.append((a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * S(0.08, 0.86, z)))
        curve(path, c, 5)
        dot(*path[-1], 7, c)

    if key in ("tree", "radiation", "kin", "apes"):
        labels = {
            "tree": ["Fern", "Bird", "Human", "Whale"],
            "kin": ["Pig", "Deer", "Hippo", "Whale"],
            "apes": ["Gorilla", "Human", "Chimpanzee", "Bonobo"],
            "radiation": ["Elephant", "Human", "Bat", "Whale"],
        }[key]
        nodes = [(84, 341), (292, 432), (506, 510)]
        ends = [(759, y) for y in [101, 261, 421, 581]]
        line((21, 341), nodes[0], ivory, 5)
        for i, a in enumerate(nodes):
            if i:
                branch(nodes[i - 1], a, 0.04 + i * 0.095, 0.22 + i * 0.095, dim)
            branch(a, ends[i], 0.06 + i * 0.11, 0.32 + i * 0.10, [leaf, blue, gold][i])
            dot(*a, 11, ink, ivory, 3)
        branch(nodes[2], ends[-1], 0.32, 0.57, gold)
        for i, (x, y) in enumerate(ends):
            c = [leaf, blue, gold, gold][i]
            label(d, x + 23, y, labels[i], 31, c, 1, "lm", 255)
            if u > 0.6:
                z = 0.5 + 0.5 * sin(t * 2.5 - i)
                dot(x, y, 12 + z * 9, None, c, 2)
        if u > 0.54:
            x, y = nodes[1 if key == "apes" else 2]
            label(d, x, 665, "Shared ancestor", 25, ivory)
            line((x, 639), (x, y + 25), gold, 2)
            dot(x, y, 17 + 5 * sin(t * 3), None, gold)
    elif key in ("limbs", "digits"):
        if key == "limbs":
            for j, y in enumerate([204, 503]):
                x = 67
                a = 316 if j == 0 else 224
                b = 557 if j == 0 else 402
                txt(145, y - 109, ["HUMAN", "WHALE"][j], ivory, 24)
                if j:
                    arc = [
                        (62, 428),
                        (344, 386),
                        (566, 393),
                        (802, 436),
                        (958, 496),
                        (1003, 535),
                        (793, 615),
                        (588, 639),
                        (287, 604),
                        (68, 563),
                    ]
                    d.polygon(arc, fill="#133c43", outline=slate, width=2)
                bone((x, y), (a - 24, y), 25 + j * 10, gold)
                for m in [-1, 1]:
                    bone(
                        (a + 19, y + m * 24),
                        (b - 29, y + m * 29),
                        17 + 5 * j,
                        blue if u > 0.13 else slate,
                    )
                for k in range(8):
                    dot(b + 6 + 22 * (k // 4), y + (k % 4 - 1.5) * 24, 10, ivory)
                for i in range(5):
                    origin = b + 57
                    count = ([3, 4, 4, 4, 4] if j == 0 else [2, 8, 7, 5, 3])[i]
                    length = ([171, 268, 290, 275, 221] if j == 0 else [131, 496, 470, 363, 244])[i]
                    for k in range(count):

                        def point(f):
                            return (
                                origin + length * f,
                                y + (i - 2) * (23 + f * (38 if not j else 20)) + j * 35 * f * f,
                            )

                        bone(
                            point(k / count + 0.024),
                            point((k + 1) / count - 0.022),
                            9,
                            rust if u > 0.24 else slate,
                        )
            for j, (s, c) in enumerate(
                zip(["Upper arm", "Forearm", "Wrist", "Digits"], [gold, blue, ivory, rust])
            ):
                txt(152 + j * 246, 673, s, c, 25)
        else:
            bone((90, 362), (282, 362), 48, gold)
            for i in [-1, 1]:
                bone((385, 362 + i * 53), (502, 362 + i * 78), 35, blue)
            for i in range(8):
                a = (i - 3.5) * 0.194
                x, y = 544 + 93 * cos(a), 359 + 188 * sin(a)
                dot(x, y, 17, ivory)
                for k in range(3):
                    bone(
                        (x + (k * 73 + 34) * cos(a), y + (k * 73 + 34) * sin(a)),
                        (x + (k * 73 + 75) * cos(a), y + (k * 73 + 75) * sin(a)),
                        13,
                        rust,
                    )
                if u > i * 0.064:
                    txt(x + 286 * cos(a), y + 286 * sin(a), str(i + 1), gold)
    elif key == "strata":
        for j, c in enumerate(
            [
                "#8e6951",
                "#d6b087",
                "#60948e",
                "#ac805a",
                "#6b473b",
                "#674636",
                "#7bb3ab",
                "#c18b5a",
                "#6c483a",
            ]
        ):

            def bed(k):
                return [
                    (x, 64 + 65 * k + 16 * sin(x * 0.009 + k * 0.2) + 9 * cos(x * 0.017))
                    for x in range(55, 720, 4)
                ]

            d.polygon(bed(j) + bed(j + 1)[::-1], fill=c)
            for _ in range(80):
                x, y = rng.choice(bed(j))
                dot(x, y + rng.random() * 61, rng.uniform(0.5, 2), "#af9f7f")
        pts = [
            (353 + 1.94 * i * 0.05 * cos(i * 0.05), 361 + 1.94 * i * 0.05 * sin(i * 0.05))
            for i in range(692)
        ]
        curve(pts, ivory, 8)
        for j, s in enumerate(["90 Ma", "Fossil", "100 Ma"]):
            y = [216, 358, 489][j]
            line((716, y), (802, y), gold, 3, S(0.14 * j, 0.14 * j + 0.17, u))
            txt(905, y, s, gold if j == 1 else ivory, 34)
        tick(686, "Ma = million years ago")
    elif key == "clock":
        for i in range(120):
            a = i * pi / 60 - pi / 2
            xy = lambda r: (513 + cos(a) * r, 352 + sin(a) * r)
            line(
                xy(255),
                xy(231 if not i % 5 else 247),
                gold if not i % 5 else slate,
                4 if not i % 5 else 2,
            )
            if i % 15 == 0:
                txt(*xy(294), f"{i // 5:02d}", ivory, 27)
        kt = (
            (0.999934 + 0.000066 * S(0, 1, u))
            if late
            else 0.229 * S(0, 0.44, u) + 0.652 * S(0.48, 0.84, u)
        )
        d.arc((250, 89, 776, 615), start=-90, end=-90 + 360 * kt, fill=blue, width=7)
        a = kt * 2 * pi - pi / 2
        line((513, 352), (513 + 227 * cos(a), 352 + 227 * sin(a)), gold, 5)
        dot(513, 352, 11, gold)
        time = int(kt * 86400)
        d.rounded_rectangle((393, 391, 633, 455), 10, fill=ink)
        txt(513, 423, f"{time // 3600:02d}  {time // 60 % 60:02d}  {time % 60:02d}", ivory, 38)
        tick(697, ("Homo sapiens   •   ~5.7 seconds" if late else "24 hours   =   4.54 billion years"))
    elif key == "genes":
        bases = "ACCTGACTGGTC"
        pairs = (
            ["ACCTGACTGGTC", "ACTTGACTGGTC", "ACTTGACTGATC"]
            if not late
            else [bases, "ACTTGACTGGTC", "ACCTGACTGATC"]
        )
        for j, s in enumerate(pairs):
            y = 213 + j * 149
            txt(58, y, chr(65 + j), gold)
            for i, b in enumerate(s):
                x = 151 + 73 * i
                changed = b != bases[i]
                c = gold if changed else blue
                if i < 11:
                    line((x, y), (x + 72, y), slate, 3)
                dot(x, y, 28 if not changed else 32 + 3 * sin(3 * t), ink, c, 3)
                txt(x, y, b, c, 26)
        tick(637, "Gold marks changes from sequence A")
        for i in range(74):
            x = 76 + i * 12
            a = sin(i * 0.24 + t * 0.75) * 37
            line((x, 83 + a), (x, 83 - a), slate, 2)
            dot(x, 83 + a, 4, gold)
            dot(x, 83 - a, 4, blue)
    elif key in ("cells", "drift", "split", "beaks"):
        if key == "beaks":
            for j in [0, 1]:
                x, y = 223 + 496 * j, 326
                dot(x, y, 136, "#183d40", blue, 3)
                d.polygon(
                    [(x + 63, y - 62 - j * 42), (x + 232, y + 14), (x + 82, y + 39 + j * 46)], fill=gold
                )
                line((x + 67, y + 14), (x + 225, y + 14), ink, 4)
                dot(x + 10, y - 38, 23, ink, ivory, 4)
                dot(x + 16, y - 44, 6, ivory)
                for i in range(11):
                    a = i * 0.15 + 2.46
                    line(
                        (x + 80 * cos(a), y + 80 * sin(a)),
                        (x + 120 * cos(a), y + 120 * sin(a)),
                        slate,
                        2,
                    )
                txt(x + 31, 537, ["Shallower beak", "Deeper beak"][j], blue if j == 0 else gold)
            if u > 0.15:
                tick(649, "Drought survivors tended to have deeper beaks")
        else:
            if key == "split":
                for i in [0, 1]:
                    a = S(0.12, 0.63, u)
                    x = 521 + (2 * i - 1) * (164 + 108 * a)
                    dot(x, 351, 180, "#0b3438", slate, 2, 1.22)
                    for j in range(18):
                        xx = x + (j % 4 - 1.5) * 60 + 8 * sin(t + j)
                        yy = 214 + (j // 4) * 72 + 8 * cos(t + j)
                        dot(xx, yy, 17, mix(blue, gold, (a if i else 1 - a) if j % 3 else i))
                if u < 0.4:
                    dot(362 + 304 * (0.5 + 0.5 * sin(t * 1.3)), 339, 15, ivory)
                tick(659, "Gene flow" if u < 0.36 else "Isolated populations diverge")
            else:
                counts = [3, 7, 14] if key == "cells" else [4, 3, 12]
                for j, k in enumerate(counts):
                    x = 196 + 326 * j
                    if j:
                        line((x - 184, 360), (x - 141, 360), gold, 3)
                        d.polygon([(x - 130, 360), (x - 146, 353), (x - 146, 368)], fill=gold)
                    total = 4 if key == "drift" and j == 1 else 16
                    if j == 0 or u > 0.17 * j:
                        for i in range(total):
                            col = 2 if total == 4 else 4
                            xx = x + (i % col - (col - 1) / 2) * 65 + 5 * sin(i + j + t)
                            yy = 354 + (i // col - (col - 1) / 2) * 71 + 4 * cos(i * j + t)
                            c = gold if (i * 7 % total) < k else blue
                            dot(xx, yy, 25, ink, c, 3, 1.16)
                            dot(xx + 3, yy - 1, 13, c)
                        txt(x, 568, str(k) + " of " + str(total), gold)
                    txt(
                        x,
                        146,
                        (
                            ["Source", "Founders", "Island"]
                            if key == "drift"
                            else ["Generation 1", "Later", "Later still"]
                        )[j],
                        ivory,
                        25,
                    )
                tick(675, "Illustrative counts")
    elif key in ("oxygen", "symbiosis", "plastid", "colony", "spores"):

        def organelle(x, y, r, c):
            dot(x, y, r, ink, c, 3, 0.58)
            curve([(x + q * 0.01 * r, y + sin(q * 0.15) * r * 0.32) for q in range(-72, 73, 3)], c, 3)

        if key == "oxygen":
            for i in range(20):
                for j in range(3):
                    x = 60 + i * 48
                    y = 459 + 56 * j + 24 * sin(0.34 * i + t * 0.4)
                    dot(x, y, 24, "#0e5151", blue, 2)
                    dot(x + 6, y - 3, 11, leaf)
            for i in range(33):
                x = rng.uniform(120, 972)
                z = (t * 0.115 + rng.random()) % 1
                dot(x + sin(t + i) * 13, 449 - 365 * z, 4 + 10 * z, None, blue, 2)
            txt(283, 143, "Sunlight", gold, 35)
            txt(766, 179, "Oxygen", ivory, 38)
            for i in range(11):
                line((81 + i * 30, 219), (126 + i * 30, 350 + 18 * sin(i + t)), gold, 2)
            tick(655, "Cyanobacteria")
        if key in ("symbiosis", "plastid"):
            dot(637, 344, 272, "#103a3b", blue, 5, 0.92)
            dot(637, 344, 263, None, slate, 2, 0.92)
            dot(695, 288, 96, "#2e5656", ivory, 3)
            txt(695, 288, "Nucleus", ivory, 25)
            for i in range(147):
                x, y = rng.uniform(-240, 240), rng.uniform(-217, 217)
                if x * x + y * y < 216**2 and (x - 60) ** 2 + (y + 56) ** 2 > 111**2:
                    dot(x + 634 + 5 * sin(t + i), 344 + y, 3, slate)
            col = gold if key == "symbiosis" else leaf
            organelle(132 + 395 * S(0.12, 0.61, u), 355 + 25 * cos(t), 72, col)
            if key == "plastid":
                organelle(705, 478, 52, gold)
            if u > 0.61:
                organelle(801, 405, 47, col)
            tick(
                664,
                (
                    "Bacterium    →    mitochondrion"
                    if key == "symbiosis"
                    else "Cyanobacterium    →    chloroplast"
                ),
            )
        if key == "colony":
            for i in range(42):
                a = i * 2.399 + t * 0.06
                r = 39 * math.sqrt(i)
                x = 515 + r * cos(a)
                y = 347 + r * sin(a)
                dot(x, y, 31 + 2 * sin(i + t), "#183e3b", gold if i < 8 else blue, 3)
                dot(x + 6, y, 11, gold if i < 8 else blue)
                if i > 29:
                    curve(
                        [
                            (
                                x + (k * 2 + 28) * cos(a) + 7 * sin(t * 4 + k * 0.31),
                                y + (k * 2 + 28) * sin(a) + 6 * sin(t * 3 + k * 0.31),
                            )
                            for k in range(26)
                        ],
                        blue,
                        2,
                    )
            tick(679, "A colony with specialized cells")
        if key == "spores":
            for i in range(42):
                x, y = rng.uniform(43, 396), rng.uniform(94, 602)
                dot(
                    x + 7 * cos(i + t),
                    y + 14 * sin(t * 0.42 + i),
                    rng.uniform(11, 34),
                    "#554129",
                    gold,
                    2,
                )
                for a in [0, 2.094, 4.189]:
                    line((x, y), (x + 12 * cos(a), y + 12 * sin(a)), gold, 2)
            for i in range(11):
                path = [(690 + 12 * i + 9 * sin(j * 0.2 + i), 560 - j * 9) for j in range(51)]
                curve(path, slate, 6)
                j = (t * 14 + i * 6) % 50
                dot(*path[int(j)], 5, blue)
                curve([(690 + 12 * i, 561), (680 + 15 * i, 592), (580 + 32 * i, 621)], leaf, 4)
            txt(224, 672, "Spores", gold)
            txt(757, 672, "Water transport", blue)
    elif key == "egg":
        dot(470, 346, 345, "#b99b74", ivory, 6, 0.80)
        dot(470, 346, 324, "#476466", dim, 3, 0.79)
        dot(400, 434, 146, "#dc8544", gold, 4, 0.86)
        dot(665, 401, 97, "#225354", blue, 3)
        dot(443, 248, 157, "#184349", blue, 6, 0.64)
        curve(
            [
                (438 + cos(i * 0.04) * (0.53 * i + 11), 245 + sin(i * 0.04) * (0.4 * i + 9))
                for i in range(134)
            ],
            gold,
            26,
        )
        dot(492, 199, 29, gold)
        dot(504, 194, 6, ink)
        for a, b, s, c in [
            ((485, 151), (748, 84), "Amnion", blue),
            ((406, 452), (142, 616), "Yolk", gold),
            ((708, 502), (810, 591), "Shell", ivory),
        ]:
            line(a, b, c, 3, S(0.08, 0.5, u))
            dot(*a, 6, c)
            txt(b[0], b[1] - 24, s, c)
        for i in range(13):
            a = i * 0.16 + 1.72
            x, y = 470 + cos(a) * 319, 346 + sin(a) * 249
            dot(x, y, 6 + 2 * sin(t * 2 + i), rust)
        tick(683, "Cross section of a shelled egg")
    elif key == "extinction":
        for i, (event, age) in enumerate(
            zip(
                ["End Ordovician", "Late Devonian", "End Permian", "End Triassic", "End Cretaceous"],
                ["444", "~372–359", "252", "201", "66"],
            )
        ):
            y = 138 + i * 105
            c = gold if i == 2 else ivory
            label(d, 79, y, event, 33, c, 0, "lm")
            line((421, y), (745, y), slate, 2)
            x = 421 + 324 * S(i * 0.08, i * 0.08 + 0.22, u)
            dot(x, y, 10 + 3 * sin(t * 2 - i), c)
            label(d, 962, y, age + " Ma", 29, c, 1, "rm")
        tick(673, "Approximate ages in millions of years")
    elif key == "pollen":
        for x in (197, 830):
            for i in range(8):
                a = i * pi * 0.25 + 0.09 * sin(t)
                dot(x + 96 * cos(a), 419 + 96 * sin(a), 72, "#9b5144", rust, 3)
            dot(x, 419, 61, "#b67439", gold, 4)
            for i in range(31):
                a = i * 2.4
                dot(x + 7 * math.sqrt(i) * cos(a), 419 + 7 * math.sqrt(i) * sin(a), 6, gold)
        a = 0.5 - 0.5 * cos(t * 0.73)
        x, y = 197 + 633 * a, 313 - 167 * sin(pi * a)
        for i in [-1, 1]:
            dot(x + 34 * i, y - 42 - 10 * sin(t * 22), 51, "#649591", blue, 3, 0.66)
        dot(x, y, 73, gold, ink, 3, 0.56)
        for q in [-41, -11, 19]:
            line((x + q, y - 31), (x + q, y + 31), ink, 17)
        dot(x + 60, y, 32, ink, ivory)
        dot(x + 65, y - 7, 5, ivory)
        for i in range(18):
            dot(x + rng.uniform(-53, 53), y + 40 + rng.uniform(-7, 7), 4, gold)
        tick(683, "Pollen travels between flowers")
    else:
        raise ValueError(key)
    return im
