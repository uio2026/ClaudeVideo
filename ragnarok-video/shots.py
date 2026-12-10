"""The shots of Wolf-Age, in order. Each returns uniforms, silhouettes and the grade for a local time."""
import math

import numpy as np

import captions
import rigs
from timeline import ease, keys, ramp, shot


ASPECT = 16 / 9


def to_uv(q, k, cam):
    """Screen uv of a point q in a layer with parallax k (inverse of view() in common.glsl)."""
    cx, cy, zoom, roll = cam
    zk = 1 + (zoom - 1) * k
    px, py = (q[0] - cx * k) * zk, (q[1] - cy * k) * zk
    c, s = math.cos(-roll), math.sin(-roll)
    px, py = c * px - s * py, s * px + c * py
    return (0.5 + px / (2 * ASPECT), 0.5 + py / 2)


def shake(t, amp, freq=9.0, seed=0.0):
    """Smooth camera shake offsets (x, y, roll)."""
    def n(x, s):
        return (math.sin(x * 1.7 + s) * 0.5 + math.sin(x * 2.9 + s * 2.1) * 0.3 + math.sin(x * 5.3 + s * 0.7) * 0.2)
    x = t * freq
    return amp * n(x, seed), amp * n(x, seed + 4.0), amp * 0.08 * n(x, seed + 9.0)


# ------------------------------------------------------------- 4 the sun is swallowed
SUN = (0.78, 0.40)
WOLF_S = 0.9
STRIDE = 1.25
BITE = 10.0


def skywolf_pose(t):
    pose = rigs.gallop((t / STRIDE) % 1.0, stretch=1.0)
    lunge = ramp(7.4, 9.4, t)
    pose['head'] += -0.25 * lunge
    pose['neck'] += -0.32 * lunge
    pose['jaw'] = keys(t, [(7.6, 0.0), (9.3, 0.95), (9.72, 0.98), (10.0, 0.0)])
    pose['ears'] = 0.35 + 0.5 * lunge
    return pose


def _mouth_offset(pose):
    # a point inside the muzzle, in wolf units relative to the wolf origin
    return rigs.head_point(pose, 0.33, 0.02)


def skywolf_origin(t):
    m = _mouth_offset(skywolf_pose(BITE)) * WOLF_S
    x_end, y_end = SUN[0] - m[0], SUN[1] - m[1]
    u = min(t, BITE) / BITE
    x = x_end - 3.3 * (1 - u) - 0.1 * (1 - u) ** 2
    y = y_end - 0.05 * math.sin(u * math.pi) - 0.04 * (1 - u)
    if t > BITE:
        x += 0.18 * (1 - math.exp(-(t - BITE) * 0.8))
        y -= 0.04 * (1 - math.exp(-(t - BITE) * 0.6))
    return x, y


@shot('skywolf', 22.0, samples=6)
def skywolf(t):
    pose = skywolf_pose(min(t, 11.0))
    if t > BITE:
        pose['jaw'] = 0.0
    x, y = skywolf_origin(t)
    polys = {0: rigs.wolf(pose, x, y, WOLF_S, detail=5)}
    eye = rigs.wolf_eye(pose, x, y, WOLF_S)
    sunk = 1.0 - ramp(BITE - 0.25, BITE + 0.35, t)
    dark = ramp(BITE - 0.1, BITE + 2.2, t)
    cx = keys(t, [(0.0, -0.35), (10.0, 0.22), (22.0, 0.28)])
    cy = keys(t, [(0.0, -0.02), (10.0, 0.06), (22.0, 0.1)])
    zoom = keys(t, [(0.0, 1.0), (10.0, 1.13), (22.0, 1.2)])
    sx, sy, sr = shake(t, 0.006 * ramp(BITE - 0.1, BITE, t) * (1 - ramp(BITE + 0.3, BITE + 1.6, t)), 14.0)
    u = dict(
        u_cam=(cx + sx, cy + sy, zoom, sr),
        u_sun=SUN, u_sunk=sunk, u_dark=dark,
        u_aur=0.5 * ramp(BITE + 2.5, BITE + 7.0, t) * (1 - ramp(20.0, 22.0, t)),
        u_wolfk=1.0 - ramp(BITE + 1.2, BITE + 4.2, t),
        u_eye=tuple(eye), u_eyek=ramp(3.0, 6.0, t) * (1 - ramp(BITE + 0.5, BITE + 3.0, t)),
        u_inner=ramp(BITE - 0.05, BITE + 0.2, t) * (1 - ramp(BITE + 0.3, BITE + 2.6, t)),
        u_ring=ramp(BITE + 2.4, BITE + 5.0, t) * (1 - ramp(20.6, 22.0, t)),
        u_title=ramp(13.2, 16.0, t) * (1 - ramp(20.2, 21.6, t)),
        u_snow=1.0 - 0.6 * dark,
    )
    light_uv = to_uv(SUN, 0.5, u['u_cam'])
    look = dict(exposure=0.95 - 0.1 * dark, rays=1.1 * sunk, light=light_uv, decay=0.972, ray_len=0.75,
                ray_color=(1.0, 0.9, 0.75), bloom=0.07, sat=0.85, contrast=1.08, vignette=0.45,
                lift=(0.0, 0.004, 0.012), tint=(0.97, 1.0, 1.05), grain=0.03)
    return dict(u=u, polys=polys, look=look, text=('title', captions.title_mask))


# ------------------------------------------------------------- the golden game (3D board)
def tafl_cells(final=False):
    """11 x 11 cell types: 1 attacker, 2 defender, 3 king; a game in progress."""
    g = np.zeros((11, 11), 'i4')

    def put(x, z, v):
        g[z + 5, x + 5] = v
    if final:
        put(0, 0, 3)
        put(1, 2, 2)
        put(-3, -1, 1)
        return g.flatten()
    put(0, 0, 3)
    for x, z in [(0, 1), (0, 2), (1, 0), (2, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)]:
        put(x, z, 2)
    put(-2, -3, 2)
    put(1, 3, 2)
    for k in range(-2, 3):
        for x, z in [(5, k), (-5, k), (k, 5), (k, -5)]:
            put(x, z, 1)
    for x, z in [(4, 0), (-4, 0), (0, 4), (0, -4)]:
        put(x, z, 1)
    for (x, z) in [(5, 2), (-5, -1), (0, 5), (-5, 2), (2, -5)]:
        put(x, z, 0)
    for (x, z) in [(3, 2), (-3, -1), (2, 5), (-3, 3)]:
        put(x, z, 1)
    return g.flatten()


CELLS_GAME = tafl_cells()
CELLS_FOUND = tafl_cells(final=True)
NO_LOOSE = np.zeros((10, 4), 'f4')


def board_look(dof, exposure=1.0, **kw):
    lk = dict(dof=dof, exposure=exposure * 0.82, bloom=0.08, thresh=1.3, sat=1.05, contrast=1.06, vignette=0.45, grain=0.028,
              rays=0.0, ca=0.8)
    lk.update(kw)
    return lk


def board_uniforms(ro, ta, fov, focus, aper, sundir, suncol, skytop, skyhor, amb, **kw):
    sd = np.array(sundir, float)
    sd /= np.linalg.norm(sd)
    u = dict(u_ro=tuple(ro), u_ta=tuple(ta), u_fov=fov, u_focus=focus, u_aper=aper, u_sundir=tuple(sd),
             u_suncol=tuple(suncol), u_skytop=tuple(skytop), u_skyhor=tuple(skyhor), u_amb=tuple(amb),
             u_frost=0.0, u_snow=0.0, u_wind=0.3, u_moss=0.0, u_flowers=0.0, u_rime=0.0, u_flake=0.0,
             u_flakepos=(0.0, 0.0, 0.0), u_cells=CELLS_GAME, u_loose=NO_LOOSE, u_looser=NO_LOOSE, u_nloose=0,
             u_grassh=1.15)
    u.update(kw)
    return u


GOLD_SUN = (2.5, 1.75, 0.95)


@shot('meadow', 12.0, samples=5, shader='board', tiles=2)
def meadow(t):
    k = t / 12.0
    ro = keys(t, [(0.0, (-4.3, 0.95, -8.8)), (12.0, (-3.0, 0.88, -6.5))])
    ta = keys(t, [(0.0, (0.25, 0.7, 0.3)), (12.0, (0.0, 0.8, 0.0))])
    focus = float(np.linalg.norm(np.array(ta) - np.array(ro)))
    u = board_uniforms(ro, ta, 2.6, focus, 1.0, (-0.5, 0.2, 0.84), GOLD_SUN, (0.1, 0.22, 0.52),
                       (0.98, 0.7, 0.42), (0.2, 0.22, 0.27), u_wind=0.25)
    return dict(u=u, look=board_look(20, 1.0 - 0.15 * (1 - ease(t / 2.5)), fade=1 - ease(t / 1.6)))


@shot('frost', 9.0, samples=5, shader='board', tiles=2)
def frost(t):
    dim = ramp(0.6, 3.6, t)
    suncol = tuple(a + (b - a) * dim for a, b in zip(GOLD_SUN, (0.42, 0.48, 0.6)))
    skyhor = tuple(a + (b - a) * dim for a, b in zip((0.98, 0.7, 0.42), (0.5, 0.55, 0.62)))
    skytop = tuple(a + (b - a) * dim for a, b in zip((0.1, 0.22, 0.52), (0.18, 0.22, 0.3)))
    amb = tuple(a + (b - a) * dim for a, b in zip((0.2, 0.22, 0.27), (0.22, 0.25, 0.32)))
    ro = keys(t, [(0.0, (-1.9, 0.95, -4.3)), (9.0, (-1.15, 0.86, -2.75))])
    ta = (0.0, 0.86, 0.0)
    focus = float(np.linalg.norm(np.array(ta) - np.array(ro)))
    fall = ramp(1.8, 4.6, t)
    flake = (0.32 - 0.3 * fall + 0.04 * math.sin(t * 2.1), 2.4 - 1.28 * fall, -0.34 + 0.32 * fall)
    u = board_uniforms(ro, ta, 2.4, focus, 1.15, (-0.5, 0.2, 0.84), suncol, skytop, skyhor, amb,
                       u_frost=ramp(3.4, 8.6, t), u_rime=1.0, u_snow=ramp(2.6, 8.5, t), u_wind=0.3 + 0.9 * ramp(0.8, 2.6, t),
                       u_flake=ramp(1.6, 2.2, t) * (1 - ramp(7.0, 8.0, t)), u_flakepos=flake)
    white = ramp(7.8, 9.0, t)
    return dict(u=u, look=board_look(22, 1.0 + 0.6 * white, flash=0.85 * white, flash_color=(0.85, 0.9, 1.0),
                                    tint=(1.0 - 0.05 * dim, 1.0, 1.0 + 0.06 * dim), sat=1.0 - 0.25 * dim))


LOOSE = np.array([
    (-4.6, -0.5, -7.6, 2), (-6.9, -0.18, -4.2, 1), (3.2, -0.5, -7.1, 1), (7.0, -0.2, -2.6, 2),
    (-7.4, -0.5, 1.6, 1), (5.8, -0.5, 6.2, 1), (-2.5, -0.19, -6.8, 1), (8.0, -0.5, -6.0, 2),
], 'f4')
LOOSE_R = np.array([
    (0.0, 0.0, 0.3, 0), (0.6, 1.57, 1.0, 0), (0.0, 0.15, 2.0, 0), (2.2, 1.57, 0.3, 0),
    (0.0, 0.0, 0.0, 0), (0.0, 0.08, 1.0, 0), (1.2, 1.57, 2.0, 0), (0.0, 0.1, 0.5, 0),
], 'f4')


@shot('pieces', 14.0, samples=5, shader='board', dissolve=1.0, tiles=2)
def pieces(t):
    ro = keys(t, [(0.0, (-5.9, -0.08, -9.7)), (5.0, (-5.0, 0.15, -8.9)), (14.0, (-0.95, 0.62, -2.4))])
    ta = keys(t, [(0.0, (-4.6, -0.28, -7.6)), (4.5, (-4.5, -0.25, -7.5)), (10.0, (0.0, 0.8, 0.0)), (14.0, (0.0, 0.82, 0.0))])
    focus = float(np.linalg.norm(np.array(ta) - np.array(ro)))
    loose = np.zeros((10, 4), 'f4')
    loose[:len(LOOSE)] = LOOSE
    loose_r = np.zeros((10, 4), 'f4')
    loose_r[:len(LOOSE_R)] = LOOSE_R
    u = board_uniforms(ro, ta, 2.5, focus, 1.1, (0.8, 0.22, 0.2), (2.4, 1.8, 1.15), (0.14, 0.3, 0.62),
                       (0.98, 0.8, 0.6), (0.22, 0.25, 0.29), u_wind=0.35, u_moss=1.0, u_flowers=1.0,
                       u_cells=CELLS_FOUND, u_loose=loose, u_looser=loose_r, u_nloose=len(LOOSE), u_grassh=0.95)
    return dict(u=u, look=board_look(20, 1.0, fade=ramp(13.0, 14.0, t), sat=1.1))


# ------------------------------------------------------------- 3 Fimbulwinter
@shot('winter', 12.0, samples=5)
def winter(t):
    cam = (keys(t, [(0.0, -0.3), (12.0, 0.32)]), keys(t, [(0.0, 0.03), (12.0, -0.02)]), keys(t, [(0.0, 1.0), (12.0, 1.09)]), 0.0)
    sunp = (-0.75, 0.42)
    u = dict(u_cam=cam, u_white=1 - ramp(0.0, 2.8, t), u_hearth=1 - ramp(6.8, 9.6, t), u_wind=1.0 + 0.25 * math.sin(t * 0.9),
             u_sunp=sunp)
    look = dict(exposure=0.84, rays=0.35, light=to_uv(sunp, 0.1, cam), decay=0.96, ray_len=0.5, ray_color=(0.9, 0.92, 1.0),
                bloom=0.06, sat=0.75, contrast=1.06, vignette=0.4, tint=(0.95, 1.0, 1.07), grain=0.032)
    return dict(u=u, look=look)


# ------------------------------------------------------------- 6 starfall
_rng = np.random.default_rng(57)
METEORS = []
for i in range(48):
    t0 = 0.3 + 9.0 * (i / 48) ** 0.75 + _rng.uniform(-0.2, 0.2)
    x0 = _rng.uniform(-2.0, 2.2)
    y0 = _rng.uniform(0.5, 1.3)
    ang = math.radians(_rng.uniform(-120, -95))
    big = 1.0 if _rng.random() > 0.15 else 1.8
    METEORS.append(((x0, y0, ang, t0), (_rng.uniform(0.9, 1.8), _rng.uniform(0.45, 1.0), big * _rng.uniform(0.8, 1.3), 0.0)))
MET1 = np.array([m[0] for m in METEORS], 'f4')
MET2 = np.array([m[1] for m in METEORS], 'f4')


@shot('starfall', 10.0, samples=6)
def starfall(t):
    q = ramp(4.4, 5.2, t)
    amp = 0.012 * q * (1 - 0.6 * ramp(6.0, 9.5, t))
    sx, sy, sr = shake(t, amp, 11.0, 2.0)
    cam = (sx, keys(t, [(0.0, 0.08), (10.0, -0.04)]) + sy, keys(t, [(0.0, 1.0), (10.0, 1.12)]), sr)
    u = dict(u_cam=cam, u_met=MET1, u_met2=MET2, u_nmet=len(METEORS), u_crack=ramp(4.6, 9.8, t), u_quake=q,
             u_starfade=1 - 0.5 * ramp(3.0, 10.0, t))
    look = dict(exposure=1.05, rays=0.0, bloom=0.12, thresh=0.8, sat=0.95, contrast=1.08, vignette=0.5,
                tint=(1.0, 0.98, 1.05), grain=0.03)
    return dict(u=u, look=look)


# ------------------------------------------------------------- 7 Yggdrasil
TREE = rigs.Tree(seed=11)
_tips = TREE.tips(0.0, 0.0, -0.95, 1.0)
_order = np.argsort(-_tips[:, 1])
CASC = []
_rng = np.random.default_rng(3)
for k in range(16):
    tip = _tips[_order[(k * 7) % len(_order)]]
    CASC.append((tip[0], tip[1] - 0.05, 3.0 + 0.4 * k + _rng.uniform(0, 0.3), 0.03 + 0.04 * _rng.random()))
CASC = np.array(CASC, 'f4')


@shot('tree', 10.0, samples=5)
def tree(t):
    shud = ramp(2.8, 4.0, t) * (1 - 0.4 * ramp(8.0, 10.0, t))
    tubes = {0: TREE.tubes(t, sway=0.3, shudder=shud, x=0.0, y=-0.95, s=1.0)}
    sx, sy, sr = shake(t, 0.006 * shud, 13.0, 5.0)
    cam = (sx, keys(t, [(0.0, -0.5), (10.0, 0.28)]) + sy, keys(t, [(0.0, 1.3), (10.0, 0.76)]), sr)
    u = dict(u_cam=cam, u_casc=CASC, u_ncasc=len(CASC), u_shud=shud, u_glowroot=ramp(4.0, 9.0, t) * 0.8,
             u_halo=(0.35, 0.65))
    look = dict(exposure=1.1, bloom=0.07, sat=0.9, contrast=1.06, vignette=0.45, tint=(0.97, 0.98, 1.06), grain=0.03)
    return dict(u=u, tubes=tubes, look=look)


# ------------------------------------------------------------- 8 Gleipnir
@shot('fetter', 4.5, samples=8)
def fetter(t):
    snap = max(0.0, t - 2.9)
    cam = (0.0, 0.0, keys(t, [(0.0, 1.0), (2.9, 1.15), (4.5, 0.95)]), 0.0)
    sx, sy, sr = shake(t, 0.01 * math.exp(-snap * 4) * (t > 2.9), 19.0, 1.0)
    u = dict(u_cam=(cam[0] + sx, sy, cam[2], sr), u_snap=snap, u_strain=ramp(0.0, 2.9, t))
    look = dict(exposure=1.0, bloom=0.12, thresh=0.9, sat=0.9, contrast=1.08, vignette=0.55, grain=0.03,
                flash=0.22 * math.exp(-snap * 14) * (t > 2.9), flash_color=(1.0, 0.92, 0.8))
    return dict(u=u, look=look)


# ------------------------------------------------------------- 9 Fenrir rises
CROUCH = rigs.wolf_pose(drop=-0.42, pitch=0.0, neck=0.22, head=-0.25, fl=(1.25, -1.2, 0.6), fr=(1.2, -1.15, 0.55),
                        hl=(1.35, -2.5, 1.4), hr=(1.3, -2.45, 1.35), tail=(-1.4, -0.3, -0.2), ears=0.6)
STAND = rigs.wolf_pose(neck=0.75, head=-0.62, ears=0.0)
HOWL = rigs.wolf_pose(neck=1.25, head=0.28, jaw=0.42, ears=0.35, pitch=0.06, hl=(0.22, -0.7, 0.55), hr=(0.12, -0.6, 0.5),
                      tail=(-0.65, 0.1, 0.05))
FEN = (0.05, -0.47, 0.62)


def fenrir_pose(t):
    p = rigs.blend(CROUCH, STAND, ease((t - 1.8) / 1.6))
    p = rigs.blend(p, HOWL, ease((t - 3.6) / 1.4))
    return p


@shot('fenrir', 7.5, samples=6)
def fenrir(t):
    pose = fenrir_pose(t)
    x, y, s = FEN
    polys = {0: rigs.wolf(pose, x, y, s, detail=6)}
    e1 = rigs.wolf_eye(pose, x, y, s)
    e2 = rigs.place(np.array([rigs.head_point(pose, rigs.WOLF_EYE[0] + 0.022, rigs.WOLF_EYE[1] + 0.004)]), x, y, s)[0]
    mouth = rigs.place(np.array([rigs.head_point(pose, 0.5, 0.0)]), x, y, s)[0]
    zoom = keys(t, [(0.0, 3.4), (1.8, 2.8), (3.8, 1.25), (7.5, 1.18)])
    k = ease((zoom - 1.25) / 2.15)
    cx = e1[0] * k + 0.12 * (1 - k)
    cy = e1[1] * k + 0.02 * (1 - k)
    u = dict(u_cam=(cx, cy, zoom, 0.0), u_eye1=tuple(e1), u_eye2=tuple(e2), u_eyes=ramp(0.3, 1.4, t), u_breath=ramp(5.0, 6.0, t),
             u_sky=ramp(1.2, 3.6, t), u_mouth=tuple(mouth))
    look = dict(exposure=1.0, bloom=0.1, thresh=0.9, sat=0.95, contrast=1.1, vignette=0.55, grain=0.035,
                rays=0.0, tint=(1.04, 0.98, 0.96))
    return dict(u=u, polys=polys, look=look)


# ------------------------------------------------------------- 10 the World Serpent
FLASHES = [2.3, 4.1, 4.3, 6.6, 8.7, 8.9, 10.8]


def flash_at(t, times, decay=9.0):
    v = 0.0
    for f in times:
        if t >= f:
            v = max(v, math.exp(-(t - f) * decay) * (0.75 + 0.25 * math.sin(f * 7)))
    return v


def bolts_at(t, times, area, seed0):
    """Bolts visible for 0.25 s after each strike; area = (x0, x1, ytop, ybottom)."""
    out = []
    for i, f in enumerate(times):
        if f <= t < f + 0.25:
            rng = np.random.default_rng(seed0 + i)
            x = rng.uniform(area[0], area[1])
            out += [(b, 0.0) for b in rigs.lightning((x, area[2]), (x + rng.uniform(-0.4, 0.4), area[3]), seed0 + i)]
    return out


def serpent_shapes(t, rise, head_up, jaw, x0=-2.6, x1=0.75, base=-0.42, wl=-0.12):
    pts, radii = rigs.serpent_body(t, x0, x1, base + rise * 0.3, 0.22 + 0.14 * rise, 2.2, 0.15, 0.05, n=110,
                                   phase_speed=0.9, rise=rise * 0.35, head_up=head_up)
    tube = rigs.polyline_tube(pts, radii)
    d = pts[-1] - pts[-3]
    ang = math.atan2(d[1], d[0])
    head = rigs.snake_head(pts[-1] - np.array([math.cos(ang), math.sin(ang)]) * 0.05, ang, 0.5, jaw)
    return tube, head


@shot('serpent', 12.0, samples=5)
def serpent(t):
    rise = ramp(1.0, 7.5, t)
    head_up = ramp(6.5, 10.0, t)
    jaw = keys(t, [(9.2, 0.0), (10.2, 0.75), (12.0, 0.6)])
    tube, head = serpent_shapes(t, rise, head_up, jaw)
    fl = flash_at(t, FLASHES)
    tubes = {0: [(tube, 0.0)], 1: bolts_at(t, FLASHES, (-1.6, 1.8, 1.3, -0.05), 100)}
    cam = (keys(t, [(0.0, -0.1), (12.0, 0.25)]), keys(t, [(0.0, -0.05), (12.0, 0.08)]), keys(t, [(0.0, 1.0), (12.0, 1.1)]), 0.0)
    u = dict(u_cam=cam, u_flash=fl, u_flashpos=(-0.4 + 0.6 * math.sin(t * 3.1), 0.9), u_wy=-0.12, u_rain=1.0, u_H=3.0,
             u_yh=-0.08, u_amp=1.1, u_spray=rise, u_thor=(0.0, 0.0, 0.0))
    look = dict(exposure=1.05, bloom=0.1, thresh=0.9, sat=0.85, contrast=1.12, vignette=0.5, tint=(0.95, 1.0, 1.06), grain=0.035,
                flash=0.06 * fl, flash_color=(0.8, 0.85, 1.0))
    return dict(u=u, tubes=tubes, polys={1: head}, look=look)


# ------------------------------------------------------------- 11 Heimdall's horn
ARC = (-0.9, -2.6, 3.05)
HEIM = (0.62, -0.25, 0.3)


def heimdall_pose(t):
    raise_ = ramp(0.8, 2.3, t)
    blow = ramp(2.6, 3.0, t)
    pose = dict(prop='horn', prop_angle=0.15 + 0.35 * raise_, cloak=0.6 + 0.4 * blow + 0.15 * math.sin(t * 5.0),
                shoulders=(0.15 + 1.95 * raise_, -0.25 - 0.1 * blow), elbows=(0.2 + 1.0 * raise_, 0.2),
                head=-0.1 - 0.2 * raise_, lean=-0.05 * raise_ + 0.04 * blow, hips=(0.12, -0.12), helmet=False)
    if raise_ < 0.5:
        pose['prop'] = None
    return pose


@shot('horn', 8.0, samples=6)
def horn(t):
    x, y, s = HEIM
    pose = heimdall_pose(t)
    polys = {0: rigs.figure(pose, x, y, s)}
    # the bell of the horn, for the blast rings
    hc = np.array([x, y]) + np.array([0.13, 1.72]) * s
    bell = hc + np.array([math.cos(0.5), math.sin(0.5)]) * 0.72 * s
    waves = []
    for t0 in (3.0, 3.75, 4.6):
        waves.append((t - t0) * 0.9 if t > t0 else -1.0)
    waves.append(-1.0)
    cam = (keys(t, [(0.0, 0.0), (8.0, 0.14)]), keys(t, [(0.0, 0.0), (8.0, 0.1)]), keys(t, [(0.0, 1.0), (8.0, 1.14)]), 0.0)
    sx, sy, sr = shake(t, 0.004 * ramp(2.9, 3.1, t) * (1 - ramp(4.5, 7.0, t)), 15.0, 3.0)
    u = dict(u_cam=(cam[0] + sx, cam[1] + sy, cam[2], sr), u_bell=tuple(bell), u_blow=ramp(2.8, 3.2, t) * (1 - ramp(6.5, 8.0, t) * 0.5),
             u_waves=tuple(waves), u_arc=ARC, u_arcw=0.07, u_bif=0.85 + 0.15 * math.sin(t * 2))
    look = dict(exposure=1.05, bloom=0.08, sat=0.95, contrast=1.08, vignette=0.45, grain=0.032, tint=(1.03, 0.99, 0.97))
    return dict(u=u, polys=polys, look=look)


# ------------------------------------------------------------- 12 Surtr
@shot('surtr', 10.0, samples=6)
def surtr(t):
    rise = ease(t / 5.0)
    arm = ramp(4.2, 6.4, t)
    parts, blade, tip, hand = rigs.giant(arm, 0.08 * math.sin(t * 0.7), 0.05, -2.4 + 1.55 * rise, 0.8)
    ign = ramp(5.6, 6.6, t)
    cam = (0.0, keys(t, [(0.0, -0.15), (10.0, 0.22)]), keys(t, [(0.0, 1.06), (10.0, 0.94)]), 0.0)
    u = dict(u_cam=cam, u_rise=ramp(0.5, 3.0, t), u_ignite=ign, u_bif=1.0, u_break=ramp(7.2, 9.6, t) * 1.0,
             u_riders=ramp(1.0, 2.0, t), u_heat=ramp(0.0, 6.5, t) * 0.7 + 0.3 * ign, u_tip=tuple(tip), u_hand=tuple(hand),
             u_arc=(0.4, -3.1, 3.55), u_arcw=0.06)
    look = dict(exposure=0.95, bloom=0.11, thresh=1.0, rays=0.6 * ign, light=to_uv(tip * 0.5 + hand * 0.5, 0.45, cam), decay=0.97,
                ray_len=0.7, ray_color=(1.0, 0.7, 0.4), sat=1.0, contrast=1.08, vignette=0.45, grain=0.03,
                flash=0.12 * math.exp(-max(t - 6.0, 0.0) * 5) * (t > 6.0), flash_color=(1.0, 0.85, 0.6))
    return dict(u=u, polys={0: parts, 1: [(blade, 0.0)]}, look=look)


# ------------------------------------------------------------- 13 the gods ride out
RIDERS = [(-0.15, 0.0, 0.24, 0.0), (-0.66, 0.015, 0.23, 0.31), (-1.15, -0.01, 0.245, 0.57), (-1.66, 0.01, 0.22, 0.12),
          (-2.12, 0.0, 0.235, 0.83), (-2.62, 0.015, 0.22, 0.45), (-3.1, 0.0, 0.24, 0.66)]


@shot('host', 4.0, samples=6)
def host(t):
    polys = {0: [], 1: []}
    for k, (x0, y0, sc, ph) in enumerate(RIDERS):
        x = x0 + 0.42 * t
        g = 0
        yy = -0.25 + y0
        polys[g] += rigs.horse((t / 0.5 + ph) % 1.0, x, yy, sc, legs=4)
        pose = dict(prop='spear', helmet=True, cloak=1.0 + 0.2 * math.sin(t * 7 + k), hips=(1.45, 1.45), knees=(1.7, 1.7),
                    shoulders=(1.25 + 0.1 * math.sin(k), 0.5), elbows=(0.3, 0.4), prop_angle=0.35, lean=0.2)
        polys[g] += rigs.figure(pose, x, yy + 1.12 * sc, sc * 0.85)
    cam = (keys(t, [(0.0, -0.75), (4.0, 0.15)]), 0.12, 1.08, 0.0)
    u = dict(u_cam=cam, u_front=0.0, u_dust=1.0)
    look = dict(exposure=1.0, bloom=0.1, sat=0.95, contrast=1.1, vignette=0.5, grain=0.035)
    return dict(u=u, polys=polys, look=look)


# ------------------------------------------------------------- 14 Odin and the wolf
JAWS = rigs.wolf_pose(neck=0.45, head=0.2, jaw=1.3, ears=0.55)
JAW_AT = (0.95, -0.12)
JAW_S = 4.6


def jaws_pose(close):
    pose = dict(JAWS)
    pose['jaw'] = 1.3 * (1 - close)
    pose['head'] = 0.2 - 0.62 * close
    return pose


def jaws_origin(pose):
    hp = rigs.head_point(pose, *rigs.JAW_PIVOT)
    return JAW_AT[0] + hp[0] * JAW_S, JAW_AT[1] - hp[1] * JAW_S


@shot('odin', 6.5, samples=6)
def odin(t):
    close = ramp(3.05, 3.35, t)
    pose = jaws_pose(close)
    x, y = jaws_origin(jaws_pose(0.0))
    s = JAW_S
    wolf = rigs.wolf(pose, x, y, s, flip=True, teeth=True)
    eye = rigs.wolf_eye(pose, x, y, s, flip=True)
    rx = keys(t, [(0.0, -1.7), (3.2, 0.25)])
    rider = rigs.horse((t / 0.55) % 1.0, rx, -0.62, 0.2, legs=8)
    ox = rx + 0.02 * 0.2
    odin_pose = dict(prop='spear', helmet=True, cloak=1.0 + 0.2 * math.sin(t * 6), hips=(1.45, 1.45), knees=(1.7, 1.7),
                     shoulders=(1.55, 0.6), elbows=(0.2, 0.4), prop_angle=-0.05, lean=0.25)
    rider += rigs.figure(odin_pose, rx - 0.0, -0.62 + 1.12 * 0.2, 0.17)
    ravens = []
    if t > 4.0:
        u_ = (t - 4.0) / 2.5
        for side, ph in ((-1, 0.0), (1, 0.4)):
            bx = 0.15 + side * (0.08 + 0.9 * u_ ** 1.3)
            by = -0.2 + 1.0 * u_ ** 1.1
            ravens += rigs.bird((t * 2.6 + ph) % 1.0, 'raven', bx, by, 0.12 + 0.35 * u_, side * 0.5)
    black = ramp(3.2, 3.45, t)
    cam = (keys(t, [(0.0, -0.1), (3.2, 0.3)]), keys(t, [(0.0, 0.05), (3.2, 0.0)]), keys(t, [(0.0, 0.92), (3.2, 1.2)]), 0.0)
    sx, sy, sr = shake(t, 0.01 * ramp(3.1, 3.3, t) * (1 - ramp(3.5, 4.0, t)), 17.0, 6.0)
    u = dict(u_cam=(cam[0] + sx, cam[1] + sy, cam[2], sr), u_eye=tuple(eye), u_black=black, u_reveal=ramp(4.0, 5.2, t),
             u_throat=1 - close)
    look = dict(exposure=1.0, bloom=0.1, sat=1.0, contrast=1.1, vignette=0.55, grain=0.035)
    return dict(u=u, polys={0: wolf, 1: rider, 2: ravens}, look=look)


# ------------------------------------------------------------- 15 Thor strikes; 16 nine steps
THOR_STRIKE = [1.15, 1.3]


@shot('thor', 4.0, samples=6, shader='serpent')
def thor(t):
    fall = ramp(1.4, 3.6, t)
    rise = 0.62 - 0.55 * fall
    tube, head = serpent_shapes(t + 12.0, rise, 0.3 * (1 - fall), 0.7 * (1 - ramp(1.2, 1.6, t)), x0=-2.3, x1=-0.1, base=-0.42 - 0.6 * fall)
    pose = dict(prop='hammer', beard=True, build=1.35, cloak=0.5, cloak_len=0.7, shoulders=(2.6 - 1.6 * ramp(1.0, 1.25, t), -0.4),
                elbows=(0.3, 0.2), prop_angle=-0.3, hips=(0.25, -0.2), lean=-0.1)
    th = rigs.figure(pose, 0.98, 0.05, 0.22)
    rock = np.array([[0.7, -0.3], [1.25, -0.3], [1.22, 0.06], [1.05, 0.08], [0.82, 0.04], [0.74, -0.05]])
    fl = max(flash_at(t, THOR_STRIKE, 5.0), 0.0)
    hammer_top = np.array([0.98, 0.05]) + np.array([0.3, 0.55])
    bolts = []
    if 1.15 <= t < 1.6:
        bolts = [(b, 0.0) for b in rigs.lightning(tuple(hammer_top), tuple(head[0][0][0]), 7, branches=4)]
        bolts += [(b, 0.0) for b in rigs.lightning((1.1, 1.4), tuple(hammer_top), 8, branches=2)]
    cam = (0.05, 0.0, keys(t, [(0.0, 1.05), (4.0, 1.0)]), 0.0)
    sx, sy, sr = shake(t, 0.012 * ramp(1.1, 1.2, t) * (1 - ramp(1.5, 2.6, t)), 18.0, 2.0)
    u = dict(u_cam=(cam[0] + sx, sy, cam[2], sr), u_flash=fl * 0.32, u_flashpos=(0.4, 0.5), u_wy=-0.12, u_rain=1.0, u_H=3.0,
             u_yh=-0.08, u_amp=1.1, u_spray=1.0, u_thor=(0.0, 0.0, 1.0))
    look = dict(exposure=1.15, bloom=0.12, thresh=0.9, sat=0.85, contrast=1.1, vignette=0.5, tint=(0.95, 1.0, 1.06), grain=0.035,
                flash=0.05 * fl, flash_color=(0.85, 0.9, 1.0))
    return dict(u=u, tubes={0: [(tube, 0.0)], 1: bolts}, polys={1: head, 2: th + [(rock, 0.0, 0.0)]}, look=look)


STEP_T = [0.6, 1.25, 1.9, 2.6, 3.3, 4.05, 4.85, 5.7, 6.6]


@shot('steps', 8.5, samples=6)
def steps(t):
    # nine steps, each slower; then he kneels and falls forward
    n = sum(1 for s in STEP_T if t >= s)
    if n < len(STEP_T):
        a = STEP_T[n - 1] if n > 0 else 0.0
        b = STEP_T[n]
        ph = 0.5 * n + 0.5 * ease((t - a) / (b - a)) if n > 0 else 0.0
    else:
        ph = 0.5 * len(STEP_T)
    stagger = ramp(2.0, 6.6, t)
    pose = rigs.walk(ph % 1.0, stagger)
    x = -0.9 + 0.17 * ph
    kneel = ramp(6.7, 7.2, t)
    fall = ramp(7.2, 7.75, t)
    pose.update(prop='hammer', beard=True, build=1.35, cloak=0.25, cloak_len=0.7, prop_angle=-1.3 - 0.5 * fall, kneel=kneel,
                lean=pose['lean'] + 0.3 * kneel + 1.25 * fall)
    if kneel > 0:
        pose['hips'] = (rigs.lerp(pose['hips'][0], 1.4, kneel), rigs.lerp(pose['hips'][1], 0.2, kneel))
        pose['knees'] = (rigs.lerp(pose['knees'][0], 1.5, kneel), rigs.lerp(pose['knees'][1], 1.9, kneel))
    th = rigs.figure(pose, x, -0.62 - 0.1 * fall, 0.36)
    cam = (keys(t, [(0.0, -0.35), (7.0, 0.25), (8.5, 0.3)]), 0.0, keys(t, [(0.0, 1.0), (8.5, 1.12)]), 0.0)
    u = dict(u_cam=cam, u_mist=1.0 - 0.3 * ramp(7.0, 8.5, t), u_fallen=fall, u_dustpuff=ramp(7.5, 7.9, t),
             u_thor=(x, -0.62))
    look = dict(exposure=1.0, bloom=0.08, sat=0.92, contrast=1.1, vignette=0.5, grain=0.035)
    return dict(u=u, polys={0: th}, look=look)


# ------------------------------------------------------------- 17 the burning
@shot('burning', 12.0, samples=5)
def burning(t):
    tubes = {0: TREE.tubes(t, sway=0.6, shudder=0.3, x=0.0, y=-0.78, s=0.78)}
    cam = (0.0, keys(t, [(0.0, 0.05), (12.0, 0.12)]), keys(t, [(0.0, 0.95), (12.0, 1.12)]), 0.0)
    u = dict(u_cam=cam, u_burn=ramp(0.0, 3.0, t) * 0.6 + 0.4, u_wall=ramp(0.5, 6.0, t))
    look = dict(exposure=0.95, bloom=0.12, thresh=1.0, sat=1.0, contrast=1.1, vignette=0.5, grain=0.035)
    return dict(u=u, tubes=tubes, look=look)


# ------------------------------------------------------------- 18 the land sinks
@shot('sinking', 12.0, samples=5, dissolve=1.2)
def sinking(t):
    cam = (0.0, 0.0, keys(t, [(0.0, 1.0), (12.0, 1.08)]), 0.0)
    u = dict(u_cam=cam, u_sink=ease(t / 10.5), u_fire=1.0 - 0.85 * ramp(7.5, 11.5, t), u_steam=ramp(1.0, 3.0, t) * (1 - 0.6 * ramp(9.0, 12.0, t)),
             u_yh=-0.18)
    look = dict(exposure=0.95, bloom=0.1, sat=0.95, contrast=1.08, vignette=0.5, grain=0.035, fade=0.0)
    return dict(u=u, look=look)


# ------------------------------------------------------------- 19 the black water
_rng = np.random.default_rng(19)
EMBERS = []
for k in range(18):
    start = -2.0 + 5.2 * (k / 18) ** 1.3 + _rng.uniform(-0.2, 0.2)
    EMBERS.append((_rng.uniform(-1.5, 1.5), _rng.uniform(-0.75, -0.05), start, _rng.uniform(0.004, 0.01)))
EMBERS = np.array(EMBERS, 'f4')


@shot('stillness', 8.0, samples=6)
def stillness(t):
    cam = (0.0, 0.0, keys(t, [(0.0, 1.0), (8.0, 1.05)]), 0.0)
    u = dict(u_cam=cam, u_emb=EMBERS, u_nemb=len(EMBERS), u_fog=1.0 - ramp(5.0, 8.0, t))
    look = dict(exposure=1.0, bloom=0.12, thresh=0.6, sat=1.0, contrast=1.05, vignette=0.4, grain=0.03, fade=ramp(7.0, 8.0, t) * 0.6)
    return dict(u=u, look=look)


# ------------------------------------------------------------- 20 the earth rises
@shot('rising', 12.0, samples=5)
def rising(t):
    sunup = ramp(0.0, 6.0, t)
    sunp = (0.12, -0.14 + 0.36 * ease(t / 11.0))
    cam = (keys(t, [(0.0, -0.05), (12.0, 0.08)]), keys(t, [(0.0, 0.0), (12.0, 0.05)]), keys(t, [(0.0, 1.0), (12.0, 1.06)]), 0.0)
    u = dict(u_cam=cam, u_sunup=sunup, u_rise=ease((t - 1.0) / 9.0), u_green=0.35 + 0.65 * ramp(2.0, 9.0, t), u_sunp=sunp)
    look = dict(exposure=0.82, bloom=0.08, rays=0.6 * sunup, light=to_uv(sunp, 0.12, cam), decay=0.965, ray_len=0.6,
                ray_color=(1.0, 0.8, 0.55), sat=1.12, contrast=1.1, vignette=0.42, grain=0.028, fade=1.0 - ramp(0.0, 1.5, t))
    return dict(u=u, look=look)


# ------------------------------------------------------------- 21 the eagle
def eagle_path(t):
    """Glide in from the left, stoop to the pool, rise with the fish to the upper right."""
    pts = [(0.0, (-2.3, 0.62)), (2.2, (-0.75, 0.42)), (3.6, (-0.05, -0.5)), (4.0, (0.02, -0.56)), (5.8, (0.75, 0.15)), (10.0, (2.5, 0.85))]
    return keys(t, pts)


@shot('eagle', 10.0, samples=6, dissolve=1.0)
def eagle(t):
    x, y = eagle_path(t)
    x2, y2 = eagle_path(t + 0.05)
    heading = math.atan2(-(x2 - x), (y2 - y) + 1e-6)
    stoop = ramp(2.3, 3.0, t) * (1 - ramp(3.9, 4.3, t))
    flap = (t * 1.6) % 1.0 if (t < 2.2 or t > 4.0) else 0.0
    if 4.0 < t < 6.5:
        flap = (t * 3.0) % 1.0
    birds = rigs.bird(flap * (1 - stoop), 'eagle', x, y, 0.42 * (1 - 0.35 * stoop), heading, 0.0)
    if stoop > 0.5:
        birds = rigs.bird(0.3, 'eagle', x, y, 0.28, heading)
    if t > 4.0:
        fish = rigs.ellipse((x - 0.02, y - 0.12), 0.05, 0.016, 0.3 + 0.2 * math.sin(t * 9))
        birds.append((fish, 0.0, 0.0))
    cam = (keys(t, [(0.0, -0.25), (4.0, 0.0), (10.0, 0.25)]), keys(t, [(0.0, 0.05), (4.0, -0.08), (10.0, 0.1)]), 1.0, 0.0)
    sunp = (-0.12, 0.42)
    u = dict(u_cam=cam, u_splash=max(0.0, t - 3.85) if t > 3.85 else 0.0, u_splashp=(0.02, -0.56), u_sunup=1.0, u_sunp=sunp)
    look = dict(exposure=0.9, bloom=0.09, rays=0.9, light=to_uv(sunp, 0.12, cam), decay=0.968, ray_len=0.7,
                ray_color=(1.0, 0.85, 0.6), sat=1.05, contrast=1.05, vignette=0.38, grain=0.028)
    return dict(u=u, polys={0: birds}, look=look)


# ------------------------------------------------------------- 23 end card
@shot('end', 10.0, samples=4, dissolve=0.0)
def end(t):
    u = dict(u_cam=(0.0, 0.0, 1.0, 0.0), u_text1=ramp(1.0, 3.0, t) * (1 - ramp(8.2, 9.8, t)), u_motes=ramp(0.0, 2.0, t) * (1 - ramp(8.5, 10.0, t)))
    look = dict(exposure=1.0, bloom=0.1, sat=1.0, contrast=1.0, vignette=0.3, grain=0.025)
    return dict(u=u, look=look, text=('end', captions.end_mask))


# ------------------------------------------------------------- the running order
ORDER = ['meadow', 'frost', 'winter', 'skywolf', 'starfall', 'tree', 'fetter', 'fenrir', 'serpent', 'horn', 'surtr',
         'host', 'odin', 'thor', 'steps', 'burning', 'sinking', 'stillness', 'rising', 'eagle', 'pieces', 'end']
from timeline import SHOTS  # noqa: E402
SHOTS.sort(key=lambda s: ORDER.index(s.name))
