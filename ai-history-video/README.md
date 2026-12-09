# A History of Artificial Intelligence · 人工智能发展史

A short, visual introduction to AI's long development: from the mathematical idea of a programmable machine and the Dartmouth workshop, through symbolic systems, expert systems and AI winters, to machine learning, deep learning, transformers and generative AI. The story emphasizes changing approaches and recurring limits instead of presenting progress as a straight line.

The film is narrated in English by a female neural voice, with English and Chinese subtitles. Its original score is composed in Python. The chapter graphics are rendered from code, with an original AI-generated historical panorama used as an in-video image. If that optional image is absent on another checkout, the renderer uses a code-drawn background so the film still builds.

## Build it

### Prerequisites

- Windows PowerShell 5.1 or PowerShell 7; macOS/Linux can use the shell script
- Node.js 20 or newer
- Python 3.10 or newer with `edge-tts` and `numpy`
- FFmpeg
- Google Chrome or Chromium
- The repository's shared `node_modules` folder with `puppeteer-core`
- Internet access for the first text-to-speech generation

### One command

On Windows:

```powershell
./build.ps1
```

On macOS or Linux:

```sh
./build.sh
```

The finished video is written to `out/history_of_artificial_intelligence.mp4`. The build also creates phrase-timed English, Chinese and bilingual SRT files, plus horizontal (`cover.png`, 1920×1080) and vertical (`cover-vertical.png`, 1080×1920) covers.

### Step by step

```powershell
python tools/tts.py
python tools/music.py
python tools/mix.py
node tools/render.mjs video --workers 6
python tools/mix.py --mux
node tools/cover.mjs
```

`script.json` contains the narration and its Chinese translation, with `|` marking phrase breaks. `tools/tts.py` uses speech word timings to synchronize each bilingual phrase cue. The captions use the two-row HTML overlay pattern from `art-video` and `civilization-video`; `web/main.js` animates the timeline at 1080p. `tools/music.py` composes the score, and `tools/render.mjs` captures frames in headless Chrome and encodes them with FFmpeg. The panorama in `assets/` is an optional local generated image; if it is missing, the code-drawn visual fallback is used.

Use `./clean.ps1` or `./clean.sh` before a clean rebuild. Set `WORKERS=3` with the shell script or use `./build.ps1 -Workers 3` on a smaller machine.

## Sources and credits

Historical sources, citations and the original artwork credit are listed in [`CREDITS.md`](CREDITS.md).
