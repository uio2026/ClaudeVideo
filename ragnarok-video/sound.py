"""Score and sound design for Wolf-Age, synthesised from scratch (48 kHz stereo).

Every cue is placed by shot name and local time, so changing a shot's length moves its sounds.
Instruments are additive or physically inspired: a plucked lyre, a bowed folk fiddle, a drone,
a formant choir, a brass-like horn, a breathy flute, frame and war drums. Effects are shaped noise.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal

import shots  # noqa: F401  (registers the shots in order)
from timeline import FPS, SHOTS, find, starts

SR = 48000
HERE = Path(__file__).resolve().parent
BUILD = HERE / 'build'
RNG = np.random.default_rng(1220)
D = sum(s.frames for s in SHOTS) / FPS + 1.0
N = int(D * SR)
MUSIC = np.zeros((2, N), np.float32)
SFX = np.zeros((2, N), np.float32)
BIG = np.zeros((2, N), np.float32)      # send to the long hall reverb


def at(shot, t=0.0):
    """Global seconds of local time t in a shot."""
    return starts()[find(shot)] / FPS + t


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(n):
    return np.arange(n) / SR


def env(n, a=0.01, d=0.1, s=0.7, r=0.3):
    """ADSR envelope over n samples (r is taken from the end)."""
    e = np.ones(n, np.float32) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na, endpoint=False) if na else e[:na]
    nd = min(nd, n - na)
    if nd > 0:
        e[na:na + nd] = np.linspace(1, s, nd, endpoint=False)
    nr = min(nr, n)
    if nr > 0:
        e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def pan(x, p=0.0):
    """Constant-power pan of a mono signal; p in [-1, 1]."""
    a = (p + 1) * math.pi / 4
    return np.stack([x * math.cos(a), x * math.sin(a)]).astype(np.float32)


def add(buf, t0, st, gain=1.0):
    if st.ndim == 1:
        st = pan(st, 0.0)
    i = int(t0 * SR)
    if i >= buf.shape[1]:
        return
    if i < 0:
        st = st[:, -i:]
        i = 0
    n = min(st.shape[1], buf.shape[1] - i)
    buf[:, i:i + n] += st[:, :n] * gain


def noise(n, color='white'):
    x = RNG.standard_normal(n).astype(np.float32)
    if color == 'pink':
        b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
        x = signal.lfilter(b, a, x).astype(np.float32) * 3
    elif color == 'brown':
        x = np.cumsum(x) * 0.02
        x = signal.lfilter([1, -1], [1, -0.995], x).astype(np.float32)
    return x


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x).astype(np.float32)


def lp(x, f, order=2):
    sos = signal.butter(order, f, 'lowpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x).astype(np.float32)


def hp(x, f, order=2):
    sos = signal.butter(order, f, 'highpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x).astype(np.float32)


def slow(n, rate, lo=0.0, hi=1.0, seed=None):
    """Smooth random control signal."""
    k = max(int(n / SR * rate) + 3, 4)
    pts = (RNG if seed is None else np.random.default_rng(seed)).random(k)
    x = np.interp(np.linspace(0, k - 3, n), np.arange(k), pts)
    x = signal.savgol_filter(x, min(len(x) // 2 * 2 - 1, 4001), 2) if n > 5000 else x
    return (lo + (hi - lo) * np.clip(x, 0, 1)).astype(np.float32)


# ------------------------------------------------------------------ instruments
def lyre(f, dur, vel=1.0, bright=1.0):
    """Plucked gut string: decaying partials, higher ones faster, plus a pluck."""
    n = int((dur + 1.5) * SR)
    t = tt(n)
    x = np.zeros(n, np.float32)
    pos = 0.18
    for k in range(1, 16):
        fk = f * k * (1 + 0.0004 * k * k)
        if fk > 16000:
            break
        a = abs(math.sin(math.pi * k * pos)) / k ** (1.25 - 0.25 * bright)
        tau = 2.4 / (1 + 0.12 * k * k)
        x += a * np.sin(2 * math.pi * fk * t + RNG.random() * 6) * np.exp(-t / tau)
    pl = noise(int(0.012 * SR))
    x[:len(pl)] += hp(pl, 1500) * 0.15 * np.linspace(1, 0, len(pl))
    x *= vel * 0.22
    return x * env(n, 0.002, 0.05, 1.0, 0.05)


def fiddle(f, dur, vel=1.0, vib=1.0, att=0.25):
    """Bowed folk fiddle: bright sawtooth with vibrato through a wooden body."""
    n = int((dur + 0.4) * SR)
    t = tt(n)
    v = 1 + 0.006 * vib * np.sin(2 * math.pi * 5.3 * t) * np.clip(t / 0.6, 0, 1)
    ph = 2 * math.pi * np.cumsum(f * v) / SR
    x = np.zeros(n, np.float32)
    for k in range(1, 28):
        fk = f * k
        if fk > 14000:
            break
        body = 1.0 + 1.6 * math.exp(-((fk - 520) / 180) ** 2) + 1.2 * math.exp(-((fk - 1150) / 300) ** 2) \
            + 0.9 * math.exp(-((fk - 2900) / 700) ** 2)
        x += (body / k) * np.sin(k * ph)
    bow = bp(noise(n), 1800, 6000) * 0.05
    x = (x * 0.1 + bow) * env(n, att, 0.2, 0.85, 0.35) * vel
    return x


def drone(f, dur, bright=0.5, beat=0.15):
    n = int(dur * SR)
    t = tt(n)
    x = np.zeros(n, np.float32)
    for det in (-beat, 0.0, beat):
        ph = 2 * math.pi * (f + det) * t
        for k in range(1, 12):
            x += np.sin(k * ph + k) * (1 / k) * math.exp(-k * (1.2 - bright))
    mod = slow(n, 0.3, 0.7, 1.0)
    return x * 0.05 * mod * env(n, 2.0, 0.1, 1.0, 2.5)


VOWELS = {'a': [(730, 90, 1.0), (1090, 110, 0.5), (2440, 170, 0.25)],
          'o': [(500, 80, 1.0), (850, 100, 0.45), (2400, 160, 0.15)],
          'u': [(320, 60, 1.0), (800, 90, 0.3), (2240, 160, 0.08)]}


def voice(f, dur, vowel='a', vel=1.0, att=0.6):
    """One sung voice: harmonics shaped by vowel formants, gentle vibrato and breath."""
    n = int((dur + 0.6) * SR)
    t = tt(n)
    v = 1 + 0.0045 * np.sin(2 * math.pi * (4.8 + RNG.random()) * t + RNG.random() * 6) * np.clip(t / 0.8, 0, 1)
    v *= 1 + 0.002 * slow(n, 2.0, -1, 1)
    ph = 2 * math.pi * np.cumsum(f * v) / SR
    x = np.zeros(n, np.float32)
    for k in range(1, 40):
        fk = f * k
        if fk > 6000:
            break
        a = sum(g * math.exp(-((fk - c) / bw) ** 2 * 0.5) for c, bw, g in VOWELS[vowel]) + 0.02
        x += a / math.sqrt(k) * np.sin(k * ph)
    br = bp(noise(n), 500, 3500) * 0.02
    return (x * 0.05 + br) * env(n, att, 0.3, 0.9, 0.6) * vel


def choir(notes, dur, vowel='a', vel=1.0, att=1.2, spread=0.7):
    out = np.zeros((2, int((dur + 0.6) * SR)), np.float32)
    for i, m in enumerate(notes):
        for j in range(3):
            f = midi(m) * 2 ** ((RNG.random() - 0.5) * 0.12 / 12)
            x = voice(f, dur, vowel, vel / len(notes) ** 0.5, att)
            st = pan(x, (RNG.random() * 2 - 1) * spread)
            out[:, :st.shape[1]] += st[:, :out.shape[1]]
    return out


def horn(f, dur, vel=1.0):
    """A long wooden horn: brassy partials that brighten with loudness, a scoop and breath."""
    n = int((dur + 0.8) * SR)
    t = tt(n)
    e = env(n, 0.35, 0.3, 0.85, 0.7)
    scoop = 1 - 0.025 * np.exp(-t / 0.12)
    v = 1 + 0.003 * np.sin(2 * math.pi * 4.6 * t) * np.clip(t / 1.0, 0, 1)
    ph = 2 * math.pi * np.cumsum(f * scoop * v) / SR
    x = np.zeros(n, np.float32)
    for k in range(1, 22):
        if f * k > 9000:
            break
        a = (1 / k ** 0.9) * np.clip(e * 1.6 - (k - 1) * 0.06, 0, 1) ** 1.6
        x += a * np.sin(k * ph)
    x += bp(noise(n), 300, 2500) * 0.03 * e
    return x * e * vel * 0.12


def flute(f, dur, vel=1.0):
    n = int((dur + 0.4) * SR)
    t = tt(n)
    v = 1 + 0.005 * np.sin(2 * math.pi * 5.0 * t) * np.clip(t / 0.5, 0, 1)
    ph = 2 * math.pi * np.cumsum(f * v) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.04 * np.sin(3 * ph)
    x += bp(noise(n), f * 0.8, min(f * 4, 15000)) * 0.08
    return x * env(n, 0.12, 0.2, 0.8, 0.3) * vel * 0.13


def strings(f, dur, vel=1.0, att=0.8):
    n = int((dur + 0.6) * SR)
    t = tt(n)
    x = np.zeros(n, np.float32)
    for det in (-0.07, 0.0, 0.06, 0.12):
        ph = 2 * math.pi * f * (1 + det / 100) * t + RNG.random() * 6
        for k in range(1, 18):
            if f * k > 9000:
                break
            x += np.sin(k * ph) / k * math.exp(-k * 0.12)
    return x * env(n, att, 0.3, 0.9, 0.8) * vel * 0.04


def frame_drum(vel=1.0, tone=90):
    n = int(0.9 * SR)
    t = tt(n)
    f = tone * (1 + 0.5 * np.exp(-t / 0.03))
    x = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    x += bp(noise(n), 200, 1800) * np.exp(-t / 0.025) * 0.4
    return x * vel * 0.5


def war_drum(vel=1.0, tone=52):
    n = int(2.2 * SR)
    t = tt(n)
    f = tone * (1 + 0.6 * np.exp(-t / 0.04))
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / 0.7) + 0.3 * np.sin(1.59 * ph) * np.exp(-t / 0.3) + 0.15 * np.sin(2.14 * ph) * np.exp(-t / 0.2)
    x += lp(noise(n), 900) * np.exp(-t / 0.05) * 0.5
    return x * vel * 0.7


def boom(vel=1.0, dur=3.0, f0=75, f1=28):
    n = int(dur * SR)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.35)
    x = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.35))
    x += lp(noise(n), 300) * np.exp(-t / 0.4) * 0.5
    return x * vel


def swell(dur, lo=2000, hi=9000, vel=1.0):
    n = int(dur * SR)
    x = bp(noise(n), lo, hi) * np.linspace(0, 1, n) ** 3
    return x * vel


# ------------------------------------------------------------------ effects
def wind(dur, vel=1.0, lo=150, hi=1400, rate=0.4, seed=None):
    n = int(dur * SR)
    out = []
    for ch in range(2):
        x = bp(noise(n, 'pink'), lo, hi)
        m = slow(n, rate, 0.25, 1.0, None if seed is None else seed + ch)
        x2 = bp(noise(n), hi * 0.8, hi * 2.5) * slow(n, rate * 2, 0, 0.6) * 0.3
        out.append((x * m + x2 * m) * vel * 0.55)
    return np.stack(out) * env(n, min(2.0, dur / 3), 0.1, 1.0, min(2.0, dur / 3))


def rumble(dur, vel=1.0, f=70):
    n = int(dur * SR)
    x = lp(noise(n, "brown"), f, 4) * slow(n, 1.5, 0.4, 1.0) * 2
    return pan(x * vel * env(n, 0.5, 0.1, 1.0, 1.0), 0)


def crackles(dur, rate, vel=1.0, lo=2500, hi=7000, ring=0.02):
    n = int(dur * SR)
    out = np.zeros((2, n), np.float32)
    k = int(dur * rate)
    m = int(ring * SR)
    for _ in range(k):
        i = RNG.integers(0, max(n - m - 1, 1))
        c = bp(noise(m), lo, hi) * np.exp(-np.arange(m) / (m * 0.2))
        out[:, i:i + m] += pan(c * RNG.uniform(0.2, 1.0), RNG.uniform(-0.8, 0.8))
    return out * vel


def thunder(vel=1.0, dur=6.0):
    n = int(dur * SR)
    t = tt(n)
    crack = hp(noise(n), 800) * np.exp(-t / 0.06) * 0.8
    roll = lp(noise(n, 'brown'), 220, 4) * slow(n, 6, 0.3, 1.0) * np.exp(-t / (dur * 0.3)) * 6
    x = crack + roll
    return np.stack([x, np.roll(x, 300)]) * vel


def howl(vel=1.0, dur=4.5):
    """A wolf's howl: a voiced glide up, a held wavering note and a fall, through an 'oo' throat."""
    n = int(dur * SR)
    t = tt(n)
    u = t / dur
    f = 290 + 330 * np.clip(u / 0.22, 0, 1) ** 0.6 - 160 * np.clip((u - 0.7) / 0.3, 0, 1) ** 1.5
    f *= 1 + 0.012 * np.sin(2 * math.pi * 5.5 * t) * np.clip((u - 0.2) / 0.2, 0, 1)
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = np.zeros(n, np.float32)
    for k in range(1, 9):
        x += np.sin(k * ph) * (0.5 ** (k - 1))
    x = bp(x, 250, 2600)
    x += bp(noise(n), 400, 1600) * 0.04
    e = np.clip(u / 0.08, 0, 1) * np.clip((1 - u) / 0.25, 0, 1)
    return x * e * vel * 0.6


def growl(dur, vel=1.0):
    n = int(dur * SR)
    t = tt(n)
    am = 0.6 + 0.4 * np.sign(np.sin(2 * math.pi * 31 * t))
    x = bp(noise(n), 80, 600) * am * slow(n, 3, 0.4, 1.0)
    return x * env(n, 0.4, 0.2, 0.9, 0.6) * vel * 1.5


def caw(vel=1.0):
    n = int(0.32 * SR)
    t = tt(n)
    f = 620 * (1 - 0.15 * t / 0.32)
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 12))
    x = bp(x + noise(n) * 0.4, 700, 2600)
    return x * env(n, 0.01, 0.05, 0.8, 0.12) * vel * 0.5


def eagle_cry(vel=1.0):
    n = int(0.9 * SR)
    t = tt(n)
    f = 2900 + 900 * np.exp(-t / 0.06) - 900 * (t / 0.9)
    f *= 1 + 0.02 * np.sin(2 * math.pi * 28 * t)
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(2 * ph)
    return x * env(n, 0.02, 0.1, 0.7, 0.4) * vel * 0.25


def chirp(vel=1.0):
    n = int(0.12 * SR)
    t = tt(n)
    f0 = RNG.uniform(2800, 5200)
    f = f0 * (1 + RNG.uniform(-0.25, 0.3) * t / 0.12) * (1 + 0.04 * np.sin(2 * math.pi * 60 * t))
    x = np.sin(2 * math.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * t / 0.12) ** 2 * vel * 0.12


def birds(dur, density=1.0):
    n = int(dur * SR)
    out = np.zeros((2, n), np.float32)
    k = int(dur * 1.2 * density)
    for _ in range(k):
        i = RNG.integers(0, max(n - SR, 1))
        p = RNG.uniform(-0.9, 0.9)
        for j in range(RNG.integers(2, 6)):
            c = chirp(RNG.uniform(0.3, 1.0))
            o = i + int(j * RNG.uniform(0.08, 0.16) * SR)
            if o + len(c) < n:
                out[:, o:o + len(c)] += pan(c, p)
    return out


def water(dur, vel=1.0, lo=200, hi=3000, swell_rate=0.25):
    n = int(dur * SR)
    out = []
    for ch in range(2):
        x = bp(noise(n, 'pink'), lo, hi) * slow(n, swell_rate, 0.35, 1.0)
        out.append(x * vel * 0.6)
    return np.stack(out) * env(n, 1.0, 0.1, 1.0, 1.0)


def fire(dur, vel=1.0):
    n = int(dur * SR)
    roar = np.stack([lp(noise(n, 'brown'), 400, 2) * 3 * slow(n, 0.8, 0.6, 1.0) for _ in range(2)])
    return (roar * 0.6 + crackles(dur, 40, 0.45, 1500, 6000, 0.008)) * env(n, 1.5, 0.1, 1.0, 1.5) * vel


def hooves(dur, bpm=150, vel=1.0):
    n = int(dur * SR)
    out = np.zeros((2, n), np.float32)
    beat = 60 / bpm
    tt0 = 0.0
    while tt0 < dur - 0.3:
        for off, g in ((0.0, 0.8), (0.12, 0.6), (0.24, 1.0)):
            i = max(0, int((tt0 + off + RNG.uniform(0.0, 0.02)) * SR))
            m = int(0.15 * SR)
            if i + m >= n:
                continue
            th = lp(noise(m), 400) * np.exp(-np.arange(m) / (0.03 * SR)) * 2
            th += np.sin(2 * math.pi * 70 * np.arange(m) / SR) * np.exp(-np.arange(m) / (0.05 * SR))
            out[:, i:i + m] += pan(th * g * vel, RNG.uniform(-0.3, 0.3))
        tt0 += beat * 2
    return out


def footstep(vel=1.0):
    n = int(0.6 * SR)
    t = tt(n)
    x = np.sin(2 * math.pi * 55 * t) * np.exp(-t / 0.12) * 0.8 + lp(noise(n), 1200) * np.exp(-t / 0.05)
    x += bp(noise(n), 2000, 6000) * np.exp(-t / 0.03) * 0.15
    return x * vel


def snap(vel=1.0):
    n = int(1.5 * SR)
    t = tt(n)
    x = noise(n) * np.exp(-t / 0.004) * 1.5 + bp(noise(n), 800, 5000) * np.exp(-t / 0.08) * 0.5
    x += np.sin(2 * math.pi * 1800 * t * (1 - 0.3 * t)) * np.exp(-t / 0.15) * 0.2
    return x * vel


def whoosh(dur=0.8, vel=1.0, up=True):
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    x = noise(n)
    fc = (300 + 2500 * (u if up else 1 - u))
    out = np.zeros(n, np.float32)
    seg = 2048
    for i in range(0, n, seg):
        f = float(fc[min(i + seg // 2, n - 1)])
        out[i:i + seg] = bp(x[i:i + seg], max(f * 0.6, 40), min(f * 1.6, 20000))
    return out * np.sin(np.pi * u) ** 1.5 * vel


def chimes(dur, count, vel=1.0, lo=1800, hi=6000):
    n = int(dur * SR)
    out = np.zeros((2, n), np.float32)
    for _ in range(count):
        f = RNG.uniform(lo, hi)
        m = int(RNG.uniform(0.6, 1.6) * SR)
        i = RNG.integers(0, max(n - m, 1))
        tm = np.arange(m) / SR
        c = (np.sin(2 * math.pi * f * tm) + 0.4 * np.sin(2 * math.pi * f * 2.76 * tm)) * np.exp(-tm / (m / SR * 0.25))
        out[:, i:i + m] += pan(c * RNG.uniform(0.2, 1.0) * 0.15, RNG.uniform(-0.9, 0.9))
    return out * vel


def tock(vel=1.0):
    n = int(0.4 * SR)
    t = tt(n)
    x = np.sin(2 * math.pi * 820 * t) * np.exp(-t / 0.03) + 0.5 * np.sin(2 * math.pi * 2350 * t) * np.exp(-t / 0.012)
    x += bp(noise(n), 1000, 5000) * np.exp(-t / 0.004) * 0.6
    return x * vel * 0.5


# ------------------------------------------------------------------ the score
BEAT = 60 / 72
GOLDEN = [(74, 1), (78, .5), (81, .5), (83, 1), (81, .5), (78, .5), (76, 1), (74, .5), (76, .5), (78, 2),
          (81, 1), (78, .5), (76, .5), (74, 1), (76, .5), (78, .5), (76, 1), (74, 3)]
GOLDEN_A = GOLDEN[:10] + [(81, 1), (78, .5), (76, .5), (74, 2)]
PROPHECY = [(69, 1.5), (74, .5), (72, 1), (69, 1), (67, 1.5), (65, .5), (64, 1), (62, 3)]
REBIRTH = [(69, 1.5), (74, .5), (73, 1), (69, 1), (71, 1.5), (73, .5), (76, 1), (74, 3)]


def play(buf, t0, melody, inst, beat=BEAT, transpose=0, vel=1.0, p=0.0, legato=1.05, **kw):
    t = t0
    for m, b in melody:
        if m is not None:
            x = inst(midi(m + transpose), b * beat * legato, vel, **kw)
            add(buf, t, pan(x, p))
        t += b * beat
    return t


def score():
    # 1 the golden game: lyre in D major over a warm drone, birds and summer wind
    t0 = at('meadow', 0.4)
    add(MUSIC, t0, pan(drone(midi(50), 20.0, 0.3, 0.1), 0), 0.6)
    t = play(MUSIC, at('meadow', 1.2), GOLDEN_A, lyre, vel=0.9, p=0.15, transpose=0)
    for i, m in enumerate([50, 57, 62, 66, 69, 66, 62, 57] * 3):
        add(MUSIC, at('meadow', 1.2) + i * BEAT / 2, pan(lyre(midi(m), 1.0, 0.35, 0.6), -0.3), 1.0)
    add(SFX, at('meadow', 0.0), wind(14.0, 0.08, 300, 2000, 0.3, 1))
    add(SFX, at('meadow', 0.0), birds(13.0, 1.2), 0.9)
    # 2 frost: the lyre falters; the drone turns minor; ice crackles; wind rises
    for i, m in enumerate([62, 65, 69, 65, 62, 60]):
        add(MUSIC, at('frost', 0.3) + i * 0.62, pan(lyre(midi(m) * (1 - 0.004 * i), 1.6, 0.6 - 0.07 * i), 0.2))
    add(MUSIC, at('frost', 1.5), pan(drone(midi(50), 26.0, 0.5, 0.25), 0), 0.8)
    add(MUSIC, at('frost', 2.0), pan(fiddle(midi(86), 6.0, 0.12, 0.3, 2.0), 0.4))   # a glassy high harmonic
    add(SFX, at('frost', 0.5), wind(10.0, 0.35, 200, 1600, 0.5, 2))
    add(SFX, at('frost', 3.0), crackles(6.5, 30, 0.6, 3000, 9000, 0.01))
    add(SFX, at('frost', 7.0), whoosh(2.5, 0.25), 1.0)
    # 3 Fimbulwinter: blizzard; the prophecy on the fiddle over a low drone
    add(SFX, at('winter', 0.0), wind(13.0, 0.9, 120, 1800, 0.6, 3))
    add(MUSIC, at('winter', 0.5), pan(drone(midi(38), 34.0, 0.4, 0.2), 0), 0.9)
    play(MUSIC, at('winter', 2.2), PROPHECY, fiddle, beat=0.82, vel=0.55, p=-0.1)
    # 4 the sun is swallowed: drums gather to the bite, then silence and a choir for the title
    tb = at('skywolf', 10.0)
    k = 0
    tbeat = at('skywolf', 1.0)
    while tbeat < tb - 0.05:
        g = 0.35 + 0.6 * (tbeat - at('skywolf', 1.0)) / 9.0
        add(MUSIC, tbeat, pan(frame_drum(g, 80), -0.2 if k % 2 else 0.2))
        tbeat += 0.75 if tbeat < at('skywolf', 6.0) else 0.5
        k += 1
    add(MUSIC, at('skywolf', 2.0), pan(strings(midi(38), 8.0, 0.8, 1.5), 0))
    add(MUSIC, at('skywolf', 2.0), pan(strings(midi(45), 8.0, 0.5, 2.0), 0.3))
    play(MUSIC, at('skywolf', 2.0), PROPHECY, fiddle, beat=0.6, vel=0.5, p=0.1, transpose=-12)
    add(MUSIC, at('skywolf', 7.0), np.stack([swell(3.0, 2500, 12000, 0.35)] * 2))
    add(SFX, at('skywolf', 0.0), wind(11.0, 0.45, 150, 1500, 0.5, 4))
    add(SFX, tb, pan(boom(1.0, 5.0, 70, 26), 0), 1.0)
    add(BIG, tb, pan(boom(0.6, 4.0, 90, 30), 0))
    add(SFX, at('skywolf', 9.2), growl(1.0, 0.5))
    add(MUSIC, at('skywolf', 12.5), choir([50, 57, 62, 65, 69], 9.0, 'a', 0.7, 3.0), 0.9)
    add(MUSIC, at('skywolf', 13.0), pan(fiddle(midi(93), 7.0, 0.06, 0.2, 3.0), -0.3))
    # 5 starfall: falling stars sing downward; the ground shakes
    for i in range(26):
        ts = at('starfall', 0.4 + 9.0 * (i / 26) ** 0.8)
        f = RNG.uniform(1400, 3200)
        n = int(1.4 * SR)
        tm = tt(n)
        x = np.sin(2 * math.pi * np.cumsum(f * (1 - 0.35 * tm / 1.4)) / SR) * np.exp(-tm / 0.5) * 0.05
        add(MUSIC, ts, pan(x, RNG.uniform(-0.8, 0.8)))
    add(MUSIC, at('starfall', 0.0), choir([50, 56, 62], 10.0, 'u', 0.45, 2.0), 0.8)
    add(SFX, at('starfall', 4.4), rumble(6.5, 1.2, 60))
    add(SFX, at('starfall', 4.6), crackles(5.0, 18, 1.0, 500, 3000, 0.08))
    add(SFX, at('starfall', 0.0), wind(10.0, 0.15, 100, 800, 0.3, 5))
    # 6 Yggdrasil groans: a low bowed groan, snow pouring
    for k, (tl, m) in enumerate([(2.8, 31), (5.0, 30), (7.4, 29)]):
        x = fiddle(midi(m), 2.4, 0.9, 0.0, 0.4)
        x = lp(x, 700)
        add(SFX, at('tree', tl), pan(x, -0.2 + 0.2 * k), 1.0)
    add(SFX, at('tree', 2.8), rumble(7.0, 0.8, 50))
    for k in range(8):
        add(SFX, at('tree', 3.0 + 0.8 * k), np.stack([whoosh(1.6, 0.12, False)] * 2))
    add(MUSIC, at('tree', 0.0), pan(drone(midi(38), 10.0, 0.3, 0.3), 0), 0.8)
    add(MUSIC, at('tree', 1.0), choir([50, 57, 63], 9.0, 'o', 0.5, 2.0), 0.7)
    # 7 Gleipnir strains and snaps
    n = int(2.9 * SR)
    trem = fiddle(midi(88), 2.9, 0.25, 2.5, 0.5) * (1 + 0.5 * np.sin(2 * math.pi * 14 * tt(len(fiddle(midi(88), 2.9)))))
    add(MUSIC, at('fetter', 0.0), pan(trem * np.linspace(0.3, 1.0, len(trem)), 0.1))
    add(SFX, at('fetter', 0.3), crackles(2.6, 14, 0.4, 1200, 4000, 0.03))
    add(SFX, at('fetter', 2.9), pan(snap(1.3), 0), 1.0)
    add(BIG, at('fetter', 2.9), pan(snap(0.6), 0))
    add(SFX, at('fetter', 2.92), pan(whoosh(0.7, 0.5), -0.4))
    add(SFX, at('fetter', 2.92), pan(whoosh(0.7, 0.5), 0.4))
    # 8 Fenrir: a growl in the dark, drums, the howl
    add(SFX, at('fenrir', 0.4), growl(3.5, 0.9))
    add(BIG, at('fenrir', 4.6), pan(howl(1.0, 4.6), 0.05), 1.0)
    add(SFX, at('fenrir', 4.6), pan(howl(0.6, 4.6), 0.05))
    for k in range(6):
        add(MUSIC, at('fenrir', 1.8 + 0.6 * k), pan(war_drum(0.4 + 0.1 * k, 48), 0))
    add(MUSIC, at('fenrir', 4.0), pan(drone(midi(38), 4.0, 0.6, 0.4), 0), 0.8)
    # 9 the serpent: storm, war drums in a driving pattern, low strings, thunder
    add(SFX, at('serpent', 0.0), water(12.5, 0.6, 100, 1500, 0.4))
    add(SFX, at('serpent', 0.0), np.stack([hp(noise(int(12.5 * SR)), 3000) * 0.05] * 2) * env(int(12.5 * SR), 1, .1, 1, 1))
    for f in shots.FLASHES:
        add(SFX, at('serpent', f), thunder(0.7, 5.0))
    add(SFX, at('serpent', 1.0), rumble(9.0, 1.0, 45))
    add(SFX, at('serpent', 3.0), growl(4.0, 0.7))
    pattern = [1, 0, 0, 1, 0, 1, 0, 0]
    for i in range(int(11.0 / 0.25)):
        if pattern[i % 8]:
            add(MUSIC, at('serpent', 1.0) + i * 0.25, pan(war_drum(0.55 + 0.3 * (i / 44), 50), 0))
        elif i % 2:
            add(MUSIC, at('serpent', 1.0) + i * 0.25, pan(frame_drum(0.25, 110), 0.3 if i % 4 == 1 else -0.3))
    for i, m in enumerate([38, 38, 41, 36] * 3):
        add(MUSIC, at('serpent', 1.0 + i * 1.0), pan(strings(midi(m), 0.9, 0.7, 0.05), -0.2))
    # 10 the horn: three blasts of the Gjallarhorn and their echoes
    for tl, m, d in [(3.0, 50, 0.7), (3.75, 50, 0.75), (4.6, 57, 2.6)]:
        h = horn(midi(m), d, 1.0)
        add(MUSIC, at('horn', tl), pan(h, 0.1))
        add(BIG, at('horn', tl), pan(h, 0.1), 1.6)
        add(BIG, at('horn', tl + 0.6), pan(h, -0.6), 0.5)
        add(BIG, at('horn', tl + 1.3), pan(h, 0.6), 0.25)
    add(SFX, at('horn', 3.0), pan(boom(0.5, 2.0, 60, 30), 0))
    add(MUSIC, at('horn', 0.0), pan(drone(midi(38), 8.5, 0.5, 0.3), 0), 0.8)
    add(SFX, at('horn', 0.0), wind(8.5, 0.35, 150, 1200, 0.5, 6))
    # 11 Surtr: fire, full drums, choir and brass on the prophecy; the bridge shatters
    add(SFX, at('surtr', 0.0), fire(10.5, 0.7))
    add(SFX, at('surtr', 0.5), rumble(9.5, 1.1, 50))
    add(MUSIC, at('surtr', 1.0), choir([50, 57, 62, 65], 9.5, 'a', 0.8, 2.5), 1.0)
    play(MUSIC, at('surtr', 2.0), PROPHECY, horn, beat=0.85, vel=0.9, p=0.0, transpose=-12)
    for i in range(int(9.0 / 0.5)):
        add(MUSIC, at('surtr', 1.0) + i * 0.5, pan(war_drum(0.5 + 0.4 * (i / 18), 46), 0))
    add(SFX, at('surtr', 6.0), pan(boom(0.8, 3.0, 80, 30), 0))
    add(SFX, at('surtr', 7.2), chimes(3.5, 40, 1.0))
    add(SFX, at('surtr', 7.2), np.stack([hp(noise(int(2.5 * SR)), 4000) * np.exp(-tt(int(2.5 * SR)) / 0.6) * 0.25] * 2))
    # 12 the host rides: galloping hooves, drums
    add(SFX, at('host', 0.0), hooves(4.2, 140, 0.8))
    add(SFX, at('host', 0.0), fire(4.2, 0.3))
    for i in range(8):
        add(MUSIC, at('host', 0.0) + i * 0.5, pan(war_drum(0.8, 48), 0))
    add(MUSIC, at('host', 0.0), choir([50, 57, 62, 65], 4.0, 'a', 0.8, 0.3), 0.9)
    # 13 Odin: hooves to the jaws; everything stops; one high note; ravens
    add(SFX, at('odin', 0.0), hooves(3.2, 150, 0.9))
    for i in range(6):
        add(MUSIC, at('odin', 0.0) + i * 0.5, pan(war_drum(0.9, 48), 0))
    add(SFX, at('odin', 2.2), growl(1.1, 1.0))
    add(SFX, at('odin', 3.2), pan(boom(1.0, 2.5, 65, 25), 0))
    add(MUSIC, at('odin', 3.4), pan(fiddle(midi(93), 3.0, 0.1, 0.3, 0.8), 0), 1.0)
    for k in range(2):
        add(SFX, at('odin', 4.5 + 0.7 * k), pan(caw(0.6), -0.4 + 0.8 * k))
    for k in range(10):
        add(SFX, at('odin', 4.1 + 0.2 * k), pan(whoosh(0.18, 0.15), RNG.uniform(-0.5, 0.5)))
    # 14 Thor's strike
    add(SFX, at('thor', 0.0), water(4.2, 0.5, 100, 1500))
    add(SFX, at('thor', 1.15), thunder(1.2, 6.0))
    add(SFX, at('thor', 1.6), water(2.5, 1.2, 80, 900, 3.0))
    add(SFX, at('thor', 1.5), pan(boom(0.6, 2.5, 60, 28), 0))
    # 15 nine steps: nine strokes, slowing, and the fall
    for k, s in enumerate(shots.STEP_T):
        add(SFX, at('steps', s), pan(footstep(0.5 + 0.03 * k), -0.3 + 0.07 * k))
        add(MUSIC, at('steps', s), pan(war_drum(0.55 + 0.04 * k, 44), 0))
    add(SFX, at('steps', 7.3), pan(boom(0.6, 2.0, 55, 25), 0))
    add(SFX, at('steps', 0.0), wind(8.6, 0.2, 100, 900, 0.4, 7))
    add(MUSIC, at('steps', 0.0), pan(drone(midi(38), 8.0, 0.4, 0.4), 0), 0.6)
    # 16 the burning: the climax
    add(SFX, at('burning', 0.0), fire(12.5, 1.1))
    add(MUSIC, at('burning', 0.0), choir([50, 57, 62, 65, 69, 74], 12.0, 'a', 1.0, 1.5), 1.1)
    play(MUSIC, at('burning', 1.0), PROPHECY, horn, beat=1.1, vel=1.0, transpose=-12)
    play(MUSIC, at('burning', 1.0), PROPHECY, fiddle, beat=1.1, vel=0.6, p=0.25)
    for i in range(int(11.0 / 0.375)):
        g = 0.6 + 0.3 * math.sin(i * 0.7)
        add(MUSIC, at('burning', 0.5) + i * 0.375, pan(war_drum(g * (1.0 if i % 4 == 0 else 0.55), 46), 0))
    add(MUSIC, at('burning', 0.0), pan(strings(midi(38), 12.0, 1.0, 1.0), 0))
    # 17 sinking: the roar collapses into a long low note and steam
    add(SFX, at('sinking', 0.0), fire(9.0, 0.8))
    add(SFX, at('sinking', 1.0), np.stack([hp(noise(int(11 * SR)), 3000) * 0.12 * env(int(11 * SR), 2, .1, 1, 4)] * 2))
    add(SFX, at('sinking', 0.0), rumble(11.0, 1.0, 40))
    add(MUSIC, at('sinking', 0.0), pan(strings(midi(26), 12.0, 1.0, 0.5), 0))
    add(MUSIC, at('sinking', 0.0), choir([38, 45, 50], 11.0, 'u', 0.7, 1.0), 0.8)
    # 18 stillness: lapping water, embers hissing out, one fading harmonic
    add(SFX, at('stillness', 0.0), water(8.0, 0.08, 150, 900, 0.6))
    for e in shots.EMBERS:
        tl = e[2] + 2.4 + e[3] * 20
        if 0 < tl < 7.5:
            hs = hp(noise(int(0.4 * SR)), 5000) * np.exp(-tt(int(0.4 * SR)) / 0.08) * 0.08
            add(SFX, at('stillness', tl), pan(hs, float(np.clip(e[0] / 1.6, -1, 1))))
    add(MUSIC, at('stillness', 0.0), pan(fiddle(midi(86), 7.0, 0.06, 0.2, 1.5), 0))
    # 19 the rising: dawn in D major; the lyre returns; the rebirth theme on the flute
    add(MUSIC, at('rising', 0.5), pan(drone(midi(50), 24.0, 0.3, 0.12), 0), 0.6)
    add(MUSIC, at('rising', 0.5), choir([62, 69, 74, 78], 11.5, 'o', 0.45, 3.0), 0.8)
    for i, m in enumerate([62, 69, 74, 78, 81, 78, 74, 69] * 3 + [62, 69, 74, 78]):
        add(MUSIC, at('rising', 2.0) + i * BEAT / 2, pan(lyre(midi(m), 1.2, 0.32, 0.8), -0.25), 1.0)
    play(MUSIC, at('rising', 4.0), REBIRTH, flute, beat=0.95, vel=0.8, p=0.2)
    add(SFX, at('rising', 0.0), water(12.0, 0.12, 300, 3000, 0.3))
    add(SFX, at('rising', 6.0), birds(6.0, 0.6), 0.7)
    # 20 the eagle: the falls, a cry, strings rising
    add(SFX, at('eagle', 0.0), np.stack([bp(noise(int(10.5 * SR), 'pink'), 150, 5000) * 0.25] * 2) * env(int(10.5 * SR), 1.5, .1, 1, 1.5))
    add(SFX, at('eagle', 0.8), pan(eagle_cry(1.0), -0.5))
    add(SFX, at('eagle', 5.6), pan(eagle_cry(0.8), 0.4))
    add(SFX, at('eagle', 3.85), water(1.5, 0.8, 200, 4000, 4.0))
    play(MUSIC, at('eagle', 0.5), REBIRTH, fiddle, beat=1.0, vel=0.45, p=-0.2, transpose=-12)
    add(MUSIC, at('eagle', 0.0), pan(strings(midi(50), 10.0, 0.8, 2.0), 0))
    add(MUSIC, at('eagle', 0.0), pan(strings(midi(57), 10.0, 0.5, 2.5), 0.3))
    # 21 the golden pieces: the golden theme again, a wooden tap, the final chord
    add(SFX, at('pieces', 0.0), wind(14.0, 0.07, 300, 2000, 0.3, 8))
    add(SFX, at('pieces', 0.0), birds(14.0, 1.0), 0.8)
    play(MUSIC, at('pieces', 1.0), GOLDEN_A, lyre, vel=0.8, p=0.1)
    add(MUSIC, at('pieces', 0.0), pan(drone(midi(50), 24.0, 0.25, 0.1), 0), 0.5)
    add(SFX, at('pieces', 11.9), pan(tock(0.9), 0.05))
    add(MUSIC, at('pieces', 12.0), choir([50, 57, 62, 66, 69], 11.0, 'o', 0.6, 2.5), 0.8)
    for i, m in enumerate([62, 66, 69, 74]):
        add(MUSIC, at('end', 1.0) + i * 0.35, pan(lyre(midi(m), 4.0, 0.5), -0.2 + 0.15 * i))


# ------------------------------------------------------------------ mixing
def reverb_ir(seconds, damp=0.5, seed=0):
    n = int(seconds * SR)
    t = tt(n)
    rng = np.random.default_rng(seed)
    out = []
    for ch in range(2):
        x = rng.standard_normal(n).astype(np.float32) * np.exp(-t / (seconds * 0.22))
        # darker as it decays
        lo = lp(x, 6000)
        hi = x - lo
        x = lo + hi * np.exp(-t / (seconds * 0.08 * (1 - damp) + 1e-3))
        x[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
        out.append(x / np.sqrt(np.sum(x * x)))
    return out


def convolve(x, ir):
    return np.stack([signal.fftconvolve(x[c], ir[c])[:x.shape[1]] for c in range(2)]).astype(np.float32)


def loudnorm(src, dst, target=-16.0):
    """Two-pass EBU R128 normalisation with ffmpeg."""
    cmd = ['ffmpeg', '-hide_banner', '-nostats', '-i', str(src), '-af', f'loudnorm=I={target}:TP=-1.5:LRA=18:print_format=json',
           '-f', 'null', '-']
    out = subprocess.run(cmd, capture_output=True, text=True).stderr
    js = json.loads(out[out.rindex('{'):out.rindex('}') + 1])
    af = (f"loudnorm=I={target}:TP=-1.5:LRA=18:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src), '-af', af, '-ar', str(SR), '-c:a', 'pcm_s24le', str(dst)],
                   check=True)
    return js


LEVELS = {'meadow': 0.42, 'frost': 0.5, 'winter': 0.62, 'skywolf': 0.75, 'starfall': 0.62, 'tree': 0.7,
          'fetter': 0.72, 'fenrir': 0.82, 'serpent': 0.95, 'horn': 0.95, 'surtr': 1.0, 'host': 1.0, 'odin': 1.0,
          'thor': 1.0, 'steps': 0.85, 'burning': 1.0, 'sinking': 0.85, 'stillness': 0.45, 'rising': 0.5, 'eagle': 0.56,
          'pieces': 0.46, 'end': 0.42}


def automation():
    """A smooth gain curve: quiet for the meadow and the black water, full for the battle."""
    g = np.ones(N, np.float32)
    st = starts()
    for i, sh in enumerate(SHOTS):
        a = int(st[i] / FPS * SR)
        b = int((st[i] + sh.frames) / FPS * SR) if i + 1 < len(SHOTS) else N
        g[a:b] = LEVELS.get(sh.name, 1.0)
    k = int(1.2 * SR)
    win = np.hanning(k)
    win /= win.sum()
    return signal.fftconvolve(g, win, mode='same').astype(np.float32)


def main():
    BUILD.mkdir(exist_ok=True)
    score()
    hall = reverb_ir(4.8, 0.6, 1)
    room = reverb_ir(2.2, 0.4, 2)
    huge = reverb_ir(7.5, 0.7, 3)
    music = MUSIC + convolve(MUSIC, hall) * 0.42
    sfx = SFX + convolve(SFX, room) * 0.22
    big = convolve(BIG, huge) * 0.9 + BIG * 0.3
    mix = (music * 1.0 + sfx * 0.7 + big * 0.8) * automation()
    st = starts()
    for i, sh in enumerate(SHOTS):
        a, b = int(st[i] / FPS * SR), int((st[i] + sh.frames) / FPS * SR)
        rm = lambda x: 20 * np.log10(np.sqrt(np.mean(x[:, a:b] ** 2)) + 1e-9)
        print(f'{sh.name:10s} music {rm(music):6.1f} dB  sfx {rm(sfx * 0.7):6.1f} dB  mix {rm(mix):6.1f} dB')
    # gentle bus glue and a soft clip for safety
    peak = np.max(np.abs(mix)) + 1e-9
    mix = mix / peak * 0.9
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    raw = BUILD / 'audio_raw.wav'
    from scipy.io import wavfile
    wavfile.write(str(raw), SR, (mix.T * 32767 * 0.95).astype(np.int16))
    js = loudnorm(raw, BUILD / 'audio.wav')
    print('loudness in', js['input_i'], 'LUFS; written', BUILD / 'audio.wav', flush=True)


if __name__ == '__main__':
    sys.exit(main())
