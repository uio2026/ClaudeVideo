"""Original score: "Accretion" (D minor to D major, ~72 BPM), synced to build/timeline.json.

The music grows the way the story does. It begins as one low drone and a few glints of
"stardust" (celesta), and every chapter adds a voice: harp, piano, string ostinato,
plucks, drums, a wordless choir. It stays in D minor through the long climb of
cosmic and biological history and turns to D major for the finale, when the story
reaches minds that understand where they came from.

A short theme (two bars) recurs throughout, in minor and then in major.
Sound-design hits are written into the score at the moments the picture needs them:
the supernova in the opening, the Big Bang, a supernova and a neutron-star merger,
the Sun igniting and the asteroid impact.

Everything is synthesized here from sine waves, saws and noise, with a synthetic
convolution reverb. The tempo is fitted so that the title hit (on "think") and the
final chord (under the closing title) both land on a beat; every chapter change lands
on the beat nearest its picture cut. The score ducks under the voice.

Output: build/music.wav (48 kHz float stereo), build/music_sync.json
"""
import json, os
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
rng = np.random.default_rng(1380)

with open(os.path.join(BUILD, "timeline.json"), encoding="utf-8") as f:
    tl = json.load(f)
scenes = tl["scenes"]
VDUR = tl["duration"]
DUR = VDUR + 0.5
N = int(DUR * SR)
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


def scene(sid):
    return next(s for s in scenes if s["id"] == sid)


def word_time(sid, li, word, k=0):
    c = 0
    for w in scene(sid)["lines"][li]["words"]:
        if w["w"].lower().strip(".,:;!?").replace("-", "") == word:
            if c == k:
                return w["t"]
            c += 1
    raise KeyError(word)


# ------------------------------------------------------------------ tempo grid
TITLE_HIT = word_time("intro", 2, "think")
FINAL_HIT = scene("outro")["lines"][-1]["end"] + 0.95
NB = round((FINAL_HIT - TITLE_HIT) / (60 / 72.0))
BEAT = (FINAL_HIT - TITLE_HIT) / NB
BPM = 60 / BEAT
E8 = BEAT / 2
S16 = BEAT / 4
bt = lambda k: TITLE_HIT + k * BEAT
K0 = int(np.floor(-TITLE_HIT / BEAT))

SECTIONS = [(K0, "intro"), (0, "title")]
for sc in scenes[1:]:
    if sc["id"] == "end":
        continue
    SECTIONS.append((int(round((sc["start"] + 0.3 - TITLE_HIT) / BEAT)), sc["id"]))
SECTIONS.append((NB, "final"))
print(f"tempo {BPM:.2f} BPM, {NB} beats from title hit {TITLE_HIT:.2f}s to final {FINAL_HIT:.2f}s")

# ------------------------------------------------------------------ harmony
CH = {  # name: (root pitch class, intervals above root)
    "Dm": (2, [0, 3, 7, 14]), "Dm9": (2, [0, 3, 7, 10, 14]), "Dm7": (2, [0, 3, 7, 10]),
    "Bb": (10, [0, 4, 7, 14]), "Bbmaj7": (10, [0, 4, 7, 11]),
    "F": (5, [0, 4, 7, 14]), "Fmaj7": (5, [0, 4, 7, 11]), "F/A": (5, [0, 4, 7, 12]),
    "C": (0, [0, 4, 7, 14]), "Csus": (0, [0, 5, 7, 14]), "C/E": (0, [0, 4, 7, 12]),
    "Gm": (7, [0, 3, 7, 10]), "Gm9": (7, [0, 3, 7, 10, 14]), "Am": (9, [0, 3, 7, 10]), "A": (9, [0, 4, 7, 14]), "Asus": (9, [0, 5, 7, 14]),
    "D": (2, [0, 4, 7, 14]), "Dmaj9": (2, [0, 4, 7, 11, 14]), "Bm": (11, [0, 3, 7, 10]), "G": (7, [0, 4, 7, 14]), "Gmaj7": (7, [0, 4, 7, 11]),
    "A/C#": (9, [0, 4, 7, 12]), "Em7": (4, [0, 3, 7, 10]),
}
BASS_PC = {"C/E": 4, "F/A": 9, "A/C#": 1}

CFG = {  # each chapter adds a voice
    "intro":     dict(prog=["Dm9", "Bbmaj7"], pad=0.55, arp=None, theme=None, bass="drone", drums=0, cut=1400, twinkle=0.9),
    "title":     dict(prog=["Dm9", "Bbmaj7"], pad=0.9, arp=("harp", 8, 0), theme=None, bass="long", drums=0, cut=2400, twinkle=0.6),
    "bang":      dict(prog=["Dm", "Bb", "F", "C"], pad=0.75, arp=("harp", 8, 0), theme=None, bass="long", drums=0, cut=2200, twinkle=0.2),
    "stars":     dict(prog=["Bb", "F", "C", "Dm"], pad=0.8, arp=("ostinato", 8, 0), theme="m", bass="long", drums=1, cut=2600, twinkle=0.5),
    "life":      dict(prog=["F", "C/E", "Dm", "Bb"], pad=0.7, arp=("piano", 8, 0), theme="m", bass="half", drums=1, cut=2400, twinkle=0.3),
    "evolution": dict(prog=["Dm", "Bb", "F", "C"], pad=0.65, arp=("pluck", 16, 0), theme=None, bass="pulse", drums=2, cut=2800, twinkle=0.0),
    "mind":      dict(prog=["Bbmaj7", "F/A", "Gm9", "Csus"], pad=0.8, arp=("piano", 8, 1), theme="m", bass="long", drums=1, cut=2600, twinkle=0.4),
    "words":     dict(prog=["F", "Am", "Bb", "C"], pad=0.7, arp=("harp", 16, 0), theme="m", bass="half", drums=2, cut=3000, twinkle=0.2),
    "science":   dict(prog=["Dm", "Bb", "F", "C"], pad=0.75, arp=("ostinato", 8, 0), theme=None, bass="pulse", drums=3, cut=3200, twinkle=0.0, timp=True),
    "compute":   dict(prog=["Dm", "C", "Bb", "C"], pad=0.6, arp=("pluck", 16, 1), theme=None, bass="pulse", drums=3, cut=3400, twinkle=0.0, tick=True),
    "learn":     dict(prog=["Bbmaj7", "C", "Dm9", "F"], pad=0.8, arp=("piano", 16, 0), theme="m", bass="half", drums=2, cut=3000, twinkle=0.5, choir=0.5),
    "outro":     dict(prog=["D", "A/C#", "Bm", "G"], pad=0.95, arp=("piano", 8, 0), theme="M", bass="long", drums=2, cut=3200, twinkle=0.7, choir=0.8),
    "final":     dict(prog=["Dmaj9"], pad=1.0, arp=None, theme=None, bass="long", drums=0, cut=3000, twinkle=0.8),
}

MINOR, MAJOR = [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 11]
THEME = [(0, 2), (4, 2), (2, 1), (1, 1), (0, 2), (4, 2), (5, 2), (4, 4)]   # scale degree, eighths (two bars)


def theme_midi(deg, mode):
    sc = MINOR if mode == "m" else MAJOR
    return 74 + 12 * (deg // 7) + sc[deg % 7]


ARP8 = [0, 2, 4, 1, 3, 5, 4, 2]
ARP16 = [0, 2, 4, 6, 4, 2, 1, 3, 5, 3, 1, 3, 5, 6, 4, 2]


def chord_tones(name, lo=55, hi=86, n=7):
    r, iv = CH[name]
    pcs = sorted({(r + i) % 12 for i in iv})
    tones = [m for m in range(lo, hi) if m % 12 in pcs]
    return tones[:n]


def bass_midi(name):
    pc = BASS_PC.get(name, CH[name][0])
    m = 36 + pc
    return m - 12 if m > 44 else m


# ------------------------------------------------------------------ instruments (cached)
_cache = {}


def memo(fn):
    def w(*a):
        k = (fn.__name__,) + a
        if k not in _cache:
            _cache[k] = fn(*a)
        return _cache[k]
    return w


@memo
def celesta(m, length=2.6):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 1.6), (2.0, 0.18, 0.5), (3.0, 0.06, 0.25), (4.16, 0.10, 0.18), (5.43, 0.05, 0.10), (7.1, 0.02, 0.06)]
    s = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / d) for r, a, d in parts if f * r < 19000)
    s *= np.minimum(1, t / 0.0015)
    return (s * 0.6).astype(np.float32)


@memo
def piano(m, bright, length=3.2):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    B = 0.00035
    D = 2.8 * (261.6 / f) ** 0.35
    s = np.zeros(n)
    for k in range(1, 13):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 16000:
            break
        a = (1 / k ** (1.55 - 0.35 * bright)) * (1.0 if k < 6 else 0.6)
        dk = D / (1 + 0.55 * (k - 1))
        env = 0.65 * np.exp(-t / (dk * 0.25)) + 0.35 * np.exp(-t / dk)
        for det in (-0.6, 0.6):
            s += a * 0.5 * np.sin(2 * np.pi * fk * (1 + det * 0.00058) * t + k * 0.7) * env
    hammer = sosfilt(butter(2, 2500, fs=SR, output="sos"), rng.normal(0, 1, n)) * np.exp(-t / 0.004) * 0.15
    s = (s + hammer) * np.minimum(1, t / 0.003) * np.minimum(1, (length - t) / 0.05)
    return (s * 0.5).astype(np.float32)


@memo
def harp(m, length=1.8):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 14):
        if f * k > 15000:
            break
        a = abs(np.sin(np.pi * k * 0.18)) / k ** 1.4
        s += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (1.1 * (220 / f) ** 0.25 / k ** 0.8))
    s *= np.minimum(1, t / 0.002) * np.minimum(1, (length - t) / 0.04)
    return (s * 0.55).astype(np.float32)


@memo
def pluck(m, length=0.6):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    s = sum((1 / k ** 1.2) * np.sin(2 * np.pi * f * k * t + 0.4 * k) * np.exp(-t / (0.28 / k ** 0.7)) for k in range(1, 9) if f * k < 16000)
    s *= np.minimum(1, t / 0.0015) * np.minimum(1, (length - t) / 0.03)
    return (s * 0.5).astype(np.float32)


TL = 4096
_ph = np.arange(TL) / TL
SAW = sum(np.sin(2 * np.pi * k * _ph) / k * np.exp(-(k - 1) / 7.0) for k in range(1, 24)).astype(np.float64)
SAW /= np.max(np.abs(SAW))


def saw(freq, n, p0=0.0, vib=0.0, vr=5.0):
    t = np.arange(n) / SR
    ph = p0 + freq * t + vib * freq * np.sin(2 * np.pi * vr * t + p0 * 7) / (2 * np.pi * vr)
    return np.interp((ph % 1.0) * TL, np.arange(TL + 1), np.append(SAW, SAW[0]))


@memo
def ostinato(m, length):
    n = int(length * SR); t = np.arange(n) / SR
    f = mtof(m)
    s = sum(saw(f * 2 ** (d / 1200), n, rng.random()) for d in (-6, 0, 6)) / 3
    s = sosfilt(butter(2, min(4000, f * 6), fs=SR, output="sos"), s)
    env = np.minimum(1, t / 0.012) * np.exp(-t / 0.22) * np.minimum(1, (length - t) / 0.03)
    return (s * env * 0.6).astype(np.float32)


@memo
def bass(m, length, pulse):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    if pulse:
        env = (0.5 + 0.5 * np.exp(-t / 0.09)) * np.minimum(1, t / 0.005)
    else:
        env = np.minimum(1, t / 0.04) * (0.7 + 0.3 * np.exp(-t / 0.5))
    env *= np.minimum(1, (length - t) / 0.06)
    return (np.tanh(1.3 * s * env) * 0.55).astype(np.float32)


def drone(m, length):
    """A slow, breathing low drone: root and fifth, gently beating."""
    n = int(length * SR); t = np.arange(n) / SR
    f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.35 * np.sin(2 * np.pi * f * 2.003 * t)
         + 0.2 * np.sin(2 * np.pi * f * 3.0 * t + 2))
    s *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
    env = np.minimum(1, t / 3.0) * np.minimum(1, np.clip((length - t) / 3.0, 0, 1))
    return (s * env * 0.35).astype(np.float32)


def noise(n, lo=None, hi=None, order=2):
    x = rng.normal(0, 1, n)
    if lo and hi:
        return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
    if lo:
        return sosfilt(butter(order, lo, btype="high", fs=SR, output="sos"), x)
    if hi:
        return sosfilt(butter(order, hi, fs=SR, output="sos"), x)
    return x


def mk_kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) + noise(n, 3000) * np.exp(-t / 0.004) * 0.12).astype(np.float32)


def mk_rim():
    n = int(0.3 * SR); t = np.arange(n) / SR
    body = noise(n, 700, 5000) * np.exp(-t / 0.05)
    tone = np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.04) * 0.6
    return ((body + tone) * 0.5).astype(np.float32)


def mk_hat(d):
    n = int((d * 7 + 0.02) * SR); t = np.arange(n) / SR
    return (noise(n, 7500) * np.exp(-t / d)).astype(np.float32)


def mk_shaker():
    n = int(0.14 * SR); t = np.arange(n) / SR
    return (noise(n, 4500, 11000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.04)).astype(np.float32)


def mk_tick(f):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.4 * np.sign(np.sin(2 * np.pi * f * 0.5 * t)) * 0.3) * np.exp(-t / 0.01) * np.minimum(1, t / 0.0005)).astype(np.float32)


def mk_timp(m):
    n = int(2.8 * SR); t = np.arange(n) / SR
    f = mtof(m) * (1 + 0.04 * np.exp(-t / 0.05))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.9) + 0.5 * np.sin(1.5 * ph) * np.exp(-t / 0.5) + 0.25 * np.sin(1.99 * ph) * np.exp(-t / 0.35)
    s += noise(n, 60, 400) * np.exp(-t / 0.03) * 0.4
    return (s * np.minimum(1, t / 0.003) * 0.6).astype(np.float32)


def mk_crash():
    n = int(3.5 * SR); t = np.arange(n) / SR
    x = np.vstack([noise(n, 3500), noise(n, 3500)])
    return (x * np.exp(-t / 1.1) * np.minimum(1, t / 0.002) * 0.5).astype(np.float32)


def mk_swell(length):
    n = int(length * SR); u = np.linspace(0, 1, n)
    lo = np.vstack([noise(n, 400, 3000), noise(n, 400, 3000)])
    hi = np.vstack([noise(n, 3000, 12000), noise(n, 3000, 12000)])
    return ((lo * (1 - u) + hi * u) * u ** 3).astype(np.float32)


def mk_boom(length=5.0, f0=90, f1=28):
    """Cinematic impact: a falling sub, a filtered noise blast and a long airy tail."""
    n = int(length * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.35)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.6) * np.minimum(1, t / 0.004)
    blast = noise(n, None, 1800, 2) * np.exp(-t / 0.25) * 0.8 + noise(n, 1800, 9000) * np.exp(-t / 0.08) * 0.35
    tail = np.vstack([noise(n, 300, 5000), noise(n, 300, 5000)]) * (np.exp(-t / 2.2) * np.minimum(1, t / 0.3)) * 0.12
    mono = np.tanh(1.6 * (sub + blast))
    return (np.vstack([mono, mono]) * 0.7 + tail).astype(np.float32)


def mk_shimmer(length=4.0, base=86):
    """A cluster of high glassy partials blooming and fading: for glints of light."""
    n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k, m in enumerate([base, base + 7, base + 12, base + 16, base + 19]):
        s += np.sin(2 * np.pi * mtof(m) * t + k) * (0.6 / (k + 1))
    env = np.minimum(1, t / 0.6) * np.exp(-t / 1.6)
    return (s * env * 0.25).astype(np.float32)


KICK, RIM, CRASH = mk_kick(), mk_rim(), mk_crash()
CHAT, OHAT = [mk_hat(0.025) for _ in range(4)], mk_hat(0.2)
SHAKE = [mk_shaker() for _ in range(4)]
TICK_HI, TICK_LO = mk_tick(2400), mk_tick(1600)


def pad_chord(name, length, cut, level):
    """String pad for one chord: 3 detuned saws per note, low-passed, slow attack."""
    r, iv = CH[name]
    root = 48 + r if r < 8 else 36 + r
    notes = [root + i for i in iv] + [root + 12 + iv[1]]
    n = int((length + 1.4) * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for j, m in enumerate(notes):
        for d, side in ((-7, -1), (0, 0), (7, 1)):
            s = saw(mtof(m) * 2 ** (d / 1200), n, rng.random(), vib=0.0025, vr=4.6 + 0.4 * j)
            pan = 0.5 * side + 0.15 * (j - 2) / 2
            a = (pan + 1) * np.pi / 4
            L += s * np.cos(a); R += s * np.sin(a)
    sos = butter(2, cut, fs=SR, output="sos")
    hp = butter(2, 110, btype="high", fs=SR, output="sos")
    env = np.minimum(1, t / 0.5) * np.clip((length + 1.4 - t) / 1.4, 0, 1) ** 1.5
    out = np.vstack([sosfilt(hp, sosfilt(sos, L)), sosfilt(hp, sosfilt(sos, R))]) * env
    return (out * level * 0.045).astype(np.float32)


def choir_chord(name, length, level):
    """Wordless 'ah' choir: detuned saws through three vowel formants."""
    r, iv = CH[name]
    root = 60 + r if r < 5 else 48 + r
    notes = [root + i for i in iv[:3]] + [root + 12]
    n = int((length + 1.5) * SR); t = np.arange(n) / SR
    src = np.zeros((2, n))
    for j, m in enumerate(notes):
        for c in range(2):
            src[c] += sum(saw(mtof(m) * 2 ** (d / 1200), n, rng.random(), vib=0.006, vr=5.2 + 0.3 * j + 0.2 * c) for d in (-9, 3, 11)) / 3
    out = np.zeros((2, n))
    for fc, bw, g in ((730, 90, 1.0), (1090, 110, 0.55), (2440, 160, 0.25)):
        sos = butter(2, [fc - bw, fc + bw], btype="band", fs=SR, output="sos")
        out += g * sosfilt(sos, src, axis=1)
    env = np.minimum(1, t / 1.2) * np.clip((length + 1.5 - t) / 1.5, 0, 1) ** 1.5
    return (out * env * level * 0.5).astype(np.float32)


# ------------------------------------------------------------------ sequencing
DROPS = {k0 - 1 for k0, _ in SECTIONS[2:]}            # drums breathe on the beat before every change
events = []
for i, (k0, sid) in enumerate(SECTIONS):
    k1 = SECTIONS[i + 1][0] if i + 1 < len(SECTIONS) else NB + 4
    if sid == "final":
        k1 = int(np.ceil((VDUR - TITLE_HIT) / BEAT))
    prog = CFG[sid]["prog"]
    if sid == "outro":                                 # cadence into the final chord
        nbar = (k1 - k0 + 3) // 4
        prog = (CFG[sid]["prog"] * 8)[: max(0, nbar - 2)] + ["G", "Asus"]
    j = 0
    for kb in range(k0, k1, 4):
        events.append((kb, min(k1, kb + 4), sid, j, prog[j % len(prog)]))
        j += 1

outro_l = scene("outro")["lines"]
theme_count = 0
for kb, ke, sid, j, ch in events:
    cfg = CFG[sid]
    t0 = bt(kb)
    nbeats = ke - kb
    length = nbeats * BEAT
    build = 0.0
    if sid == "outro":
        build = np.clip((t0 - outro_l[1]["start"] + 4) / (FINAL_HIT - outro_l[1]["start"] + 4), 0, 1)
    if t0 + length < 0:
        continue
    # ---- pad
    lvl = cfg["pad"] * (0.5 if sid == "intro" and t0 < 4 else 1.0)
    cut = cfg["cut"] + (1800 * build if sid == "outro" else 0)
    if sid == "final":
        put(t0, pad_chord(ch, length, cut, lvl), 0, 1.0, 0.6)
    else:
        put(t0, pad_chord(ch, length, cut, lvl), 0, 1.0, 0.55)
    if cfg.get("choir"):
        put(t0, choir_chord(ch, length, cfg["choir"] * (0.6 + 0.6 * build)), 0, 0.9, 0.7)
    # ---- twinkles: stardust glints
    tw = cfg.get("twinkle", 0)
    if tw:
        for q in range(int(nbeats * 2)):
            if rng.random() < 0.28 * tw:
                tones = chord_tones(ch, 79, 100, 8)
                put(t0 + q * E8 + rng.normal(0, 0.03), celesta(int(rng.choice(tones)), 3.0), rng.uniform(-0.8, 0.8), 0.07 + 0.05 * rng.random(), 0.9)
    if sid == "final":
        continue
    # ---- bass
    bm = bass_midi(ch)
    if cfg["bass"] == "drone":
        if kb == SECTIONS[0][0]:
            put(max(0, t0), drone(38, TITLE_HIT - max(0, t0) + 3.0), 0, 0.9, 0.2)
    elif cfg["bass"] == "long":
        put(t0, bass(bm, length + 0.1, False), 0, 0.85, 0.05)
    elif cfg["bass"] == "half":
        for h in range(0, nbeats, 2):
            put(bt(kb + h), bass(bm if h == 0 else bm + (7 if bm + 7 < 46 else -5), min(2, nbeats - h) * BEAT, False), 0, 0.8, 0.05)
    elif cfg["bass"] == "pulse":
        for e8 in range(nbeats * 2):
            if kb + e8 / 2 in DROPS:
                continue
            acc = 1.0 if e8 % 2 == 0 else 0.7
            put(bt(kb) + e8 * E8, bass(bm + (12 if e8 % 8 == 7 else 0), E8 * 0.85, True), 0, 0.72 * acc, 0.03)
    # ---- arpeggio
    if cfg["arp"]:
        inst, rate, flip = cfg["arp"]
        if inst == "ostinato":
            r = bass_midi(ch) + 12
            seq = [0, 0, 7, 0, 12, 0, 7, 3 if "m" in ch else 4]
            for e8 in range(nbeats * 2):
                m = r + seq[e8 % 8]
                put(bt(kb) + e8 * E8, ostinato(m, E8 * 0.9), 0.25 * np.sin(e8), 0.26 * (1.0 if e8 % 2 == 0 else 0.75), 0.25)
        else:
            tones = chord_tones(ch, 58 if inst != "pluck" else 62, 90)
            base = ARP8 if rate == 8 else ARP16
            seq = base[::-1] if flip else base
            step = E8 if rate == 8 else S16
            for q in range(int(round(length / step))):
                tq = t0 + q * step + rng.normal(0, 0.004)
                m = tones[seq[q % len(seq)] % len(tones)]
                vel = (1.0 if q % (rate // 4) == 0 else 0.72) * (0.85 + 0.15 * rng.random())
                pan = 0.45 * np.sin(q * 0.7 + kb)
                if inst == "piano":
                    put(tq, piano(m, 1 if vel > 0.9 else 0), pan, 0.19 * vel * (1 + 0.3 * build), 0.45)
                elif inst == "harp":
                    put(tq, harp(m), pan, 0.22 * vel, 0.5)
                elif inst == "pluck":
                    put(tq, pluck(m), pan, 0.14 * vel, 0.35)
                    put(tq + 3 * S16, pluck(m), -pan, 0.14 * vel * 0.3, 0.5)
    # ---- digital ticks (computing)
    if cfg.get("tick"):
        for s16 in range(nbeats * 4):
            if rng.random() < 0.55:
                put(bt(kb) + s16 * S16, TICK_HI if s16 % 2 == 0 else TICK_LO, rng.uniform(-0.6, 0.6), 0.035, 0.2)
    # ---- theme (two-bar phrases, every other phrase, answering the voice)
    if cfg["theme"] and j % 4 == 1 and nbeats == 4:
        pos = 0
        for deg, d in THEME:
            tn = t0 + pos * E8 + rng.normal(0, 0.003)
            m = theme_midi(deg, cfg["theme"])
            put(tn, celesta(m), 0.2 * np.sin(deg), 0.19, 0.7)
            if sid in ("mind", "learn", "outro"):
                put(tn, piano(m - 12, 1), -0.1, 0.10 * (1 + build), 0.5)
            pos += d
        theme_count += 1
    # ---- drums
    d = cfg["drums"]
    if sid == "outro":
        d = 3 if build > 0.55 else (2 if build > 0.25 else 1)
    for e16 in range(nbeats * 4):
        k = kb + e16 / 4
        if d == 0 or int(np.floor(k)) in DROPS:
            continue
        tq = bt(kb) + e16 * S16
        pos = e16 % 16
        if pos == 0 or (d >= 2 and pos == 8) or (d >= 3 and pos == 10 and j % 2):
            put(tq, KICK, 0, 0.32 if d >= 2 else 0.2, 0.05)
        if d >= 2 and pos in (4, 12):
            put(tq, RIM, 0.1, 0.12 if d < 3 else 0.16, 0.35)
        if d >= 2 and pos % 4 == 2:
            put(tq, OHAT if (d >= 3 and pos == 14) else CHAT[e16 % 4], 0.3, 0.045 if d >= 3 else 0.035, 0.1)
        if d >= 1 and pos % 2 == 0:
            put(tq, SHAKE[e16 % 4], -0.4, 0.028 * (1.0 if pos % 4 == 2 else 0.6), 0.1)
    if cfg.get("timp") and j % 2 == 0:
        put(t0, mk_timp(bass_midi(ch) + 12), 0, 0.22, 0.5)

# ------------------------------------------------------------------ chapter changes
for k0, sid in SECTIONS[2:]:
    t = bt(k0)
    if sid == "final":
        continue
    put(t - 2.0, mk_swell(2.0), 0, 0.045, 0.5)
    put(t, CRASH, 0, 0.08, 0.6)
    put(t, mk_timp(38), 0, 0.12, 0.6)
    ch = next(e[4] for e in events if e[0] == k0)
    for i, m in enumerate(chord_tones(ch, 74, 98, 6)):     # a glittering celesta arpeggio into each chapter
        put(t + i * S16 * 0.7, celesta(m), -0.6 + 0.24 * i, 0.10, 0.8)

# ------------------------------------------------------------------ the story's big moments
def hit(t, size=1.0, pre=1.6):
    put(t - pre, mk_swell(pre), 0, 0.06 * size, 0.5)
    put(t, mk_boom(), 0, 0.55 * size, 0.35)
    put(t, CRASH, 0, 0.14 * size, 0.7)
    put(t, mk_timp(38), 0, 0.3 * size, 0.5)

intro_l = scene("intro")["lines"]
hit(word_time("intro", 0, "death") + 0.25, 0.8)       # a star dies
hit(word_time("bang", 0, "fireball"), 1.25, 2.4)  # the Big Bang
hit(word_time("stars", 3, "exploded") + 0.05, 0.9)                              # a supernova
put(word_time("stars", 3, "gold") - 0.15, mk_shimmer(4.5, 86), 0, 0.5, 0.9)    # a kilonova glitters with gold
put(word_time("stars", 3, "gold") - 0.15, mk_boom(3.0, 70, 35), 0, 0.25, 0.4)
put(word_time("stars", 5, "ignited") - 0.1, mk_shimmer(4.0, 81), 0, 0.45, 0.9)  # the Sun ignites
put(word_time("stars", 5, "ignited") - 0.1, mk_timp(38), 0, 0.2, 0.5)
hit(word_time("evolution", 3, "asteroid") + 0.6, 1.0, 0.8)                      # the impact
put(word_time("science", 5, "first") - 0.2, mk_shimmer(5.0, 79), 0, 0.4, 0.9)  # the first light, seen at last
put(word_time("outro", 1, "last") - 0.3, mk_shimmer(4.0, 86), 0, 0.35, 0.9)    # the last instant

# harp glissando into the title hit, and a soft hit under the title
for i, m in enumerate(chord_tones("Bbmaj7", 55, 93, 14)):
    put(TITLE_HIT - 1.3 + i * 1.3 / 14, harp(m), -0.7 + 0.1 * i, 0.15, 0.6)
put(TITLE_HIT, CRASH, 0, 0.12, 0.7)
put(TITLE_HIT, mk_timp(38), 0, 0.25, 0.6)
for i, m in enumerate([74, 77, 81, 86, 89]):
    put(TITLE_HIT + i * 0.06, celesta(m, 3.5), -0.4 + 0.2 * i, 0.10, 0.9)

# final chord (D major): piano, celesta, choir and timpani, ringing out under the closing title
for m in [38, 50, 57, 62, 66, 69, 74, 78]:
    put(FINAL_HIT, piano(m, 1, 6.0) if m > 45 else bass(m, 7.0, False), 0, 0.26 if m > 45 else 0.8, 0.6)
for i, m in enumerate([78, 81, 86, 90, 93]):
    put(FINAL_HIT + i * 0.07, celesta(m, 4.0), -0.4 + 0.2 * i, 0.12, 0.9)
put(FINAL_HIT, choir_chord("D", 8.0, 0.9), 0, 0.9, 0.8)
put(FINAL_HIT, CRASH, 0, 0.15, 0.8)
put(FINAL_HIT, mk_timp(38), 0, 0.34, 0.6)
put(FINAL_HIT - 2.6, mk_swell(2.6), 0, 0.07, 0.6)
# the closing theme, in major, over the credits
pos = 0
for deg, d in THEME:
    put(FINAL_HIT + 7.0 + pos * E8, celesta(theme_midi(deg, "M"), 3.0), 0.15, 0.13, 0.8)
    pos += d

print(f"theme statements: {theme_count}")

# ------------------------------------------------------------------ reverb
def reverb_ir(length=3.8, pre=0.03):
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n + int(pre * SR)))
    for c in range(2):
        lo = noise(n, None, 900) * np.exp(-t / 1.2)
        mid = noise(n, 900, 4500) * np.exp(-t / 0.85)
        hi = noise(n, 4500) * np.exp(-t / 0.4)
        x = (lo + mid * 0.8 + hi * 0.45) * np.minimum(1, t / 0.02)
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
env = np.zeros(nv)
a_att, a_rel = 1 - np.exp(-1 / 6), 1 - np.exp(-1 / 45)
for i in range(nv):
    prev = env[i - 1] if i else 0
    env[i] = prev + (act[i] - prev) * (a_att if act[i] > prev else a_rel)
gain_db = -5.5 * env
g = np.interp(np.arange(N), np.arange(nv) * hop, 10 ** (gain_db / 20)).astype(np.float32)
mix *= g

# ------------------------------------------------------------------ master
fade_in = np.minimum(1, np.arange(N) / (1.5 * SR))
fade_out = np.clip((VDUR - 0.2 - np.arange(N) / SR) / 3.5, 0, 1)
mix *= fade_in * fade_out
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) / np.tanh(1.1) * 0.89
wavfile.write(os.path.join(BUILD, "music.wav"), SR, mix.T.astype(np.float32))
with open(os.path.join(BUILD, "music_sync.json"), "w") as f:
    json.dump({"bpm": BPM, "title_hit": TITLE_HIT, "final_hit": FINAL_HIT, "beat": BEAT,
               "changes": [[bt(k), s] for k, s in SECTIONS]}, f, indent=1)
print(f"music -> build/music.wav ({DUR:.1f}s)")
