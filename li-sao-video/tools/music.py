"""The score, synthesized from nothing and laid along the timeline: an instrumentarium after the music of Chu.

    python tools/music.py   -> build/music.wav (48 kHz stereo)

* a sheng-like reed pad (the mouth organ: many reeds, bright even and odd partials, a slow breathing swell) holding
  pentatonic chords on E (羽 mode) through the story and the poem, turning to G (宫 mode) for the journeys through
  the sky, and darkening to a low drone for the last chapter and the water;
* bronze chime bells (编钟), each with its two strike tones a third apart and inharmonic partials, struck for the title
  and every chapter card, and once at the very end;
* a xun (the clay vessel flute: dark, almost pure tone with breath) singing a short phrase over each card, the opening
  and the coda, where nobody speaks;
* slow, deep drums (建鼓) under the departure with eight dragons.
The pad never stops; it settles under the voice, lower under the poem, and swells between chapters.
No plucked or struck notes fall between lines. The same timeline always gives the same score.
"""
import json, os, wave
import numpy as np
from scipy.signal import lfilter, oaconvolve, butter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
tl = json.load(open(os.path.join(ROOT, "build", "timeline.json"), encoding="utf-8"))
DUR = tl["duration"] + 1.0
N = int(DUR * SR)
L, R = np.zeros(N, np.float32), np.zeros(N, np.float32)
rng = np.random.default_rng(278)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t, pan=0.0, gain=1.0):
    s = int(t * SR)
    if s >= N or s + len(sig) <= 0:
        return
    if s < 0:
        sig, s = sig[-s:], 0
    sig = (sig[: N - s] * gain).astype(np.float32)
    L[s:s + len(sig)] += sig * np.float32(np.cos((pan + 1) * np.pi / 4))
    R[s:s + len(sig)] += sig * np.float32(np.sin((pan + 1) * np.pi / 4))


# ------------------------------------------------------------------ the sheng: a reed tone, one long take per pitch
TONE_LEN = 16.0
_tones = {}


def reed(m):
    if m in _tones:
        return _tones[m]
    n = int(TONE_LEN * SR)
    t = np.arange(n) / SR
    f0 = hz(m)
    out = np.zeros(n)
    for v, det in enumerate((-0.05, 0.0, 0.06)):          # three reeds per pipe, beating slowly
        ph = 2 * np.pi * np.cumsum(np.full(n, f0 * 2 ** (det / 12)) * (1 + 0.0015 * np.sin(2 * np.pi * (0.7 + v * 0.2) * t))) / SR
        nh = max(1, min(14, int(6000 / f0)))
        for h in range(1, nh + 1):
            a = (1.0 / h ** 0.9) * (0.55 if h % 2 == 0 else 1.0)
            out += a * np.sin(h * ph + rng.uniform(0, 6.28))
    out = lfilter(*butter(2, 3200 / (SR / 2)), out)
    out = (out / (np.abs(out).max() + 1e-9)).astype(np.float32)
    _tones[m] = out
    return out


def pad_note(m, dur, att=2.6, rel=3.2):
    src = reed(m)
    n = int((dur + rel) * SR)
    if n < len(src) - SR // 5:
        off = int(rng.uniform(0, (len(src) - n) / SR - 0.1) * SR)
        seg = src[off:off + n]
    else:
        seg = np.resize(src, n)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1, t / att) ** 1.6 * np.where(t > dur, np.exp(-(t - dur) / (rel * 0.35)), 1.0)
    breath = 0.82 + 0.18 * np.sin(np.pi * np.minimum(1, t / max(dur, 0.1)))
    return seg * env * breath


# pentatonic chords on E G A B D, as MIDI notes: (bass, upper voices)
CH = {
    "E": (40, [52, 59, 62, 67]), "Esus": (40, [57, 59, 64, 69]), "A": (45, [57, 62, 64, 69]),
    "G": (43, [55, 59, 62, 67]), "D": (38, [57, 62, 67, 69]), "C": (36, [55, 60, 64, 67]),
    "Em9": (40, [55, 59, 62, 66]), "Gadd": (43, [57, 59, 62, 67]), "Elow": (28, [40, 47, 52, 55]),
}
PROG = {
    "story": ["E", "A", "G", "D", "E", "C", "G", "Esus"],
    "poem": ["E", "G", "A", "E", "D", "G", "Esus", "E", "C", "G", "A", "Em9"],
    "sky": ["G", "D", "Gadd", "A", "G", "C", "D", "G"],
    "dark": ["E", "C", "Esus", "E", "A", "C", "Esus", "Elow"],
    "end": ["G", "D", "Esus", "E"],
}
SKY = {"p8", "p12", "title"}
DARK = {"p7", "p13", "pengxian"}


def harmony(t0, t1, prog, length, gain=1.0):
    t, k = t0, 0
    while t < t1 - 1.0:
        d = min(length, t1 - t)
        if t1 - (t + d) < 3.0:
            d = t1 - t
        bass, upper = CH[prog[k % len(prog)]]
        add(pad_note(bass, d + 0.6), t, pan=0.0, gain=0.5 * gain)
        add(pad_note(bass + 12, d + 0.6), t, pan=0.1, gain=0.2 * gain)
        for j, m in enumerate(upper):
            add(pad_note(m, d + 0.6, att=3.0), t + 0.07 * j, pan=(-0.6 + j * 0.4) * 0.8, gain=0.15 * gain)
        t += d
        k += 1


# ------------------------------------------------------------------ the bianzhong: a bronze chime bell
def bell(m, dur=7.0):
    f = hz(m)
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 1.0), (1.19, 0.55, 0.9), (2.0, 0.35, 0.55), (2.76, 0.28, 0.35), (3.9, 0.16, 0.22), (5.4, 0.09, 0.14), (0.5, 0.3, 1.3)]
    sig = sum(a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6)) * np.exp(-t / (dur * d * 0.3)) for r, a, d in parts)
    strike = lfilter(*butter(2, [1800 / (SR / 2), 7000 / (SR / 2)], btype="band"), rng.normal(0, 1, len(t))) * np.exp(-t / 0.012) * 0.3
    return (sig * np.minimum(1, t / 0.003) + strike) * 0.2


# ------------------------------------------------------------------ the xun: a clay flute, dark and breathy
def xun(notes, t0, gain=1.0, pan=-0.15):
    total = sum(d for _, d in notes) + 1.8
    n = int(total * SR)
    f, amp = np.zeros(n), np.zeros(n)
    s, prev = 0, None
    for m, d in notes:
        e = min(n, s + int(d * SR))
        tt = np.arange(e - s) / SR
        target = hz(m)
        if prev is None:
            fr = np.full(e - s, target)
        else:
            g = np.minimum(1, tt / 0.16)
            fr = prev + (target - prev) * (g * g * (3 - 2 * g))
        vib = 1 + 0.005 * np.sin(2 * np.pi * 4.6 * tt) * np.clip((tt - 0.5) / 0.7, 0, 1)
        f[s:e] = fr * vib
        amp[s:e] = 0.8 + 0.2 * np.clip(tt / max(d, 0.1), 0, 1)
        prev, s = target, e
    f[s:] = prev
    amp = lfilter([1 - 0.9994], [1, -0.9994], amp)
    amp /= amp.max() + 1e-9
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) + 0.08 * np.sin(2 * ph + 0.3) + 0.12 * np.sin(3 * ph + 1.1)
    br = lfilter(*butter(2, [700 / (SR / 2), 3500 / (SR / 2)], btype="band"), rng.normal(0, 1, n))
    add(((body * 0.9 + br * 0.16) * amp).astype(np.float32), t0, pan=pan, gain=0.34 * gain)


PHRASES = [   # E minor pentatonic (E G A B D), low and slow
    [(64, 1.6), (67, 0.8), (69, 0.6), (67, 2.6)],
    [(59, 1.1), (62, 0.8), (64, 1.8), (62, 0.6), (59, 2.4)],
    [(71, 1.5), (69, 0.7), (67, 0.7), (64, 2.8)],
    [(62, 1.0), (64, 1.0), (67, 1.4), (69, 0.6), (64, 2.6)],
    [(67, 1.2), (69, 0.6), (71, 1.8), (69, 0.6), (67, 0.7), (64, 3.0)],
]


def drum(dur=2.6):
    t = np.arange(int(dur * SR)) / SR
    f = 46 + 34 * np.exp(-t / 0.06)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7)
    skin = lfilter(*butter(2, 380 / (SR / 2)), rng.normal(0, 1, len(t))) * np.exp(-t / 0.09) * 0.6
    return (body + skin) * 0.5


# ------------------------------------------------------------------ lay out the score
scenes = tl["scenes"]
level = np.zeros(N, np.float32)


def set_level(a, b, v):
    level[int(max(0, a) * SR):int(min(DUR, b) * SR)] = v


for i, sc in enumerate(scenes):
    nxt = scenes[i + 1]["start"] if i + 1 < len(scenes) else DUR
    sid = sc["id"]
    prog = PROG["sky"] if sid in SKY else PROG["dark"] if sid in DARK else PROG["end"] if sid in ("coda", "end") \
        else PROG["poem"] if sc["kind"] == "poem" else PROG["story"]
    harmony(sc["start"], nxt + 1.0, prog, 10.0 if sc["kind"] == "poem" else 9.0, gain=0.9 if sc["kind"] == "poem" else 1.0)
    set_level(sc["start"], nxt, 0.62 if sc["kind"] == "poem" else 0.85)

phr = 0
for sc in scenes:
    lines = sc["lines"]
    first = lines[0]["start"] if lines else sc["end"]
    if sc["kind"] == "card":                                  # the title
        add(bell(52, 9), sc["start"] + 0.5, gain=1.0)
        add(bell(59, 8), sc["start"] + 2.2, pan=0.3, gain=0.6)
        add(bell(64, 8), sc["start"] + 3.0, pan=-0.3, gain=0.45)
        xun(PHRASES[0], sc["start"] + 1.0)
        set_level(sc["start"], sc["end"], 1.3)
        continue
    if "chapter" in sc:                                       # every chapter card: a bell, the xun
        add(bell(52 if sc["kind"] == "poem" else 47, 8), sc["start"] + 0.35, gain=0.95)
        add(bell(59 if sc["kind"] == "poem" else 54, 6), sc["start"] + 0.95, pan=0.25, gain=0.4)
        xun(PHRASES[phr % len(PHRASES)][:3], sc["start"] + 0.6, gain=0.85)
        phr += 1
        set_level(sc["start"], first - 0.3, 1.3)
    if sc["kind"] == "quote":                                 # the opening and the coda
        xun(PHRASES[(phr + 2) % len(PHRASES)], sc["start"] + 0.2, gain=0.9)
        set_level(sc["start"], first, 1.2)
        set_level(lines[-1]["end"] + 0.3, sc["end"], 1.25)
    if sc["id"] == "p12":                                     # the departure: slow drums under the procession
        t = lines[2]["start"]
        while t < lines[15]["end"]:
            add(drum(), t, gain=0.5)
            t += 2.4
    if sc["kind"] in ("story", "poem"):
        set_level(lines[-1]["end"] + 0.4, sc["end"] + 0.3, 1.15)
end = scenes[-1]
add(bell(52, 10), end["lines"][0]["end"] + 1.0, gain=1.0)
add(bell(64, 9), end["lines"][0]["end"] + 1.6, pan=0.3, gain=0.5)
set_level(end["start"], DUR, 1.3)

cs = np.concatenate([[0.0], np.cumsum(level, dtype=np.float64)])     # glide the level over two seconds
idx = np.arange(N)
lo, hi = np.clip(idx - SR, 0, N), np.clip(idx + SR, 0, N)
level = ((cs[hi] - cs[lo]) / np.maximum(1, hi - lo)).astype(np.float32)
del cs, idx, lo, hi


def ir(seed):     # a stone hall
    r = np.random.default_rng(seed)
    n = int(3.6 * SR)
    t = np.arange(n) / SR
    x = lfilter(*butter(1, 4500 / (SR / 2)), r.normal(0, 1, n) * np.exp(-t / 0.85))
    x[: int(0.022 * SR)] = 0
    return (x / np.sqrt((x ** 2).sum())).astype(np.float32)


wetL, wetR = oaconvolve(L, ir(1))[:N], oaconvolve(R, ir(2))[:N]
L, R = (L * 0.7 + wetL * 0.6) * level, (R * 0.7 + wetR * 0.6) * level
t = np.arange(N, dtype=np.float32) / SR
fade = np.minimum(1, np.minimum(t / 2.0, (DUR - t) / 3.0)).clip(0, 1)
mix = np.stack([L * fade, R * fade], axis=1)
mix /= max(1e-9, np.abs(mix).max()) / 0.8
with wave.open(os.path.join(ROOT, "build", "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print(f"music: {DUR:.1f} s -> build/music.wav")
