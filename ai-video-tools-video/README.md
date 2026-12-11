# AI Video Tools, Compared · AI 视频工具对比

An English-narrated, bilingual field guide to choosing and using AI video tools. One small paper-robot story carries the tutorial from planning and references through prompting, drafting, editing and quality checks. The guide compares Flow/Veo, Runway, Kling, Adobe Firefly, Pika and Luma by workflow, with dated credit examples rather than a permanent quality ranking.

Tool and model details were checked on December 9, 2026. Credit rates, included models and plan limits change often; the video shows the source links and explains what to check before generating.

## Build it

### Prerequisites

- Windows PowerShell 5.1 or PowerShell 7; macOS/Linux can use the shell script
- Node.js 20 or newer
- Python 3.10 or newer with edge-tts and numpy
- FFmpeg
- Google Chrome or Chromium
- The repository's shared node_modules folder with puppeteer-core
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

The finished video is written to out/ai_video_tools_guide.mp4. The build also creates separate English and Chinese subtitle files plus a bilingual subtitle file, with both languages shown in the video, and the JPEG covers cover.jpg (1920×1080) and cover-vertical.jpg (1080×1920) in this video folder.

### Step by step

Run these commands in order:

```powershell
python tools/tts.py
python tools/music.py
python tools/mix.py
node tools/render.mjs video --workers 6
python tools/mix.py --mux
node tools/cover.mjs
```

script.json is the source for narration, scene timing and subtitles. web/main.js draws animated scenes from the generated timeline. The assets folder contains three original paper-robot scene plates used with slow camera moves and crops; these binary files are ignored by Git. If they are not present, the canvas draws a simple robot fallback and the rest of the film still builds. tools/music.py composes the original score, and tools/render.mjs captures frames in headless Chrome and encodes them with FFmpeg.

Use ./clean.ps1 or ./clean.sh before a clean rebuild. Set WORKERS=3 with the shell script or use ./build.ps1 -Workers 3 on a smaller machine.

## Making a similar video

Write one action for each shot, then time a matching visual change to each spoken beat. Use image-to-video references when a subject or art direction needs to return; use code for exact diagrams and readable text. Draft cheaply, compare the opening, middle and ending, then spend more credits only on a take whose movement and composition work.

Credits are provider-specific. Record the model, duration, resolution and other generation settings with every take. Recheck the official provider sources in CREDITS.md before making a budget.
