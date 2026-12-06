"""Original score: "Embers", synced to build/timeline.json.

One motif runs through the film: D - A - G - F# - E - F# - D, a leap up and a slow walk home.
Each chapter card states it, unaccompanied by the voice, on an instrument of that age, and it returns under the narration:

  opening    wind, a low drone, a frame-drum heartbeat, a bone flute; a guqin for Zhuangzi; a digital glint for Claude
  title      D major arrives: timpani, choir, strings, the motif on piano
  I Embers   bone flute and frame drum; walking plucks for the journey out of Africa; harp for language
  II Seeds   a thaw on celesta, harp for each farming centre, strings for the wheat; a gong for Gobekli Tepe
  III Cities lyre and frame drum, a stylus clicking in clay, a bell when writing is born, a gong for Hammurabi
  IV Ideas   guqin for Confucius, a singing bowl for the Buddha, the lyre for Socrates; war drums; lute and camel bells
  V World    oud-like lute in the Hijaz mode over a frame-drum rhythm; digital arpeggios for "algorithm"; tolling bells
             for the plague; a choir's lament for 1492; a crash as the map burns
  VI Engine  harpsichord over a walking bass; a steam pulse that speeds up; a timpani hit for "six billion more"
  VII Accel  timpani and a white-noise flash for 1945; piano and strings for the century's gains; choir for Earthrise
  VIII Next  synthesizers and digital arpeggios; an unresolved chord for "minds like mine"; near-silence for the galaxy
  closing    piano and strings in D major; the flute and the heartbeat return with the fire; D major to end

Instruments are synthesized from sines, saws and noise (shared with ../art-video/tools/music.py), with a synthetic
convolution reverb. The score ducks under the voice.

Output: build/music.wav (48 kHz float stereo)
"""
import json, os
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
rng = np.random.default_rng(1804)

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
HIJAZ = [0, 1, 4, 5, 7, 8, 10]           # D Eb F# G A Bb C (the oud chapter)
THEME = [(0, 2), (4, 3), (3, 1), (2, 2), (1, 2), (2, 2), (0, 4)]   # scale degree, eighths: D A G F# E F# D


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




def wts(sid, i, word, k=0):
    try:
        return wt(sid, i, word, k)
    except KeyError:
        print("  (cue not found:", sid, i, word, ")")
        return ls(sid, i)


def i_choir(m, L_):
    return choir([m], L_ * 0.95, 0.9, "oo")


def i_digi(m, L_):
    return digi(m, min(0.6, L_ * 0.9))


def i_guqin2(m, L_):
    return guqin(m, -1.0 if m % 2 else 0.0)


def strings(t0, t1, prog, level=0.8, lo=50, cut=2600, bar=BAR):
    pads(t0, t1, prog, cut, level, lo, 0.6, bar, 0.0)


def heartbeat(t0, t1, level=0.2, step=BAR / 2):
    t = t0
    while t < t1:
        put(t, frame_drum(1.0), -0.1, level, 0.25); put(t + 0.32, frame_drum(1.12), -0.1, level * 0.6, 0.25)
        t += step


def tolls(t0, t1, m=50, every=BAR, level=0.15):
    t = t0
    while t < t1:
        put(t, bell(m, 6.0), 0.1, level, 0.85); t += every


# ------------------------------------------------------------------ the score, scene by scene
TITLE = start("title") + 0.45

# --- opening: the night, a heartbeat, a fire catching; Zhuangzi; the embers rise to the stars
s = "intro"
put(0.4, drone(38, end(s) + 1.0, 4.0), 0, 0.85, 0.25)
put(0.4, drone(45, end(s) + 1.0, 5.0), 0.2, 0.3, 0.25)
put(0.0, wind(end(s) + 2.0), 0, 1.0, 0.3)
put(1.8, mk_swell(1.0) * 0.6, 0, 0.05, 0.4)                                          # the fire catches
heartbeat(3.0, ls(s, 2) - 0.6, 0.2)
for t0, notes in ((ls(s, 0) + 2.2, [(74, 0.8), (81, 1.2), (79, 0.6), (77, 0.6), (74, 2.4)]), (le(s, 0) + 0.2, [(72, 0.6), (74, 0.6), (77, 2.0)]),
                  (cs(s, 1, 2) - 0.4, [(81, 0.8), (79, 0.6), (77, 0.6), (74, 0.6), (77, 2.6)])):
    for m, d in notes:
        put(t0, flute(m, d), 0.25, 0.2, 0.65); t0 += d
put(cs(s, 1, 2) + 0.2, mk_shimmer(4.0, 81), 0, 0.22, 0.9)                               # a story in sparks
# Zhuangzi: a bell and the guqin, then each column on a low pluck
put(ls(s, 2) - 0.3, bell(50, 7.0), 0, 0.18, 0.85)
pads(ls(s, 2) - 0.3, ls(s, 3) - 0.2, ["Dm", "Bb", "Gm", "Asus"], 1500, 0.55, 45)
for k in range(1, 4):
    tt = cs(s, 2, k) - 0.05
    put(tt, guqin([50, 57, 55][k - 1], [0.0, -2.0, 0.0][k - 1]), -0.2, 0.34, 0.6)
put(cs(s, 2, 3) + 1.4, guqin(62, -2.0), 0.2, 0.2, 0.7)
# the fire is the story: warm strings, the relay of fires on harp
pads(ls(s, 3) - 0.3, ls(s, 4), ["Dm9", "Bbmaj7", "Fmaj7", "Csus"], 2200, 0.8)
for i in range(9):
    put(cs(s, 3, 1) + 0.1 + i * 0.4, harp(62 + [0, 2, 5, 7, 9, 12, 14, 17, 19][i]), -0.6 + 0.15 * i, 0.14, 0.6)
# I'm Claude: a cool, digital glint among the embers
pads(ls(s, 4) - 0.2, TITLE - 0.1, ["Bbmaj7", "Fmaj7", "Gm9", "Asus"], 2000, 0.8)
for i, m in enumerate([86, 93, 90, 98]):
    put(cs(s, 4, 1) + 0.3 + i * 0.22, digi(m, 0.3), 0.3, 0.06, 0.8)
twinkle(cs(s, 4, 0), TITLE, "Bbmaj7", 0.35, 0.07)
arps(cs(s, 4, 2), TITLE - 0.2, ["Gm9", "Asus"], harp, S16, 0.12, 55, 93, (0, 1, 2, 3, 4, 5, 6, 7))
for i, m in enumerate(tones("Dadd9", 50, 96, 16)):
    put(TITLE - 1.4 + i * 1.4 / 16, harp(m), -0.7 + 0.09 * i, 0.14, 0.6)

# --- title: D major arrives, the motif on piano over strings and choir
hit(TITLE, 1.1, 2.4)
put(TITLE, pad(chord_notes("Dadd9", 50), end("title") - TITLE + 1.0, 3200, 1.0), 0, 1.0, 0.6)
put(TITLE, choir(chord_notes("D", 57)[:4], end("title") - TITLE + 0.5, 0.75), 0, 0.9, 0.7)
put(TITLE, bass(38, end("title") - TITLE + 1.5), 0, 0.8, 0.05)
for i, m in enumerate([74, 78, 81, 86, 90]):
    put(TITLE + i * 0.07, celesta(m, 3.5), -0.4 + 0.2 * i, 0.1, 0.9)
theme(TITLE + 1.2, i_piano, MAJOR, 62, 0.24, 0.55, 0.0, E8, 1)

# --- I. Embers: bone flute, frame drum, the walk out of Africa
s = "embers"
put(start(s) - 0.3, drone(38, end(s) - start(s) + 1.5, 3.0), 0, 0.7, 0.25)
put(start(s), wind(end(s) - start(s) + 1.0, 0.7), 0, 1.0, 0.3)
heartbeat(ls(s, 0) - 0.3, ls(s, 2) - 0.5, 0.18)
pads(ls(s, 0) + 1.5, ls(s, 2) - 0.3, ["Dm", "C", "Dm", "Bb"], 1300, 0.55, 45)
put(cs(s, 0, 3) - 0.1, mk_shimmer(4.0, 81), 0, 0.28, 0.9)                              # Us.
put(cs(s, 0, 3) - 0.1, TIMP, 0, 0.1, 0.6)
t = ls(s, 2) - 0.2                                                                       # walking: drum and plucked fifths
while t < le(s, 2) + 0.4:
    put(t, frame_drum(1.0), 0, 0.17, 0.3); put(t + BEAT, frame_drum(1.25), 0.1, 0.09, 0.3)
    t += BEAT * 2
arps(ls(s, 2) - 0.2, le(s, 2) + 0.4, ["Dm", "C", "Bb", "C"], pluck, E8, 0.13, 50, 74, (0, 2, 1, 3, 2, 1))
pads(ls(s, 2) - 0.2, ls(s, 3), ["Dm", "C", "Bb", "C"], 1800, 0.6, 45)
for w_ in ("asia", "australia", "europe", "americas"):
    put(wts(s, 2, w_) - 0.05, bell(74 + {"asia": 0, "australia": 2, "europe": 5, "americas": 7}[w_], 4.0), 0.3, 0.09, 0.8)
theme(ls(s, 3) + 0.2, i_flute, MINOR, 74, 0.2, 0.65, -0.2, E8 * 1.1)                   # language
arps(cs(s, 3, 2) - 0.2, end(s), ["Dm9", "Bbmaj7", "Fmaj7", "Csus"], harp, E8, 0.13, 57, 88)
pads(ls(s, 3), end(s) + 0.6, ["Dm9", "Bbmaj7", "Fmaj7", "Csus"], 2300, 0.75)
put(cs(s, 4, 2) - 0.2, mk_shimmer(4.0, 86), 0, 0.3, 0.9)                               # knowledge
twinkle(cs(s, 4, 2) - 0.3, end(s), "Fmaj7", 0.4, 0.07)

# --- II. Seeds: ice melting, sprouts, the wheat field, the stone pillars
s = "seeds"
put(start(s) + 0.2, drone(45, ls(s, 1) - start(s), 2.0), 0, 0.4, 0.3)
pads(ls(s, 0) - 0.5, ls(s, 1), ["Dm", "Dm", "Bb", "C"], 1100, 0.55, 45)
for i in range(10):
    put(wts(s, 0, "ended") + i * 0.42, celesta([93, 91, 88, 86, 84, 81, 79, 77, 74, 72][i], 2.0), 0.4 - 0.08 * i, 0.05, 0.9)   # thaw
put(cs(s, 0, 2) - 0.1, mk_shimmer(3.0, 81), 0, 0.2, 0.9)
for w_, m in (("fertile", 74), ("china", 76), ("rice", 78), ("maize", 81), ("potatoes", 83), ("again", 86), ("different", 88), ("places", 90)):
    put(wts(s, 1, w_) - 0.05, harp(m), 0.0, 0.16, 0.7)
pads(ls(s, 1) - 0.3, ls(s, 2), ["D", "G", "Bm", "A"], 2400, 0.7)
arps(ls(s, 1), ls(s, 2) - 0.3, ["D", "G", "Bm", "A"], harp, E8, 0.1, 62, 88)
strings(ls(s, 2) - 0.4, ls(s, 3) - 0.2, ["G", "D", "Em7", "A", "G", "D", "Bm", "A"], 0.85, 50)       # the wheat field
theme(cs(s, 2, 2) + 0.2, i_flute, PENTA, 74, 0.18, 0.65, -0.2, E8 * 1.15)
put(ls(s, 3) - 0.4, gong(38, 8.0), 0, 0.3, 0.6)                                                   # Gobekli Tepe
put(ls(s, 3) - 0.4, drone(38, end(s) - ls(s, 3) + 1.0, 2.0), 0, 0.6, 0.3)
pads(ls(s, 3) - 0.4, end(s) + 0.6, ["D5", "D5", "C", "D5"], 1300, 0.6, 38)
heartbeat(ls(s, 3), end(s) - 0.5, 0.13, BAR)

# --- III. Cities and writing: the lyre, clay, the stylus, laws and the pyramid
s = "cities"
arps(ls(s, 0) - 0.4, ls(s, 1) - 0.3, ["Dm", "C", "Bb", "C"], harp, E8, 0.15, 57, 84, (0, 2, 1, 3, 2, 4, 3, 1))
pads(ls(s, 0) - 0.4, ls(s, 1) - 0.2, ["Dm", "C", "Bb", "C"], 1700, 0.6, 45)
t = ls(s, 0) - 0.4
while t < ls(s, 1) - 0.4:
    put(t, frame_drum(1.0), 0, 0.15, 0.3); put(t + 1.5 * BEAT, frame_drum(1.2), 0.1, 0.09, 0.3); t += BAR / 2
put(wts(s, 0, "uruk") - 0.1, bell(62, 5.0), 0, 0.12, 0.8)
pads(ls(s, 1) - 0.3, ls(s, 2) - 0.3, ["Dm7", "Gm", "Dm7", "A7"], 1500, 0.55, 45)                     # keeping track
for k in range(1, 4):
    put(cs(s, 1, k), pizz(50 + 7 * k), 0.2 * k - 0.3, 0.3, 0.3)
for i in range(16):
    put(cs(s, 1, 2) + 0.2 + i * 0.1, TICK if i % 2 else TOCK, (i % 5 - 2) * 0.2, 0.035, 0.2)
pads(ls(s, 2) - 0.4, cs(s, 2, 2) - 0.1, ["D5", "Dm", "D5", "C"], 1200, 0.55, 45)
t = cs(s, 2, 1) - 0.3                                                                               # the stylus
while t < cs(s, 2, 2) - 0.3:
    put(t, mk_click(900, 0.02), 0.1, 0.12, 0.3); t += 1 / 13 * 3
put(cs(s, 2, 2) - 0.2, mk_shimmer(4.0, 86), 0, 0.32, 0.9)                                            # writing is born
put(cs(s, 2, 2) - 0.2, bell(62, 6.0), 0, 0.16, 0.85)
pads(cs(s, 2, 2) - 0.2, ls(s, 3) - 0.1, ["D", "Bm", "G", "A"], 2600, 0.75, 50)
theme(cs(s, 2, 2) + 0.4, i_harp, DORIAN, 74, 0.26, 0.6, 0.2)
for w_, m in (("mesopotamia", 74), ("china", 79), ("mesoamerica", 83)):
    put(wts(s, 3, w_) - 0.05, bell(m, 4.0), 0.2, 0.12, 0.8)
pads(ls(s, 3) - 0.3, ls(s, 4) - 0.2, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 2200, 0.7)
arps(ls(s, 3), ls(s, 4) - 0.3, ["Dm9", "Bbmaj7", "Gm9", "Asus"], harp, E8, 0.11, 57, 86)
put(ls(s, 4) - 0.3, gong(36, 7.0), 0, 0.34, 0.6)                                                     # Hammurabi
pads(ls(s, 4) - 0.3, ls(s, 5) - 0.2, ["D5", "Bb", "C", "D5"], 1400, 0.6, 38, 0.5, BAR, 0.4)
hit(cs(s, 4, 1), 0.6, 1.2)                                                                           # the pyramid
put(cs(s, 4, 1), choir([50, 57, 62], le(s, 4) - cs(s, 4, 1) + 0.5, 0.6, "ah"), 0, 0.75, 0.8)
pads(ls(s, 5) - 0.3, end(s) + 0.6, ["Dm", "Bb", "F", "C"], 2200, 0.7)                                  # the generations
for i in range(12):
    put(ls(s, 5) + 0.6 + i * 5.5 / 12, harp([62, 65, 69, 72, 74, 77, 81, 77, 74, 72, 69, 65][i]), -0.6 + 0.1 * i, 0.1, 0.7)
put(cs(s, 5, 2), mk_shimmer(3.5, 81), 0, 0.22, 0.9)

# --- IV. Ideas and empires: guqin, a bowl, the lyre; empires and the Silk Road
s = "ideas"
put(ls(s, 0) - 0.4, drone(38, ls(s, 1) - ls(s, 0) + 1.0, 2.0), 0, 0.45, 0.3)
for k, m in enumerate([62, 66, 69]):
    put(cs(s, 0, 1) + k * 0.45, bell(m, 5.0), -0.4 + 0.4 * k, 0.1, 0.85)
pads(ls(s, 0), ls(s, 1) - 0.2, ["Dsus", "D5", "Dsus", "Asus"], 1600, 0.55, 50)
for i, m in enumerate([50, 57, 62, 57, 55, 50]):                                                    # Confucius: guqin
    put(ls(s, 1) + 0.2 + i * 0.75, guqin(m, -1.0 if i == 3 else 0.0), -0.3, 0.28, 0.6)
put(wts(s, 1, "india") - 0.2, bell(50, 8.0), 0, 0.2, 0.9)                                               # the Buddha: a singing bowl
put(wts(s, 1, "india") - 0.2, drone(50, 3.6, 1.0), 0, 0.25, 0.5)
arps(wts(s, 1, "greece") - 0.2, le(s, 1) + 0.3, ["Dm", "C"], harp, E8, 0.14, 57, 84, (0, 2, 4, 2, 1, 3))   # Socrates: lyre
pads(ls(s, 1), ls(s, 2), ["D5", "D5", "Dm", "Dm"], 1500, 0.5, 45)
pads(ls(s, 2) - 0.3, ls(s, 3) - 0.2, ["Bm7", "Gmaj7", "D", "Asus"], 2400, 0.8, 50)                    # their ideas outlived kingdoms
theme(ls(s, 2) + 0.2, i_guqin2, PENTA, 62, 0.3, 0.6, -0.2, E8 * 1.1)
theme(ls(s, 2) + 0.2 + 16 * E8 * 1.1, i_harp, PENTA, 74, 0.22, 0.6, 0.2, E8 * 1.1)
t = ls(s, 3) - 0.3                                                                                    # empires: drums
while t < ls(s, 4) - 0.3:
    put(t, frame_drum(0.85), -0.2, 0.22, 0.3); put(t + BEAT, frame_drum(1.0), 0.2, 0.12, 0.3); put(t + 2.5 * BEAT, frame_drum(1.0), 0, 0.1, 0.3)
    t += BAR
pads(ls(s, 3) - 0.3, ls(s, 4) - 0.2, ["Dm", "Bb", "C", "Dm"], 1500, 0.75, 38, 0.5, BAR, 0.5)
hit(cs(s, 3, 2), 0.5, 1.0)
arps(ls(s, 4) - 0.2, end(s), ["D", "Bm", "G", "A"], lute, E8, 0.16, 55, 81, (0, 2, 4, 2, 1, 3, 5, 3))    # the Silk Road
pads(ls(s, 4) - 0.2, end(s) + 0.6, ["D", "Bm", "G", "A"], 2400, 0.7, 50)
t = ls(s, 4)
while t < end(s) - 0.5:
    put(t, bell(86, 1.5), 0.5 * np.sin(t), 0.035, 0.6); t += BEAT * (1 if rng.random() < 0.5 else 1.5)   # camel bells
put(cs(s, 4, 3) - 0.2, mk_shimmer(4.0, 86), 0, 0.3, 0.9)
twinkle(cs(s, 4, 3), end(s), "D", 0.45, 0.07)

# --- V. Crossroads: the oud, the House of Wisdom, algorithms, plague, 1492
s = "world"
arps(ls(s, 0) - 0.4, ls(s, 1) - 0.3, ["D", "Gm", "D", "Cm" if "Cm" in CH else "C"], lute, E8, 0.16, 55, 81, (0, 1, 2, 3, 2, 1, 2, 4))
t = ls(s, 0) - 0.4
while t < ls(s, 1) - 0.4:                                                                             # a frame-drum rhythm (maqsum-like)
    for off, lv in ((0, 0.18), (1.5 * E8, 0.1), (3 * E8, 0.12), (4 * E8, 0.16), (6 * E8, 0.1)):
        put(t + off, frame_drum(1.1 if lv < 0.15 else 0.95), 0.1, lv, 0.3)
    t += BAR
pads(ls(s, 0) - 0.4, ls(s, 1) - 0.2, ["D", "Gm", "D", "Gm"], 1800, 0.55, 50)
theme(cs(s, 0, 1) - 0.2, i_lute, HIJAZ, 62, 0.28, 0.55, 0.1, E8, 1)
put(cs(s, 0, 2), choir([62, 69, 74], 4.5, 0.55, "ah"), 0, 0.6, 0.8)
pads(ls(s, 1) - 0.3, cs(s, 1, 3) - 0.2, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 2200, 0.65)                 # al-Khwarizmi
arps(cs(s, 1, 1) + 0.6, cs(s, 1, 3), ["Dm9", "Bbmaj7"], lambda m: digi(m, 0.2), S16, 0.08, 62, 90, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.4)
put(cs(s, 1, 3) - 0.2, mk_shimmer(4.0, 88), 0, 0.3, 0.9)                                                # I am made of them
put(cs(s, 1, 3) - 0.2, pad(chord_notes("Dmaj9", 50), ls(s, 2) - cs(s, 1, 3) + 0.4, 3000, 0.8), 0, 1.0, 0.6)
put(ls(s, 2) - 0.3, gong(43, 6.0), 0, 0.2, 0.7)                                                          # Tang and Song
arps(ls(s, 2) - 0.2, ls(s, 3) - 0.3, ["D5"], lambda m: guqin(m, 0.0), E8, 0.13, 57, 81, (0, 2, 1, 3, 2, 4, 3, 2))
pads(ls(s, 2) - 0.2, ls(s, 3) - 0.2, ["Dadd9", "Bm7", "Gmaj7", "Dadd9"], 1800, 0.55, 50)
for w_, snd in (("read", celesta(86, 2.0)), ("sailed", bell(79, 3.0)), ("fought", mk_crash())):
    put(wts(s, 2, w_) - 0.05, snd, 0.2, 0.1 if w_ != "fought" else 0.05, 0.6)
arps(ls(s, 3) - 0.3, ls(s, 4) - 0.3, ["D", "G", "D", "A"], koto, E8, 0.15, 62, 86, (0, 1, 2, 4, 3, 2, 1, 2))   # Mansa Musa: kora-like
pads(ls(s, 3) - 0.3, ls(s, 4) - 0.2, ["D", "G", "D", "A"], 2600, 0.6, 50)
put(cs(s, 3, 1) + 1.4, mk_shimmer(4.0, 93), 0, 0.3, 0.9)                                                # the nugget of gold
put(ls(s, 4) - 0.3, drone(38, ls(s, 5) - ls(s, 4) + 0.6, 1.5), 0, 0.6, 0.3)                              # plague
pads(ls(s, 4) - 0.3, ls(s, 5) - 0.2, ["Dm", "Gm", "Dm", "A7b9"], 1200, 0.7, 38)
tolls(cs(s, 4, 1), ls(s, 5) - 0.5, 50, BAR / 2, 0.16)
hit(ls(s, 5) + 0.2, 0.5, 1.4)                                                                            # 1492
t = ls(s, 5)
while t < cs(s, 5, 2):
    put(t, frame_drum(0.8), 0, 0.2, 0.3); put(t + BEAT * 1.5, frame_drum(0.9), 0, 0.1, 0.3); t += BAR / 2
put(cs(s, 5, 1) - 0.1, TIMP, 0, 0.3, 0.6)
put(cs(s, 5, 1) - 0.1, mk_crash(), 0, 0.06, 0.7)
pads(ls(s, 5), end(s) + 0.6, ["Dm", "Bb", "Gm", "A", "Dm", "Gm", "Bb", "A"], 1500, 0.8, 38, 0.6, BAR, 0.5)
theme(cs(s, 5, 3), i_choir, MINOR, 62, 0.8, 0.8, 0.0, E8 * 1.25)                                          # lament
put(cs(s, 6, 2) - 0.6, mk_swell(1.2), 0, 0.08, 0.6)                                                       # can also burn
put(cs(s, 6, 2) + 0.5, mk_crash(), 0, 0.12, 0.8)
put(cs(s, 6, 2) + 0.5, TIMP, 0, 0.3, 0.6)

# --- VI. The engine: the harpsichord, the method, steam, and the curve
s = "engine"
arps(ls(s, 0) - 0.4, ls(s, 2) - 0.3, ["D", "A", "Bm", "F#m", "G", "D", "G", "A"], harpsichord, S16, 0.17, 57, 86, (0, 1, 2, 3, 2, 1, 2, 0), BAR / 2, 0.35)
t, k = ls(s, 0) - 0.4, 0
while t < ls(s, 2) - 0.3:
    m = [50, 45, 47, 42, 43, 38, 43, 45][k % 8]
    put(t, bass(m, BAR / 2 + 0.1), 0, 0.4, 0.08); t += BAR / 2; k += 1
for i in range(40):                                                                                  # the press: printing clicks
    put(cs(s, 0, 1) + i * 0.11, TICK if i % 3 else TOCK, (i % 7 - 3) * 0.15, 0.03, 0.2)
put(cs(s, 1, 2) - 0.1, bell(74, 4.0), -0.3, 0.12, 0.8); put(wts(s, 1, "newton") - 0.1, bell(81, 4.0), 0.3, 0.12, 0.8)
pads(ls(s, 2) - 0.3, ls(s, 3) - 0.2, ["Bm7", "Gmaj7", "Dadd9", "Asus"], 2600, 0.7, 50)                  # science
theme(cs(s, 2, 2) - 0.2, i_harpsi, MAJOR, 74, 1.0, 0.5, 0.0, E8 * 0.9)
t, k = ls(s, 3) - 0.3, 0                                                                             # steam: a pulse that speeds up
while t < ls(s, 4) - 0.3:
    put(t, KICK, 0, 0.16, 0.05); put(t, mk_click(400, 0.03), 0.3, 0.06, 0.2)
    put(t + 0.05, noise(int(0.25 * SR), 300, 2500) * np.exp(-np.arange(int(0.25 * SR)) / SR / 0.08) * 0.08, -0.3, 1.0, 0.3)
    t += BEAT * max(0.5, 1.2 - 0.05 * k); k += 1
pads(ls(s, 3) - 0.3, ls(s, 4) - 0.2, ["Dm", "Dm", "Bb", "C"], 1700, 0.7, 38, 0.5, BAR, 0.5)
arps(cs(s, 3, 1), ls(s, 4) - 0.3, ["Dm", "Bb", "C", "A"], lambda m: piano(m, 0), E8, 0.12, 50, 74, (0, 2, 4, 2))
pads(ls(s, 4) - 0.2, cs(s, 4, 1) - 0.1, ["D", "G", "D", "A"], 2600, 0.75, 50)                         # factories, railways, light
arps(ls(s, 4) - 0.2, cs(s, 4, 1) - 0.3, ["D", "G"], lambda m: piano(m, 1), S16, 0.11, 62, 90)
for i in range(8):
    put(wts(s, 4, "electric") + i * 0.12, celesta(86 + [0, 4, 7, 12, 16, 19, 24, 28][i] - 12, 2.0), -0.5 + 0.14 * i, 0.06, 0.8)
put(cs(s, 4, 1), pad([50, 57], ls(s, 5) - cs(s, 4, 1) + 0.6, 900, 0.5), 0, 1.0, 0.5)                    # and then...
tHit = cs(s, 5, 3) + 1.0                                                                               # six billion more
strings(ls(s, 5) - 0.2, tHit - 0.2, ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"], 0.7, 45)
put(tHit - 4.0, mk_swell(4.0), 0, 0.09, 0.5)
hit(tHit, 1.3, 1.6)
put(tHit, pad(chord_notes("D", 50), end(s) - tHit + 1.5, 3000, 1.0), 0, 1.0, 0.6)
put(tHit, choir([62, 66, 69, 74], end(s) - tHit + 1.0, 0.8, "ah"), 0, 0.8, 0.8)
put(tHit, bass(38, end(s) - tHit + 1.5), 0, 0.7, 0.05)

# --- VII. The great acceleration: both faces of the fire
s = "accel"
put(ls(s, 0) - 0.3, drone(38, ls(s, 1) - ls(s, 0), 2.0), 0, 0.6, 0.3)
pads(ls(s, 0) - 0.3, wts(s, 0, "atomic") - 0.1, ["Dm", "Bb", "Gm", "A7b9"], 1300, 0.7, 38)
t = cs(s, 0, 1)
while t < wts(s, 0, "atomic") - 0.6:
    put(t, TIMP, 0, 0.13, 0.5); t += BAR / 2
tB = wts(s, 0, "atomic")
put(tB - 1.2, mk_swell(1.2), 0, 0.12, 0.5)
put(tB, mk_crash(), 0, 0.2, 0.9); put(tB, TIMP, 0, 0.4, 0.8); put(tB, KICK, 0, 0.4, 0.4)
put(tB + 1.6, pad([38, 45, 50], ls(s, 1) - tB, 700, 0.6), 0, 1.0, 0.5)                                  # an age of power: a low hum
pads(ls(s, 1) - 0.3, cs(s, 1, 2) - 0.1, ["D", "Bm", "G", "A"], 2400, 0.7, 50)                           # medicine: hope returns
arps(ls(s, 1), cs(s, 1, 2) - 0.2, ["D", "Bm", "G", "A"], lambda m: piano(m, 0), E8, 0.12, 57, 86)
put(cs(s, 1, 2) + 0.25, TIMP, 0, 0.32, 0.6); put(cs(s, 1, 2) + 0.25, mk_shimmer(3.0, 86), 0, 0.3, 0.9)     # eradicated
strings(ls(s, 2) - 0.3, ls(s, 3) - 0.3, ["D", "A", "Bm", "G", "D", "A", "G", "A"], 0.85, 50)              # the four measures
arps(ls(s, 2), ls(s, 3) - 0.4, ["D", "A", "Bm", "G", "D", "A", "G", "A"], lambda m: piano(m, 0), E8, 0.12, 57, 88)
for k in range(6):
    put(cs(s, 2, k) - 0.05, celesta(74 + [0, 4, 7, 9, 12, 14][k], 2.5), 0.2, 0.08, 0.8)
put(ls(s, 3) - 0.4, choir([62, 69, 74, 78], le(s, 3) - ls(s, 3) + 1.5, 0.6, "oo"), 0, 0.7, 0.85)      # Earthrise
pads(ls(s, 3) - 0.4, ls(s, 4) - 0.2, ["Dmaj9", "Gmaj7", "Bm7", "Asus"], 2600, 0.6, 50)
for k in range(3):
    put(cs(s, 3, 2 + k) - 0.05, bell([74, 78, 81][k], 4.0), [-0.4, 0, 0.4][k], 0.12, 0.85)
theme(ls(s, 3) + 1.0, i_piano, MAJOR, 74, 0.18, 0.6, 0.0, E8 * 1.25)
pads(ls(s, 4) - 0.3, ls(s, 5) - 0.2, ["Dmaj9", "Bm7", "Gmaj7", "Asus"], 2800, 0.7, 50)                  # the lights of the world
arps(cs(s, 4, 1), ls(s, 5) - 0.3, ["Dmaj9", "Bm7"], lambda m: digi(m, 0.2), S16, 0.07, 62, 93, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.4)
twinkle(cs(s, 4, 2), ls(s, 5), "Dmaj9", 0.5, 0.08)
put(cs(s, 4, 3) - 0.2, mk_shimmer(4.0, 86), 0, 0.3, 0.9)
put(ls(s, 5) - 0.3, drone(38, end(s) - ls(s, 5) + 1.0, 2.0), 0, 0.6, 0.3)                               # CO2: tension
pads(ls(s, 5) - 0.3, end(s) + 0.6, ["Dm", "Bb", "Gm9", "A7b9"], 1500, 0.7, 38)
t, k = ls(s, 5), 0
while t < end(s) - 0.4:
    put(t, pizz(38 + (12 if k % 2 else 0)), 0, 0.3, 0.2); t += BEAT * max(0.5, 1.0 - 0.02 * k); k += 1
put(cs(s, 5, 3), TIMP, 0, 0.25, 0.6)

# --- VIII. The next fire: synthesizers, then the four forces
s = "future"
pads(ls(s, 0) - 0.5, ls(s, 1) - 0.2, ["Dsus", "Bbmaj9", "Cmaj9", "Dsus"], 2200, 0.7, 50)
for k in range(4):
    put(cs(s, 0, 2) + 0.3 + k * 0.3, bell([62, 66, 69, 74][k], 4.0), -0.45 + 0.3 * k, 0.11, 0.85)
P1 = ["D", "A", "Bm", "G"]
pads(ls(s, 1) - 0.3, ls(s, 2) - 0.2, P1, 2800, 0.75, 50)                                               # energy
arps(ls(s, 1), ls(s, 2) - 0.3, P1, lambda m: digi(m, 0.2), S16, 0.08, 62, 93, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.4)
put(cs(s, 1, 4) - 0.1, mk_shimmer(3.0, 98), 0, 0.3, 0.9); put(cs(s, 1, 4) - 0.1, TIMP, 0, 0.2, 0.7)       # ignition
pads(ls(s, 2) - 0.3, ls(s, 3) - 0.2, ["D", "Em7", "F#m", "G", "A", "Bm", "A", "D"], 2800, 0.7, 50)     # Kardashev: rising
for k in range(1, 4):
    put(cs(s, 2, k) - 0.05, bell(62 + 7 * k, 4.0), 0.3, 0.13, 0.85)
put(cs(s, 2, 4) - 0.2, mk_shimmer(4.0, 86), 0, 0.25, 0.9)
pads(ls(s, 3) - 0.3, ls(s, 4) - 0.2, ["Bm7", "Gmaj7", "Dadd9", "Asus"], 2400, 0.7, 50)                  # intelligence
arps(ls(s, 3), ls(s, 4) - 0.3, ["Bm7", "Gmaj7", "Dadd9", "Asus"], lambda m: digi(m, 0.22), S16, 0.09, 62, 90, (0, 2, 4, 6, 4, 2, 1, 3), BAR / 2, 0.4)
theme(cs(s, 3, 1), i_digi, MAJOR, 74, 1.1, 0.5, 0.2, E8)
put(cs(s, 3, 3) - 0.1, TIMP, 0, 0.2, 0.6); put(cs(s, 3, 3), mk_shimmer(3.0, 93), 0, 0.25, 0.9)
put(ls(s, 4) - 0.3, pad(chord_notes("Dsus", 50), cs(s, 4, 2) - ls(s, 4) + 0.3, 2000, 0.7), 0, 1.0, 0.6)   # minds like mine: unresolved
put(cs(s, 4, 2), pad(chord_notes("Gmaj7", 50), cs(s, 4, 3) - cs(s, 4, 2) + 0.2, 2600, 0.7), 0, 1.0, 0.6)
put(cs(s, 4, 3), pad(chord_notes("A7b9", 45), le(s, 4) - cs(s, 4, 3) + 1.0, 1400, 0.7), 0, 1.0, 0.6)
put(cs(s, 4, 3), TIMP, 0, 0.18, 0.6)
pads(ls(s, 5) - 0.3, ls(s, 6) - 0.2, ["D", "Bm", "G", "A"], 2600, 0.7, 50)                              # life
arps(ls(s, 5), ls(s, 6) - 0.3, ["D", "Bm", "G", "A"], harp, E8, 0.12, 62, 88)
put(ls(s, 6) - 0.3, choir([62, 69, 74], 6.0, 0.6, "oo"), 0, 0.7, 0.85)                                  # space
pads(ls(s, 6) - 0.3, ls(s, 7) - 0.2, ["Dmaj9", "Gmaj7", "Bm7", "Asus"], 3000, 0.65, 50)
put(cs(s, 6, 3) - 0.1, celesta(98, 4.0), 0, 0.12, 0.95)                                                # a pale blue dot
put(cs(s, 6, 4), mk_shimmer(4.0, 93), 0, 0.2, 0.9)
put(ls(s, 7) - 0.4, drone(50, ls(s, 8) - ls(s, 7), 3.0), 0, 0.25, 0.6)                                 # the silent galaxy
for k in range(5):
    put(ls(s, 7) + 1.2 + k * 2.6, celesta([86, 81, 88, 79, 74][k], 4.0), [0.5, -0.5, 0.3, -0.3, 0][k], 0.06, 0.95)
put(cs(s, 7, 3), pad([45, 50, 51], ls(s, 8) - cs(s, 7, 3), 900, 0.6), 0, 1.0, 0.5)
put(ls(s, 8) - 0.3, drone(38, ls(s, 9) - ls(s, 8) + 0.5, 1.5), 0, 0.6, 0.3)                           # the risks
for k in range(4):
    put(cs(s, 8, k), TIMP, 0, 0.2, 0.6)
pads(ls(s, 8) - 0.3, cs(s, 8, 4), ["Dm", "Bb", "Gm", "A7b9"], 1300, 0.7, 38)
strings(cs(s, 8, 4) - 0.2, ls(s, 9) - 0.2, ["Bb", "Gm", "Asus", "A"], 0.85, 45)
pads(ls(s, 9) - 0.3, end(s) + 0.6, ["Dm", "Bb", "Gm", "Asus"], 1600, 0.65, 45)                         # collapse, and the relay
for k in range(5):
    put(ls(s, 9) + 0.3 + k * 0.6, harp([62, 65, 69, 72, 74][k]), -0.5 + 0.25 * k, 0.12, 0.7)
put(cs(s, 9, 2) - 0.2, choir([50, 57, 62], le(s, 9) - cs(s, 9, 2) + 1.0, 0.5, "oo"), 0, 0.7, 0.8)

# --- closing: hope, the long bar of time, together, and the fire passes on
s = "outro"
pads(start(s), ls(s, 1) - 0.2, ["D", "A", "Bm", "G", "D", "A", "G", "A"], 2600, 0.75, 50)
theme(ls(s, 0) + 0.4, i_piano, MAJOR, 74, 0.2, 0.6, 0.0, E8 * 1.15)
put(cs(s, 0, 3) - 0.1, celesta(98, 3.0), 0, 0.1, 0.9)                                                  # civilization's sliver
put(cs(s, 0, 5) - 0.3, mk_shimmer(4.0, 86), 0, 0.3, 0.9)                                               # still ahead of us
strings(cs(s, 0, 4), ls(s, 2) - 0.3, ["G", "A", "Bm", "G", "D", "A"], 0.9, 50)
put(ls(s, 1) - 0.2, choir([62, 66, 69, 74], le(s, 1) - ls(s, 1) + 1.0, 0.65, "ah"), 0, 0.8, 0.85)       # together
arps(ls(s, 1), ls(s, 2) - 0.3, ["D", "G"], harp, S16, 0.1, 62, 93, (0, 1, 2, 3, 4, 3, 2, 1))
put(ls(s, 2) - 0.6, drone(38, end(s) - ls(s, 2) + 3.0, 2.0), 0, 0.6, 0.25)                              # the fire returns
put(ls(s, 2) - 0.6, wind(end(s) - ls(s, 2) + 3.0, 0.6), 0, 1.0, 0.3)
heartbeat(ls(s, 2), end(s) - 0.5, 0.15)
theme(cs(s, 2, 1) - 0.1, i_flute, MAJOR, 74, 0.2, 0.7, 0.25, E8 * 1.15)
put(cs(s, 2, 4) - 0.3, mk_shimmer(4.0, 81), 0, 0.3, 0.9)                                               # in your hands
pads(cs(s, 2, 4) - 0.3, end(s) + 0.4, ["Dadd9", "Gmaj7"], 2600, 0.6, 50)

# --- end: D major
s = "end"
FIN = start(s) + 0.4
put(FIN - 2.0, mk_swell(2.0), 0, 0.04, 0.6)
put(FIN, pad(chord_notes("Dmaj9", 50), end(s) - FIN + 0.5, 3000, 0.9), 0, 1.0, 0.65)
put(FIN, choir([62, 66, 69, 74], end(s) - FIN, 0.7, "ah"), 0, 0.8, 0.8)
put(FIN, bass(38, end(s) - FIN + 1.0), 0, 0.7, 0.05)
put(FIN, TIMP, 0, 0.18, 0.6)
for m in [50, 57, 62, 66, 69, 74]:
    put(FIN, piano(m, 1, 6.0), 0, 0.16, 0.6)
theme(FIN + 1.4, i_celesta, MAJOR, 74, 0.13, 0.85, 0.15)
theme(FIN + 1.4, i_piano, MAJOR, 62, 0.14, 0.6, -0.15)

# ------------------------------------------------------------------ chapter cards: the motif, unaccompanied by the voice, on each era's instrument
CARDS = {  # chapter: (instrument, scale, base, chord, level, extra)
    "embers": (i_flute, MINOR, 74, "Dm", 0.26, "drum"), "seeds": (i_flute, PENTA, 74, "D5", 0.26, "drum"),
    "cities": (i_harp, DORIAN, 74, "Dm", 0.3, "drum"), "ideas": (i_guqin2, PENTA, 62, "D5", 0.36, "gong"),
    "world": (i_lute, HIJAZ, 62, "D", 0.34, "lute"), "engine": (i_harpsi, MAJOR, 74, "D", 1.2, None),
    "accel": (i_piano, MAJOR, 74, "D", 0.24, "strings"), "future": (i_digi, MAJOR, 74, "Dmaj9", 1.3, "shimmer"),
}
for sid, (inst, scale, base, chordn, lvl, extra) in CARDS.items():
    t0, t1 = start(sid) + 0.15, ls(sid, 0) + 1.2
    put(t0, pad(chord_notes(chordn, 50), t1 - t0, 2000, 0.6, 1.0), 0, 1.0, 0.6)
    put(t0, bass(bass_midi(chordn), t1 - t0 + 0.4), 0, 0.35, 0.05)
    put(t0, mk_swell(1.2)[:, ::-1].copy(), 0, 0.03, 0.6)
    theme(t0 + 0.5, inst, scale, base, lvl, 0.6, 0.1, E8 * 0.68)
    if extra == "drum":
        for k in range(4):
            put(t0 + 0.5 + k * BAR / 2 * 0.68, frame_drum(1.0), 0, 0.15, 0.3)
    elif extra == "gong":
        put(t0, gong(38, 6.0), 0, 0.18, 0.6)
    elif extra == "lute":
        for i, m in enumerate(tones("D", 50, 86, 10)):
            put(t0 + 0.2 + i * 0.07, lute(m), -0.5 + 0.1 * i, 0.12, 0.6)
    elif extra == "strings":
        put(t0, pad(chord_notes("D", 57), t1 - t0, 3200, 0.7), 0, 1.0, 0.6)
    elif extra == "shimmer":
        put(t0 + 0.3, mk_shimmer(3.0, 86), 0, 0.2, 0.9)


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
