"""The score: a slow, sustained bed of bowed-string harmony with a bamboo-flute voice, synthesized from nothing,
following the timeline.

    python tools/music.py   -> build/music.wav (48 kHz stereo)

* an ensemble pad (detuned, softly filtered string tones) moving through slow chord progressions in D minor,
  one progression per scene, with chords changing every 8-11 seconds; it never stops, so the film is always held;
* a darker voicing and slow drum pulses under the Li Ling chapter;
* a xiao-like flute (breathy sine with delayed vibrato and glides) singing a short phrase over each chapter card
  and the opening, where there is no voice;
* a bronze bell for the title, the word cards and the seal at the end of the letter;
* the bed swells between scenes and settles under speech, a little lower under the reading of the letter.
No plucked notes: nothing punctuates the gaps between lines or paragraphs.
Everything is deterministic: the same timeline always gives the same score.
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
rng = np.random.default_rng(2026)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)          # MIDI note -> Hz


def add(sig, t, pan=0.0, gain=1.0):
    s = int(t * SR)
    if s >= N or s + len(sig) <= 0:
        return
    if s < 0:
        sig, s = sig[-s:], 0
    sig = (sig[: N - s] * gain).astype(np.float32)
    L[s:s + len(sig)] += sig * np.float32(np.cos((pan + 1) * np.pi / 4))
    R[s:s + len(sig)] += sig * np.float32(np.sin((pan + 1) * np.pi / 4))


# ------------------------------------------------------------------ string ensemble tones, one long take per pitch
TONE_LEN = 16.0
_tones = {}


def tone(m):
    """A sustained ensemble tone: three detuned bowed voices, band-limited saw partials, slow vibrato."""
    if m in _tones:
        return _tones[m]
    n = int(TONE_LEN * SR)
    t = np.arange(n) / SR
    f0 = hz(m)
    out = np.zeros(n)
    for v, det in enumerate((-0.07, 0.0, 0.08)):
        vib = 0.0035 * np.sin(2 * np.pi * (4.6 + v * 0.35) * t + v * 2.1)
        ph = 2 * np.pi * np.cumsum(f0 * 2 ** (det / 12) * (1 + vib)) / SR
        nh = max(1, min(10, int(5200 / f0)))
        for h in range(1, nh + 1):
            out += np.sin(h * ph + rng.uniform(0, 6.28)) * (1.0 / h) * np.exp(-h * 0.16)
    out = lfilter(*butter(2, 2600 / (SR / 2)), out)
    out = (out / (np.abs(out).max() + 1e-9)).astype(np.float32)
    _tones[m] = out
    return out


def pad_note(m, dur, att=2.2, rel=3.0):
    src = tone(m)
    n = int((dur + rel) * SR)
    if n < len(src) - SR // 5:
        off = int(rng.uniform(0, (len(src) - n) / SR - 0.1) * SR)
        seg = src[off:off + n]
    else:
        seg = np.resize(src, n)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1, t / att) ** 1.5 * np.where(t > dur, np.exp(-(t - dur) / (rel * 0.35)), 1.0)
    swell = 0.85 + 0.15 * np.sin(np.pi * np.minimum(1, t / max(dur, 0.1)))
    return seg * env * swell


# D minor: chords as MIDI notes (bass, then upper voices)
CH = {
    "Dm": (38, [57, 62, 65, 69]), "Dm9": (38, [57, 64, 65, 69]), "Bb": (34, [58, 62, 65, 70]),
    "F": (41, [57, 60, 65, 69]), "C": (36, [55, 60, 64, 67]), "Gm": (43, [58, 62, 67, 70]),
    "Asus": (45, [57, 62, 64, 69]), "Gm/Bb": (34, [55, 62, 67, 70]),
    "Dsus": (38, [57, 62, 64, 69]), "Fmaj7": (41, [57, 60, 64, 69]),
}
PROG = {
    "open":   ["Dm", "Bb", "Gm", "Asus"],
    "hook":   ["Dm", "Bb", "F", "C", "Dm", "Gm", "Asus", "Dm"],
    "c1":     ["F", "C", "Dm", "Bb", "F", "Gm", "C", "Fmaj7"],
    "c2":     ["Dm", "Dm", "Bb", "Asus", "Gm", "Dm", "Bb", "Asus"],
    "c3":     ["Dm9", "Bb", "Gm", "Dm", "Bb", "F", "Gm", "Asus"],
    "c4":     ["Gm", "Dm", "Bb", "Asus", "Gm", "Dm", "Gm/Bb", "Asus"],
    "c5":     ["Dm", "F", "C", "Gm", "Bb", "F", "C", "Dsus"],
    "letter": ["Dm", "Bb", "F", "C", "Gm", "Dm", "Bb", "Asus", "Dm", "F", "Gm", "Asus"],
    "coda":   ["Bb", "F", "Gm", "Dm", "Bb", "C", "Dsus", "Dm"],
    "end":    ["Bb", "F", "Dsus", "Dm"],
}


def harmony(t0, t1, prog, length, dark=False, gain=1.0):
    """Lay chords from t0 to t1, each `length` seconds, overlapping by their releases."""
    t, k = t0, 0
    while t < t1 - 1.0:
        d = min(length, t1 - t)
        if t1 - (t + d) < 3.0:             # no stub chord at the end
            d = t1 - t
        bass, upper = CH[prog[k % len(prog)]]
        add(pad_note(bass, d + 0.6), t, pan=0.0, gain=0.55 * gain)
        add(pad_note(bass + 12, d + 0.6), t, pan=-0.1, gain=0.22 * gain)
        for j, m in enumerate(upper):
            mm = m - 12 if dark and j >= 2 else m
            add(pad_note(mm, d + 0.6, att=2.6), t + 0.05 * j, pan=(-0.5 + j / 3) * 0.8, gain=0.20 * gain)
        t += d
        k += 1


# ------------------------------------------------------------------ the xiao (vertical bamboo flute)
def xiao(notes, t0, gain=1.0, pan=0.15):
    """A phrase of (midi, seconds) pairs; glides between notes, breath noise, vibrato that blooms late in each note."""
    total = sum(d for _, d in notes) + 1.6
    n = int(total * SR)
    f = np.zeros(n)
    amp = np.zeros(n)
    s, prev = 0, None
    for m, d in notes:
        e = min(n, s + int(d * SR))
        tt = np.arange(e - s) / SR
        target = hz(m)
        if prev is None:
            fr = np.full(e - s, target)
        else:
            g = np.minimum(1, tt / 0.12)
            fr = prev + (target - prev) * (g * g * (3 - 2 * g))
        vib = 1 + 0.006 * np.sin(2 * np.pi * 5.0 * tt) * np.clip((tt - 0.45) / 0.6, 0, 1)
        f[s:e] = fr * vib
        amp[s:e] = 0.75 + 0.25 * np.clip(tt / max(d, 0.1), 0, 1)
        prev, s = target, e
    f[s:] = prev
    amp[s:] = 0
    amp = lfilter([1 - 0.9993], [1, -0.9993], amp)            # soft attacks and a breathed release
    amp /= amp.max() + 1e-9
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) + 0.18 * np.sin(2 * ph + 0.4) + 0.06 * np.sin(3 * ph + 1.0)
    br = lfilter(*butter(2, [1500 / (SR / 2), 6000 / (SR / 2)], btype="band"), rng.normal(0, 1, n))
    sig = (body * 0.9 + br * 0.12) * amp
    add(sig.astype(np.float32), t0, pan=pan, gain=0.30 * gain)


PHRASES = [   # D minor pentatonic (D F G A C), the flute above the pad
    [(74, 1.4), (77, 0.8), (76, 0.5), (74, 2.4)],
    [(69, 1.0), (72, 0.7), (74, 1.8), (72, 0.6), (69, 2.2)],
    [(81, 1.6), (79, 0.6), (77, 0.6), (74, 2.6)],
    [(72, 0.9), (74, 0.9), (77, 1.4), (76, 0.5), (74, 2.4)],
    [(77, 1.2), (79, 0.6), (81, 1.8), (79, 0.6), (77, 0.7), (74, 2.8)],
]


# ------------------------------------------------------------------ bell and drum
def bell(freq, dur=7.0):
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 1.0), (2.0, 0.55, 0.8), (2.76, 0.35, 0.55), (5.4, 0.18, 0.35), (0.5, 0.4, 1.4)]
    sig = sum(a * np.sin(2 * np.pi * freq * r * t + rng.uniform(0, 6)) * np.exp(-t / (dur * d * 0.28)) for r, a, d in parts)
    return sig * np.minimum(1, t / 0.004) * 0.22


def drum(dur=2.2):
    t = np.arange(int(dur * SR)) / SR
    f = 52 + 40 * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55)
    skin = lfilter(*butter(2, 400 / (SR / 2)), rng.normal(0, 1, len(t))) * np.exp(-t / 0.08) * 0.6
    return (body + skin) * 0.5


# ------------------------------------------------------------------ lay out the score along the timeline
scenes = tl["scenes"]
letter = [s for s in scenes if s["kind"] == "letter"]
L0, L1 = letter[0]["start"], letter[-1]["end"]
level = np.zeros(N, np.float32)          # how loud the bed may be at each moment (before smoothing)


def set_level(a, b, v):
    level[int(max(0, a) * SR):int(min(DUR, b) * SR)] = v


for i, sc in enumerate(scenes):
    if sc["kind"] == "letter":
        continue
    nxt = scenes[i + 1]["start"] if i + 1 < len(scenes) else DUR
    harmony(sc["start"], nxt + 1.0, PROG.get(sc["id"], PROG["hook"]), 9.0 if sc["kind"] == "story" else 8.0,
            dark=(sc["id"] == "c2"))
    set_level(sc["start"], nxt, 0.85 if sc["kind"] == "story" else 1.0)
harmony(L0, L1 + 0.5, PROG["letter"], 11.0, gain=0.95)
set_level(L0, L1, 0.62)

phr = 0
for sc in scenes:
    first = sc["lines"][0]["start"] if sc["lines"] else sc["end"]
    if first - sc["start"] > 1.8 or sc["kind"] == "quote":          # a card or opening with no voice yet
        set_level(sc["start"], first - 0.2, 1.35)
        xiao(PHRASES[phr % len(PHRASES)], sc["start"] + 0.35, gain=1.0 if sc["kind"] != "letter" else 0.8)
        phr += 1
    if sc["id"] == "c2":                      # slow drums under the battle
        t0 = sc["lines"][0]["start"]
        t = t0
        while t < min(sc["end"], t0 + 60):
            add(drum(), t, gain=0.55)
            t += 2.6
    for ln in sc["lines"]:
        sh = ln.get("shot") or {}
        if sh.get("card") == "title":
            add(bell(hz(50), 9), ln["start"] + 0.1, gain=1.0)
            add(bell(hz(57), 7), ln["start"] + 1.6, pan=0.3, gain=0.5)
        if sh.get("card") == "word":
            add(bell(hz(38), 8), ln["start"] + 0.9, gain=0.9)
    if sc["kind"] == "story":                 # room for the music to breathe after each scene
        set_level(sc["lines"][-1]["end"] + 0.3, sc["end"] + 0.4, 1.2)
add(bell(hz(50), 10), letter[-1]["lines"][-1]["end"] + 1.3, gain=1.0)           # the seal
set_level(letter[-1]["lines"][-1]["end"] + 0.8, L1 + 2.0, 1.3)
set_level(scenes[-1]["start"], DUR, 1.3)

# smooth the level over two seconds so it glides
cs = np.concatenate([[0.0], np.cumsum(level, dtype=np.float64)])
idx = np.arange(N)
lo, hi = np.clip(idx - SR, 0, N), np.clip(idx + SR, 0, N)
level = ((cs[hi] - cs[lo]) / np.maximum(1, hi - lo)).astype(np.float32)
del cs, idx, lo, hi


def ir(seed):     # a hall: decaying filtered noise, different in each ear
    r = np.random.default_rng(seed)
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    x = lfilter(*butter(1, 5000 / (SR / 2)), r.normal(0, 1, n) * np.exp(-t / 0.75))
    x[: int(0.018 * SR)] = 0
    return (x / np.sqrt((x ** 2).sum())).astype(np.float32)


wetL, wetR = oaconvolve(L, ir(1))[:N], oaconvolve(R, ir(2))[:N]
L, R = (L * 0.72 + wetL * 0.55) * level, (R * 0.72 + wetR * 0.55) * level

t = np.arange(N, dtype=np.float32) / SR
fade = np.minimum(1, np.minimum(t / 2.0, (DUR - t) / 3.0)).clip(0, 1)
mix = np.stack([L * fade, R * fade], axis=1)
mix /= max(1e-9, np.abs(mix).max()) / 0.8
pcm = (mix * 32767).astype("<i2")
with wave.open(os.path.join(ROOT, "build", "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"music: {DUR:.1f} s -> build/music.wav")
