# The Hand in the Flipper · 鲸鳍里的手

**A history of biological evolution** · 15 min 29 sec · 1080p · 24 fps

What are finger bones doing inside a whale? A family resemblance leads us back through Earth's history to the earliest microbial communities. We follow the rise of oxygen, a partnership between cells, experiments in animal body shape and the move onto land. The whale's return to the ocean brings us back to our own hands. The closing chapters explore human origins and what scientists learned by following individual finches through a drought.

The film combines 47 illustrated sequences, English narration, bilingual subtitles and original stereo music. The animal and habitat reconstructions are interpretations. The comparative limb diagram represents a generalized whale. The number of digits varies by lineage. See the [scientific sources and media credits](CREDITS.md) and the [illustration register](ART.md).

## Local files

- [Watch the chaptered film](out/the-hand-in-the-flipper.mp4)
- [English](out/subtitles_en.srt) · [简体中文](out/subtitles_zh.srt) · [Both languages](out/subtitles_bilingual.srt)
- [Landscape cover](cover.jpg) · [Portrait cover](cover-vertical.jpg)
- [Bilingual script](story.txt) · [Image manifest](media.json)

Subtitles are also burned into the picture. Binary media stays outside Git.

## Chapters

| Start | Chapter |
|---|---|
| 00:00 | A family resemblance |
| 00:47 | Reading deep time |
| 01:54 | A planet of microbes |
| 03:22 | Cells within cells |
| 04:45 | The first animal worlds |
| 05:42 | The move onto land |
| 07:43 | Catastrophe and opportunity |
| 10:34 | The return to water |
| 11:46 | Our own small branch |
| 12:43 | How evolution happens |
| 14:50 | Still branching |

## Build

Tested on Windows with Python 3.10, FFmpeg and FFprobe, and a desktop OpenGL context. The renderer requires OpenGL 3.3 or later. The default encoder is libx264. For AMD hardware encoding as in this production, use FFmpeg with AMF and add `--amf` to the build command.

1. From this folder, install the dependencies with `python -m pip install -r requirements.txt`. Make FFmpeg and FFprobe available on PATH.
2. Keep the supplied local `assets/plate1.png`, `assets/plate2.png` and `assets/plate3.png` files. When working from Git alone, obtain them from the original production folder or recreate the plates using [the prompts](ART.md). The exact artwork requires the original files. The remaining assets download from Wikimedia Commons if absent.
3. Install a Latin serif, italic and sans-serif family and a Simplified Chinese face. The production used Garamond, Segoe UI and Microsoft YaHei. The font list in `art.py` includes DejaVu and Noto CJK alternatives. Font substitution can change line breaks.
4. Run `.\build.ps1` on Windows. A Unix wrapper is provided as `sh build.sh` for compatible macOS or Linux environments with Python 3, available fonts and a working ModernGL standalone context. The Unix wrapper is untested. An active window system may be required on Linux.

Narration uses the online Microsoft Ava voice through edge-tts. Uncached lines require internet access, and voice availability and timings may change. No API credentials are needed. Cached speech and boundary data are preserved under `build/tts`.

## Editing and individual stages

The chapter headings in `story.txt` begin with a hash mark. Scene headers start with an at sign followed by a visual key, date or topic, title and caption. Each subsequent line pairs English and Chinese with a tilde. Vertical bars divide the matching subtitle phrases.

Run the following steps from the film directory, using `python3` on Unix if needed.

```sh
python tools/assets.py
python tools/tts.py
python music.py
python render.py --proof
python render.py
python finish.py
python tools/check.py
```

Check the contact sheets after the proof step. The renderer reads `build/timeline.json`, draws diagrams with `art.py`, and composites the text, images and motion using `display.frag`. The finishing step adds chapter markers, mixes the narration and music, and generates both covers. The check script verifies timing, frame count, chapter count and cover sampling, then extracts review frames from the encoded movie.

Use `.\clean.ps1` or `sh clean.sh` to clear reproducible outputs while retaining the source art, photographs and voice cache.
