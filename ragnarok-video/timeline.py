"""The shot list machinery: every shot registers a state function of its local time."""
FPS = 24


class Shot:
    def __init__(self, name, dur, fn, samples=6, tiles=1, dissolve=0.0, mix_mode=0, shader=None):
        self.name = name
        self.fn = fn
        self.frames = round(dur * FPS)
        self.dur = self.frames / FPS
        self.samples = samples
        self.tiles = tiles
        self.dissolve = dissolve          # seconds of dissolve from the previous shot
        self.mix_mode = mix_mode
        self.shader = shader or name

    def state(self, t):
        st = self.fn(t)
        st['t'] = t
        return st


SHOTS = []


def shot(name, dur, **kw):
    def deco(fn):
        SHOTS.append(Shot(name, dur, fn, **kw))
        return fn
    return deco


def starts():
    out, f = [], 0
    for s in SHOTS:
        out.append(f)
        f += s.frames
    return out


def total_frames():
    return sum(s.frames for s in SHOTS)


def locate(frame):
    """(index, local frame) of a global frame."""
    f = frame
    for i, s in enumerate(SHOTS):
        if f < s.frames:
            return i, f
        f -= s.frames
    return len(SHOTS) - 1, SHOTS[-1].frames - 1


def find(name):
    for i, s in enumerate(SHOTS):
        if s.name == name:
            return i
    raise KeyError(name)


# ------------------------------------------------------------------ easing
def ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_in(x):
    x = min(max(x, 0.0), 1.0)
    return x * x


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) * (1 - x)


def ramp(a, b, t):
    """0 before a, 1 after b, smooth between."""
    if b <= a:
        return 1.0 if t >= a else 0.0
    return ease((t - a) / (b - a))


def keys(t, pts):
    """Piecewise smooth interpolation through (time, value) pairs; values may be tuples."""
    if t <= pts[0][0]:
        return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            u = ease((t - t0) / (t1 - t0))
            if isinstance(v0, tuple):
                return tuple(a + (b - a) * u for a, b in zip(v0, v1))
            return v0 + (v1 - v0) * u
    return pts[-1][1]
