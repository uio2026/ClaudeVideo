"""Cut-out silhouettes for Wolf-Age, in the manner of shadow puppets.

Every creature is a set of closed polygons hung on bones. Outlines are drawn as
Catmull-Rom curves through control points (a point marked 'c' is a sharp corner).
Limbs are tapered outlines around a chain of joints. The shader unites the parts
with a smooth minimum, so joints read as one body.
"""
import math

import numpy as np

TAU = math.tau


# ----------------------------------------------------------------- geometry
def spline(points, n=6, closed=True):
    """Closed (or open) Catmull-Rom curve through points; a point (x, y, 'c') is a corner."""
    pts = [(p[0], p[1]) for p in points]
    corner = [len(p) > 2 and p[2] == 'c' for p in points]
    m = len(pts)
    P = np.array(pts, float)
    out = []
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0 = P[(i - 1) % m] if (closed or i > 0) else P[i]
        p1 = P[i]
        p2 = P[(i + 1) % m]
        p3 = P[(i + 2) % m] if (closed or i + 2 < m) else P[(i + 1) % m]
        t1 = np.zeros(2) if corner[i] else (p2 - p0) * 0.5
        t2 = np.zeros(2) if corner[(i + 1) % m] else (p3 - p1) * 0.5
        for k in range(n):
            s = k / n
            s2, s3 = s * s, s * s * s
            h00, h10, h01, h11 = 2 * s3 - 3 * s2 + 1, s3 - 2 * s2 + s, -2 * s3 + 3 * s2, s3 - s2
            out.append(h00 * p1 + h10 * t1 + h01 * p2 + h11 * t2)
    if not closed:
        out.append(P[-1])
    return np.array(out)


def circle(c, r, n=24):
    a = np.linspace(0, TAU, n, endpoint=False)
    return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], 1)


def ellipse(c, rx, ry, ang=0.0, n=28):
    a = np.linspace(0, TAU, n, endpoint=False)
    p = np.stack([rx * np.cos(a), ry * np.sin(a)], 1)
    return rot(p, ang) + np.array(c)


def rot(p, a, pivot=(0.0, 0.0)):
    p = np.asarray(p, float) - pivot
    c, s = math.cos(a), math.sin(a)
    return np.stack([c * p[:, 0] - s * p[:, 1], s * p[:, 0] + c * p[:, 1]], 1) + pivot


def place(p, x=0.0, y=0.0, s=1.0, a=0.0, flip=False):
    """Scale, rotate, mirror (face left) and move a polygon into scene space."""
    p = np.asarray(p, float) * s
    if a:
        p = rot(p, a)
    if flip:
        p = p * np.array([-1.0, 1.0])
        p = p[::-1]
    return p + np.array([x, y])


def limb(joints, radii, n=5, cap=10):
    """Tapered outline around a chain of joints, with round caps."""
    J = np.asarray(joints, float)
    R = np.asarray(radii, float)
    m = len(J)
    left, right = [], []
    for i in range(m):
        if i == 0:
            d = J[1] - J[0]
        elif i == m - 1:
            d = J[-1] - J[-2]
        else:
            d = (J[i + 1] - J[i - 1])
        d = d / (np.linalg.norm(d) + 1e-9)
        nrm = np.array([-d[1], d[0]])
        left.append(J[i] + nrm * R[i])
        right.append(J[i] - nrm * R[i])
    L = spline(left, n, closed=False)
    Rr = spline(right, n, closed=False)
    d1 = J[-1] - J[-2]
    a1 = math.atan2(d1[1], d1[0])
    end = [J[-1] + R[-1] * np.array([math.cos(a1 + math.pi / 2 - math.pi * k / cap), math.sin(a1 + math.pi / 2 - math.pi * k / cap)]) for k in range(1, cap)]
    d0 = J[0] - J[1]
    a0 = math.atan2(d0[1], d0[0])
    start = [J[0] + R[0] * np.array([math.cos(a0 + math.pi / 2 - math.pi * k / cap), math.sin(a0 + math.pi / 2 - math.pi * k / cap)]) for k in range(1, cap)]
    return np.vstack([L, np.array(end).reshape(-1, 2), Rr[::-1], np.array(start).reshape(-1, 2)])


def chain(origin, lengths, angles):
    """Forward kinematics: absolute joint positions from segment lengths and relative angles.
    Angles are measured from straight down (0 = pointing to the ground), positive = forward."""
    pts = [np.array(origin, float)]
    a = 0.0
    for L, da in zip(lengths, angles):
        a += da
        pts.append(pts[-1] + L * np.array([math.sin(a), -math.cos(a)]))
    return pts


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def blend(p, q, t):
    """Blend two pose dictionaries."""
    out = {}
    for k in p:
        a, b = p[k], q.get(k, p[k])
        if isinstance(a, tuple):
            out[k] = tuple(lerp(x, y, t) for x, y in zip(a, b))
        else:
            out[k] = lerp(a, b, t)
    return out


# --------------------------------------------------------------------- wolf
# Body in wolf units: withers 0.98 high, chest to rump about 1.4, ground at y = 0, facing +x.
WOLF_TORSO = [
    (0.42, 0.98), (0.15, 0.955), (-0.15, 0.925), (-0.42, 0.935), (-0.62, 0.905),
    (-0.745, 0.80), (-0.765, 0.66), (-0.665, 0.54), (-0.46, 0.55), (-0.28, 0.60),
    (0.0, 0.53), (0.28, 0.44), (0.50, 0.46), (0.62, 0.60), (0.645, 0.76), (0.56, 0.93),
]
WOLF_NECK = [(-0.20, 0.21), (0.05, 0.26), (0.28, 0.21), (0.37, 0.05), (0.33, -0.14),
             (0.12, -0.23), (-0.12, -0.25), (-0.25, -0.02)]
WOLF_HEAD = [
    (-0.10, 0.02), (-0.09, 0.12), (-0.03, 0.17), (-0.01, 0.19, 'c'), (0.035, 0.36, 'c'),
    (0.11, 0.195, 'c'), (0.16, 0.168), (0.23, 0.132), (0.33, 0.102), (0.43, 0.086),
    (0.49, 0.076), (0.512, 0.056), (0.505, 0.034), (0.47, 0.024), (0.36, 0.014),
    (0.24, 0.0), (0.14, -0.04), (0.04, -0.08), (-0.06, -0.06),
]
WOLF_EAR2 = [(0.045, 0.17, 'c'), (0.085, 0.335, 'c'), (0.15, 0.17, 'c')]
WOLF_JAW = [(-0.04, 0.0), (0.10, 0.012), (0.27, 0.016), (0.293, -0.004), (0.25, -0.03),
            (0.10, -0.046), (-0.02, -0.042)]
JAW_PIVOT = (0.18, 0.0)
WOLF_EYE = (0.20, 0.10)
NECK_PIVOT = (0.48, 0.82)
NECK_LEN = 0.30
HEAD_SCALE = 1.12


def wolf_pose(**kw):
    """Standing pose. Leg angles: (upper from vertical, middle relative, lower relative),
    positive = forward. Tail angles likewise, from straight down."""
    pose = dict(pitch=0.0, flex=0.0, neck=0.62, head=-0.66, jaw=0.0, tail=(-0.45, 0.12, 0.1),
                fl=(-0.15, 0.15, 0.25), fr=(-0.02, 0.06, 0.2), hl=(0.3, -0.8, 0.55), hr=(0.18, -0.7, 0.5),
                drop=0.0, ears=0.0)
    pose.update(kw)
    return pose


def gallop(phase, stretch=1.0):
    """Rotary gallop: a pose for phase in [0, 1). A leg swings forward while cos > 0."""
    def leg(ph, front):
        s = math.sin(TAU * ph)
        c = math.cos(TAU * ph)
        fold = max(0.0, c) ** 0.8
        if front:
            return (0.62 * s * stretch - 0.05, 0.1 - 1.3 * fold, 0.25 - 1.05 * fold)
        return (0.05 + 0.62 * s * stretch, -0.75 - 0.75 * fold, 0.55 + 0.7 * fold)
    p = phase
    return wolf_pose(
        pitch=0.07 * math.sin(TAU * p + 1.2),
        flex=0.15 * math.sin(TAU * p) * stretch,
        neck=0.42 + 0.08 * math.sin(TAU * p + 2.0),
        head=-0.5 + 0.05 * math.sin(TAU * p + 2.4),
        tail=(-1.3 + 0.12 * math.sin(TAU * p), -0.12 + 0.12 * math.sin(TAU * p + 1.0), 0.08),
        fl=leg(p + 0.5, True), fr=leg(p + 0.6, True), hl=leg(p, False), hr=leg(p + 0.08, False),
        drop=0.03 * math.cos(TAU * p * 2.0),
        ears=0.3,
    )


def _bend(pts, flex):
    pts = np.asarray(pts, float)
    out = []
    for x, y in pts:
        a = flex * math.tanh(x / 0.35)
        c, s = math.cos(a), math.sin(a)
        yy = y - 0.7
        out.append((c * x - s * yy, s * x + c * yy + 0.7))
    return np.array(out)


def _body_pt(P, px, py):
    q = _bend([(px, py + P['drop'])], P['flex'])
    return rot(q, P['pitch'], (0.0, 0.7))[0]


def _head_frame(P):
    npiv = _body_pt(P, *NECK_PIVOT)
    na = P['neck']
    hpiv = npiv + NECK_LEN * np.array([math.cos(na), math.sin(na)])
    return npiv, hpiv, na + P['head']


def head_point(P, hx, hy):
    """A point given in head coordinates, in wolf units."""
    _, hpiv, ha = _head_frame(P)
    return rot(np.array([[hx, hy]]) * HEAD_SCALE, ha)[0] + hpiv


def wolf(pose, x=0.0, y=0.0, s=1.0, flip=False, detail=6, teeth=False):
    """Polygons of a wolf in profile, facing +x unless flipped: list of (poly, k, mat).
    mat: 0 body, 1 head, 2 jaw and teeth, 3 far legs, 4 tail."""
    P = pose
    parts = []
    torso = spline([(a, b + P['drop']) for a, b in WOLF_TORSO], detail)
    torso = rot(_bend(torso, P['flex']), P['pitch'], (0.0, 0.7))
    parts.append((torso, 0.06, 0.0))
    npiv, hpiv, ha = _head_frame(P)
    parts.append((rot(spline(WOLF_NECK, detail), P['neck']) + npiv, 0.05, 0.0))
    e = P['ears']
    head_ctrl = [(px - 0.05 * e, py - 0.07 * e, *r) if py > 0.3 else (px, py, *r) for (px, py, *r) in WOLF_HEAD]
    H = HEAD_SCALE
    parts.append((rot(spline(head_ctrl, detail) * H, ha) + hpiv, 0.025, 1.0))
    ear2 = [(px - 0.05 * e, py - 0.07 * e, *r) if py > 0.3 else (px, py, *r) for (px, py, *r) in WOLF_EAR2]
    parts.append((rot(spline(ear2, 2) * H, ha) + hpiv, 0.0, 1.0))
    jp = np.array(JAW_PIVOT)
    jaw = rot(spline(WOLF_JAW, detail), -P['jaw']) + jp
    parts.append((rot(jaw * H, ha) + hpiv, 0.012, 2.0))
    if teeth and P['jaw'] > 0.05:
        for k, u in enumerate(np.linspace(0.16, 0.45, 5)):
            h = 0.06 if k == 4 else 0.022
            # each tooth is rooted well inside the jaw, so only the point shows
            up = np.array([[u - 0.014, 0.045], [u + 0.014, 0.045], [u + 0.002, 0.006 - h]])
            parts.append((rot(up * H, ha) + hpiv, 0.0, 2.0))
            lo = np.array([[u - 0.18 - 0.014, -0.03], [u - 0.18 + 0.014, -0.03], [u - 0.18 + 0.002, 0.018 + h]])
            if u - 0.18 > -0.02:
                parts.append((rot((rot(lo, -P['jaw']) + jp) * H, ha) + hpiv, 0.0, 2.0))

    def leg(origin, lengths, radii, angles):
        js = chain(origin, lengths, angles)
        toe = js[-1] + np.array([0.075, -0.004])
        return limb(js + [toe], list(radii) + [radii[-1] * 0.85], 4)
    fo, ho = _body_pt(P, 0.40, 0.72), _body_pt(P, -0.56, 0.74)
    for key, origin, front in [('fr', fo + [-0.035, 0.0], True), ('hr', ho + [0.045, 0.0], False),
                               ('fl', fo, True), ('hl', ho, False)]:
        if front:
            poly = leg(origin, [0.26, 0.29, 0.14], [0.11, 0.06, 0.042, 0.036], P[key])
        else:
            poly = leg(origin, [0.28, 0.30, 0.17], [0.15, 0.08, 0.044, 0.036], P[key])
        parts.append((poly, 0.07, 3.0 if key in ('fr', 'hr') else 0.0))
    base = _body_pt(P, -0.70, 0.86)
    js = chain(base, [0.2, 0.22, 0.18], P['tail'])
    parts.append((limb(js, [0.055, 0.095, 0.08, 0.03], 5), 0.05, 4.0))
    return [(place(poly, x, y, s, 0.0, flip), k * s, mat) for poly, k, mat in parts]


def wolf_eye(pose, x=0.0, y=0.0, s=1.0, flip=False):
    """Scene position of the near eye."""
    return place(np.array([head_point(pose, *WOLF_EYE)]), x, y, s, 0.0, flip)[0]


# --------------------------------------------------------------------- birds
def bird(flap, kind='raven', x=0.0, y=0.0, s=1.0, heading=0.0, bank=0.0, detail=4):
    """A bird seen from below or above, flying toward `heading` (0 = up the screen).
    flap in [0, 1): 0 wings level, 0.25 up, 0.5 level, 0.75 down. bank tilts one wing shorter."""
    up = math.sin(TAU * flap)
    span = 0.62 + 0.38 * math.cos(TAU * flap * 1.0) ** 2 if kind == 'raven' else 0.75 + 0.25 * math.cos(TAU * flap) ** 2
    fold = max(0.0, up) * 0.35
    parts = []
    if kind == 'eagle':
        body = [(0.0, 0.25), (0.045, 0.2), (0.07, 0.05), (0.06, -0.12), (0.03, -0.2), (-0.03, -0.2),
                (-0.06, -0.12), (-0.07, 0.05), (-0.045, 0.2)]
        head = [(0.0, 0.36, 'c'), (0.035, 0.3), (0.04, 0.24), (-0.04, 0.24), (-0.035, 0.3)]
        tail = [(0.035, -0.17), (0.1, -0.38), (0.0, -0.42), (-0.1, -0.38), (-0.035, -0.17)]
        wing = [(0.05, 0.08), (0.28, 0.13), (0.52, 0.1), (0.7, 0.06, 'c'), (0.78, 0.02, 'c'), (0.72, -0.0, 'c'),
                (0.8, -0.04, 'c'), (0.72, -0.05, 'c'), (0.78, -0.09, 'c'), (0.68, -0.09, 'c'), (0.72, -0.14, 'c'),
                (0.6, -0.12), (0.4, -0.15), (0.2, -0.12), (0.05, -0.08)]
    else:
        body = [(0.0, 0.2), (0.04, 0.16), (0.055, 0.04), (0.045, -0.1), (0.02, -0.16), (-0.02, -0.16),
                (-0.045, -0.1), (-0.055, 0.04), (-0.04, 0.16)]
        head = [(0.0, 0.33, 'c'), (0.03, 0.27), (0.035, 0.2), (-0.035, 0.2), (-0.03, 0.27)]
        tail = [(0.025, -0.14), (0.075, -0.3), (0.0, -0.36, 'c'), (-0.075, -0.3), (-0.025, -0.14)]
        wing = [(0.04, 0.06), (0.25, 0.1), (0.45, 0.07), (0.6, 0.02, 'c'), (0.66, -0.02, 'c'), (0.6, -0.03, 'c'),
                (0.65, -0.07, 'c'), (0.57, -0.07, 'c'), (0.6, -0.11, 'c'), (0.5, -0.1, 'c'), (0.52, -0.14, 'c'),
                (0.42, -0.11), (0.26, -0.11), (0.12, -0.09), (0.04, -0.07)]
    parts.append((spline(body, detail), 0.02))
    parts.append((spline(head, detail), 0.015))
    parts.append((spline(tail, detail), 0.015))
    wide = 1.3 if kind == 'eagle' else 1.22
    for side in (1.0, -1.0):
        sp = span * wide * (1.0 - 0.35 * bank * side)
        w = []
        for pt in wing:
            px, py = pt[0], pt[1]
            # folding pulls the outer wing back and in on the upstroke
            k = max(0.0, (px - 0.25) / 0.5)
            px2 = px * sp - fold * k * 0.25
            py2 = py - fold * k * 0.18 + up * 0.04 * k
            w.append((side * px2, py2, *pt[2:]))
        parts.append((spline(w, detail), 0.02))
    out = []
    for poly, k in parts:
        out.append((place(poly, x, y, s, heading), k * s, 0.0))
    return out


# --------------------------------------------------------------------- people
def figure(pose, x=0.0, y=0.0, s=1.0, flip=False, detail=5):
    """A cloaked figure in profile facing +x; feet at y = 0, height about 1.8.
    pose keys: lean, hips (l, r), knees (l, r), shoulders (l, r), elbows (l, r), head, cloak, prop, bob, build."""
    P = dict(lean=0.0, hips=(0.1, -0.1), knees=(0.05, 0.05), ankles=(0.0, 0.0), shoulders=(0.2, -0.3),
             elbows=(0.3, 0.2), head=0.0, cloak=0.0, prop=None, bob=0.0, build=1.0, helmet=False, beard=False,
             prop_angle=0.0, kneel=0.0)
    P.update(pose)
    b = P['build']
    parts = []
    hip = np.array([0.0, 0.95 + P['bob'] - 0.45 * P['kneel']])
    lean = P['lean']
    neck = hip + rot(np.array([[0.0, 0.62]]), -lean)[0]
    torso = [(-0.13 * b, 0.0), (0.12 * b, 0.0), (0.16 * b, 0.3), (0.15 * b, 0.52), (0.07, 0.62), (-0.07, 0.62),
             (-0.17 * b, 0.5), (-0.17 * b, 0.25)]
    parts.append((rot(spline(torso, detail), -lean) + hip, 0.03))
    hc = neck + rot(np.array([[0.02, 0.13]]), -lean - P['head'])[0]
    head = [(0.0, 0.12), (0.08, 0.08), (0.105, 0.0), (0.09, -0.07), (0.03, -0.11), (-0.06, -0.09), (-0.095, 0.0), (-0.07, 0.09)]
    if P['beard']:
        head = head[:3] + [(0.1, -0.12), (0.05, -0.22, 'c'), (-0.02, -0.14)] + head[5:]
    parts.append((rot(spline(head, detail), -lean - P['head']) + hc, 0.02))
    if P['helmet']:
        helm = [(-0.1, 0.02), (-0.08, 0.12), (0.0, 0.16), (0.08, 0.12), (0.11, 0.02), (0.13, 0.0, 'c'), (-0.12, 0.0, 'c')]
        parts.append((rot(spline(helm, detail), -lean - P['head']) + hc + [0.0, 0.02], 0.01))
    # legs
    for i, side_off in enumerate((0.03, -0.03)):
        js = chain(hip + [side_off, 0.0], [0.47, 0.46], [P['hips'][i], -abs(P['knees'][i]) if False else -P['knees'][i]])
        foot = js[-1] + np.array([0.14, 0.0]) + np.array([0.0, 0.02])
        parts.append((limb(js + [foot], [0.085 * b, 0.06 * b, 0.045, 0.035], 4), 0.03))
    # cloak: hangs from the shoulders behind, flutters
    c = P['cloak'] if P['cloak'] is not None else 0.0
    sh = neck + rot(np.array([[-0.05, -0.02]]), -lean)[0]
    cl = [(0.02, 0.02), (-0.14, -0.05), (-0.26 - 0.15 * c, -0.45 - 0.05 * c), (-0.32 - 0.3 * c, -0.95 + 0.12 * c),
          (-0.18 - 0.2 * c, -1.08 + 0.18 * c), (-0.05, -1.0 + 0.1 * c), (0.02, -0.6)]
    flutter = [(px + 0.04 * c * math.sin(py * 9 + c * 4), py) for px, py in cl]
    if P['cloak'] is not None:
        sc = P.get('cloak_len', 1.0)
        parts.append((rot(spline(flutter, detail) * [1.0, sc], -lean) + sh, 0.03))
    # arms
    arms = []
    for i in range(2):
        js = chain(sh + [0.03, -0.03], [0.32, 0.3], [P['shoulders'][i] + math.pi * 0.0, P['elbows'][i]])
        hand = js[-1] + (js[-1] - js[-2]) * 0.25
        parts.append((limb(js + [hand], [0.06 * b, 0.05 * b, 0.04, 0.035], 4), 0.025))
        arms.append(js)
    hand = arms[0][-1]
    fore = arms[0][-1] - arms[0][-2]
    fa = math.atan2(fore[1], fore[0])
    pr = P['prop']
    if pr == 'hammer':
        ang = fa + P['prop_angle']
        handle = rot(np.array([[-0.03, -0.02], [0.3, -0.02], [0.3, 0.02], [-0.03, 0.02]]), ang) + hand
        headp = rot(np.array([[0.26, -0.12], [0.42, -0.12], [0.44, 0.0], [0.42, 0.12], [0.26, 0.12], [0.24, 0.0]]), ang) + hand
        parts.append((handle, 0.0))
        parts.append((headp, 0.01))
    elif pr == 'spear':
        ang = fa + P['prop_angle']
        shaft = rot(np.array([[-0.9, -0.016], [0.95, -0.016], [0.95, 0.016], [-0.9, 0.016]]), ang) + hand
        tip = rot(np.array([[0.95, -0.045], [1.22, 0.0], [0.95, 0.045]]), ang) + hand
        parts.append((shaft, 0.0))
        parts.append((tip, 0.0))
    elif pr == 'horn':
        ang = P['prop_angle']
        hand = hc + rot(np.array([[0.1, -0.04]]), -lean - P['head'])[0]
        pts = []
        L = 0.7
        for k in range(13):
            u = k / 12
            cx = u * L
            cy = 0.18 * math.sin(u * math.pi * 0.9)
            r = 0.018 + 0.09 * u ** 2.2
            pts.append((cx, cy, r))
        top = [(px, py + r) for px, py, r in pts]
        bot = [(px, py - r) for px, py, r in pts][::-1]
        horn = rot(np.array(top + bot), ang) + hand
        parts.append((horn, 0.01))
    out = []
    for poly, k in parts:
        out.append((place(poly, x, y, s, 0.0, flip), k * s, 0.0))
    return out


def walk(phase, stagger=0.0):
    """Walk-cycle pose; stagger in [0, 1] makes it heavy and uneven."""
    a = TAU * phase
    sw = 0.42 * (1 - 0.3 * stagger)
    return dict(hips=(sw * math.sin(a), -sw * math.sin(a)),
                knees=(0.1 + 0.55 * max(0.0, math.cos(a)) ** 2, 0.1 + 0.55 * max(0.0, -math.cos(a)) ** 2),
                shoulders=(-0.3 * math.sin(a) * (1 - stagger), 0.3 * math.sin(a) * (1 - stagger)),
                elbows=(0.25, 0.25), bob=0.025 * math.cos(2 * a) - 0.05 * stagger, lean=0.08 + 0.25 * stagger)


# --------------------------------------------------------------------- horse
def horse(phase, x=0.0, y=0.0, s=1.0, legs=8, flip=False, detail=5):
    """A galloping horse in profile (Sleipnir has eight legs). Ground at y = 0, facing +x."""
    p = phase
    parts = []
    bob = 0.04 * math.cos(TAU * p * 2)
    pitch = 0.05 * math.sin(TAU * p)
    torso = [(0.75, 1.42), (0.35, 1.36), (-0.1, 1.38), (-0.55, 1.42), (-0.82, 1.33), (-0.92, 1.12), (-0.8, 0.9),
             (-0.4, 0.85), (0.1, 0.82), (0.55, 0.86), (0.85, 1.0), (0.92, 1.22)]
    parts.append((rot(spline(torso, detail), pitch, (0, 1.1)) + [0, bob], 0.05))
    neck_a = 0.95 + 0.08 * math.sin(TAU * p + 1.0)
    npiv = rot(np.array([[0.72, 1.3]]), pitch, (0, 1.1))[0] + [0, bob]
    neck = [(-0.1, 0.18), (0.25, 0.14), (0.62, 0.12), (0.66, -0.08), (0.3, -0.18), (-0.12, -0.2)]
    parts.append((rot(spline(neck, detail), neck_a) + npiv, 0.05))
    hpiv = npiv + 0.62 * np.array([math.cos(neck_a), math.sin(neck_a)])
    head = [(-0.05, 0.12), (0.06, 0.2, 'c'), (0.09, 0.1), (0.25, 0.06), (0.5, 0.02), (0.56, -0.06), (0.5, -0.12),
            (0.25, -0.13), (0.02, -0.12), (-0.08, -0.02)]
    parts.append((rot(spline(head, detail), neck_a - 1.75) + hpiv, 0.03))
    # flowing mane and tail
    mane = [(0.0, 0.16), (0.3, 0.2), (0.6, 0.17), (0.55, 0.1), (0.2, 0.08), (-0.15, 0.02)]
    parts.append((rot(spline(mane, detail), neck_a) + npiv + [-0.06, 0.05], 0.02))
    tb = rot(np.array([[-0.88, 1.3]]), pitch, (0, 1.1))[0] + [0, bob]
    tj = chain(tb, [0.3, 0.35, 0.3], [-1.9 + 0.15 * math.sin(TAU * p), -0.25, -0.1 + 0.2 * math.sin(TAU * p + 1)])
    parts.append((limb(tj, [0.05, 0.11, 0.09, 0.03], 4), 0.03))
    # legs: pairs of front and hind legs with phase offsets
    n = legs // 2

    def leg(ph, front):
        sn, cs = math.sin(TAU * ph), math.cos(TAU * ph)
        fold = max(0.0, cs) ** 0.8
        if front:
            return [0.55 * sn - 0.05, 0.15 - 1.2 * fold, 0.3 - 0.9 * fold]
        return [0.6 * sn, -0.8 - 0.6 * fold, 0.7 + 0.6 * fold]
    for i in range(n):
        off = i * 0.11
        for front in (True, False):
            origin = np.array([0.6 - 0.07 * i, 1.0]) if front else np.array([-0.6 + 0.06 * i, 1.05])
            origin = rot(np.array([origin]), pitch, (0, 1.1))[0] + [0, bob]
            ang = leg(p + (0.5 if front else 0.0) + off, front)
            js = chain(origin, [0.42, 0.38, 0.22] if front else [0.45, 0.42, 0.25], ang)
            hoof = js[-1] + np.array([0.05, -0.01])
            parts.append((limb(js + [hoof], [0.11, 0.065, 0.045, 0.04, 0.045], 4), 0.05))
    return [(place(poly, x, y, s, 0.0, flip), k * s, 0.0) for poly, k in parts]


# --------------------------------------------------------------------- the fire giant
def giant(arm=0.0, sword=0.0, x=0.0, y=0.0, s=1.0, detail=5):
    """Surtr from the front, from the waist up. arm: 0 down, 1 raised; sword: extra swing (radians).
    Returns (parts, blade polygon, blade tip) so the shader can light the sword separately."""
    parts = []
    body = [(-0.15, 1.95), (-0.32, 1.88), (-0.62, 1.78), (-0.78, 1.6), (-0.72, 1.2), (-0.55, 0.7), (-0.5, 0.0),
            (0.5, 0.0), (0.55, 0.7), (0.72, 1.2), (0.78, 1.6), (0.62, 1.78), (0.32, 1.88), (0.15, 1.95)]
    parts.append((spline(body, detail), 0.06))
    head = [(-0.16, 1.92), (-0.2, 2.15), (-0.18, 2.3), (-0.1, 2.42), (0.0, 2.46), (0.1, 2.42), (0.18, 2.3), (0.2, 2.15), (0.16, 1.92)]
    parts.append((spline(head, detail), 0.05))
    # a crown of horn-like spikes, flames finish it in the shader
    for k, (bx, h, lean) in enumerate([(-0.15, 0.32, -0.5), (-0.07, 0.42, -0.2), (0.07, 0.42, 0.2), (0.15, 0.32, 0.5)]):
        sp = np.array([[bx - 0.045, 2.36], [bx + 0.045, 2.36], [bx + lean * h * 0.6, 2.36 + h]])
        parts.append((sp, 0.02))
    # left arm hangs; right arm raises the sword
    la = chain((-0.68, 1.7), [0.62, 0.6], [-0.35, -0.1])
    parts.append((limb(la + [la[-1] + [0.0, -0.12]], [0.2, 0.16, 0.13, 0.12], 4), 0.06))
    sa = -0.3 + arm * 2.55 + sword
    ra = chain((0.68, 1.7), [0.62, 0.6], [sa, 0.25 * (1 - arm) - 0.2 * arm])
    hand = ra[-1] + (ra[-1] - ra[-2]) * 0.2
    parts.append((limb(ra + [hand], [0.2, 0.16, 0.13, 0.12], 4), 0.06))
    d = ra[-1] - ra[-2]
    ang = math.atan2(d[1], d[0]) + 0.5 * (1 - arm)
    blade = rot(np.array([[-0.1, -0.05], [2.6, -0.035], [2.95, 0.0], [2.6, 0.035], [-0.1, 0.05]]), ang) + hand
    guard = rot(np.array([[-0.12, -0.2], [-0.04, -0.2], [-0.04, 0.2], [-0.12, 0.2]]), ang) + hand
    parts.append((guard, 0.0))
    tip = rot(np.array([[2.95, 0.0]]), ang)[0] + hand
    out = [(place(poly, x, y, s), k * s, 0.0) for poly, k in parts]
    return out, place(blade, x, y, s), place(np.array([tip]), x, y, s)[0], place(np.array([hand]), x, y, s)[0]


# --------------------------------------------------------------------- tubes
def polyline_tube(pts, radii):
    """Array of (x, y, r, arc length) for a polyline with a radius per point."""
    pts = np.asarray(pts, float)
    seg = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return np.c_[pts, np.asarray(radii, float), seg].astype('f4')


class Tree:
    """A great ash grown once from a seed; branches sway or shudder per frame."""

    def __init__(self, seed=7, height=2.6):
        rng = np.random.default_rng(seed)
        self.branches = []
        self.rng = rng
        self.branches.append(dict(parent=-1, at=0.0, angle=0.0, length=height * 0.46, r0=0.3, r1=0.19, depth=0, bend=0.05))
        limbs = np.linspace(-1.3, 1.3, 9)
        for k, a in enumerate(limbs):
            at = 0.62 + 0.38 * (1 - abs(a) / 1.3) * 0.8 + rng.uniform(-0.05, 0.05)
            self._grow(0, min(at, 0.99), a * 0.9 + rng.normal(0, 0.06), height * (0.42 + 0.14 * rng.random()) * (1.1 - 0.2 * abs(a)),
                       0.13 * (1.1 - 0.3 * abs(a)), 1)
        self.roots = []
        for a in [-2.05, -1.7, -2.4, 1.75, 2.1, 2.45, -1.4, 1.45]:
            self.roots.append((a + rng.normal(0, 0.08), 0.5 + 0.45 * rng.random()))

    def _grow(self, parent, at, angle, length, r0, depth):
        idx = len(self.branches)
        # branches curve back toward the sky, as an ash's do
        bend = -angle * 0.35 + self.rng.normal(0, 0.15)
        self.branches.append(dict(parent=parent, at=at, angle=angle, length=length, r0=r0, r1=r0 * 0.5,
                                  depth=depth, bend=bend))
        if depth >= 4:
            return
        kids = 3 if depth < 3 else 2
        for k in range(kids):
            side = -1 if k % 2 == 0 else 1
            a = angle + side * (0.35 + 0.3 * self.rng.random()) + self.rng.normal(0, 0.12)
            self._grow(idx, 0.3 + 0.62 * (k + self.rng.random()) / kids, a,
                       length * (0.58 + 0.14 * self.rng.random()), r0 * 0.52, depth + 1)

    def tubes(self, t=0.0, sway=0.0, shudder=0.0, x=0.0, y=0.0, s=1.0, segs=6):
        """List of (points array, k) for the trunk, branches and roots."""
        out = []
        frames = {}
        for i, b in enumerate(self.branches):
            if b['parent'] < 0:
                base, ang = np.array([0.0, 0.0]), b['angle']
            else:
                pb, pa, pts = frames[b['parent']]
                k = b['at'] * (len(pts) - 1)
                j = min(int(k), len(pts) - 2)
                u = k - j
                base = pts[j] * (1 - u) + pts[j + 1] * u
                ang = b['angle']
            d = b['depth']
            wob = sway * (0.02 + 0.03 * d) * math.sin(t * 1.3 + i * 0.7)
            wob += shudder * (0.012 + 0.02 * d) * math.sin(t * 23.0 + i * 2.1) * math.sin(t * 7.0 + i)
            ang = ang + wob
            pts = [base]
            a = ang
            step = b['length'] / segs
            for k in range(segs):
                a += b['bend'] / segs
                pts.append(pts[-1] + step * np.array([math.sin(a), math.cos(a)]))
            pts = np.array(pts)
            frames[i] = (base, ang, pts)
            radii = np.linspace(b['r0'], b['r1'], len(pts))
            if b['parent'] < 0:
                radii = b['r0'] * (1 + 0.6 * np.exp(-np.linspace(0, 1, len(pts)) * 6)) * np.linspace(1, 0.7, len(pts))
            out.append((polyline_tube(pts * s + [x, y], radii * s), 0.02 * s if d <= 1 else 0.004 * s))
        for a, L in self.roots:
            pts = [np.array([0.0, 0.02])]
            aa = math.copysign(1.75, a)
            for k in range(6):
                aa += 0.12 * np.sign(a)
                pts.append(pts[-1] + L * 1.4 / 6 * np.array([math.sin(aa), math.cos(aa)]))
            pts = np.array(pts)
            out.append((polyline_tube(pts * s + [x, y], np.linspace(0.13, 0.025, len(pts)) * s), 0.05 * s))
        return out

    def tips(self, t=0.0, x=0.0, y=0.0, s=1.0):
        """End points of the outer twigs (for snow cascades and flames)."""
        res = []
        for poly, k in self.tubes(t, x=x, y=y, s=s):
            res.append(poly[-1, :2])
        return np.array(res)


def serpent_body(t, x0, x1, base_y, amp, waves, r_head, r_tail, n=90, phase_speed=1.0, rise=0.0, head_up=0.0):
    """Centerline of the World Serpent from tail (x0) to head (x1): a travelling wave; the front lifts by `rise`."""
    pts, radii = [], []
    for i in range(n):
        u = i / (n - 1)
        xx = x0 + (x1 - x0) * u
        yy = base_y + amp * math.sin(TAU * waves * u - t * phase_speed) * (0.4 + 0.6 * u)
        yy += rise * smooth((u - 0.6) / 0.4) * 1.0
        if head_up:
            yy += head_up * smooth((u - 0.85) / 0.15) * 0.6
        pts.append((xx, yy))
        radii.append(r_tail + (r_head - r_tail) * (0.25 + 0.75 * math.sin(math.pi * min(u * 1.15, 1.0) * 0.5)))
    return np.array(pts), np.array(radii)


def snake_head(pos, ang, s=1.0, jaw=0.0, detail=5):
    """A serpent's head in profile at pos, pointing along ang."""
    upper = [(-0.05, 0.12), (0.2, 0.16), (0.45, 0.14), (0.62, 0.08), (0.7, 0.02), (0.66, -0.01), (0.3, -0.02), (-0.05, -0.04)]
    lower = [(0.0, 0.0), (0.3, 0.0), (0.6, -0.01), (0.62, -0.05), (0.3, -0.09), (0.0, -0.1)]
    brow = [(0.25, 0.13), (0.42, 0.24, 'c'), (0.5, 0.13)]
    parts = [(spline(upper, detail), 0.02), (spline(brow, 2), 0.0)]
    lo = rot(spline(lower, detail), -jaw, (0.05, 0.0))
    parts.append((lo, 0.01))
    if jaw > 0.1:
        for k, u in enumerate(np.linspace(0.2, 0.55, 4)):
            h = 0.09 if k == 0 else 0.04
            parts.append((np.array([[u - 0.02, -0.01], [u + 0.02, -0.01], [u, -0.01 - h]]), 0.0))
    return [(rot(poly * s, ang) + pos, k * s, 1.0) for poly, k in parts]


def lightning(start, end, seed, branches=3, rough=0.22, levels=6):
    """A forked bolt: list of polylines (main channel first) with radii."""
    rng = np.random.default_rng(seed)

    def bolt(a, b, lv, r):
        pts = [np.array(a, float), np.array(b, float)]
        disp = rough * np.linalg.norm(np.array(b) - np.array(a))
        for _ in range(lv):
            new = [pts[0]]
            for p0, p1 in zip(pts, pts[1:]):
                mid = (p0 + p1) / 2
                d = p1 - p0
                nrm = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9)
                new += [mid + nrm * rng.normal(0, disp), p1]
            pts = new
            disp *= 0.55
        pts = np.array(pts)
        return polyline_tube(pts, np.full(len(pts), r))
    out = [bolt(start, end, levels, 0.006)]
    main = out[0]
    for k in range(branches):
        i = rng.integers(len(main) // 5, len(main) * 3 // 4)
        p = main[i, :2]
        d = np.array(end) - np.array(start)
        ang = math.atan2(d[1], d[0]) + rng.choice([-1, 1]) * rng.uniform(0.4, 0.9)
        L = np.linalg.norm(d) * rng.uniform(0.15, 0.35)
        q = p + L * np.array([math.cos(ang), math.sin(ang)])
        out.append(bolt(p, q, levels - 1, 0.003))
    return out
