# Ballade pour Adeline · 水边的阿狄丽娜

*Julie Manet grows up through her mother's paintings · 朱莉·马奈在母亲的画笔下长大*

A 2:49 music video with no narration and no subtitles. A piano recording of *Ballade pour Adeline* plays while Julie Manet grows from a toddler with her nurse to a girl of sixteen. Every picture is a public-domain painting. The film opens on Édouard Manet's 1872 portrait of Julie's mother, Berthe Morisot, and the 14 pictures that follow are of Julie: twelve by Morisot and two by Renoir (1887 and 1894). A caption gives each painting's year and Julie's age (the year minus 1879, since she was born in November 1878). Morisot died in 1895, and the film ends there, with Julie at sixteen.

Everything is made by code in this folder. Because the recording is analysed rather than typed in, every cut and every camera move lands on its beat.

* **Timing from the recording**: `tools/analyze.py` finds the beats (about 65 BPM) and the phrases in the audio, and gives each painting a slot of whole phrases. It writes the result to `web/timeline.js`. The cuts are dissolves on the beat, and each painting's camera move is eased to its phrase.
* **Picture**: a deterministic web page (Canvas 2D) draws every frame: the painting under a slow virtual camera, a year-and-age caption, the credit, the title, the epilogue and an end card. Headless Chrome renders every frame, and ffmpeg encodes them.
* **Paintings**: `tools/fetch_art.py` downloads the 15 pictures from Wikimedia Commons with their author, licence and source, and `tools/check_art.py` refuses any picture without a free licence and a credit. They are credited on screen and in [`CREDITS.md`](CREDITS.md).
* **Sound**: the recording itself, levelled by one static gain and never compressed or limited. It peaks near 0 dBTP, so one gain that keeps it clean leaves the film at about −18.8 LUFS, not the −16 LUFS of the other films. That is deliberate: the performance is untouched.
* **The end card**: "This video was created by Uio and Claude. If you enjoyed it, please consider subscribing."

## The paintings

In film order. Julie's age is the painting's year minus 1879.

| # | Year | Julie's age | Painting | Painter |
|---|---|---|---|---|
| 1 | 1872 | not yet born | *Berthe Morisot with a Bouquet of Violets* (the opening: Julie's mother) | Édouard Manet |
| 2 | 1880 | 1 | *Julie Manet and her Nurse* | Berthe Morisot |
| 3 | 1883 | 4 | *Eugène Manet and his Daughter in the Garden* | Berthe Morisot |
| 4 | 1884 | 5 | *Julie with her Doll* | Berthe Morisot |
| 5 | 1887 | 8 | *Julie Manet with Cat* | Pierre-Auguste Renoir |
| 6 | 1888 | 9 | *Julie Listening* | Berthe Morisot |
| 7 | 1890 | 11 | *Julie Manet Reading in a Chaise Longue* | Berthe Morisot |
| 8 | 1891 | 12 | *Julie at the Table* | Berthe Morisot |
| 9 | 1891 | 12 | *The Cherry Tree* (study) | Berthe Morisot |
| 10 | 1892 | 13 | *Julie Manet with a Straw Hat* | Berthe Morisot |
| 11 | 1893 | 14 | *Julie Playing the Violin* | Berthe Morisot |
| 12 | 1893 | 14 | *Julie Manet and her Greyhound Laërte* | Berthe Morisot |
| 13 | 1894 | 15 | *Julie Daydreaming* | Berthe Morisot |
| 14 | 1894 | 15 | *Berthe Morisot and her Daughter Julie Manet* | Pierre-Auguste Renoir |
| 15 | 1895 | 16 | *Julie Manet in a Liberty Hat* | Berthe Morisot |

## Output

| File | What it is |
|---|---|
| `out/ballade_pour_adeline.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, 2:49 |
| `out/cover.png`, `out/cover.jpg` | Cover image: *Julie Daydreaming* under the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |

## The recording, and the rights

**The audio is not in this repository, and you must supply it.** Put the recording in the `music/` folder at the repository root, which git ignores, and name it in `audio.json`:

```json
{"file": "../music/josepmonter-ballade-pour-adeline-835.mp3", "duration": 163.76, "performer": "Josep Monter", "composer": "Paul de Senneville", "year": 1976}
```

The build was made with a recording by Josep Monter (MP3, 44.1 kHz stereo, 2:44). To use another recording, put it in `music/`, point `file` at it, and run the `analyze` step again. The timeline is computed from the audio, so the film follows whatever you name. If the film cannot fit a recording (too long or too short for 14 paintings of one or two half-phrases each, or so fast that 8 beats last under 6 s), the step stops and says which rule it breaks. Change `performer` to match; the credits on screen come from it.

**Rights.** The composition, *Ballade pour Adeline* by Paul de Senneville (1976), is under copyright, and so is any recording of it. The recording is supplied by the builder and is never part of this repository. The builder is responsible for having the right to use it and to publish the film. The paintings are in the public domain, and the code and the film's own content are under the licences below, but neither covers the music.

## Requirements

* **Python 3.10+** with `numpy`, `scipy` and `Pillow`
* **Node.js 18+**. `npm install` adds `puppeteer-core` and the Cormorant Garamond and Inter fonts. Packages go into the one `node_modules` folder shared by all films (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg and ffprobe** on `PATH`
* **Noto Serif SC** and **Noto Sans SC** installed as system fonts for all the Chinese text: the title, the captions, the epilogue, the credits, the end card and the cover
* **An internet connection, for the fetch step only.** The pictures are downloaded once and cached in `build/art_src`.
* **The recording**, in `music/` (see above).

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/ballade_pour_adeline.mp4`, and the cover to `out/cover.png` and `out/cover.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first. It keeps the downloaded pictures; add `-All` (`--all`) to remove those too.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `fetch`, `analyze`, `render`, `mux` and `cover`. To run them by hand, use these commands from this film's folder. On macOS and Linux, type `python3` where these commands say `python`.

```powershell
npm install
```
```powershell
pip install numpy scipy pillow
```
```powershell
python tools/fetch_art.py
```
```powershell
python tools/analyze.py
```
```powershell
node tools/render.mjs video --workers 6
```
```powershell
python tools/mux.py
```
```powershell
node tools/render.mjs cover
```

`web/art.js` and `web/timeline.js` are committed, but the pictures themselves are not, so the fetch step must run once before the picture can be rendered. `python tools/check_timeline.py` and `python tools/test_analyze.py` check the timeline and the analysis, and can be run at any time.

### Previewing

* `node tools/render.mjs snap 10 60 120`: render single frames to `build/snaps/` and report console errors.
* Open `web/index.html` through a local web server run from the repository root (for example `npx http-server -p 8080`, then `http://localhost:8080/adeline-video/web/index.html`) for a live preview with scrubbing. After the `analyze` step, `build/preview_mix.m4a` is the levelled sound.

## Project layout

```
audio.json           the recording's file name (never the audio itself), performer, composer
art/
  catalog.json       the paintings in film order: year, titles, camera moves
  credits.json       author, licence and source of each picture, from Commons
tools/
  fetch_art.py       downloads and checks the paintings, writes web/art.js and CREDITS.md
  check_art.py       refuses any picture without a free licence and a credit
  analyze.py         beats, phrases and slots from the recording; the levelled audio
  check_timeline.py  checks web/timeline.js
  test_analyze.py    tests for the analysis
  mux.py             picture + the recording -> the film
  render.mjs         frame renderer, snapshots and the cover
web/
  core.js            palette, text, camera and compositing helpers
  mv.js              the film: shots, captions, title, epilogue, end card
  main.js            the player page
  art.js, timeline.js  generated pictures list and timeline
  cover.html         the cover's title layer
build.ps1, build.sh  build the film in one step, or step by step
clean.ps1, clean.sh  remove the last build's output
CREDITS.md           the paintings, the composer and the performer
```

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film's own content (its cover, captions and design) is under [CC BY-NC 4.0](../LICENSE-CONTENT.md). The paintings are in the public domain; each is credited in [`CREDITS.md`](CREDITS.md). **The music is not covered by either licence:** *Ballade pour Adeline* is under copyright and is not part of this repository (see "The recording, and the rights"). Fonts keep their own licences (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
