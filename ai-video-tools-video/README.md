# AI Video Tools, Compared · AI 视频工具对比

An English-narrated, bilingual tutorial comparing Google Flow/Veo, Runway, Kling, Adobe Firefly, Pika and Luma. It explains the cost and practical trade-offs of prompt-to-video, image-to-video, code-only animation and hybrid production, then walks through planning, generating, editing and checking a short video.

The comparison includes current US-dollar plan examples and per-clip credit examples checked December 7, 2026. Pricing is volatile and varies by region. Quality is discussed by task fit, not as a permanent ranking. OpenAI Sora is left out of the current shortlist because its consumer app and API were discontinued in 2026; see `CREDITS.md`.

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

The finished video is written to `out/ai_video_tools_guide.mp4`. The build also creates separate English and Chinese subtitle files, with both languages shown in the video, plus `cover.png` (1920×1080) and `cover-vertical.png` (1080×1920) in this video folder.

### Step by step

```powershell
python tools/tts.py
python tools/music.py
python tools/mix.py
node tools/render.mjs video --workers 6
python tools/mix.py --mux
node tools/cover.mjs
```

`script.json` is the source for narration, scene timing and subtitles. `web/main.js` draws each frame from the generated timeline. `tools/music.py` creates an original score, and `tools/render.mjs` captures frames in headless Chrome and encodes them with FFmpeg.

Use `./clean.ps1` or `./clean.sh` before a clean rebuild. Set `WORKERS=3` with the shell script or use `./build.ps1 -Workers 3` on a smaller machine.

## Making a similar video

For a prompt-to-video or image-to-video workflow, create a brief, choose one style, write one action per shot, and compare low-cost drafts before spending credits on finals. For code-only production, store narration and timings in structured data, draw scenes with HTML/canvas/SVG, align subtitles and audio to the timeline, and render with a browser plus FFmpeg. A hybrid workflow uses generated clips for atmosphere and code for diagrams, titles and precise information.

Plan prices, model access and credit costs change. Recheck the live provider pages linked in `CREDITS.md` before buying credits or making a production budget.
