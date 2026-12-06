"""Narration (neural male voice via edge-tts), master timeline and bilingual subtitles.

This film is narrated by Andrew (en-US-AndrewMultilingualNeural), pinned in script.json at Uio's request:
an exception to the house default of a female voice, kept on every rebuild. tools/check_script.py runs
first and refuses any other voice.

Reads script.json and writes:
  build/tts/line_XX_<hash>.mp3 + .json   per-line audio + word timings (cached by text hash)
  build/timeline.json, web/timeline.js   scene / line / chunk / word timings that drive picture and music
  build/narration.wav                    48 kHz mono narration on the master timeline
  out/subtitles_en.srt, out/subtitles_zh.srt, out/subtitles_bilingual.srt

A " | " inside a line's `en` / `zh` / `say` text splits it into subtitle chunks that are
shown one after another, each starting when its first word is spoken. Absolute-value bars are
therefore written "∣" (U+2223) in the script and shown as "|" in the subtitles.
"""
import asyncio, hashlib, inspect, json, os, re, subprocess, sys, types, wave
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


norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
split = lambda s: [p.strip() for p in s.split("|")]


def chunk_word_index(say_parts, words):
    """Index into `words` (spoken word boundaries) where each say-chunk begins."""
    idx, expected, prev = [0], 0, 0
    spoken = [norm(w["w"]) for w in words]
    for k in range(1, len(say_parts)):
        expected += len([t for t in say_parts[k - 1].split() if norm(t)])
        first = next((norm(t) for t in say_parts[k].split() if norm(t)), "")
        cands = [j for j, s in enumerate(spoken) if j > prev and s and (s == first or s.startswith(first) or first.startswith(s))]
        j = min(cands, key=lambda j: abs(j - expected)) if cands else min(max(prev + 1, expected), len(words) - 1)
        idx.append(j)
        prev = j
    return idx


async def main():
    if subprocess.run([sys.executable, os.path.join(ROOT, "tools", "check_script.py")]).returncode:
        raise SystemExit("script.json failed tools/check_script.py; nothing was narrated")
    with open(os.path.join(ROOT, "script.json"), encoding="utf-8") as f:
        script = json.load(f)
    voice, rate, gap = script["voice"], script["rate"], script["gap"]

    # 1. synthesize every line (cached by voice, rate and spoken text)
    jobs, n = [], 0
    for sc in script["scenes"]:
        for ln in sc["lines"]:
            ln["_say_parts"] = split(ln.get("say", ln["en"]))
            say = " ".join(ln["_say_parts"])
            key = hashlib.sha1(f"{voice}|{rate}|{say}".encode()).hexdigest()[:10]
            ln["_mp3"] = os.path.join(TTS_DIR, f"line_{n:02d}_{key}.mp3")
            ln["_json"] = ln["_mp3"][:-4] + ".json"
            if not os.path.exists(ln["_json"]):
                jobs.append((say, ln["_mp3"], ln["_json"]))
            n += 1
    print(f"{n} lines, {len(jobs)} to synthesize")
    sem = asyncio.Semaphore(4)

    async def run(job):
        async with sem:
            await synth(job[0], voice, rate, job[1], job[2])
            print("  ok", os.path.basename(job[1]))
    await asyncio.gather(*(run(j) for j in jobs))

    # 2. lay out the master timeline
    t, clips, line_no = 0.0, [], 0
    timeline = {"fps": FPS, "title": script["title"], "scenes": []}
    for sc in script["scenes"]:
        scene = {"id": sc["id"], "start": round(t, 3), "lines": []}
        if "chapter" in sc:
            scene["chapter"] = sc["chapter"]
        t += sc["pre"]
        for i, ln in enumerate(sc["lines"]):
            with open(ln["_json"], encoding="utf-8") as f:
                words = json.load(f)
            audio = decode(ln["_mp3"])
            first, last = words[0]["t"], words[-1]["t"] + words[-1]["d"]
            clip_start = t - first
            clips.append((clip_start, audio))
            W = [{"w": w["w"], "t": round(clip_start + w["t"], 3)} for w in words]
            # "|" separates chunks, so the script writes absolute-value bars as "∣" (U+2223); show them as "|"
            en_parts, zh_parts = [p.replace("∣", "|") for p in split(ln["en"])], [p.replace("∣", "|") for p in split(ln["zh"])]
            assert len(en_parts) == len(zh_parts) == len(ln["_say_parts"]), f"chunk mismatch in line {line_no}"
            starts = [W[j]["t"] for j in chunk_word_index(ln["_say_parts"], words)]
            end = clip_start + last
            chunks = []
            for k in range(len(en_parts)):
                s = (t - 0.12) if k == 0 else starts[k] - 0.10
                e = (starts[k + 1] - 0.10) if k + 1 < len(en_parts) else end + 0.45
                chunks.append({"en": en_parts[k], "zh": zh_parts[k], "s": round(s, 3), "e": round(e, 3)})
            entry = {"n": line_no, "en": " ".join(en_parts), "zh": "".join(zh_parts),
                     "start": round(t, 3), "end": round(end, 3), "words": W, "chunks": chunks}
            if "tag" in ln:
                entry["tag"] = ln["tag"]
            scene["lines"].append(entry)
            line_no += 1
            t = end + (ln.get("gap", gap) if i < len(sc["lines"]) - 1 else 0)
        t += sc["post"]
        scene["end"] = round(t, 3)
        timeline["scenes"].append(scene)
    t = round(t * FPS) / FPS
    timeline["scenes"][-1]["end"] = t
    timeline["duration"] = t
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

    # 4. subtitles: one cue per chunk
    cues = [c for sc in timeline["scenes"] for ln in sc["lines"] for c in ln["chunks"]]
    for name, fmt in (("en", lambda c: c["en"]), ("zh", lambda c: c["zh"]),
                      ("bilingual", lambda c: c["en"] + "\n" + c["zh"])):
        rows = [f"{k}\n{srt_time(c['s'])} --> {srt_time(c['e'])}\n{fmt(c)}\n" for k, c in enumerate(cues, 1)]
        with open(os.path.join(OUT, f"subtitles_{name}.srt"), "w", encoding="utf-8") as f:
            f.write("\n".join(rows))
    print(f"{len(cues)} subtitle cues written")


asyncio.run(main())
