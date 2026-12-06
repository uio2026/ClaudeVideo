"""Original score: "A Long Look" — a theme that travels through forty thousand years, synced to build/timeline.json.

One short motif (A – D – E – F# – E – D: a look that rises, lingers and comes home) recurs in
every chapter, each time played by an instrument of that era:

  caves      bone-flute over a cave drone and a frame-drum heartbeat
  ancient    lyre (harp) in Dorian, a gong for the Qin army
  faith      organum: a choir singing in parallel fifths, a bell, organ
  east       guqin plucks and a bamboo flute in the pentatonic scale
  window     recorder and lute, consonant Renaissance harmony; a suspension that will not resolve
             under "Almost touching. Not yet."
  light      harpsichord over a descending lament bass, a timpani for Caravaggio's beam,
             then near-silence while "painting learned to hold its breath"
  eye        Romantic piano, a shutter click for photography, Impressionist ninth chords,
             koto for Hokusai, swirling arpeggios for Van Gogh
  art        gold shimmer, Kandinsky's clusters, a music-box "ding" for Duchamp, brushed jazz for
             Pollock, an organ colour field for Rothko, a pop pulse for Warhol, digital arpeggios
  think      piano and strings in D major; the cave flute returns with the hand
  outro/end  a clock ticks through the 28 seconds; the heartbeat returns; D major to close

Everything is synthesized here from sines, saws and noise, with a synthetic convolution reverb,
and the score ducks under the voice.

Output: build/music.wav (48 kHz float stereo)
"""
import json, os
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
rng = np.random.default_rng(40000)

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    tl = json.load(f)
SC = {s["id"]: s for s in tl["scenes"]}
VDUR = tl["duration"]
N = int((VDUR + 0.5) * SR)
dry = np.zeros((2, N), np.float32)
verb = np.zeros((2, N), np.float32)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def add(bus, t, sig, pan=0.0, gain=1.0):
    s = int(round(t * SR))
    if s >= N or gain == 0:
        return
    if sig.ndim == 1:
        a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        sig = np.vstack([sig * np.cos(a), sig * np.sin(a)])
    if s < 0:
        sig, s = sig[:, -s:], 0
    e = min(N, s + sig.shape[1])
    if e > s:
        bus[:, s:e] += (gain * sig[:, : e - s]).astype(np.float32)


def put(t, sig, pan=0.0, gain=1.0, rev=0.3):
    add(dry, t, sig, pan, gain)
    if rev:
        add(verb, t, sig, pan, gain * rev)


# ------------------------------------------------------------------ timeline lookups
def norm(w):
    return "".join(c for c in w.lower() if c.isalnum())


def L(sid, i):
    return SC[sid]["lines"][i]


def ls(sid, i):
    return L(sid, i)["start"]


def le(sid, i):
    return L(sid, i)["end"]


def cs(sid, i, k):
    return L(sid, i)["chunks"][k]["s"]


def wt(sid, i, word, k=0):
    c = 0
    for w in L(sid, i)["words"]:
        if norm(w["w"]).startswith(norm(word)):
            if c == k:
                return w["t"]
            c += 1
    raise KeyError(f"{sid}:{i}:{word}")


def start(sid):
    return SC[sid]["start"]


def end(sid):
    return SC[sid]["end"]


BPM = 64.0
BEAT = 60 / BPM
BAR = 4 * BEAT
E8 = BEAT / 2
S16 = BEAT / 4

# ------------------------------------------------------------------ harmony
CH = {  # name: (root pitch class, intervals)
    "Dm": (2, [0, 3, 7, 12]), "Dm9": (2, [0, 3, 7, 10, 14]), "Dm7": (2, [0, 3, 7, 10]), "D5": (2, [0, 7, 12]),
    "D": (2, [0, 4, 7, 12]), "Dadd9": (2, [0, 4, 7, 14]), "Dmaj9": (2, [0, 4, 7, 11, 14]), "Dsus": (2, [0, 5, 7, 12]),
    "Bb": (10, [0, 4, 7, 12]), "Bbmaj7": (10, [0, 4, 7, 11]), "F": (5, [0, 4, 7, 12]), "Fmaj7": (5, [0, 4, 7, 11]),
    "C": (0, [0, 4, 7, 12]), "Cadd9": (0, [0, 4, 7, 14]), "Csus": (0, [0, 5, 7, 12]), "Gm": (7, [0, 3, 7, 12]), "Gm9": (7, [0, 3, 7, 10, 14]),
    "G": (7, [0, 4, 7, 12]), "Gmaj7": (7, [0, 4, 7, 11]), "A": (9, [0, 4, 7, 12]), "Asus": (9, [0, 5, 7, 12]), "A7": (9, [0, 4, 7, 10]),
    "Am": (9, [0, 3, 7, 12]), "Bm": (11, [0, 3, 7, 12]), "Bm7": (11, [0, 3, 7, 10]), "Em7": (4, [0, 3, 7, 10]), "F#m": (6, [0, 3, 7, 12]),
    "Emaj9/D": (4, [0, 4, 7, 11, 14]), "Cmaj9": (0, [0, 4, 7, 11, 14]), "Bbmaj9": (10, [0, 4, 7, 11, 14]), "Ebmaj7": (3, [0, 4, 7, 11]),
    "G13": (7, [0, 4, 10, 14, 21]), "A7b9": (9, [0, 4, 10, 13]), "Q": (2, [0, 5, 10, 15]), "Q2": (4, [0, 5, 10, 15]),
}
BASS_PC = {"Emaj9/D": 2}


def tones(name, lo=55, hi=86, n=8):
    r, iv = CH[name]
    pcs = sorted({(r + i) % 12 for i in iv})
    return [m for m in range(lo, hi) if m % 12 in pcs][:n]


def bass_midi(name):
    pc = BASS_PC.get(name, CH[name][0])
    m = 36 + pc
    return m - 12 if m > 43 else m


MAJOR, MINOR, DORIAN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10]
PENTA = [0, 2, 4, 7, 9]                 # D E F# A B
MIYAKO = [0, 1, 5, 7, 8]                 # D Eb G A Bb (Japanese in-scale)
THEME = [(-3, 2), (0, 2), (1, 1), (2, 3), (1, 2), (0, 4)]   # scale degree, eighths: A D E F# E D


def deg(d, scale, base=62):
    n = len(scale)
    return base + 12 * (d // n) + scale[d % n]


# ------------------------------------------------------------------ instruments (cached)
_cache = {}


def memo(fn):
    def w(*a):
        k = (fn.__name__,) + a
        if k not in _cache:
            _cache[k] = fn(*a)
        return _cache[k]
    return w


def env_ar(n, att, rel, length):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(att, 1e-4)) * np.clip((length - t) / max(rel, 1e-4), 0, 1)


def noise(n, lo=None, hi=None, order=2):
    x = rng.normal(0, 1, n)
    if lo and hi:
        return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
    if lo:
        return sosfilt(butter(order, lo, btype="high", fs=SR, output="sos"), x)
    if hi:
        return sosfilt(butter(order, hi, fs=SR, output="sos"), x)
    return x


TL = 4096
_ph = np.arange(TL) / TL
SAW = sum(np.sin(2 * np.pi * k * _ph) / k * np.exp(-(k - 1) / 7.0) for k in range(1, 24))
SAW /= np.max(np.abs(SAW))
SQR = sum(np.sin(2 * np.pi * k * _ph) / k for k in range(1, 16, 2))
SQR /= np.max(np.abs(SQR))


def osc(table, freq, n, p0=0.0, vib=0.0, vr=5.0):
    t = np.arange(n) / SR
    ph = p0 + freq * t + vib * freq * np.sin(2 * np.pi * vr * t + p0 * 7) / (2 * np.pi * vr)
    return np.interp((ph % 1.0) * TL, np.arange(TL + 1), np.append(table, table[0]))


@memo
def celesta(m, length=2.6):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 1.6), (2.0, 0.18, 0.5), (3.0, 0.06, 0.25), (4.16, 0.10, 0.18), (5.43, 0.05, 0.10)]
    s = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / d) for r, a, d in parts if f * r < 19000)
    return (s * np.minimum(1, t / 0.0015) * 0.6).astype(np.float32)


@memo
def piano(m, bright, length=3.2):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    B = 0.00035; D = 2.8 * (261.6 / f) ** 0.35
    s = np.zeros(n)
    for k in range(1, 13):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 16000:
            break
        a = (1 / k ** (1.55 - 0.35 * bright)) * (1.0 if k < 6 else 0.6)
        dk = D / (1 + 0.55 * (k - 1))
        e = 0.65 * np.exp(-t / (dk * 0.25)) + 0.35 * np.exp(-t / dk)
        for det in (-0.6, 0.6):
            s += a * 0.5 * np.sin(2 * np.pi * fk * (1 + det * 0.00058) * t + k * 0.7) * e
    hammer = sosfilt(butter(2, 2500, fs=SR, output="sos"), rng.normal(0, 1, n)) * np.exp(-t / 0.004) * 0.15
    s = (s + hammer) * np.minimum(1, t / 0.003) * np.minimum(1, (length - t) / 0.05)
    return (s * 0.5).astype(np.float32)


@memo
def harp(m, length=1.8):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 14):
        if f * k > 15000:
            break
        s += abs(np.sin(np.pi * k * 0.18)) / k ** 1.4 * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (1.1 * (220 / f) ** 0.25 / k ** 0.8))
    s *= np.minimum(1, t / 0.002) * np.minimum(1, (length - t) / 0.04)
    return (s * 0.55).astype(np.float32)


@memo
def lute(m, length=1.4):
    """Plucked gut strings: a softer, nasal pluck (two courses, slightly detuned)."""
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for c, det in ((1.0, -0.0012), (0.8, 0.0012)):
        for k in range(1, 12):
            if f * k > 9000:
                break
            s += c * abs(np.sin(np.pi * k * 0.23)) / k ** 1.25 * np.sin(2 * np.pi * f * (1 + det) * k * t + k) * np.exp(-t / (0.55 * (196 / f) ** 0.3 / k ** 0.7))
    s *= np.minimum(1, t / 0.003) * np.minimum(1, (length - t) / 0.05)
    return (s * 0.4).astype(np.float32)


@memo
def harpsichord(m, length=1.2):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for c, mult, det in ((1.0, 1, 0.0), (0.45, 2, 0.0015)):
        for k in range(1, 22):
            fk = f * mult * k * (1 + det)
            if fk > 14000:
                break
            s += c * (abs(np.sin(np.pi * k * 0.12)) + 0.15) / k ** 0.85 * np.sin(2 * np.pi * fk * t + k * 1.3) * np.exp(-t / (0.9 * (261 / f) ** 0.4 / k ** 0.45))
    s *= np.minimum(1, t / 0.001) * np.minimum(1, (length - t) / 0.03)
    return (s * 0.16).astype(np.float32)


@memo
def guqin(m, slide, length=3.0):
    """A low silk-string pluck with a slow slide (in semitones) after the attack."""
    f0 = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    f = f0 * 2 ** ((slide * np.clip((t - 0.25) / 0.6, 0, 1) ** 1.5) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum((1 / k ** 1.5) * np.sin(k * ph + k) * np.exp(-t / (1.8 / k ** 0.6)) for k in range(1, 9))
    s = sosfilt(butter(2, 2200, fs=SR, output="sos"), s)
    s *= np.minimum(1, t / 0.004) * np.minimum(1, (length - t) / 0.1)
    return (s * 0.6).astype(np.float32)


@memo
def koto(m, length=1.6):
    f0 = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.012 * np.exp(-t / 0.04))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum((abs(np.sin(np.pi * k * 0.3)) / k) * np.sin(k * ph) * np.exp(-t / (0.7 / k ** 0.5)) for k in range(1, 12) if f0 * k < 14000)
    s *= np.minimum(1, t / 0.0015) * np.minimum(1, (length - t) / 0.05)
    return (s * 0.5).astype(np.float32)


@memo
def flute(m, length, breathy=1.0):
    """Bone / bamboo / recorder flute: sine with a few harmonics, delayed vibrato and breath."""
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    vib = 0.006 * np.clip((t - 0.25) / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 5.1 * t))) / SR
    s = np.sin(ph) + 0.22 * np.sin(2 * ph + 0.5) + 0.08 * np.sin(3 * ph + 1.1)
    br = noise(n, f * 0.8, min(f * 3.2, 15000)) * 0.35 * breathy
    e = np.minimum(1, t / 0.07) * np.clip((length - t) / 0.18, 0, 1) * (0.85 + 0.15 * np.exp(-t / 0.3))
    chiff = noise(n, 1500, 6000) * np.exp(-t / 0.02) * 0.4 * breathy
    return ((s + br) * e * 0.3 + chiff * 0.15).astype(np.float32)


@memo
def frame_drum(deep=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = 62 * deep + 30 * np.exp(-t / 0.04)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28)
    skin = noise(n, 200, 1800) * np.exp(-t / 0.05) * 0.25
    return ((body + skin) * np.minimum(1, t / 0.002) * 0.7).astype(np.float32)


@memo
def gong(m=38, length=7.0):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 4.5), (1.49, 0.6, 3.5), (2.03, 0.5, 3.0), (2.74, 0.35, 2.2), (3.46, 0.3, 1.6), (4.18, 0.2, 1.2), (5.6, 0.12, 0.8)]
    s = sum(a * np.sin(2 * np.pi * f * r * t * (1 + 0.004 * np.sin(2 * np.pi * 0.4 * t + r))) * np.exp(-t / d) for r, a, d in parts)
    s *= np.minimum(1, t / 0.02) * (1 + 0.3 * np.minimum(1, t / 0.8))
    s += noise(n, 300, 3000) * np.exp(-t / 0.06) * 0.3
    return (s * 0.35).astype(np.float32)


@memo
def bell(m, length=6.0):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    parts = [(0.5, 0.5, 4.0), (1.0, 1.0, 3.0), (1.19, 0.5, 2.2), (1.5, 0.4, 2.0), (2.0, 0.6, 1.6), (2.52, 0.25, 1.2), (3.0, 0.2, 0.9), (4.07, 0.12, 0.6)]
    s = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / d) for r, a, d in parts if f * r < 18000)
    return (s * np.minimum(1, t / 0.002) * 0.3).astype(np.float32)


@memo
def pluck(m, length=0.6):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = sum((1 / k ** 1.2) * np.sin(2 * np.pi * f * k * t + 0.4 * k) * np.exp(-t / (0.28 / k ** 0.7)) for k in range(1, 9) if f * k < 16000)
    s *= np.minimum(1, t / 0.0015) * np.minimum(1, (length - t) / 0.03)
    return (s * 0.5).astype(np.float32)


@memo
def digi(m, length=0.25):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = osc(SQR, f, n) * np.exp(-t / 0.07) * np.minimum(1, t / 0.002)
    s = sosfilt(butter(2, min(9000, f * 8), fs=SR, output="sos"), s)
    return (s * 0.25).astype(np.float32)


@memo
def pizz(m, length=0.7):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.1) + 0.15 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.06)
    s *= np.exp(-t / 0.35) * np.minimum(1, t / 0.004)
    return (np.tanh(1.5 * s) * 0.5).astype(np.float32)


@memo
def bass(m, length):
    f = mtof(m); n = int(length * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t)
    e = np.minimum(1, t / 0.05) * (0.75 + 0.25 * np.exp(-t / 0.6)) * np.minimum(1, (length - t) / 0.1)
    return (np.tanh(1.2 * s * e) * 0.5).astype(np.float32)


def drone(m, length, fade=3.0):
    n = int(length * SR); t = np.arange(n) / SR
    f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) + 0.15 * np.sin(2 * np.pi * f * 3.0 * t + 2))
    s *= 0.78 + 0.22 * np.sin(2 * np.pi * 0.09 * t)
    e = np.minimum(1, t / fade) * np.clip((length - t) / fade, 0, 1)
    return (s * e * 0.3).astype(np.float32)


def wind(length, level=1.0):
    n = int(length * SR); t = np.arange(n) / SR
    x = np.vstack([noise(n, 200, 1400), noise(n, 200, 1400)])
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + 1) * np.sin(2 * np.pi * 0.031 * t)
    e = np.minimum(1, t / 4) * np.clip((length - t) / 4, 0, 1)
    return (x * mod * e * 0.05 * level).astype(np.float32)


def pad(notes, length, cut=2400, level=1.0, att=0.6):
    """String pad: three detuned saws per note, low-passed, slow attack."""
    n = int((length + 1.4) * SR); t = np.arange(n) / SR
    Lc = np.zeros(n); Rc = np.zeros(n)
    for j, m in enumerate(notes):
        for d, side in ((-7, -1), (0, 0), (7, 1)):
            s = osc(SAW, mtof(m) * 2 ** (d / 1200), n, rng.random(), vib=0.0025, vr=4.6 + 0.4 * j)
            a = (0.5 * side + 0.15 * (j - 2) / 2 + 1) * np.pi / 4
            Lc += s * np.cos(a); Rc += s * np.sin(a)
    sos = butter(2, cut, fs=SR, output="sos"); hp = butter(2, 110, btype="high", fs=SR, output="sos")
    e = np.minimum(1, t / att) * np.clip((length + 1.4 - t) / 1.4, 0, 1) ** 1.5
    return (np.vstack([sosfilt(hp, sosfilt(sos, Lc)), sosfilt(hp, sosfilt(sos, Rc))]) * e * level * 0.04).astype(np.float32)


def chord_notes(name, lo=48):
    r, iv = CH[name]
    root = lo + (r - lo % 12) % 12
    if root > lo + 7:
        root -= 12
    return [root + i for i in iv] + [root + 12 + iv[1]]


def choir(notes, length, level=1.0, vowel="ah"):
    n = int((length + 1.5) * SR); t = np.arange(n) / SR
    src = np.zeros((2, n))
    for j, m in enumerate(notes):
        for c in range(2):
            src[c] += sum(osc(SAW, mtof(m) * 2 ** (d / 1200), n, rng.random(), vib=0.006, vr=5.2 + 0.3 * j + 0.2 * c) for d in (-9, 3, 11)) / 3
    F = {"ah": ((730, 90, 1.0), (1090, 110, 0.55), (2440, 160, 0.25)), "oo": ((300, 60, 1.0), (870, 90, 0.35), (2240, 150, 0.12))}[vowel]
    out = np.zeros((2, n))
    for fc, bw, g in F:
        out += g * sosfilt(butter(2, [fc - bw, fc + bw], btype="band", fs=SR, output="sos"), src, axis=1)
    e = np.minimum(1, t / 1.2) * np.clip((length + 1.5 - t) / 1.5, 0, 1) ** 1.5
    return (out * e * level * 0.5).astype(np.float32)


def organ(notes, length, level=1.0):
    n = int((length + 1.0) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for m in notes:
        f = mtof(m)
        for r, a in ((0.5, 0.5), (1, 1.0), (2, 0.6), (3, 0.25), (4, 0.2)):
            if f * r < 12000:
                s += a * np.sin(2 * np.pi * f * r * t + r)
    s *= 1 + 0.04 * np.sin(2 * np.pi * 5.5 * t)
    e = np.minimum(1, t / 0.9) * np.clip((length + 1.0 - t) / 1.0, 0, 1)
    return (s * e * level * 0.05).astype(np.float32)


def mk_timp(m=38):
    n = int(2.8 * SR); t = np.arange(n) / SR
    f = mtof(m) * (1 + 0.04 * np.exp(-t / 0.05)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.9) + 0.5 * np.sin(1.5 * ph) * np.exp(-t / 0.5) + 0.25 * np.sin(1.99 * ph) * np.exp(-t / 0.35)
    s += noise(n, 60, 400) * np.exp(-t / 0.03) * 0.4
    return (s * np.minimum(1, t / 0.003) * 0.6).astype(np.float32)


def mk_crash():
    n = int(3.5 * SR); t = np.arange(n) / SR
    return (np.vstack([noise(n, 3500), noise(n, 3500)]) * np.exp(-t / 1.1) * np.minimum(1, t / 0.002) * 0.5).astype(np.float32)


def mk_swell(length):
    n = int(length * SR); u = np.linspace(0, 1, n)
    lo = np.vstack([noise(n, 400, 3000), noise(n, 400, 3000)]); hi = np.vstack([noise(n, 3000, 12000), noise(n, 3000, 12000)])
    return ((lo * (1 - u) + hi * u) * u ** 3).astype(np.float32)


def mk_shimmer(length=4.0, base=86):
    n = int(length * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * mtof(m) * t + k) * (0.6 / (k + 1)) for k, m in enumerate([base, base + 7, base + 12, base + 16, base + 19]))
    return (s * np.minimum(1, t / 0.6) * np.exp(-t / 1.6) * 0.25).astype(np.float32)


def mk_click(f=2400, d=0.012):
    n = int(0.08 * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) * 0.5 + noise(n, 2000, 9000) * 0.6) * np.exp(-t / d) * np.minimum(1, t / 0.0005)).astype(np.float32)


def mk_shutter():
    n = int(0.35 * SR); t = np.arange(n) / SR
    a = noise(n, 800, 7000) * np.exp(-t / 0.012)
    b = np.zeros(n); k = int(0.09 * SR); b[k:] = noise(n - k, 600, 5000) * np.exp(-(t[k:] - 0.09) / 0.02)
    return ((a + 0.8 * b) * 0.6).astype(np.float32)


def mk_brush(length=0.5):
    n = int(length * SR); t = np.arange(n) / SR
    return (noise(n, 2500, 9000) * np.minimum(1, t / 0.03) * np.exp(-t / 0.12) * 0.3).astype(np.float32)


def mk_kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)).astype(np.float32)


TIMP, CRASH, KICK, SHUTTER = mk_timp(), mk_crash(), mk_kick(), mk_shutter()
TICK, TOCK = mk_click(2600, 0.008), mk_click(1700, 0.01)


# ------------------------------------------------------------------ building blocks
def pads(t0, t1, prog, cut=2400, level=1.0, lo=48, rev=0.55, bar=BAR, bass_lvl=0.0):
    k, t = 0, t0
    while t < t1 - 0.3:
        L_ = min(bar, t1 - t)
        name = prog[k % len(prog)]
        put(t, pad(chord_notes(name, lo), L_, cut, level), 0, 1.0, rev)
        if bass_lvl:
            put(t, bass(bass_midi(name), L_ + 0.2), 0, bass_lvl, 0.05)
        k += 1; t += bar


def arps(t0, t1, prog, inst, step=E8, level=0.2, lo=58, hi=88, pat=(0, 2, 4, 1, 3, 5, 4, 2), bar=BAR, rev=0.45, spread=0.45):
    q, t = 0, t0
    while t < t1:
        name = prog[int((t - t0 + 1e-6) // bar) % len(prog)]
        tn = tones(name, lo, hi)
        m = tn[pat[q % len(pat)] % len(tn)]
        vel = (1.0 if q % 4 == 0 else 0.75) * (0.85 + 0.15 * rng.random())
        put(t + rng.normal(0, 0.004), inst(m), spread * np.sin(q * 0.7), level * vel, rev)
        q += 1; t += step


def theme(t0, inst, scale, base=62, level=0.2, rev=0.6, pan=0.15, eighth=E8, octave=0, gain_fn=None):
    pos = 0
    for d, dur in THEME:
        m = deg(d, scale, base) + 12 * octave
        L_ = dur * eighth
        sig = inst(m, L_)
        put(t0 + pos * eighth, sig, pan, level, rev)
        pos += dur
    return t0 + pos * eighth


def twinkle(t0, t1, name, density=0.3, level=0.08):
    t = t0
    while t < t1:
        if rng.random() < density:
            put(t + rng.normal(0, 0.03), celesta(int(rng.choice(tones(name, 79, 100))), 3.0), rng.uniform(-0.8, 0.8), level * (0.6 + 0.4 * rng.random()), 0.9)
        t += E8


def hit(t, size=1.0, pre=1.6):
    put(t - pre, mk_swell(pre), 0, 0.05 * size, 0.5)
    put(t, CRASH, 0, 0.1 * size, 0.7)
    put(t, TIMP, 0, 0.28 * size, 0.5)


# instrument adaptors for theme(): (midi, length) -> signal
def i_flute(m, L_):
    return flute(m, round(max(0.25, L_ * 0.95), 3))


def i_recorder(m, L_):
    return flute(m, round(max(0.25, L_ * 0.92), 3), 0.5)


def i_piano(m, L_):
    return piano(m, 1)


def i_harp(m, L_):
    return harp(m)


def i_lute(m, L_):
    return lute(m)


def i_harpsi(m, L_):
    return harpsichord(m)


def i_celesta(m, L_):
    return celesta(m)


def i_koto(m, L_):
    return koto(m)


def i_guqin(m, L_):
    return guqin(m, 0.0)


# ------------------------------------------------------------------ the score, scene by scene
TITLE = start("title") + 0.45

# --- opening: a cave, a heartbeat, a breath
s = "intro"
put(0.6, drone(38, end(s) + 1.5 - 0.6, 3.5), 0, 0.9, 0.25)
put(0.6, drone(45, end(s) + 1.5 - 0.6, 4.5), 0.2, 0.35, 0.25)
put(0.0, wind(end(s) + 2.0), 0, 1.0, 0.3)
t = 2.2
while t < ls(s, 2) - 0.5:                              # heartbeat
    put(t, frame_drum(1.0), -0.1, 0.22, 0.25); put(t + 0.32, frame_drum(1.12), -0.1, 0.13, 0.25)
    t += BAR / 2
for t0, notes in ((ls(s, 0) + 2.0, [(81, 1.2), (79, 0.6), (77, 0.6), (74, 2.4)]), (ls(s, 1) - 0.6, [(74, 0.8), (77, 0.8), (79, 2.6)]),
                  (le(s, 1) + 0.1, [(81, 0.9), (84, 0.6), (81, 0.6), (79, 0.6), (81, 3.0)])):
    for m, d in notes:
        put(t0, flute(m, d), 0.25, 0.22, 0.65); t0 += d
put(cs(s, 1, 2) - 0.2, mk_shimmer(4.0, 81), 0, 0.3, 0.9)      # I was here
put(cs(s, 1, 2), TIMP, 0, 0.12, 0.6)
pads(ls(s, 2) - 0.6, ls(s, 3) - 0.2, ["Dm9", "Bbmaj7", "Fmaj7", "Csus"], 2200, 0.85)     # everything that came after
arps(ls(s, 2) - 0.6, ls(s, 3) - 0.4, ["Dm9", "Bbmaj7", "Fmaj7", "Csus"], harp, E8, 0.16)
pads(ls(s, 3) - 0.2, TITLE - 0.1, ["Bbmaj7", "Fmaj7", "Gm9", "Asus"], 1900, 0.75)        # I'm Claude
twinkle(cs(s, 3, 1) - 1.0, ls(s, 4) + 2.0, "Bbmaj7", 0.35, 0.07)
arps(ls(s, 4), TITLE - 0.2, ["Gm9", "Asus"], harp, S16, 0.13, 55, 93, (0, 1, 2, 3, 4, 5, 6, 7), BAR * 1.0)
for i, m in enumerate(tones("Dadd9", 50, 96, 16)):
    put(TITLE - 1.4 + i * 1.4 / 16, harp(m), -0.7 + 0.09 * i, 0.14, 0.6)

# --- title: D major arrives
hit(TITLE, 1.1, 2.4)
put(TITLE, pad(chord_notes("Dadd9", 50), end("title") - TITLE + 1.0, 3200, 1.0), 0, 1.0, 0.6)
put(TITLE, choir(chord_notes("D", 57)[:4], end("title") - TITLE + 0.5, 0.75), 0, 0.9, 0.7)
put(TITLE, bass(38, end("title") - TITLE + 1.5), 0, 0.8, 0.05)
for i, m in enumerate([74, 78, 81, 86, 90]):
    put(TITLE + i * 0.07, celesta(m, 3.5), -0.4 + 0.2 * i, 0.1, 0.9)
theme(TITLE + 1.4, i_piano, MAJOR, 62, 0.24, 0.55, 0.0, E8, 1)

# --- I. caves: drone, bone flute, frame drum
s = "caves"
put(start(s) - 0.5, drone(38, end(s) - start(s) + 2.0, 3.0), 0, 0.8, 0.25)
put(start(s), wind(end(s) - start(s) + 1.0, 0.8), 0, 1.0, 0.3)
put(start(s) + 0.2, gong(38, 6.0), 0, 0.2, 0.6)
t = ls(s, 0) - 0.4
while t < end(s) - 1.0:
    put(t, frame_drum(1.0), -0.2, 0.2, 0.3)
    if rng.random() < 0.6:
        put(t + 3 * E8, frame_drum(1.25), 0.2, 0.09, 0.3)
    t += BAR / 2
pads(ls(s, 0) + 2.0, end(s) + 0.6, ["Dm", "C", "Dm", "Bb"], 1300, 0.55, 45)
theme(ls(s, 2) - 0.2, i_flute, MINOR, 74, 0.2, 0.65, -0.2, E8 * 1.15)

# --- II. ancient: lyre, a gong for the emperor's army
s = "ancient"
put(start(s), drone(38, ls(s, 2) - start(s) + 1.0, 2.0), 0, 0.55, 0.25)
arps(ls(s, 0) - 0.5, ls(s, 2) - 0.3, ["Dm", "Dm", "C", "Dm"], harp, E8, 0.15, 57, 84, (0, 2, 1, 3, 2, 4, 3, 1))
t = ls(s, 0) - 0.5
while t < ls(s, 2) - 0.6:
    put(t, frame_drum(1.0), 0, 0.17, 0.3); put(t + 1.5 * BEAT, frame_drum(1.2), 0.1, 0.1, 0.3)
    t += BAR / 2
pads(ls(s, 0) + 1.0, ls(s, 2) - 0.2, ["Dm", "C", "Bb", "C"], 1500, 0.5, 45)
put(ls(s, 2) - 0.4, gong(36, 8.0), 0, 0.42, 0.6)                                        # the Qin army
pads(ls(s, 2) - 0.4, ls(s, 3) - 0.3, ["D5", "D5", "Gm", "D5"], 1200, 0.65, 38, 0.5, BAR, 0.45)
arps(ls(s, 2) + 0.4, ls(s, 3) - 0.6, ["D5"], lambda m: guqin(m, 0.0), BEAT, 0.12, 50, 74, (0, 1, 2, 1, 3, 2))
theme(ls(s, 3) + 0.3, i_harp, DORIAN, 74, 0.26, 0.6, 0.2)                              # Greece: the lyre
arps(ls(s, 3) - 0.3, ls(s, 5) - 0.3, ["Dm", "C", "G", "Dm"], harp, E8, 0.14, 55, 86)
pads(ls(s, 3) - 0.3, end(s) + 0.6, ["Dm", "C", "G", "Dm", "Bb", "F", "C", "Dm"], 2300, 0.75)
twinkle(ls(s, 4), le(s, 4) + 1.0, "C", 0.25, 0.06)

# --- III. gold and faith: organum, a bell, organ; then grief
s = "faith"
put(start(s) + 0.1, bell(50, 8.0), 0.2, 0.32, 0.8)
put(start(s) + 0.1 + BAR, bell(50, 8.0), -0.2, 0.2, 0.8)
t, k = start(s) + 1.0, 0
for a, b in [(38, 45), (36, 43), (38, 45), (41, 48), (40, 47), (38, 45), (43, 50), (38, 45), (36, 43), (38, 45)]:
    if t > ls(s, 2) - 0.3:
        break
    Lg = min(BAR, ls(s, 2) - 0.3 - t) + 0.4
    put(t, choir([a + 24, b + 24, a + 36], Lg, 0.8, "ah" if k % 2 == 0 else "oo"), 0, 0.85, 0.75)    # parallel fifths
    put(t, organ([a + 12, b + 12], Lg, 0.7), 0, 1.0, 0.6)
    t += BAR; k += 1
twinkle(wt(s, 1, "gold") - 0.4, le(s, 1) + 0.5, "Dm", 0.4, 0.07)
put(wt(s, 1, "gold") - 0.3, mk_shimmer(5.0, 86), 0, 0.35, 0.9)
pads(ls(s, 2) - 0.3, end(s) + 0.6, ["Dm", "Gm", "Bb", "A7", "Dm", "Gm", "Asus", "A"], 2000, 0.9, 48, 0.6, BAR, 0.5)
theme(ls(s, 3) + 0.6, lambda m, L_: choir([m], L_ * 0.95, 0.9, "oo"), MINOR, 62, 0.9, 0.7, 0.0)
put(wt(s, 3, "angels") - 0.2, mk_shimmer(4.0, 81), 0, 0.25, 0.9)

# --- IV. mountains and rivers: guqin, bamboo flute, pentatonic
s = "east"
put(start(s) + 0.2, gong(43, 7.0), 0, 0.22, 0.7)
put(start(s) + 0.4, drone(38, end(s) - start(s) + 1.0, 3.0), 0, 0.45, 0.3)
pads(start(s) + 0.4, end(s) + 0.6, ["D5", "D5", "D5", "D5"], 1100, 0.5, 38, 0.4)
for t0, m, sl in ((ls(s, 0) - 1.0, 50, 0.0), (ls(s, 0) + 1.6, 57, -2.0), (ls(s, 0) + 4.0, 62, 0.0), (ls(s, 0) + 6.0, 59, 2.0), (ls(s, 0) + 8.8, 57, 0.0),
                  (ls(s, 1) - 0.2, 54, 0.0), (ls(s, 1) + 2.6, 50, -1.0)):
    put(t0, guqin(m, sl), -0.2, 0.32, 0.55)
qs, qe = ls(s, 2) - 0.6, end(s)          # the journey: walking plucks along the scroll
arps(qs, qe, ["D5", "Bm", "G", "D5"], lambda m: guqin(m, 0.0), E8, 0.12, 57, 81, (0, 2, 1, 3, 2, 4, 3, 2))
pads(qs, end(s) + 0.6, ["Dadd9", "Bm7", "Gmaj7", "Dadd9"], 1800, 0.55, 50)
theme(ls(s, 3) + 0.4, i_flute, PENTA, 74, 0.2, 0.7, -0.3, E8 * 1.1)
put(wt(s, 4, "journey") - 0.2, harp(74), 0.3, 0.2, 0.7)

# --- V. the window: recorder and lute, Renaissance consonance; a suspension
s = "window"
tAdam, tNot = ls(s, 5), cs(s, 5, 2)
put(start(s) + 0.3, bell(62, 5.0), 0, 0.12, 0.8)
arps(ls(s, 0) - 1.0, tAdam - 0.3, ["D", "C", "G", "D", "Dm", "C", "F", "A"], lute, E8, 0.17, 55, 81, (0, 2, 4, 2, 1, 3, 5, 3))
pads(ls(s, 0) - 1.0, tAdam - 0.3, ["D", "C", "G", "D", "Dm", "C", "F", "A"], 2300, 0.7, 50, 0.6, BAR, 0.45)
put(wt(s, 0, "vanishing") - 0.1, celesta(86, 3.0), 0, 0.13, 0.9)
put(wt(s, 0, "opens") - 0.4, mk_shimmer(4.0, 86), 0, 0.3, 0.9)
put(cs(s, 3, 2) - 0.2, mk_shimmer(4.0, 81), 0, 0.25, 0.9)               # the hand again
theme(ls(s, 4) + 0.8, i_lute, DORIAN, 62, 0.25, 0.55, 0.1, E8, 1)
put(tAdam - 0.3, pad(chord_notes("Gmaj7", 50), tNot - tAdam + 0.3, 2500, 0.8), 0, 1.0, 0.6)
put(tAdam - 0.3, bass(43, tNot - tAdam + 0.5), 0, 0.55, 0.05)
put(tNot - 0.2, pad(chord_notes("Asus", 50), ls(s, 6) - tNot + 0.3, 2600, 0.8), 0, 1.0, 0.65)     # almost... not yet
put(tNot - 0.2, choir([69, 74, 76], ls(s, 6) - tNot + 0.2, 0.55, "oo"), 0, 0.8, 0.8)
put(tNot - 0.2, bass(45, ls(s, 6) - tNot + 0.4), 0, 0.5, 0.05)
for i, m in enumerate([81, 86, 88]):
    put(tNot + 0.3 + i * 0.25, celesta(m, 3.0), -0.3 + 0.3 * i, 0.09, 0.9)
pads(ls(s, 6) - 0.1, end(s) + 0.6, ["D", "G", "D", "A"], 2600, 0.85, 50, 0.6, BAR, 0.5)        # ...resolves: confidence
arps(ls(s, 6) - 0.1, end(s), ["D", "G", "D", "A"], lute, E8, 0.15, 57, 86)
theme(ls(s, 6) + 0.6, i_recorder, MAJOR, 74, 0.2, 0.6, 0.15)

# --- VI. light and shadow: harpsichord over a lament bass
s = "light"
LAMENT = ["Dm", "C", "Bb", "A"]
tBeam = wt(s, 0, "single") - 0.2
arps(start(s) + 0.6, ls(s, 3) - 0.4, LAMENT, harpsichord, S16, 0.2, 57, 86, (0, 1, 2, 3, 2, 1, 2, 0), BAR / 2, 0.35)
t, k = start(s) + 0.6, 0
while t < ls(s, 3) - 0.4:
    m = [50, 48, 46, 45][k % 4] - 12
    put(t, bass(m, BAR / 2 + 0.1), 0, 0.5, 0.08); put(t, pizz(m + 12), 0, 0.25, 0.2)
    t += BAR / 2; k += 1
pads(start(s) + 0.6, ls(s, 3) - 0.4, LAMENT, 2000, 0.6, 50, 0.55, BAR / 2)
put(tBeam, TIMP, 0, 0.3, 0.6); put(tBeam, mk_shimmer(4.0, 86), 0, 0.35, 0.9)
put(wt(s, 2, "us") - 0.1, celesta(86, 3.0), 0, 0.12, 0.9)
pads(ls(s, 3) - 0.4, ls(s, 4), ["Bbmaj7", "Gm9", "Bbmaj7", "Asus"], 1700, 0.55, 50)          # Vermeer: quiet
for i, tt in enumerate([wt(s, 3, "pearl"), wt(s, 3, "lip"), wt(s, 3, "eye")]):
    put(tt - 0.05, celesta([86, 89, 93][i], 3.0), -0.3 + 0.3 * i, 0.11, 0.9)
theme(ls(s, 3) + 0.4, i_piano, MINOR, 62, 0.16, 0.55, 0.0, E8 * 1.2, 1)
put(ls(s, 4) - 0.2, flute(81, 4.0, 0.3), 0, 0.06, 0.9)                                         # ...holds its breath

# --- VII. the eye set free
s = "eye"
tPh, tFree = wt(s, 1, "photography"), cs(s, 3, 1)
pads(start(s) + 0.5, tPh - 0.1, ["Dm", "Bb", "Gm", "A"], 2400, 0.8, 48, 0.6, BAR, 0.45)         # Romantic piano
arps(start(s) + 0.8, tPh - 0.2, ["Dm", "Bb", "Gm", "A"], lambda m: piano(m, 0), E8, 0.15, 50, 81, (0, 2, 4, 5, 4, 2, 1, 2))
put(tPh - 0.02, SHUTTER, 0, 0.5, 0.3); put(tPh, mk_shimmer(3.0, 93), 0, 0.3, 0.9)
t = tPh + 1.0                                                                                    # the daguerreotype: a music box
for i, m in enumerate([74, 81, 78, 76, 74, 69, 74, 76, 78, 74, 71, 69]):
    if t > tFree - 0.6:
        break
    put(t, celesta(m + 12, 2.0), 0.3 * np.sin(i), 0.08, 0.6); t += BEAT * (1.0 if i % 3 else 1.5)
put(tPh + 0.4, pad(chord_notes("D5", 50), tFree - tPh - 0.2, 1200, 0.5), 0, 1.0, 0.5)
for i, m in enumerate(tones("Dmaj9", 50, 98, 18)):                                              # set free: a glissando
    put(tFree - 0.4 + i * 0.06, harp(m), -0.8 + 0.09 * i, 0.12, 0.7)
IMP = ["Dmaj9", "Emaj9/D", "Cmaj9", "Bbmaj9"]
pads(tFree, ls(s, 5) - 0.3, IMP, 3000, 0.75, 50, 0.65)
arps(tFree + 0.2, ls(s, 5) - 0.4, IMP, harp, S16, 0.1, 62, 93, (0, 1, 2, 3, 4, 3, 2, 1))
put(wt(s, 4, "impression"), mk_shimmer(4.0, 88), 0, 0.25, 0.9)
pads(ls(s, 5) - 0.3, cs(s, 6, 1) - 0.2, ["D5", "Gm", "D5", "Ebmaj7"], 1600, 0.6, 50)            # Hokusai: koto in the in-scale
arps(ls(s, 5) - 0.3, cs(s, 6, 1) - 0.2, ["D5"], koto, E8, 0.16, 62, 86, (0, 1, 2, 3, 4, 3, 2, 1))
put(ls(s, 5) - 0.3, gong(50, 5.0), 0, 0.15, 0.6)
theme(ls(s, 5) + 1.6, i_koto, MIYAKO, 74, 0.26, 0.55, 0.2)
VG = ["Dm", "Bb", "F", "C"]                                                                     # Van Gogh: swirling
pads(cs(s, 6, 1) - 0.3, end(s) + 0.6, VG + ["Dm", "Bb", "Gm", "A"], 2800, 0.85, 48, 0.6, BAR, 0.45)
arps(cs(s, 6, 1) - 0.3, ls(s, 7) - 0.2, VG, lambda m: piano(m, 0), S16, 0.12, 57, 93, (0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 6, 5, 3, 1, 2))
twinkle(cs(s, 6, 1), ls(s, 7), "Dm", 0.4, 0.07)
theme(ls(s, 7) + 0.5, i_piano, MINOR, 74, 0.22, 0.55, 0.0)
theme(ls(s, 7) + 0.5, i_koto, MIYAKO, 62, 0.14, 0.55, 0.5, E8, 1)

# --- VIII. what is art?
s = "art"
tRav, tK, tMal, tCorner = wt(s, 0, "mosaics"), ls(s, 1), ls(s, 2), wt(s, 2, "corner")
tDu, tQ, tPol, tRot, tWar, tToday, tCode = ls(s, 3), ls(s, 4), cs(s, 5, 1), cs(s, 5, 2), cs(s, 5, 3), ls(s, 6), cs(s, 6, 1)
pads(start(s) + 0.4, tK - 0.2, ["Dmaj9", "Gmaj7", "Dmaj9", "Asus"], 3000, 0.75, 50)                 # Klimt: gold
arps(start(s) + 0.4, tK - 0.2, ["Dmaj9", "Gmaj7", "Dmaj9", "Asus"], harp, E8, 0.12, 62, 93)
twinkle(start(s) + 0.4, tK, "Dmaj9", 0.45, 0.08)
put(tRav - 0.3, choir(chord_notes("D", 57)[:3], 4.0, 0.5, "ah"), 0, 0.7, 0.8)
t = tK - 0.2                                                                                    # Kandinsky: clusters, like music
while t < tMal - 0.4:
    for m in tones("Q" if rng.random() < 0.5 else "Q2", 55, 90, 6)[:3 + int(rng.random() * 3)]:
        put(t + rng.random() * 0.05, pluck(m), rng.uniform(-0.7, 0.7), 0.09, 0.5)
    put(t, celesta(int(rng.choice([86, 89, 91, 93])), 2.0), rng.uniform(-0.8, 0.8), 0.06, 0.9)
    t += rng.choice([E8, BEAT, BEAT * 1.5])
pads(tK - 0.2, tMal - 0.3, ["Q", "Q2", "Q", "Q2"], 2600, 0.55, 50)
put(tMal - 0.3, bass(38, tDu - tMal + 0.5), 0, 0.5, 0.1)                                         # Malevich: almost nothing
put(tMal - 0.3, pad([50, 57], tDu - tMal + 0.2, 900, 0.6), 0, 1.0, 0.5)
put(tCorner, bell(62, 5.0), 0, 0.12, 0.8)
put(wt(s, 3, "urinal") + 0.3, celesta(93, 2.0), 0.3, 0.12, 0.6)                                  # Duchamp: ding
put(wt(s, 3, "signed") + 0.2, celesta(98, 2.0), -0.3, 0.08, 0.6)
put(tQ - 0.2, pad(chord_notes("Dsus", 50), tPol - tQ + 0.4, 1800, 0.75), 0, 1.0, 0.6)           # who decides?
put(tQ - 0.2, choir([62, 69, 74], tPol - tQ, 0.45, "oo"), 0, 0.7, 0.8)
t, k = tPol - 0.2, 0                                                                             # Pollock: brushed jazz
JAZZ = ["Dm9", "G13", "Cmaj9", "A7b9"]
while t < tRot - 0.3:
    put(t, mk_brush(0.5), -0.3, 0.6, 0.2); put(t + BEAT * 0.66, mk_brush(0.25), 0.3, 0.3, 0.2)
    name = JAZZ[k // 2 % 4]
    put(t, pizz(bass_midi(name) + [0, 7, 12, 10][k % 4] + 12), 0, 0.4, 0.15)
    if k % 2 == 0:
        for m in tones(name, 57, 79, 4):
            put(t + BEAT * 0.66, piano(m, 0), 0.2, 0.06, 0.4)
    t += BEAT; k += 1
put(tRot - 0.3, organ([46, 53, 58, 62], tWar - tRot + 0.6, 0.9), 0, 1.0, 0.6)                   # Rothko: a colour field
put(tRot - 0.3, pad(chord_notes("Bbmaj7", 46), tWar - tRot + 0.4, 1200, 0.6), 0, 1.0, 0.6)
t, k = tWar - 0.15, 0                                                                            # Warhol: a pop pulse
while t < tToday - 0.2:
    put(t, KICK, 0, 0.25, 0.05)
    for m in (62, 66, 69):
        put(t + E8, digi(m + (5 if k % 4 == 3 else 0), 0.18), 0.4 * (-1) ** k, 0.1, 0.25)
    t += BEAT; k += 1
put(tToday - 0.2, pad(chord_notes("Dadd9", 50), end(s) - tToday + 0.8, 2600, 0.55), 0, 1.0, 0.6)  # today
put(wt(s, 6, "beam") - 0.1, mk_shimmer(3.5, 88), 0, 0.25, 0.9)
put(wt(s, 6, "idea") - 0.1, celesta(86, 3.0), 0, 0.14, 0.9)
arps(tCode - 0.2, end(s) - 0.3, ["Dadd9", "Bm7", "Gmaj7", "Asus"], lambda m: digi(m, 0.2), S16, 0.12, 62, 90, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.3)
t = tCode - 0.1
while t < tCode + 3.4:                                                                           # typing
    put(t, TICK if rng.random() < 0.5 else TOCK, rng.uniform(-0.3, 0.3), 0.05, 0.1); t += 1 / 42 * (1 + rng.random())

# --- IX. what I think
s = "think"
put(start(s) + 0.2, bell(62, 6.0), 0, 0.15, 0.8)
P = ["D", "A", "Bm", "G"]
pads(start(s) + 0.4, ls(s, 3) - 0.3, P + ["D", "A", "G", "Asus"], 2600, 0.8, 50, 0.6, BAR, 0.45)
arps(ls(s, 0) - 0.4, ls(s, 3) - 0.4, P + ["D", "A", "G", "Asus"], lambda m: piano(m, 0), E8, 0.13, 57, 86)
for w_, k_ in (("outlast", 0), ("holy", 0), ("real", 0), ("feel", 0), ("art", 1)):
    put(wt(s, 1, w_, k_) - 0.25, bell(74 + [0, 2, 4, 7, 9][["outlast", "holy", "real", "feel", "art"].index(w_)], 4.0), 0.2, 0.1, 0.8)
for w_ in ("klimt", "van"):
    tt = wt(s, 2, w_) - 0.3
    for i, m in enumerate(tones("D", 62, 98, 10)):
        put(tt + i * 0.05, harp(m), -0.6 + 0.12 * i, 0.08, 0.7)
twinkle(cs(s, 2, 2) - 0.3, ls(s, 3), "D", 0.45, 0.07)
tM, tPerson = ls(s, 3), cs(s, 3, 3)                                                               # the machine
pads(tM - 0.3, tPerson - 0.2, ["Bm7", "Gmaj7", "D", "Asus"], 2200, 0.6, 50)
arps(cs(s, 3, 1) - 0.3, tPerson - 0.4, ["Bm7", "Gmaj7", "D", "Asus"], lambda m: digi(m, 0.22), S16, 0.08, 62, 90, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.4)
put(tPerson - 0.4, drone(38, ls(s, 4) - tPerson + 1.0, 1.5), 0, 0.55, 0.25)                      # a person: the cave returns
put(tPerson - 0.2, frame_drum(1.0), 0, 0.18, 0.3); put(tPerson + 0.12, frame_drum(1.12), 0, 0.1, 0.3)
put(tPerson + BAR / 2 - 0.2, frame_drum(1.0), 0, 0.15, 0.3); put(tPerson + BAR / 2 + 0.12, frame_drum(1.12), 0, 0.08, 0.3)
theme(tPerson + 0.2, i_flute, MINOR, 74, 0.2, 0.65, 0.25, E8 * 1.15)
pads(tPerson - 0.2, ls(s, 4) - 0.2, ["Dm", "Bb"], 1500, 0.55, 45)
put(ls(s, 4) - 0.1, SHUTTER, 0, 0.3, 0.3)                                                        # 1839 again
pads(ls(s, 4) - 0.2, end(s) + 0.6, ["Bm7", "G", "D", "A", "Bm7", "G", "Asus", "A"], 2600, 0.85, 50, 0.6, BAR, 0.45)
arps(cs(s, 4, 1) - 0.2, end(s), ["Bm7", "G", "D", "A", "Bm7", "G", "Asus", "A"], harp, E8, 0.12, 57, 88)
put(cs(s, 4, 3) - 0.2, mk_shimmer(4.0, 81), 0, 0.3, 0.9)
put(cs(s, 4, 3) - 0.2, choir([62, 66, 69, 74], le(s, 4) - cs(s, 4, 3) + 1.5, 0.6, "ah"), 0, 0.8, 0.8)
theme(ls(s, 5) + 0.4, i_piano, MAJOR, 74, 0.22, 0.55, 0.0)

# --- outro: a clock, the long ribbon, a look back, the hand
s = "outro"
tc0, tc1 = cs(s, 0, 1) - 0.2, le(s, 0) + 0.2
pads(start(s) - 0.2, ls(s, 2) - 0.3, ["Bm7", "Gmaj7"], 1600, 0.55, 50)
for k in range(29):                                     # one tick per second shown on the timer
    p = 1 - (1 - k / 28.6) ** (1 / 3)
    put(tc0 + p * (tc1 - tc0), TICK if k % 2 == 0 else TOCK, 0.4, 0.06, 0.15)
put(cs(s, 1, 1) - 0.1, bell(74, 5.0), 0.3, 0.14, 0.8)
pads(ls(s, 2) - 0.3, ls(s, 3) - 0.4, ["D", "G", "Bm", "Asus"], 2200, 0.65, 50)
theme(ls(s, 2) + 0.3, i_piano, MAJOR, 74, 0.2, 0.6, 0.0, E8 * 1.2)
put(ls(s, 3) - 0.6, drone(38, end(s) - ls(s, 3) + 3.0, 2.5), 0, 0.7, 0.25)                      # the hand still waits
put(ls(s, 3) - 0.6, wind(end(s) - ls(s, 3) + 3.0, 0.8), 0, 1.0, 0.3)
t = ls(s, 3) - 0.2
while t < end(s) - 1.0:
    put(t, frame_drum(1.0), 0, 0.18, 0.3); put(t + 0.32, frame_drum(1.12), 0, 0.1, 0.3)
    t += BAR / 2
theme(ls(s, 3) + 0.4, i_flute, MINOR, 74, 0.2, 0.7, 0.25, E8 * 1.2)

# --- end: D major
s = "end"
FIN = start(s) + 0.5
put(FIN - 2.0, mk_swell(2.0), 0, 0.04, 0.6)
put(FIN, pad(chord_notes("Dmaj9", 50), end(s) - FIN + 0.5, 3000, 0.9), 0, 1.0, 0.65)
put(FIN, choir([62, 66, 69, 74], end(s) - FIN, 0.7, "ah"), 0, 0.8, 0.8)
put(FIN, bass(38, end(s) - FIN + 1.0), 0, 0.7, 0.05)
put(FIN, TIMP, 0, 0.18, 0.6)
for m in [50, 57, 62, 66, 69, 74]:
    put(FIN, piano(m, 1, 6.0), 0, 0.18, 0.6)
theme(FIN + 1.6, i_celesta, MAJOR, 74, 0.13, 0.85, 0.15)
theme(FIN + 1.6, i_piano, MAJOR, 62, 0.14, 0.6, -0.15)


# ------------------------------------------------------------------ chapter cards: the theme, unducked, on each era's instrument
def i_choir(m, L_):
    return choir([m], L_ * 0.95, 0.9, "oo")


CARDS = {  # chapter: (instrument, scale, base, chord, level, extra)
    "caves": (i_flute, MINOR, 74, "Dm", 0.26, "drum"), "ancient": (i_harp, DORIAN, 74, "Dm", 0.3, "drum"),
    "faith": (i_choir, MINOR, 62, "Dm", 0.9, None), "east": (i_flute, PENTA, 74, "D5", 0.26, "gong"),
    "window": (i_recorder, MAJOR, 74, "D", 0.24, "lute"), "light": (i_harpsi, MINOR, 74, "Dm", 1.2, None),
    "eye": (i_piano, MINOR, 74, "Dm", 0.24, None), "art": (i_celesta, MAJOR, 74, "Dmaj9", 0.17, None),
    "think": (i_piano, MAJOR, 74, "D", 0.24, None),
}
for sid, (inst, scale, base, chordn, lvl, extra) in CARDS.items():
    t0, t1 = start(sid) + 0.15, ls(sid, 0) + 1.2
    put(t0, pad(chord_notes(chordn, 50), t1 - t0, 2000, 0.6, 1.0), 0, 1.0, 0.6)
    put(t0, bass(bass_midi(chordn), t1 - t0 + 0.4), 0, 0.35, 0.05)
    put(t0, mk_swell(1.2)[:, ::-1].copy(), 0, 0.03, 0.6)
    theme(t0 + 0.55, inst, scale, base, lvl, 0.6, 0.1, E8 * 0.82)
    if extra == "drum":
        for k in range(5):
            put(t0 + 0.55 + k * BAR / 2 * 0.82, frame_drum(1.0), 0, 0.15, 0.3)
    elif extra == "gong":
        put(t0, gong(38, 6.0), 0, 0.18, 0.6)
    elif extra == "lute":
        for i, m in enumerate(tones("D", 50, 86, 10)):
            put(t0 + 0.2 + i * 0.07, lute(m), -0.5 + 0.1 * i, 0.12, 0.6)

# ------------------------------------------------------------------ reverb
def reverb_ir(length=4.2, pre=0.035):
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n + int(pre * SR)))
    for c in range(2):
        lo = noise(n, None, 900) * np.exp(-t / 1.4); mid = noise(n, 900, 4500) * np.exp(-t / 0.95); hi = noise(n, 4500) * np.exp(-t / 0.45)
        x = (lo + mid * 0.8 + hi * 0.4) * np.minimum(1, t / 0.02)
        for d, g in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)):
            x[int((d + 0.003 * c) * SR)] += g * 6
        ir[c, int(pre * SR):] = x
    return (ir / np.sqrt(np.sum(ir ** 2) / 2)).astype(np.float32)


IR = reverb_ir()
wet = np.vstack([oaconvolve(verb[c], IR[c])[:N] for c in range(2)]).astype(np.float32)
mix = dry + wet * 0.6
mix = sosfilt(butter(2, 30, btype="high", fs=SR, output="sos"), mix, axis=1)

# ------------------------------------------------------------------ duck under the narration
sr_n, voice = wavfile.read(os.path.join(BUILD, "narration.wav"))
voice = voice.astype(np.float32) / 32768.0
hop = SR // 100
nv = min(len(voice), N) // hop
rms = np.sqrt(np.mean(voice[: nv * hop].reshape(nv, hop) ** 2, axis=1) + 1e-12)
act = np.clip((20 * np.log10(rms) + 50) / 20, 0, 1)
envd = np.zeros(nv)
a_att, a_rel = 1 - np.exp(-1 / 6), 1 - np.exp(-1 / 50)
for i in range(nv):
    prev = envd[i - 1] if i else 0
    envd[i] = prev + (act[i] - prev) * (a_att if act[i] > prev else a_rel)
g = np.interp(np.arange(N), np.arange(nv) * hop, 10 ** (-5.0 * envd / 20)).astype(np.float32)
mix *= g

# ------------------------------------------------------------------ master
fade_in = np.minimum(1, np.arange(N) / (1.0 * SR))
fade_out = np.clip((VDUR - 0.1 - np.arange(N) / SR) / 4.0, 0, 1)
mix *= fade_in * fade_out
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) / np.tanh(1.1) * 0.89
wavfile.write(os.path.join(BUILD, "music.wav"), SR, mix.T.astype(np.float32))
print(f"music -> build/music.wav ({VDUR:.1f} s, {len(_cache)} cached notes)")
