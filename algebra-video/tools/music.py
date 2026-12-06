"""Original score: "Variations on a Symmetric Theme" (E-flat major, ~88 BPM), synced to build/timeline.json.

The music practises what the film preaches. One pentatonic theme is put through the
symmetry group of melody — prime (P), inversion (I), retrograde (R), retrograde-inversion (RI)
and transposition (T) — and each chapter hears a different image of it. The accompanying
arpeggio patterns are transformed the same way.

Everything is synthesized here from sine waves and noise: celesta, felt piano, harp, string pad,
bass, soft drums, clock ticks, timpani and cymbal swells, with a synthetic convolution reverb.
The tempo is fitted so that the title hit (on "algebra") and the final chord both land on a beat;
every chapter change lands on the beat nearest to its picture cut. The score ducks under the voice.

Output: build/music.wav (48 kHz float stereo)
"""
import json, os
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
rng = np.random.default_rng(1832)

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


def word_time(sid, li, word):
    for w in scene(sid)["lines"][li]["words"]:
        if w["w"].lower().strip(".,:;!?") == word:
            return w["t"]
    raise KeyError(word)


# ------------------------------------------------------------------ tempo grid
TITLE_HIT = word_time("intro", 2, "algebra")
FINAL_HIT = scene("outro")["lines"][-1]["end"] + 1.25
NB = round((FINAL_HIT - TITLE_HIT) / (60 / 88.0))
BEAT = (FINAL_HIT - TITLE_HIT) / NB
BPM = 60 / BEAT
E8 = BEAT / 2
S16 = BEAT / 4
bt = lambda k: TITLE_HIT + k * BEAT
K0 = int(np.floor(-TITLE_HIT / BEAT))

SECTIONS = [(K0, "intro"), (0, "title")]
for sc in scenes[1:]:
    if sc["id"] == "end":                              # the end card sits under the final chord's tail
        continue
    SECTIONS.append((int(round((sc["start"] + 0.3 - TITLE_HIT) / BEAT)), sc["id"]))
SECTIONS.append((NB, "final"))
print(f"tempo {BPM:.2f} BPM, {NB} beats from title hit {TITLE_HIT:.2f}s to final {FINAL_HIT:.2f}s")

# ------------------------------------------------------------------ harmony
CH = {  # name: (root pitch class, intervals above root)   E-flat major
    "Eb": (3, [0, 4, 7, 14]), "Ebmaj7": (3, [0, 4, 7, 11]), "Eb/G": (3, [0, 4, 7, 12]),
    "Cm": (0, [0, 3, 7, 14]), "Cm7": (0, [0, 3, 7, 10]), "Cm9": (0, [0, 3, 7, 10, 14]),
    "Ab": (8, [0, 4, 7, 14]), "Abmaj7": (8, [0, 4, 7, 11]),
    "Bb": (10, [0, 4, 7, 14]), "Bbsus": (10, [0, 5, 7, 14]), "Bb/D": (10, [0, 4, 7, 12]),
    "Gm7": (7, [0, 3, 7, 10]), "Fm7": (5, [0, 3, 7, 10]), "Fm9": (5, [0, 3, 7, 10, 14]),
    "Gsus": (7, [0, 5, 7, 10]),
}
BASS_PC = {"Eb/G": 7, "Bb/D": 2}

CFG = {
    "intro":    dict(prog=["Eb", "Cm9", "Abmaj7", "Bbsus"], pad=0.75, arp=None, theme="P", bass=None, drums=0, cut=1800),
    "title":    dict(prog=["Eb", "Abmaj7"], pad=1.0, arp=("harp", 16, "P"), theme=None, bass="long", drums=0, cut=3200),
    "symmetry": dict(prog=["Eb", "Bb/D", "Cm7", "Abmaj7"], pad=0.7, arp=("piano", 8, "P"), theme="P", bass="long", drums=1, cut=2400),
    "group":    dict(prog=["Abmaj7", "Bb", "Gm7", "Cm7"], pad=0.7, arp=("piano", 8, "I"), theme="I", bass="half", drums=2, cut=2600),
    "cyclic":   dict(prog=["Cm7", "Abmaj7", "Eb", "Bb"], pad=0.6, arp=("pluck", 16, "R"), theme="R", bass="pulse", drums=2, tick=True, cut=2800),
    "iso":      dict(prog=["Abmaj7", "Eb/G", "Fm7", "Bbsus"], pad=0.8, arp=("harp", 8, "RI"), theme="RI", bass="long", drums=1, cut=2400),
    "galois":   dict(prog=["Cm", "Ab", "Fm7", "Gsus"], pad=0.85, arp=("ostinato", 8, "P"), theme=None, bass="pulse", drums=3, timp=True, cut=2000),
    "fields":   dict(prog=["Eb", "Fm7", "Abmaj7", "Bb"], pad=0.7, arp=("harp", 16, "P"), theme="T", bass="half", drums=2, cut=3000),
    "nature":   dict(prog=["Abmaj7", "Eb", "Bb", "Cm7"], pad=0.75, arp=("piano", 16, "I"), theme="P", bass="pulse", drums=3, cut=3400),
    "cube":     dict(prog=["Eb", "Ab", "Bb", "Cm7"], pad=0.55, arp=("pluck", 8, "R"), theme="I", bass="pulse", drums=2, cut=3000),
    "monster":  dict(prog=["Cm", "Ab", "Eb", "Bb"], pad=1.0, arp=("ostinato", 8, "P"), theme="P", bass="long", drums=4, timp=True, cut=2600),
    "secrets":  dict(prog=["Cm7", "Abmaj7", "Eb", "Bb"], pad=0.6, arp=("pluck", 16, "RI"), theme=None, bass="pulse", drums=3, cut=3600),
    "outro":    dict(prog=["Abmaj7", "Bb", "Gm7", "Cm7"], pad=0.9, arp=("piano", 8, "P"), theme="P", bass="long", drums=0, cut=2600),
    "final":    dict(prog=["Eb"], pad=1.0, arp=None, theme=None, bass="long", drums=0, cut=3000),
}

# pentatonic theme (index into E-flat major pentatonic, duration in eighths; two bars)
PENT = [0, 2, 4, 7, 9]
pent_midi = lambda p: 63 + 12 * (p // 5) + PENT[p % 5]
THEME = [(3, 2), (2, 1), (1, 1), (2, 2), (5, 2), (4, 3), (3, 1), (4, 2), (2, 2)]
TF = {
    "P": THEME,
    "R": THEME[::-1],
    "I": [(7 - p, d) for p, d in THEME],
    "RI": [(7 - p, d) for p, d in THEME][::-1],
    "T": [(p + 1, d) for p, d in THEME],
}
ARP8 = [0, 2, 4, 1, 3, 5, 4, 2]
ARP16 = [0, 2, 4, 6, 4, 2, 1, 3, 5, 3, 1, 3, 5, 6, 4, 2]


def pat(base, form, top):
    p = base if form in ("P", "T") else [top - x for x in base]
    return p[::-1] if form in ("R", "RI") else p


def chord_tones(name, lo=55, hi=86, n=7):
    r, iv = CH[name]
    pcs = sorted({(r + i) % 12 for i in iv})
    tones = [m for m in range(lo, hi) if m % 12 in pcs]
    return tones[:n]


def bass_midi(name):
    pc = BASS_PC.get(name, CH[name][0])
    m = 36 + ((pc - 0) % 12)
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
def celesta(m, length=2.4):
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 1.5), (2.0, 0.18, 0.5), (3.0, 0.06, 0.25), (4.16, 0.10, 0.18), (5.43, 0.05, 0.10), (7.1, 0.02, 0.06)]
    s = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / d) for r, a, d in parts if f * r < 19000)
    s *= np.minimum(1, t / 0.0015)
    return (s * 0.6).astype(np.float32)


@memo
def piano(m, bright, length=3.0):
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
        for det in (-0.6, 0.6):                     # two slightly detuned strings
            s += a * 0.5 * np.sin(2 * np.pi * fk * (1 + det * 0.00058) * t + k * 0.7) * env
    hammer = sosfilt(butter(2, 2500, fs=SR, output="sos"), rng.normal(0, 1, n)) * np.exp(-t / 0.004) * 0.15
    s = (s + hammer) * np.minimum(1, t / 0.003) * np.minimum(1, (length - t) / 0.05)
    return (s * 0.5).astype(np.float32)


@memo
def harp(m, length=1.6):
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
def pluck(m, length=0.55):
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
    f = 48 + 95 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) + noise(n, 3000) * np.exp(-t / 0.004) * 0.15).astype(np.float32)


def mk_rim():
    n = int(0.3 * SR); t = np.arange(n) / SR
    body = noise(n, 700, 5000) * (np.exp(-t / 0.05) + 0.0)
    tone = np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.04) * 0.6
    return ((body + tone) * 0.5).astype(np.float32)


def mk_hat(d):
    n = int((d * 7 + 0.02) * SR); t = np.arange(n) / SR
    return (noise(n, 7500) * np.exp(-t / d)).astype(np.float32)


def mk_shaker():
    n = int(0.14 * SR); t = np.arange(n) / SR
    return (noise(n, 4500, 11000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.04)).astype(np.float32)


def mk_tick(f):
    n = int(0.08 * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / 0.012) * np.minimum(1, t / 0.0005)).astype(np.float32)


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


KICK, RIM, CRASH = mk_kick(), mk_rim(), mk_crash()
CHAT, OHAT = [mk_hat(0.025) for _ in range(4)], mk_hat(0.2)
SHAKE = [mk_shaker() for _ in range(4)]
TICK_HI, TICK_LO = mk_tick(1850), mk_tick(1240)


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
    env = np.minimum(1, t / 0.45) * np.clip((length + 1.4 - t) / 1.4, 0, 1) ** 1.5
    out = np.vstack([sosfilt(hp, sosfilt(sos, L)), sosfilt(hp, sosfilt(sos, R))]) * env
    return (out * level * 0.045).astype(np.float32)


# ------------------------------------------------------------------ sequencing
def section_at(k):
    cur = SECTIONS[0]
    for s in SECTIONS:
        if s[0] <= k:
            cur = s
    return cur


DROPS = {k0 - 1 for k0, _ in SECTIONS[2:]}            # drums breathe on the beat before every change
events = []                                            # (k_beat_start, section, bar_index_in_section, chord)
for i, (k0, sid) in enumerate(SECTIONS):
    k1 = SECTIONS[i + 1][0] if i + 1 < len(SECTIONS) else NB + 4
    if sid == "final":                                 # hold the final chord until the film ends (under the end card)
        k1 = max(NB + 8, int(np.ceil((VDUR - TITLE_HIT) / BEAT)))
    prog = CFG[sid]["prog"]
    if sid == "outro":                                 # cadence into the final chord
        nbar = (k1 - k0 + 3) // 4
        prog = (CFG[sid]["prog"] * 8)[: max(0, nbar - 3)] + ["Abmaj7", "Bbsus", "Bb"]
    j = 0
    for kb in range(k0, k1, 4):
        events.append((kb, min(k1, kb + 4), sid, j, prog[j % len(prog)]))
        j += 1

theme_count = 0
for kb, ke, sid, j, ch in events:
    cfg = CFG[sid]
    t0 = bt(kb)
    nbeats = ke - kb
    length = nbeats * BEAT
    outro_build = 0.0
    if sid == "outro":
        ol = scene("outro")["lines"]
        outro_build = np.clip((t0 - ol[1]["start"] + 2) / (FINAL_HIT - ol[1]["start"] + 2), 0, 1)
    if t0 + length < 0:
        continue
    # ---- pad
    lvl = cfg["pad"] * (0.55 if sid == "intro" and t0 < 3 else 1.0)
    cut = cfg["cut"] + (1500 * outro_build if sid == "outro" else 0)
    if sid == "final":                                 # one long chord that rings on under the end card
        if j == 0:
            put(t0, pad_chord(ch, max(7.0, VDUR - t0), cut, lvl), 0, 1.0, 0.55)
        continue
    put(t0, pad_chord(ch, length, cut, lvl), 0, 1.0, 0.55)
    # ---- bass
    bm = bass_midi(ch)
    if cfg["bass"] == "long":
        put(t0, bass(bm, length + 0.1, False), 0, 0.9, 0.05)
    elif cfg["bass"] == "half":
        for h in range(0, nbeats, 2):
            put(bt(kb + h), bass(bm if h == 0 else bm + (7 if bm + 7 < 46 else -5), min(2, nbeats - h) * BEAT, False), 0, 0.85, 0.05)
    elif cfg["bass"] == "pulse":
        for e8 in range(nbeats * 2):
            if kb + e8 / 2 in DROPS:
                continue
            acc = 1.0 if e8 % 2 == 0 else 0.7
            put(bt(kb) + e8 * E8, bass(bm + (12 if e8 % 8 == 7 else 0), E8 * 0.85, True), 0, 0.75 * acc, 0.03)
    # ---- arpeggio
    if cfg["arp"]:
        inst, rate, form = cfg["arp"]
        if inst == "ostinato":
            r = bass_midi(ch) + 12
            seq = [0, 0, 7, 0, 12, 0, 7, 3 if "m" in ch else 4]
            for e8 in range(nbeats * 2):
                m = r + seq[e8 % 8]
                put(bt(kb) + e8 * E8, ostinato(m, E8 * 0.9), 0.25 * np.sin(e8), 0.30 * (1.0 if e8 % 2 == 0 else 0.75), 0.25)
        else:
            tones = chord_tones(ch, 58 if inst != "pluck" else 60, 88)
            base = ARP8 if rate == 8 else ARP16
            seq = pat(base, form, max(base))
            step = E8 if rate == 8 else S16
            for q in range(int(round(length / step))):
                tq = t0 + q * step + rng.normal(0, 0.004)
                idx = seq[q % len(seq)] % len(tones)
                m = tones[idx]
                vel = (1.0 if q % (rate // 4) == 0 else 0.72) * (0.85 + 0.15 * rng.random())
                pan = 0.45 * np.sin(q * 0.7 + kb)
                if inst == "piano":
                    put(tq, piano(m, 1 if vel > 0.9 else 0), pan, 0.20 * vel, 0.45)
                elif inst == "harp":
                    put(tq, harp(m), pan, 0.24 * vel, 0.5)
                elif inst == "pluck":
                    g = 0.16 if sid != "secrets" else 0.14
                    put(tq, pluck(m), pan, g * vel, 0.35)
                    put(tq + 3 * S16, pluck(m), -pan, g * vel * 0.3, 0.5)     # dotted-eighth echo
    # ---- clock ticks
    if cfg.get("tick"):
        for e8 in range(nbeats * 2):
            put(bt(kb) + e8 * E8, TICK_HI if e8 % 2 == 0 else TICK_LO, 0.55 if e8 % 2 else -0.55, 0.05, 0.2)
    # ---- theme (two-bar phrases, every other phrase, so it answers the voice instead of covering it)
    if cfg["theme"] and j % 4 in (1, 2) and nbeats == 4:
        if j % 4 == 1 or sid == "intro":
            form = cfg["theme"]
            pos = 0
            for p, d in TF[form]:
                tn = t0 + pos * E8 + rng.normal(0, 0.003)
                m = pent_midi(p) + 12
                put(tn, celesta(m), 0.2 * np.sin(p), 0.20 if sid != "intro" else 0.17, 0.7)
                if sid in ("monster", "outro", "nature"):
                    put(tn, piano(m - 12, 1), -0.1, 0.10, 0.5)
                pos += d
            theme_count += 1
    # ---- drums
    d = cfg["drums"]
    if sid == "outro":
        d = 2 if outro_build > 0.35 else 0
    for e16 in range(nbeats * 4):
        k = kb + e16 / 4
        if d == 0 or int(np.floor(k)) in DROPS:
            continue
        tq = bt(kb) + e16 * S16
        pos = e16 % 16
        if pos == 0 or (d >= 2 and pos == 8) or (d >= 3 and pos == 10 and j % 2):
            put(tq, KICK, 0, 0.34 if d >= 2 else 0.22, 0.05)
        if d >= 2 and pos in (4, 12):
            put(tq, RIM, 0.1, 0.13 if d < 4 else 0.18, 0.35)
        if d >= 2 and pos % 4 == 2:
            put(tq, OHAT if (d >= 3 and pos == 14) else CHAT[e16 % 4], 0.3, 0.05 if d >= 3 else 0.04, 0.1)
        if d >= 1 and pos % 2 == 0:
            put(tq, SHAKE[e16 % 4], -0.4, 0.03 * (1.0 if pos % 4 == 2 else 0.6), 0.1)
        if d >= 3 and pos % 2 == 1:
            put(tq, SHAKE[e16 % 4], -0.4, 0.012, 0.1)
    if cfg.get("timp") and j % 2 == 0:
        put(t0, mk_timp(bass_midi(ch) + 12), 0, 0.30 if sid == "monster" else 0.22, 0.5)

# ------------------------------------------------------------------ chapter changes, title hit, final hit
for k0, sid in SECTIONS[1:]:
    t = bt(k0)
    if sid == "final":
        continue
    sw = mk_swell(2.2)
    put(t - 2.2, sw, 0, 0.05, 0.5)
    put(t, CRASH, 0, 0.10 if sid != "title" else 0.16, 0.6)
    put(t, mk_timp(39), 0, 0.22 if sid in ("title", "galois", "monster") else 0.12, 0.6)
    ch = next(e[4] for e in events if e[0] == k0)
    for i, m in enumerate(chord_tones(ch, 70, 96, 6)):     # glittering celesta arpeggio into the new chapter
        put(t + i * S16 * 0.7, celesta(m), -0.6 + 0.24 * i, 0.11, 0.8)

# harp glissando into the title hit
for i, m in enumerate(chord_tones("Bbsus", 55, 91, 14)):
    put(TITLE_HIT - 1.2 + i * 1.2 / 14, harp(m), -0.7 + 0.1 * i, 0.16, 0.6)

# final chord: piano, celesta and timpani, ringing out
for m in [39, 51, 58, 63, 67, 70, 75]:
    put(FINAL_HIT, piano(m, 1, 5.0) if m > 45 else bass(m, 6.0, False), 0, 0.28 if m > 45 else 0.8, 0.6)
for i, m in enumerate([75, 79, 82, 87, 91]):
    put(FINAL_HIT + i * 0.07, celesta(m, 4.0), -0.4 + 0.2 * i, 0.12, 0.9)
put(FINAL_HIT, CRASH, 0, 0.16, 0.8)
put(FINAL_HIT, mk_timp(39), 0, 0.35, 0.6)
put(FINAL_HIT - 2.6, mk_swell(2.6), 0, 0.07, 0.6)

print(f"theme statements: {theme_count}")

# ------------------------------------------------------------------ reverb
def reverb_ir(length=3.4, pre=0.025):
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n + int(pre * SR)))
    for c in range(2):
        lo = noise(n, None, 900) * np.exp(-t / 1.05)
        mid = noise(n, 900, 4500) * np.exp(-t / 0.75)
        hi = noise(n, 4500) * np.exp(-t / 0.35)
        x = (lo + mid * 0.8 + hi * 0.45) * np.minimum(1, t / 0.02)
        for d, g in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)):
            x[int((d + 0.003 * c) * SR)] += g * 6
        ir[c, int(pre * SR):] = x
    return (ir / np.sqrt(np.sum(ir ** 2) / 2)).astype(np.float32)


IR = reverb_ir()
wet = np.vstack([oaconvolve(verb[c], IR[c])[:N] for c in range(2)]).astype(np.float32)
mix = dry + wet * 0.55
mix = sosfilt(butter(2, 32, btype="high", fs=SR, output="sos"), mix, axis=1)

# ------------------------------------------------------------------ duck under the narration
sr_n, voice = wavfile.read(os.path.join(BUILD, "narration.wav"))
voice = voice.astype(np.float32) / 32768.0
hop = SR // 100
nv = min(len(voice), N) // hop
rms = np.sqrt(np.mean(voice[: nv * hop].reshape(nv, hop) ** 2, axis=1) + 1e-12)
act = np.clip((20 * np.log10(rms) + 50) / 20, 0, 1)            # 0 below -50 dBFS, 1 above -30 dBFS
env = np.zeros(nv)
a_att, a_rel = 1 - np.exp(-1 / 6), 1 - np.exp(-1 / 45)           # ~60 ms attack, ~450 ms release
for i in range(nv):
    prev = env[i - 1] if i else 0
    env[i] = prev + (act[i] - prev) * (a_att if act[i] > prev else a_rel)
gain_db = -5.5 * env
g = np.interp(np.arange(N), np.arange(nv) * hop, 10 ** (gain_db / 20)).astype(np.float32)
mix *= g

# ------------------------------------------------------------------ master
fade_in = np.minimum(1, np.arange(N) / (1.5 * SR))
fade_out = np.clip((VDUR - 0.2 - np.arange(N) / SR) / 3.5, 0, 1)   # fade with the picture at the very end
mix *= fade_in * fade_out
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) / np.tanh(1.1) * 0.89
wavfile.write(os.path.join(BUILD, "music.wav"), SR, mix.T.astype(np.float32))
with open(os.path.join(BUILD, "music_sync.json"), "w") as f:
    json.dump({"bpm": BPM, "title_hit": TITLE_HIT, "final_hit": FINAL_HIT, "beat": BEAT,
               "changes": [[bt(k), s] for k, s in SECTIONS]}, f, indent=1)
print(f"music -> build/music.wav ({DUR:.1f}s)")
