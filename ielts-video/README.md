# IELTS, Explained · 雅思考试全解析

An 8 minute 32 second guide for people who plan to take the IELTS. It covers what the test is and who accepts it, Academic and General Training, IELTS for UKVI, and the move to computer delivery in 2026. It then walks through test day and each of the four skills with worked examples: a Listening correction trap, True / False / Not Given, an Academic Task 1 overview and an essay plan. It explains how bands, averages, rounding and One Skill Retake work, then sets out a preparation plan and a test-day checklist.

A British female neural voice narrates in English, with English and Chinese subtitles. Every picture is drawn in code: exam paper on a dark desk, with one colour for each skill (teal Listening, amber Reading, coral Writing, violet Speaking). The score is original, composed in Python.

> This is an independent educational film. It is not made or endorsed by the British Council, IDP or Cambridge University Press & Assessment. Test details change by country and over time, so check the official IELTS pages before you book. Facts were checked on 11 December 2026; see [`CREDITS.md`](CREDITS.md).

## Chapters

- 00:00 — Opening: two hours forty-five, four skills, one band
- 00:21 — What IELTS is
- 01:23 — The shape of test day
- 01:43 — Listening
- 02:36 — Reading
- 03:39 — Writing
- 04:50 — Speaking
- 05:31 — How scores work
- 06:31 — How to prepare
- 07:52 — On the day

## Build it

### Prerequisites

- Windows (PowerShell 5.1 or 7), macOS or Linux
- Python 3.10+ with `edge-tts` and `numpy` (`python -m pip install edge-tts numpy`)
- Node.js 18+ and the repository's shared `node_modules` (`npm install` in the repository root, for `puppeteer-core`)
- Google Chrome or Chromium (set `CHROME_PATH` if it is not in the usual place)
- FFmpeg with libx264 and AAC on the `PATH`
- Internet access the first time, for the narration voice (Microsoft Sonia through `edge-tts`); clips are cached in `build/tts`
- Fonts: the page asks for Georgia, Segoe UI and Microsoft YaHei, which ship with Windows. On macOS or Linux the browser substitutes similar serif, sans-serif and CJK fonts, so the layout may shift slightly.

No external assets, downloads or paid services are needed.

### One command

```powershell
./build.ps1
```

On macOS or Linux, run `./build.sh`. The film is written to `out/ielts_explained.mp4` (1920×1080, 30 fps, AAC stereo). The build also writes `out/subtitles_en.srt`, `subtitles_zh.srt` and `subtitles_bilingual.srt`, plus `cover.jpg` (1920×1080) and `cover-vertical.jpg` (1080×1920) in this folder. Use `./build.ps1 -Workers 3` (or `WORKERS=3 ./build.sh`) on a smaller machine.

### Step by step

```powershell
python tools/tts.py                      # narration, word timings, timeline, subtitles
python tools/music.py                    # original score fitted to the timeline
python tools/mix.py                      # voice + score, -16 LUFS
node tools/render.mjs video --workers 6  # every frame in headless Chrome -> build/video.mp4
python tools/mix.py --mux                # final MP4
node tools/cover.mjs                     # both covers
```

`./build.ps1 -Step render` runs one step, and `./build.ps1 -From music` runs a step and everything after it. To preview single moments, run `node tools/render.mjs snap 12.5 80 300`, which writes `build/snaps/*.jpg`.

`./clean.ps1` (or `./clean.sh`) removes the build output, the film and the covers. It keeps the cached narration and the committed subtitles and `web/timeline.js`. Add `-All` (`--all`) to remove all of `build/`.

## How it is made

- `script.json` holds every narrated statement in English and Chinese, with matching ` | ` phrase breaks for the captions. A `say` list gives spoken wording where it differs from the caption, such as "eye-elts" for IELTS. Each statement names a `shot`.
- `tools/tts.py` synthesizes the narration with word timings and lays out the timeline. Each caption phrase starts on its first spoken word.
- `web/core.js` holds the drawing kit: paper, icons, stamps, ticks and highlights. `web/shots-a.js` and `web/shots-b.js` draw one animated shot per statement, with each element cued to its phrase. `web/main.js` adds the background, header, chapter cards, cross-fades and captions.
- `tools/music.py` composes a D-major score, 92 BPM, from synthesized pad, felt piano, bass and shaker. It adds a chime on every chapter card and an FFT reverb. `tools/mix.py` mixes voice and music to −16 LUFS, −1.5 dBTP.
- `web/cover.html` is the cover. One page lays out both formats by orientation.

The build and clean scripts are generated from this film's entry in [`../tools/gen-scripts.mjs`](../tools/gen-scripts.mjs).
