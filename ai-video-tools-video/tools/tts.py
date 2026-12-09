"""Generate narration with a neural female voice (edge-tts), with word timings.

Outputs:
  build/tts/line_XX.mp3 + .json  (cached by text hash)
  build/timeline.json, web/timeline.js
  build/narration.wav            (48 kHz mono, placed on the master timeline)
  out/subtitles_en.srt, out/subtitles_zh.srt, out/subtitles_bilingual.srt
"""
import asyncio, hashlib, json, os, re, subprocess, sys, types, inspect, wave
import numpy as np
import edge_tts.communicate as C

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
TTS_DIR = os.path.join(BUILD, "tts")
OUT = os.path.join(ROOT, "out")
SR = 48000
for d in (BUILD, TTS_DIR, OUT, os.path.join(ROOT, "web")):
    os.makedirs(d, exist_ok=True)

# Patch edge-tts to request the higher-bitrate 96 kbps stream (verified accepted by the service).
_src = inspect.getsource(C).replace('"outputFormat":"audio-24khz-48kbitrate-mono-mp3"',
                                    '"outputFormat":"audio-24khz-96kbitrate-mono-mp3"')
HQ = types.ModuleType("edge_tts.communicate_hq")
HQ.__package__ = "edge_tts"
exec(compile(_src, "communicate_hq", "exec"), HQ.__dict__)


async def synth(text, voice, rate, mp3_path, json_path):
    for attempt in range(5):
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
            open(mp3_path, "wb").write(bytes(audio))
            json.dump(words, open(json_path, "w", encoding="utf-8"), ensure_ascii=False)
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
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def split_caption(s):
    return [part.strip() for part in s.split("|") if part.strip()]


def norm_word(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def chunk_word_indices(parts, words):
    """Align each authored English phrase boundary to edge-tts word timings."""
    indices, expected, previous = [0], 0, 0
    spoken = [norm_word(w["w"]) for w in words]
    for part in parts[1:]:
        expected += sum(bool(norm_word(token)) for token in parts[len(indices) - 1].split())
        first = next((norm_word(token) for token in part.split() if norm_word(token)), "")
        candidates = [j for j, value in enumerate(spoken) if j > previous and value and
                      (value == first or value.startswith(first) or first.startswith(value))]
        j = min(candidates, key=lambda k: abs(k - expected)) if candidates else min(max(previous + 1, expected), len(words) - 1)
        indices.append(j)
        previous = j
    return indices


async def main():
    script = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
    voice, rate, gap = script["voice"], script["rate"], script["gap"]

    # 1. synthesize every line (cached)
    idx = 0
    jobs = []
    for sc in script["scenes"]:
        for ln in sc["lines"]:
            raw_say = ln.get("say")
            say_parts = ([part.strip() for part in raw_say] if isinstance(raw_say, list)
                         else split_caption(raw_say if raw_say is not None else ln["en"]))
            say = " ".join(say_parts)
            ln["_say_parts"] = say_parts
            key = hashlib.sha1(f"{voice}|{rate}|{say}".encode()).hexdigest()[:10]
            ln["_mp3"] = os.path.join(TTS_DIR, f"line_{idx:02d}_{key}.mp3")
            ln["_json"] = ln["_mp3"][:-4] + ".json"
            if not os.path.exists(ln["_json"]):
                jobs.append((say, ln["_mp3"], ln["_json"]))
            idx += 1
    print(f"{idx} lines, {len(jobs)} to synthesize")
    sem = asyncio.Semaphore(4)

    async def run(job):
        async with sem:
            await synth(job[0], voice, rate, job[1], job[2])
            print("  ok", os.path.basename(job[1]))
    await asyncio.gather(*(run(j) for j in jobs))

    # 2. lay out the master timeline
    t = 0.0
    clips = []
    timeline = {"fps": 30, "scenes": []}
    line_no = 0
    for sc in script["scenes"]:
        scene = {"id": sc["id"], "start": round(t, 3), "lines": []}
        if "chapter" in sc:
            scene["chapter"] = sc["chapter"]
        t += sc["pre"]
        for i, ln in enumerate(sc["lines"]):
            words = json.load(open(ln["_json"], encoding="utf-8"))
            audio = decode(ln["_mp3"])
            first = words[0]["t"]
            last = words[-1]["t"] + words[-1]["d"]
            clip_start = t - first
            clips.append((clip_start, audio))
            en_parts, zh_parts = split_caption(ln["en"]), split_caption(ln["zh"])
            if not (len(en_parts) == len(zh_parts) == len(ln["_say_parts"])):
                raise ValueError(f"caption chunk mismatch at line {line_no}: English, Chinese, and spoken phrase counts must match")
            starts = [words[j]["t"] for j in chunk_word_indices(ln["_say_parts"], words)]
            end = clip_start + last
            chunks = []
            for k, (en, zh) in enumerate(zip(en_parts, zh_parts)):
                cue_start = t - 0.12 if k == 0 else clip_start + starts[k] - 0.10
                cue_end = clip_start + starts[k + 1] - 0.10 if k + 1 < len(en_parts) else end + 0.32
                chunks.append({"en": en, "zh": zh, "s": round(cue_start, 3), "e": round(cue_end, 3)})
            entry = {
                "n": line_no,
                "en": " ".join(en_parts), "zh": "".join(zh_parts),
                "start": round(t, 3), "end": round(end, 3),
                "words": [{"w": w["w"], "t": round(clip_start + w["t"], 3)} for w in words],
                "chunks": chunks,
            }
            if "tag" in ln:
                entry["tag"] = ln["tag"]
            scene["lines"].append(entry)
            line_no += 1
            t = entry["end"] + (ln.get("gap", gap) if i < len(sc["lines"]) - 1 else 0)
        t += sc["post"]
        scene["end"] = round(t, 3)
        timeline["scenes"].append(scene)
    timeline["duration"] = round(t, 3)
    print(f"total duration {t:.2f}s")

    json.dump(timeline, open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "web", "timeline.js"), "w", encoding="utf-8") as f:
        f.write("window.TIMELINE = " + json.dumps(timeline, ensure_ascii=False) + ";\n")

    # 3. narration track
    total = int((t + 1.0) * SR)
    track = np.zeros(total, dtype=np.float32)
    for start, audio in clips:
        s = int(round(start * SR))
        if s < 0:
            audio, s = audio[-s:], 0
        track[s:s + len(audio)] += audio[: total - s]
    pcm = (np.clip(track, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(BUILD, "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

    # 4. subtitles
    cues = [c for scene in timeline["scenes"] for line in scene["lines"] for c in line["chunks"]]
    for lang in ("en", "zh", "bilingual"):
        rows = []
        for k, cue in enumerate(cues, 1):
            caption = cue[lang] if lang != "bilingual" else cue["en"] + "\n" + cue["zh"]
            rows.append(f"{k}\n{srt_time(cue['s'])} --> {srt_time(cue['e'])}\n{caption}\n")
        open(os.path.join(OUT, f"subtitles_{lang}.srt"), "w", encoding="utf-8").write("\n".join(rows))
    print("done")

asyncio.run(main())
