"""Original procedural score (upbeat version), synced to build/timeline.json.

A bright D-major electronic-pop bed at ~112 BPM, generated sample by sample:
plucked 16th-note arpeggios with a dotted-eighth echo, an offbeat pulsing bass,
light drums (kick, clap, hats, shaker) whose density follows each chapter's energy,
an airy side-chained pad, glockenspiel stingers on chapter changes, a short hook
after the title, a breakdown and build in the outro, and a final hit that rings out.
The tempo is fitted so the title hit and the final hit both land on a downbeat.
The score ducks under the narration (build/narration.wav).

Output: build/music.wav (48 kHz, 16-bit stereo)
"""
import json, os, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt, lfilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SR = 48000
rng = np.random.default_rng(2026)

tl = json.load(open(os.path.join(BUILD, "timeline.json"), encoding="utf-8"))
scenes = tl["scenes"]
VDUR = tl["duration"]
DUR = VDUR + 3.0
N = int(DUR * SR)
dry = np.zeros((2, N))      # main bus
send = np.zeros((2, N))     # reverb send
padbus = np.zeros((2, N))   # pad: side-chained to the kick


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def add(buf, start, sig, pan=0.0, gain=1.0):
    """Add a mono or stereo signal at `start` seconds, constant-power pan."""
    s = int(round(start * SR))
    if s >= N or gain == 0:
        return
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.vstack([sig * np.cos(a), sig * np.sin(a)])
    if s < 0:
        sig, s = sig[:, -s:], 0
    e = min(N, s + sig.shape[1])
    buf[:, s:e] += gain * sig[:, : e - s]


def scene_at(t):
    t = min(max(t, 0.0), VDUR - 0.01)
    for sc in scenes:
        if sc["start"] - 0.01 <= t < sc["end"]:
            return sc
    return scenes[-1]


def word_time(scene_id, line_idx, word):
    sc = [s for s in scenes if s["id"] == scene_id][0]
    for w in sc["lines"][line_idx]["words"]:
        if w["w"].lower().strip(".,") == word:
            return w["t"]
    return sc["lines"][line_idx]["start"]


# ---------------------------------------------------------------- tempo grid
TITLE_HIT = word_time("intro", 2, "mathematics")
outro = next(s for s in scenes if s["id"] == "outro")   # the end card comes after it
FINAL_HIT = outro["lines"][-1]["end"] + 0.9
TARGET_BPM = 112.0
BARS = int(round((FINAL_HIT - TITLE_HIT) / (4 * 60.0 / TARGET_BPM)))
BAR = (FINAL_HIT - TITLE_HIT) / BARS
BEAT = BAR / 4
S16 = BEAT / 4
BPM = 60.0 / BEAT
grid = lambda k: TITLE_HIT + k * S16          # time of 16th-note index k (k = 0 is the title hit)
K0 = int(np.ceil(-TITLE_HIT / S16))           # first 16th at t >= 0
KF = BARS * 16                                # the final hit
B0 = K0 // 16

# ---------------------------------------------------------------- harmony (D major)
CH = {  # name: (root midi, voicing)
    "D": (38, [50, 57, 62, 66, 69]), "Dadd9": (38, [50, 57, 64, 66, 69]),
    "A": (45, [57, 61, 64, 69, 73]), "Asus4": (45, [57, 62, 64, 69, 74]),
    "Bm": (47, [59, 62, 66, 71, 74]), "Bm7": (47, [59, 62, 66, 69, 74]),
    "G": (43, [55, 59, 62, 67, 71]), "Gmaj7": (43, [55, 59, 62, 66, 71]),
    "Em7": (40, [52, 59, 62, 67, 71]), "F#m": (42, [54, 57, 61, 66, 69]),
}
PROG = {
    "intro": ["Dadd9", "Bm7", "Gmaj7", "Asus4"],
    "counting": ["D", "A", "Bm", "G"],
    "greek": ["G", "D", "A", "Bm"],
    "east": ["Bm7", "G", "D", "A"],
    "calculus": ["D", "Em7", "G", "A"],
    "euler": ["Gmaj7", "A", "F#m", "Bm7"],
    "worlds": ["Bm", "G", "Em7", "Asus4"],
    "logic": ["Bm", "G", "D", "A"],
    "frontiers": ["G", "A", "F#m", "Bm"],
    "world": ["D", "A", "Bm", "G"],
    "outro": ["G", "A", "Bm", "Gmaj7"],
}
ENERGY = {"intro": 0.62, "counting": 0.55, "greek": 0.62, "east": 0.6, "calculus": 0.72, "euler": 0.56,
          "worlds": 0.64, "logic": 0.84, "frontiers": 0.76, "world": 0.95}

bar_chord, last_sid, first_b = {}, None, 0
for b in range(B0, BARS + 4):
    sid = scene_at(TITLE_HIT + (b + 0.5) * BAR)["id"]
    if sid == "end":                                    # bars after the final hit (set to "D" below)
        sid = "outro"
    if sid != last_sid:
        last_sid, first_b = sid, b
    bar_chord[b] = PROG[sid][((b - first_b) // 2) % 4]
bar_chord[0] = bar_chord[1] = "D"                       # title
bar_chord[BARS - 2], bar_chord[BARS - 1] = "Asus4", "A"  # cadence into the final hit
for b in range(BARS, BARS + 4):
    bar_chord[b] = "D"


def energy_at(t):
    if t < TITLE_HIT:
        return 0.25
    if t >= FINAL_HIT:
        return 0.0
    sc = scene_at(t)
    if sc["id"] == "outro":
        L = sc["lines"]
        t1 = L[1]["start"] - 0.4
        if t < t1:
            return 0.36                                   # breakdown under the first outro line
        return 0.55 + 0.42 * min(1.0, (t - t1) / (FINAL_HIT - t1))   # build to the final hit
    return ENERGY[sc["id"]]


# chapter changes: crash + stinger on the first beat after each scene starts, drums breathe before it
CHANGES = []
for sc in scenes[1:]:
    if sc["id"] == "end":                               # the end card sits under the final hit's ring-out
        continue
    kc = int(np.ceil((sc["start"] - 0.15 - TITLE_HIT) / BEAT)) * 4
    CHANGES.append((kc, sc["id"]))
DROPS = set()
for kc, _ in CHANGES + [(KF, "final")]:
    DROPS.update(range(kc - 8, kc))                     # two beats of air before each change


# ---------------------------------------------------------------- instruments
def pluck(freq, vel, length=0.42, bright=1.0):
    n = int(length * SR)
    tt = np.arange(n) / SR
    sig = np.zeros(n)
    for k in range(1, 9):
        if freq * k > 16000:
            break
        tau = 0.34 / k ** (0.75 - 0.25 * bright)
        sig += (1.0 / k ** 1.15) * np.sin(2 * np.pi * freq * k * tt + 0.3 * k) * np.exp(-tt / tau)
    sig *= np.minimum(1, tt / 0.002) * np.minimum(1, (length - tt) / 0.03)
    return sig * vel


GLOCK_P = [(1.0, 1.0, 1.4), (2.76, 0.35, 0.45), (5.40, 0.16, 0.22), (8.93, 0.07, 0.12)]


def glock(freq, vel, length=2.2):
    n = int(length * SR)
    tt = np.arange(n) / SR
    sig = sum(a * np.sin(2 * np.pi * freq * p * tt) * np.exp(-tt / d) for p, a, d in GLOCK_P if freq * p < 18000)
    return sig * np.minimum(1, tt / 0.001) * vel


def bass_note(freq, length, vel):
    n = int(length * SR)
    tt = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * tt) + 0.45 * np.sin(4 * np.pi * freq * tt) + 0.18 * np.sin(6 * np.pi * freq * tt) + 0.08 * np.sin(8 * np.pi * freq * tt)
    env = (0.55 + 0.45 * np.exp(-tt / 0.07)) * np.minimum(1, tt / 0.004) * np.minimum(1, (length - tt) / 0.02)
    return np.tanh(1.4 * sig * env) * vel


TL = 2048
ph = np.arange(TL) / TL
SAW = sum(np.sin(2 * np.pi * k * ph) / k * np.exp(-(k - 1) / 6.0) for k in range(1, 20))
SAW /= np.max(np.abs(SAW))


def osc(freq, n, p0, vib=0.0):
    tt = np.arange(n) / SR
    phase = p0 + freq * tt + vib * np.sin(2 * np.pi * 0.27 * tt + p0 * 5) / (2 * np.pi * 0.27)
    return np.interp((phase % 1.0) * TL, np.arange(TL + 1), np.append(SAW, SAW[0]))


def bandnoise(n, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, rng.normal(0, 1, n))


def hipnoise(n, lo):
    sos = butter(2, lo, btype="high", fs=SR, output="sos")
    return sosfilt(sos, rng.normal(0, 1, n))


def mk_kick():
    n = int(0.32 * SR)
    tt = np.arange(n) / SR
    f = 60 + 120 * np.exp(-tt / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.085)
    click = hipnoise(n, 2500) * np.exp(-tt / 0.005) * 0.45
    return body + click


def mk_clap():
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    nz = bandnoise(n, 900, 4200)
    env = np.zeros(n)
    for d in (0.0, 0.009, 0.018):
        m = tt >= d
        env[m] += np.exp(-(tt[m] - d) / 0.006)
    m = tt >= 0.024
    env[m] += 0.9 * np.exp(-(tt[m] - 0.024) / 0.075)
    return nz * env / 3.0


def mk_hat(decay):
    n = int((decay * 7 + 0.01) * SR)
    tt = np.arange(n) / SR
    return hipnoise(n, 7000) * np.exp(-tt / decay)


def mk_shaker():
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    return bandnoise(n, 5000, 11000) * np.minimum(1, tt / 0.008) * np.exp(-tt / 0.035)


def mk_crash():
    n = int(2.6 * SR)
    tt = np.arange(n) / SR
    x = np.vstack([hipnoise(n, 4500), hipnoise(n, 4500)])
    return x * np.exp(-tt / 0.75) * np.minimum(1, tt / 0.002)


KICK = mk_kick()
CLAPS = [mk_clap() for _ in range(4)]
CHATS = [mk_hat(0.022) for _ in range(4)]
OHAT = mk_hat(0.16)
SHAKERS = [mk_shaker() for _ in range(4)]
CRASH = mk_crash()


def swell(end_t, length, level):
    """Rising filtered-noise swoosh that ends at end_t."""
    n = int(length * SR)
    u = np.linspace(0, 1, n)
    lo = np.vstack([bandnoise(n, 500, 2500), bandnoise(n, 500, 2500)])
    hi = np.vstack([bandnoise(n, 2500, 12000), bandnoise(n, 2500, 12000)])
    sig = (lo * (1 - u) + hi * u) * u ** 2.5
    add(dry, end_t - length, sig, 0, level)
    add(send, end_t - length, sig, 0, level * 0.8)


# ---------------------------------------------------------------- sequencing
ARP = [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 1, 3, 4, 3, 2, 1]
kick_times = []
echo = []           # (t, sig, pan, gain) for the dotted-eighth echo

for k in range(K0, KF):
    t = grid(k)
    b, pos = k // 16, k % 16
    e = energy_at(t + 1e-3)
    root, notes = CH[bar_chord[b]]
    hum = rng.normal(0, 0.003)
    drop = k in DROPS

    # pluck arpeggio
    tones = sorted(set(m + 12 for m in notes))
    on8 = pos % 2 == 0
    if t > 0.8 and (on8 or e >= 0.45):
        vel = (1.0 if pos % 4 == 0 else 0.8 if on8 else 0.55) * (0.75 + 0.25 * rng.random())
        if t < TITLE_HIT:
            vel *= 0.45 + 0.55 * t / TITLE_HIT
        m = tones[ARP[pos] % len(tones)]
        sig = pluck(mtof(m), vel, bright=0.5 + 0.5 * e)
        pan = 0.35 * np.sin(k * 0.9)
        g = 0.046 * (0.65 + 0.45 * e)
        add(dry, t + hum, sig, pan, g)
        add(send, t + hum, sig, pan, g * 0.5)
        echo.append((t + hum + 3 * S16, sig, -pan, g * 0.30))
        echo.append((t + hum + 6 * S16, sig, pan, g * 0.12))

    # bass
    r = root
    while r < 36: r += 12
    while r > 47: r -= 12
    if e < 0.45:
        if pos == 0 and t > 2.0:
            add(dry, t, bass_note(mtof(r), BAR * 0.96, 0.8), 0, 0.030)
    elif on8 and not (drop and pos % 4 == 0):
        off = pos % 4 == 2
        m = r + (12 if pos == 14 else 0)
        add(dry, t + hum, bass_note(mtof(m), 2 * S16 * 0.82, 1.0 if off else 0.7), 0, 0.036 * (0.7 + 0.4 * e))

    if t < TITLE_HIT or drop:
        if t > TITLE_HIT - 2 * BAR and pos % 2 == 0 and not drop:
            add(dry, t, SHAKERS[k % 4], 0.4, 0.006 * (t - (TITLE_HIT - 2 * BAR)) / (2 * BAR))
        continue

    # drums
    if e >= 0.5 and (pos in (0, 8) or (e >= 0.7 and pos in (4, 12)) or (e >= 0.9 and pos == 14 and b % 2)):
        lvl = 1.0 if pos in (0, 8) else 0.85
        add(dry, t, KICK, 0, 0.105 * lvl)
        kick_times.append(t)
    if e >= 0.5 and pos in (4, 12):
        c = CLAPS[k % 4]
        add(dry, t + hum, c, 0.05, 0.09)
        add(send, t + hum, c, 0.05, 0.05)
    if e >= 0.45:
        if pos % 4 == 2:
            if e >= 0.85 and pos == 14:
                add(dry, t, OHAT, 0.3, 0.030)
            else:
                add(dry, t + hum, CHATS[k % 4], 0.3, 0.032)
        elif e >= 0.7:
            add(dry, t + hum, CHATS[k % 4], 0.3, 0.013 if pos % 2 else 0.018)
    if e >= 0.3:
        add(dry, t + hum, SHAKERS[k % 4], -0.45, 0.012 * (1.0 if pos % 4 == 2 else 0.55))

for t, sig, pan, g in echo:
    add(dry, t, sig, pan, g)
    add(send, t, sig, pan, g * 0.8)

# outro build: a clap roll in the last bar before the final hit
for i in range(8):
    k = KF - 16 + 8 + i
    add(dry, grid(k), CLAPS[i % 4], 0.0, 0.030 + 0.006 * i)
    add(send, grid(k), CLAPS[i % 4], 0.0, 0.03)

# ---------------------------------------------------------------- pad (side-chained)
b = B0
while b <= BARS:
    name, final, span = bar_chord[b], b == BARS, 1
    while not final and b + span < BARS and b + span != 0 and bar_chord[b + span] == name:
        span += 1
    t = TITLE_HIT + b * BAR
    length = (DUR - t) if final else span * BAR
    n = int((length + 1.2) * SR)
    e = max(0.35, energy_at(max(t, 0) + 0.1))
    tt = np.arange(n) / SR
    env = np.minimum(1, tt / (0.35 if t > 1 else 2.5)) * np.clip((length + 1.2 - tt) / 1.2, 0, 1) ** 2
    if final:
        env *= np.exp(-tt / 5.0)
    for m in CH[name][1]:
        for side in (-1, 1):
            sig = osc(mtof(m) * 2 ** (side * 0.08 / 12), n, rng.random(), vib=0.5) * env
            add(padbus, t, sig, 0.6 * side, 0.0075 * (0.7 + 0.5 * e))
    b += span

# a soft D-major bed under the end card ("created by Uio and Claude"), fading in as the final hit rings away
end_sc = next((s for s in scenes if s["id"] == "end"), None)
if end_sc:
    t = end_sc["start"] - 1.5
    n = int((DUR - t) * SR)
    tt = np.arange(n) / SR
    env = np.minimum(1, tt / 2.5) ** 2
    for m in CH["D"][1]:
        for side in (-1, 1):
            sig = osc(mtof(m) * 2 ** (side * 0.08 / 12), n, rng.random(), vib=0.5) * env
            add(padbus, t, sig, 0.6 * side, 0.0075 * 1.2)

kick_imp = np.zeros(N)
for t in kick_times:
    i = int(t * SR)
    if i < N:
        kick_imp[i] = 1.0
kt = np.arange(int(0.6 * SR)) / SR
pump = 1.0 - 0.45 * np.minimum(1.0, fftconvolve(kick_imp, np.exp(-kt / 0.11))[:N])
padbus *= pump
dry += padbus
send += 0.7 * padbus

# ---------------------------------------------------------------- stingers, hits, hook
def strum(t0, chord_notes, vel, gain):
    for i, m in enumerate(chord_notes):
        s = pluck(mtof(m), vel, length=1.6, bright=1.0)
        add(dry, t0 + i * 0.018, s, -0.5 + i / max(1, len(chord_notes) - 1), gain)
        add(send, t0 + i * 0.018, s, 0, gain * 1.2)


for kc, sid in CHANGES:
    t = grid(kc)
    root, notes = CH[bar_chord[kc // 16]]
    up = sorted(set(m + 24 for m in notes))[:4]
    swell(t, 1.4, 0.016)
    add(dry, t, CRASH, 0, 0.022)
    add(send, t, CRASH, 0, 0.015)
    for i, m in enumerate(up):
        g = glock(mtof(m), 0.9 - 0.1 * i)
        add(dry, t + i * S16, g, -0.4 + 0.25 * i, 0.020)
        add(send, t + i * S16, g, 0, 0.030)

# title hit + hook
swell(TITLE_HIT, 3.2, 0.03)
add(dry, TITLE_HIT, CRASH, 0, 0.04)
add(send, TITLE_HIT, CRASH, 0, 0.03)
add(dry, TITLE_HIT, KICK, 0, 0.14)
strum(TITLE_HIT, [50, 57, 62, 66, 69, 74, 78], 1.0, 0.030)
HOOK = [(0, 81, 2), (2, 78, 2), (4, 81, 2), (6, 86, 4), (10, 85, 2), (12, 83, 2), (14, 81, 2),
        (16, 83, 2), (18, 81, 2), (20, 78, 4), (24, 76, 2), (26, 78, 2), (28, 74, 4)]
for p, m, ln in HOOK:
    t = grid(p)
    add(dry, t, glock(mtof(m), 0.85), 0.2, 0.026)
    add(send, t, glock(mtof(m), 0.85), 0.2, 0.03)
    add(dry, t, pluck(mtof(m - 12), 0.9, length=ln * S16 + 0.25), -0.2, 0.030)

# final hit, ring-out, and a short reprise of the hook
swell(FINAL_HIT, 3.0, 0.03)
add(dry, FINAL_HIT, CRASH, 0, 0.05)
add(send, FINAL_HIT, CRASH, 0, 0.04)
add(dry, FINAL_HIT, KICK, 0, 0.15)
add(dry, FINAL_HIT, bass_note(mtof(38), 4.5, 1.0) * np.exp(-np.arange(int(4.5 * SR)) / SR / 1.6), 0, 0.04)
strum(FINAL_HIT, [50, 57, 62, 66, 69, 74, 78, 81], 1.0, 0.034)
for p, m, ln in [(0, 81, 2), (2, 78, 2), (4, 81, 2), (6, 86, 10)]:
    t = FINAL_HIT + BAR + p * S16
    add(dry, t, glock(mtof(m), 0.7, 3.0), 0.15, 0.022)
    add(send, t, glock(mtof(m), 0.7, 3.0), 0.15, 0.035)

# ---------------------------------------------------------------- reverb (short, bright room-hall)
rt = 2.2
n_ir = int(rt * SR)
tt = np.arange(n_ir) / SR
ir = np.zeros((2, n_ir))
for c in range(2):
    x = rng.normal(0, 1, n_ir) * np.exp(-6.9 * tt / rt)
    dark = lfilter([0.25], [1, -0.75], x)
    w = np.clip(tt / rt, 0, 1)
    y = x * (1 - w) + dark * w * 1.6
    y[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
    ir[c] = y / np.sqrt(np.sum(y ** 2))
wet = np.vstack([fftconvolve(send[c], ir[c])[:N] for c in range(2)])
mix = dry + 0.42 * wet
mix = sosfilt(butter(2, 38, btype="high", fs=SR, output="sos"), mix, axis=1)

# ---------------------------------------------------------------- narration-aware ducking
with wave.open(os.path.join(BUILD, "narration.wav")) as w:
    nar = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
hop = 480
frames = np.sqrt(np.mean(nar[: len(nar) // hop * hop].reshape(-1, hop) ** 2, axis=1))
active = (frames > 0.01).astype(float)
envf = np.zeros_like(active)
for k in range(len(active)):
    prev = envf[k - 1] if k else 0.0
    envf[k] = prev + (0.6 if active[k] > prev else 0.04) * (active[k] - prev)
duck = np.repeat(1.0 - 0.45 * envf, hop)          # about -5 dB under speech
duck = np.pad(duck, (0, N - len(duck)), constant_values=1.0)
mix *= duck

# fades, soft clip, normalise to -1 dBFS
fi = int(0.8 * SR)
mix[:, :fi] *= np.linspace(0, 1, fi) ** 2
ts = np.arange(mix.shape[1]) / SR                     # fade out with the picture at the very end
mix *= np.clip((VDUR - 0.2 - ts) / 3.0, 0, 1) ** 2
mix = np.tanh(mix * 1.1) / 1.1
mix *= 0.89 / np.max(np.abs(mix))

pcm = (mix.T * 32767).astype(np.int16)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"music.wav {DUR:.1f}s  {BPM:.1f} BPM  {BARS} bars title->final  title hit {TITLE_HIT:.2f}s  final hit {FINAL_HIT:.2f}s  "
      f"{len(kick_times)} kicks")
