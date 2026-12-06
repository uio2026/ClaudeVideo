# The Beauty of Mathematics · 数学之美

A 4 min 50 s promotional film about the beauty of mathematics. It moves through history, from a notched bone 20,000 years ago to a machine-checked proof in 2026, and from counting up to modern frontiers. It closes with the mathematics that runs everyday life.

* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, through [edge-tts](https://github.com/rany2/edge-tts)).
* **Subtitles**: English and Chinese, burned into the picture and also exported as `.srt` files.
* **Music**: an original upbeat score in D major at ~112 BPM. It is generated entirely by code (`tools/music.py`), with no samples or third-party recordings.
* **Picture**: every frame is drawn by code in an HTML page (Canvas 2D, WebGL 2 and KaTeX). Headless Chrome renders it frame by frame and ffmpeg encodes the result.

The video is not hand-animated. The narration's word timings drive everything: each visual event is cued to the moment a word is spoken, and the music's hits and chapter stingers land on scene changes.

## Output

| File | What it is |
|---|---|
| `out/math_beauty_promo.mp4` | 1920×1080 at 30 fps, H.264 High (BT.709, TV range), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP |
| `out/cover.png`, `out/cover.jpg` | Cover image: one frame of the film with the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |
| `out/subtitles_en.srt` | English subtitles (also burned in) |
| `out/subtitles_zh.srt` | Chinese subtitles (also burned in) |

## Chapters

| Time | Chapter | Highlights |
|---|---|---|
| 0:00 | Opening | Patterns in a sunflower, planetary orbits and river branches gather into the title |
| 0:20 | I · Counting 计数 | The Ishango bone; Babylonian tablet YBC 7289 and its value of √2 |
| 0:37 | II · Proof 证明 | Pythagoras, Euclid's five postulates, Archimedes' 96-gon bounds on π |
| 1:02 | III · Zero & Algebra 零与代数 | Liu Hui and Zu Chongzhi's π (355/113), Brahmagupta's zero, al-Khwarizmi's completing the square |
| 1:26 | IV · Change 变化 | Descartes, Newton and Leibniz, the derivative and integral, Newton's cannonball |
| 1:52 | V · Harmony 和谐 | Euler's identity, the Galton board and the bell curve, Fourier series, π drawn by epicycles |
| 2:16 | VI · New Worlds 新世界 | Hyperbolic geometry, curved spacetime, Galois and the quintic, Cantor's diagonal argument |
| 2:37 | VII · Logic & Chaos 逻辑与混沌 | Gödel, Turing's machine becoming a CPU, the Lorenz attractor, a deep zoom into the Mandelbrot set |
| 3:09 | VIII · Frontiers 前沿 | Fermat → Wiles (1994), Poincaré → Perelman (2003), the Riemann Hypothesis → Alpöge (2026) |
| 3:44 | IX · Mathematics at Work 数学在身边 | GPS and relativity, RSA with real primes, MP3/JPEG/MRI, Maxwell's equations, gradient descent |
| 4:19 | Closing | A golden-spiral timeline from 20,000 BCE to today, then the title |
| 4:41 | End card | Created by Uio and Claude over a slowly turning golden spiral, and an invitation to subscribe |

> **About the Riemann Hypothesis segment.** On 20 November 2026, Levent Alpöge announced a proof of the Riemann Hypothesis and its generalization to Dirichlet L-functions. He developed it with AI assistance and formalized it in the Lean proof assistant (about 17 million lines). The Lean FRO and the Mathlib Initiative confirmed the formalization on 21 November 2026. The narration therefore says he *"announced a proof, checked line by line by machine"*. At the time of writing, no peer-reviewed paper or natural-language proof had been published.

## How it works

```
script.json ──► tools/tts.py ──► build/narration.wav
   (text)                        build/timeline.json + web/timeline.js   (scene, line and word timings)
                                 out/subtitles_en.srt, out/subtitles_zh.srt
                                        │
              ┌─────────────────────────┼──────────────────────────┐
              ▼                         ▼                          ▼
     tools/music.py            web/index.html + web/*.js     (narration.wav)
     build/music.wav           ── tools/render.mjs ──►             │
              │                build/video.mp4 (picture)           │
              └──────────────► tools/mix.py ◄──────────────────────┘
                               build/mix.wav, build/preview_mix.m4a
                               ──(--mux)──► out/math_beauty_promo.mp4
```

1. **`tools/tts.py`** sends each line of `script.json` to the neural TTS service, together with its word-boundary timings, and caches the result in `build/tts/` keyed by a hash of the text. It then lays the lines out on one master timeline with per-scene lead-in and tail and per-line gaps. Finally it writes the narration track, the timeline (for the web page and the music), and both subtitle files.
2. **`tools/music.py`** reads the timeline and composes the score. It fits the tempo so that the title hit (on the word "mathematics") and the final hit both fall on a downbeat. Each chapter gets its own chord progression and drum density, every chapter change gets a glockenspiel stinger and crash, and the outro has a breakdown and build. The score ducks under the narration.
3. **`web/`** is a deterministic animation: `window.renderFrame(t)` draws the frame at time `t`. Scenes cue events with `S.w(line, 'word')`, which returns the time that word is spoken.
4. **`tools/render.mjs`** serves the project over a local HTTP server and opens several headless Chrome workers, which use GPU WebGL through `--use-angle=gl`. Each worker renders a range of frames and pipes them to ffmpeg (x264, CRF 15). ffmpeg then joins the chunks.
5. **`tools/mix.py`** processes the voice (high-pass, EQ, gentle compression, de-essing), mixes it with the score, and loudness-normalizes in two passes to −16 LUFS / −1.5 dBTP. With `--mux` it combines the result with the video into the final MP4.

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy` and `scipy`
* **Node.js 18+** (tested with 26). `npm install` adds `puppeteer-core`, `katex` and the Cormorant Garamond and Inter fonts. Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg and ffprobe** on `PATH` (tested with 9.1)
* **Noto Serif SC** and **Noto Sans SC** installed as system fonts, for the Chinese text
* **An internet connection, for the TTS step only.** The other steps run offline.

Tested on Windows 11. The build scripts and the renderer also handle macOS and Linux (`python3`, Chrome's usual install location, and the Metal or Vulkan graphics backend), but they have not been run there yet.

## Rebuild from the raw data

The source material is:

* `script.json`: the narration, the subtitles, and the scene structure
* `web/`: the scene code
* `tools/`: the generators

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/math_beauty_promo.mp4` and the cover to `out/cover.png` and `out/cover.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; add `-All` (`--all`) to also discard the cached narration.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `tts`, `music`, `render`, `mux` and `cover`.

`build/` and `out/` are generated and can be deleted at any time. To run the steps by hand, use these commands from this video's folder. On macOS and Linux, type `python3` where these commands say `python`.

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy
```
```powershell
python tools/tts.py
```
```powershell
python tools/music.py
```
```powershell
node tools/render.mjs video --workers 5
```
```powershell
python tools/mix.py --mux
```
```powershell
node tools/render.mjs cover
```

The TTS step only requests lines whose text has changed. The music takes about 30 seconds to generate. The full render, about 8,400 frames, takes about 4 minutes with 5 workers on the machine it was built on. On Windows, if a Python script fails to print non-ASCII text, set `$env:PYTHONIOENCODING = "utf-8"` first.

### What to re-run after a change

| You changed… | Re-run |
|---|---|
| English narration text (`en` / `say`) in `script.json` | `tts.py` → `music.py` → `render.mjs video` → `mix.py --mux` |
| Only Chinese subtitles (`zh`) or chapter tags | `tts.py` → `render.mjs video` → `mix.py --mux` (subtitles are burned in) |
| Visuals in `web/` | `render.mjs video` → `mix.py --mux` |
| The score (`tools/music.py`) | `music.py` → `mix.py --mux` |
| Voice processing or music level (`tools/mix.py`) | `mix.py --mux` |
| The cover (`web/cover.html`) | `render.mjs cover` |

## Editing the script

`script.json` holds the global `voice`, `rate` and `gap`, plus a list of `scenes`. Each scene has an `id`, lead-in and tail times (`pre`, `post`), an optional chapter card (`chapter: {num, en, zh}`), and `lines`. Each line has:

* `en`: the English subtitle
* `zh`: the Chinese subtitle
* `say` (optional): what the voice actually speaks, when it should differ from the subtitle. Use it to fix pronunciation (for example `"Oiler"` for Euler, `"Alpuhgay"` for Alpöge) or to spell out years.
* `tag` (optional): `{en, zh}` text for the era tag under the chapter title
* `gap` (optional): the pause after the line

Visual cues match the words in `say` (or `en` when there's no `say`). If you rename a cued word, also update the matching `S.w(...)` call in `web/scenes*.js`. The `snap` command below lists any cue it can't find.

Adding or removing a line shifts the global line numbers. When you do, update the `lineYear` map in `web/core.js`, which places the history-timeline marker for each line.

## Previewing and checking

**Live preview with sound.** Serve the project root and open the page; `file://` won't work, because the fonts need HTTP. The page plays `build/preview_mix.m4a`, which `mix.py` writes. Space plays and pauses, ←/→ jump 5 seconds, and `?t=SECONDS` starts at a given time.

```powershell
python -m http.server 8000
```
Then open <http://localhost:8000/web/index.html>.

**Stills.** This writes `build/snaps/t_XXXX.XX.jpg` and reports any word cues it couldn't find and any console errors:

```powershell
node tools/render.mjs snap 12.5 98 213
```

**Partial render**, for checking one section:

```powershell
node tools/render.mjs video --from 180 --to 230 --out part.mp4
```

## Project layout

```
script.json            narration, subtitles, scene structure (the main input)
tools/
  tts.py               narration, timeline, subtitles
  music.py             original score, synced to the timeline
  render.mjs           headless-Chrome renderer (snap / video)
  mix.py               voice processing, mix, loudness, final mux
  gltest*.mjs, tts_probe.py   development probes (GPU backends, TTS formats); not needed for a build
web/
  index.html, style.css      1920×1080 stage, subtitle styling, preview controls
  core.js              palette, fonts, drawing helpers, KaTeX overlay, background, WebGL (Mandelbrot, hyperbolic tiling), HUD, subtitles
  scenes1.js           intro, counting, Greece, China / India / Baghdad
  scenes2.js           calculus, Euler / Gauss / Fourier, new geometries / Galois / Cantor
  scenes3.js           logic and chaos, frontiers, applications, outro
  main.js              formula definitions, frame compositor, preview player
  timeline.js          generated by tts.py
build/                 intermediate files (TTS cache, narration, music, video chunks, snapshots)
out/                   final deliverables
```

## Notes

* **Rendering is deterministic.** Each frame depends only on its time, so chunks can render in parallel and any frame can be re-rendered exactly.
* **Colour.** Chrome captures frames as full-range JPEG. The encoder converts them to BT.709 TV range and writes the colour tags into the H.264 bitstream, so players and video sites display them correctly.
* **Voice licensing.** The narration uses Microsoft's online neural text-to-speech through `edge-tts`. Review Microsoft's terms before distributing the video commercially. The music and visuals are original to this project.

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
