"""Narration (a neural male Mandarin voice through edge-tts), the master timeline and the subtitles.

Reads script.json and writes
  build/tts/line_XXX_<hash>.mp3 + .json   audio and word timings for every line (cached by voice, rate and text)
  build/timeline.json, web/timeline.js    scenes, lines and the time every shown character is spoken
  build/narration.wav                     48 kHz mono narration on the master timeline
  out/subtitles_zh.srt                    what is spoken: the narration, and the poem
  out/subtitles_zh_rendering.srt          the same, with the modern rendering under each line of the poem

Polyphonic and rare characters are given spoken forms through script.json's "readings": the voice reads the
substituted text, which has the same length, so every shown character keeps the time it is spoken.
In story lines a " | " splits the text into subtitle chunks; each chunk appears when its first character is spoken.
Poem lines are couplets: a short pause after the first couplet of each quatrain, a longer one after the second.
A "card" scene has no voice: it lasts "dur" seconds.
"""
import asyncio, hashlib, inspect, json, os, re, subprocess, types, wave
import numpy as np
import edge_tts.communicate as C

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
TTS_DIR = os.path.join(BUILD, "tts")
OUT = os.path.join(ROOT, "out")
SR = 48000
FPS = 30
for d in (BUILD, TTS_DIR, OUT, os.path.join(ROOT, "web")):
    os.makedirs(d, exist_ok=True)

# Ask the service for its 96 kbps stream instead of the default 48 kbps one.
_src = inspect.getsource(C).replace('"outputFormat":"audio-24khz-48kbitrate-mono-mp3"',
                                    '"outputFormat":"audio-24khz-96kbitrate-mono-mp3"')
HQ = types.ModuleType("edge_tts.communicate_hq")
HQ.__package__ = "edge_tts"
exec(compile(_src, "communicate_hq", "exec"), HQ.__dict__)

TOKEN = re.compile(r"[㐀-鿿豈-﫿]|[A-Za-z]+|[0-9]+")


async def synth(text, voice, rate, mp3_path, json_path):
    for attempt in range(6):
        try:
            comm = HQ.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            audio, words = bytearray(), []
            async for ch in comm.stream():
                if ch["type"] == "audio":
                    audio += ch["data"]
                elif ch["type"] == "WordBoundary":
                    words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
            if not audio or not words:
                raise RuntimeError("empty result")
            with open(mp3_path, "wb") as f:
                f.write(bytes(audio))
            with open(json_path, "w", encoding="utf-8") as f:
                json.dump(words, f, ensure_ascii=False)
            return
        except Exception as e:  # transient service errors
            print("  retry", attempt + 1, type(e).__name__, str(e)[:80])
            await asyncio.sleep(2 + attempt * 2)
    raise SystemExit("TTS failed for: " + text)


def decode(mp3_path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3_path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def srt_time(t):
    ms = max(0, int(round(t * 1000)))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def spoken(text, readings):
    for a, b in readings:
        assert len(a) == len(b), f"reading {a} -> {b} changes the length"
        text = text.replace(a, b)
    return text


def token_times(say, words):
    """Time at which each token (Han character, Latin word or number) of `say` is spoken.
    Returns (times, ok): ok is False if the word boundaries could not be matched one to one."""
    toks = TOKEN.findall(say)
    times, k = [], 0
    for w in words:
        wt = TOKEN.findall(w["w"])
        n = len(wt)
        for j in range(n):
            times.append(w["t"] + w["d"] * j / max(1, n))
        k += n
    if len(times) == len(toks):
        return times, True
    # fall back: spread the tokens evenly over the spoken span
    a, b = words[0]["t"], words[-1]["t"] + words[-1]["d"]
    return [a + (b - a) * i / max(1, len(toks)) for i in range(len(toks))], False


def char_times(shown, say, tt):
    """Map token times of `say` onto every character of `shown` (same length unless the line has its own `say`)."""
    if len(shown) == len(say):
        out, last, k = [], tt[0] if tt else 0.0, 0
        spans = [(m.start(), m.end()) for m in TOKEN.finditer(say)]
        res = [None] * len(shown)
        for (s, e), t in zip(spans, tt):
            for i in range(s, e):
                res[i] = t
        for i in range(len(res)):         # punctuation and spaces take the time of the character before them
            if res[i] is None:
                res[i] = last
            last = res[i]
        return res
    # a line with its own spoken text: spread the shown characters over the spoken span
    a, b = tt[0], tt[-1]
    return [a + (b - a) * i / max(1, len(shown) - 1) for i in range(len(shown))]


async def main():
    with open(os.path.join(ROOT, "script.json"), encoding="utf-8") as f:
        script = json.load(f)
    voice, readings = script["voice"], script["readings"]

    # 1. synthesize every line (cached by voice, rate and spoken text)
    jobs, n = [], 0
    for sc in script["scenes"]:
        rate = script["poem_rate"] if sc["kind"] in ("poem", "quote") else script["story_rate"]
        for ln in sc["lines"]:
            ln["_parts"] = [p.strip() for p in ln["zh"].split("|")]
            say_src = ln.get("say", ln["zh"])
            ln["_say_parts"] = [spoken(p.strip(), readings) for p in say_src.split("|")]
            assert len(ln["_say_parts"]) == len(ln["_parts"]), f"chunk count differs in {ln['zh']}"
            say = "".join(ln["_say_parts"])
            key = hashlib.sha1(f"{voice}|{rate}|{say}".encode()).hexdigest()[:10]
            ln["_mp3"] = os.path.join(TTS_DIR, f"line_{n:03d}_{key}.mp3")
            ln["_json"] = ln["_mp3"][:-4] + ".json"
            if not os.path.exists(ln["_json"]):
                jobs.append((say, rate, ln["_mp3"], ln["_json"]))
            n += 1
    print(f"{n} lines, {len(jobs)} to synthesize")
    sem = asyncio.Semaphore(4)

    async def run(job):
        async with sem:
            await synth(job[0], voice, job[1], job[2], job[3])
            print("  ok", os.path.basename(job[2]))
    await asyncio.gather(*(run(j) for j in jobs))

    # 2. lay out the master timeline
    t, clips, line_no, warn = 0.0, [], 0, []
    timeline = {"fps": FPS, "title": script["title"], "scenes": []}
    for sc in script["scenes"]:
        scene = {k: sc[k] for k in ("id", "kind", "chapter", "para", "card") if k in sc}
        scene["start"] = round(t, 3)
        scene["lines"] = []
        if sc["kind"] == "card":
            t += sc["dur"]
            scene["end"] = round(t, 3)
            timeline["scenes"].append(scene)
            continue
        t += sc["pre"]
        for i, ln in enumerate(sc["lines"]):
            with open(ln["_json"], encoding="utf-8") as f:
                words = json.load(f)
            audio = decode(ln["_mp3"])
            first, last = words[0]["t"], words[-1]["t"] + words[-1]["d"]
            clip_start = t - first
            clips.append((clip_start, audio))
            say = "".join(ln["_say_parts"])
            tt, ok = token_times(say, words)
            if not ok:
                warn.append(f"line {line_no}: word boundaries did not match ({ln['zh'][:20]}...), timing spread evenly")
            shown = "".join(ln["_parts"])
            ct = [round(clip_start + x, 3) for x in char_times(shown, say, tt)]
            end = clip_start + last
            # chunk k starts when its first character is spoken
            chunks, pos = [], 0
            for k, p in enumerate(ln["_parts"]):
                s = (t - 0.12) if k == 0 else ct[pos] - 0.10
                chunks.append({"text": p, "s": round(s, 3)})
                pos += len(p)
            for k in range(len(chunks)):
                chunks[k]["e"] = round(chunks[k + 1]["s"] if k + 1 < len(chunks) else end + 0.5, 3)
            entry = {"n": line_no, "zh": shown, "start": round(t, 3), "end": round(end, 3), "chunks": chunks}
            if sc["kind"] in ("poem", "quote") or ln.get("nosub"):
                entry["ct"] = ct            # the time of every character: these lines are written on screen as they are read
            for k in ("tr", "look", "nosub"):
                if k in ln:
                    entry[k] = ln[k]
            scene["lines"].append(entry)
            line_no += 1
            if sc["kind"] == "poem":
                gap = script["stanza_gap"] if i % 2 == 1 else script["poem_gap"]
            else:
                gap = script["gap"]
            t = end + (ln.get("gap", gap) if i < len(sc["lines"]) - 1 else 0)
        t += sc["post"]
        scene["end"] = round(t, 3)
        timeline["scenes"].append(scene)
    t = round(t * FPS) / FPS
    timeline["scenes"][-1]["end"] = t
    timeline["duration"] = t
    for w in warn:
        print("WARNING", w)
    print(f"total duration {t:.2f}s ({int(t // 60)}:{t % 60:04.1f})")

    with open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "web", "timeline.js"), "w", encoding="utf-8") as f:
        f.write("window.TIMELINE = " + json.dumps(timeline, ensure_ascii=False) + ";\n")

    # 3. narration track
    total = int((t + 1.0) * SR)
    track = np.zeros(total, dtype=np.float32)
    for start, audio in clips:
        s = int(round(start * SR))
        if s < 0:
            audio, s = audio[-s:], 0
        seg = audio[: total - s]
        track[s:s + len(seg)] += seg
    pcm = (np.clip(track, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(BUILD, "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

    # 4. subtitles
    plain, with_tr = [], []
    for sc in timeline["scenes"]:
        for ln in sc["lines"]:
            if "ct" in ln:
                s, e = ln["start"] - 0.12, ln["end"] + 0.5
                plain.append((s, e, ln["zh"]))
                with_tr.append((s, e, ln["zh"] + ("\n" + ln["tr"] if "tr" in ln else "")))
            else:
                for c in ln["chunks"]:
                    plain.append((c["s"], c["e"], c["text"]))
                    with_tr.append((c["s"], c["e"], c["text"]))
    for name, cues in (("subtitles_zh", plain), ("subtitles_zh_rendering", with_tr)):
        rows = [f"{k}\n{srt_time(s)} --> {srt_time(e)}\n{txt}\n" for k, (s, e, txt) in enumerate(cues, 1)]
        with open(os.path.join(OUT, name + ".srt"), "w", encoding="utf-8") as f:
            f.write("\n".join(rows))
    print(f"{len(plain)} subtitle cues written")


asyncio.run(main())
