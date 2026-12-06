# The Beauty of Abstract Algebra · 抽象代数之美

A 7-minute film about the mathematics of symmetry. It starts with a snowflake and a square, builds up the idea of a **group**, and follows it to clock arithmetic, isomorphism, Galois and the unsolvable quintic, rings and fields, Gauss's 17-gon, wallpaper and crystal groups, Noether's theorem, the eightfold way, the Rubik's cube, the Monster and moonshine, and elliptic-curve cryptography.

Everything is made by code in this repository:

* **Picture**: every frame is drawn by a deterministic web page (Canvas 2D, WebGL 2 shaders and KaTeX). Headless Chrome renders it frame by frame; ffmpeg encodes it.
* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, through [edge-tts](https://github.com/rany2/edge-tts)).
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original score, synthesized sample by sample in Python from sine waves and noise. No samples or recordings.

The narration's word timings drive everything. Each visual event is cued to the moment a word is spoken, and the music's tempo is fitted so that the title hit, the chapter changes and the final chord land on the beat.

## Output

| File | What it is |
|---|---|
| `out/the_beauty_of_abstract_algebra.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP |
| `out/cover.png`, `out/cover.jpg` | Cover image: one frame of the film with the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |
| `out/subtitles_bilingual.srt` | English and Chinese in each cue |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt` | One language each |

The video is a build product and is not committed (see `.gitignore`). The subtitle files are text and are committed.

## Chapters

| Time | Chapter | What you see |
|---|---|---|
| 0:00 | Opening | A snowflake turns 60° and nothing changes. A cube, a Moorish tiled wall and the roots of x² = 2 in medallions. A kaleidoscope blooms into the title. |
| 0:24 | I · Symmetry 对称 | A square: a 30° turn fails, a 90° turn works. The eight symmetries of D₄, each with its corner shuffle in cycle notation. |
| 0:44 | II · The Group 群 | "A quarter turn, then a flip" equals another flip. The 8×8 Cayley table as a mosaic (a Latin square). The four axioms. Galois coins *groupe*. |
| 1:23 | III · Clockwork 时钟算术 | 10 + 9 ≡ 7 (mod 12). Stepping by 5 draws the star {12/5} and visits every hour; stepping by 4 is trapped in a triangle. Lagrange's theorem with the six subgroups of ℤ₁₂. A rainbow cardioid from the "times two" table. |
| 1:57 | IV · Isomorphism 同构 | Quarter turns, powers of *i* and a four-hour clock step in lockstep. Their tables merge into one: ℤ₄. A slide rule shows log 2 + log 3 = log 6. |
| 2:24 | V · The Unsolvable 不可解 | The quadratic, Cardano's cubic and a glimpse of the quartic formula, then x⁵ − x − 1 = 0. Galois's letter of 29 May 1832. The five roots braid as the coefficient travels around a loop. A solvable tower for S₄ against the unbreakable A₅: the icosahedron's 60 rotations. |
| 3:16 | VI · Rings & Fields 环与域 | Addition and multiplication tables of 𝔽₇, with every non-zero inverse lit. Gaussian primes. 5 = (2 + i)(2 − i) and Fermat's two-square theorem. Richmond's compass-and-straightedge construction of Gauss's regular 17-gon. |
| 3:59 | VII · Symmetry of Nature 自然之对称 | All 17 wallpaper groups, rendered live from their symmetry operations. A star-and-cross wall through a horseshoe arch. A rock-salt crystal and the 230 space groups. Noether: from discrete to continuous symmetry, and time / space / rotation → energy / momentum / angular momentum. The baryon decuplet and the predicted Ω⁻. |
| 4:53 | VIII · The Cube 魔方 | 43,252,003,274,489,856,000 positions. A 20-move scramble solved in 20 moves. The commutator [R′D′R, U] moves exactly three corners. |
| 5:13 | IX · The Monster 魔群 | 60 = 2·2·3·5 beside S₄ = ℤ₂·ℤ₃·ℤ₂·ℤ₂. Fifty years of pages. The periodic table of finite simple groups (18 families, 26 sporadics). The Monster's order digit by digit and its factorization. 196,883 over a projection of the E₈ root system. McKay's 196884 = 1 + 196883, and monstrous moonshine. |
| 6:06 | X · Keeping Secrets 守护秘密 | The chord-and-tangent law on y² = x³ − x + 1. The same curve over 𝔽₉₇ (98 points), with repeated addition hopping around. A QR code scratched and repaired by Reed–Solomon codes. |
| 6:37 | Closing | The Cayley graph of D₄ surrounded by the story's motifs, then a 12-fold kaleidoscope, its mirror lines (D₁₂), and the title. |
| 7:04 | End card | Created by Uio and Claude over the dimmed kaleidoscope, and an invitation to subscribe |

### Accuracy notes

* **The quintic.** x⁵ − x − 1 has Galois group S₅, so it is not solvable by radicals. The root braids are computed, not drawn by hand. As c in x⁵ − x + c goes once around one branch point, two roots trade places (a transposition). Around the unit circle, all five rotate one step (a 5-cycle). Together these generate S₅. `tools/data.py` prints both permutations.
* **The 17-gon.** The construction on screen is Richmond's (1893) construction of Gauss's polygon, computed exactly. It lands on cos(6π/17) and cos(10π/17). The radical formula shown for cos(2π/17) is Gauss's.
* **The cube.** The commutator [R′D′R, U] = R′D′RU R′DRU′ moves exactly three corner pieces. The page checks this on its sticker model, and `node tools/lab.mjs out.jpg cube` shows it.
* **The QR code is real.** It encodes "THE BEAUTY OF ABSTRACT ALGEBRA" at error-correction level H. You can scan it from the screen.
* **E₈ is labelled as E₈.** The 240 roots and 6,720 edges are projected onto the Coxeter plane. On screen it stands in for high-dimensional symmetry, and the caption says the Monster needs 196,883 dimensions.
* **Wallpaper groups.** Each of the 17 panels is generated from that group's coset representatives, as listed in the *International Tables for Crystallography*. `node tools/lab.mjs out.jpg wall` renders all 17 with their unit cells.

## The music is group theory too

The score, *Variations on a Symmetric Theme* (E♭ major, about 88 BPM), applies the film's idea to melody. A two-bar pentatonic theme is transformed by the symmetries of melody:

* **P**: prime, the theme itself
* **I**: inversion (the melody turned upside down)
* **R**: retrograde (played backwards)
* **RI**: retrograde inversion
* **T**: transposition

Each chapter hears a different image of the theme, and its arpeggio patterns are transformed the same way. I, R and RI, together with P, form the Klein four-group.

The instruments are additive and subtractive synthesis: a celesta for the theme, a felt piano with slightly detuned string pairs, a harp, a detuned-saw string pad, bass, and soft drums. There are also clock ticks for *Clockwork*, a string ostinato with timpani for Galois and the Monster, and cymbal swells and celesta glissandi into each chapter. A synthetic stereo convolution reverb sits on top. The score ducks about 5.5 dB under the voice, and the final chord rings out under the title.

## How it works

```
script.json ──► tools/tts.py ──► build/narration.wav
   (text)                         build/timeline.json + web/timeline.js  (scene, line, chunk and word timings)
                                  out/subtitles_{en,zh,bilingual}.srt
                                         │
tools/data.py ──► web/data.js            │   (E8 projection, root braids, QR matrix)
                                         │
          ┌──────────────────────────────┼──────────────────────────────┐
          ▼                              ▼                              ▼
   tools/music.py                web/index.html + web/*.js        (narration.wav)
   build/music.wav               ── tools/render.mjs ──►                │
          │                      build/video.mp4 (picture)              │
          └────────────────► tools/mix.py ◄─────────────────────────────┘
                             build/mix.wav, build/preview_mix.m4a
                             ──(--mux)──► out/the_beauty_of_abstract_algebra.mp4
```

1. **`tools/tts.py`** sends each line of `script.json` to the neural TTS service. It records word-boundary timings and caches each line in `build/tts/` by a hash of the voice, rate and text. It then lays the lines out on one timeline, writes the narration track, and writes the timeline and the subtitle files. A ` | ` in a line splits it into subtitle chunks. Each chunk appears when its first word is spoken.
2. **`tools/data.py`** precomputes the E₈ projection, the quintic's root braids and the QR code.
3. **`tools/music.py`** reads the timeline and composes the score. It takes about a minute.
4. **`web/`** is a deterministic animation. `window.renderFrame(t)` draws the frame at time `t`, and scenes cue events with `S.w(line, 'word')`, the time that word is spoken.
5. **`tools/render.mjs`** serves the project locally and starts several headless Chrome workers. Each worker renders a range of frames and pipes them to ffmpeg (x264, CRF 16, BT.709). ffmpeg then joins the chunks.
6. **`tools/mix.py`** shapes the voice (EQ, gentle compression, de-essing). It sets the score 10 LU under the voice and normalizes the mix in two passes. With `--mux` it combines the mix with the picture.

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy`, `scipy` and `segno`
* **Node.js 18+** (tested with 26). `npm install` adds `puppeteer-core`, `katex` and the Cormorant Garamond and Inter fonts. Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg and ffprobe** on `PATH` (tested with 9.1)
* **Noto Serif SC** and **Noto Sans SC** installed as system fonts, for the Chinese text
* **An internet connection, for the TTS step only.** Everything else runs offline.

Tested on Windows 11 with an AMD GPU. The build scripts and the renderer also handle macOS and Linux (`python3`, Chrome's usual install location, and the Metal or Vulkan graphics backend), but they have not been run there yet.

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/the_beauty_of_abstract_algebra.mp4` and the cover to `out/cover.png` and `out/cover.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; add `-All` (`--all`) to also discard the cached narration.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `tts`, `data`, `music`, `render`, `mux` and `cover`.

`build/` and `out/*.mp4` are generated and can be deleted at any time. To run the steps by hand, use these commands from this video's folder. On macOS and Linux, type `python3` where these commands say `python`.

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy segno
```
```powershell
python tools/tts.py
```
```powershell
python tools/data.py
```
```powershell
python tools/music.py
```
```powershell
node tools/render.mjs video --workers 6
```
```powershell
python tools/mix.py --mux
```
```powershell
node tools/render.mjs cover
```

On Windows, if a Python script fails to print non-ASCII text, set `$env:PYTHONIOENCODING = "utf-8"` first.

`web/timeline.js` and `web/data.js` are committed, so you can preview and render the picture without running the first steps.

The renderer tries Chrome's OpenGL backend first, then falls back to Direct3D 11 (on macOS it uses Metal, on Linux OpenGL and then Vulkan). On the machine this was built on, OpenGL captures a frame in about 0.2 s and D3D11 in about 0.45 s, so a full render (12,712 frames) takes about 6 minutes with 6 workers. Set `ANGLE=d3d11` (or `gl`, `vulkan`) to force a backend. `node tools/profile.mjs` times frame capture across the film.

### What to re-run after a change

| You changed… | Re-run |
|---|---|
| English narration (`en` / `say`) in `script.json` | `tts.py` → `music.py` → `render.mjs video` → `mix.py --mux` |
| Only Chinese subtitles (`zh`) or tags | `tts.py` → `render.mjs video` → `mix.py --mux` (subtitles are burned in) |
| Visuals in `web/` | `render.mjs video` → `mix.py --mux` |
| The score (`tools/music.py`) | `music.py` → `mix.py --mux` |
| Voice processing or music level (`tools/mix.py`) | `mix.py --mux` |
| The cover (`web/cover.html`) | `render.mjs cover` |

## Editing the script

`script.json` holds the title, the voice, the speaking `rate`, the default `gap` between lines, and a list of `scenes`. Each scene has an `id`, lead-in and tail times (`pre`, `post`), an optional `chapter: {num, en, zh}`, and `lines`. Each line has:

* `en` and `zh`: the subtitles. A ` | ` splits a long line into chunks, and both languages must have the same number of chunks.
* `say` (optional): what the voice actually speaks, when it should differ from the subtitle. It fixes pronunciation (`"Galwah"` for Galois, `"Nurter"` for Noether), spells out years, and reads "i" as `"eye"`.
* `tag` (optional): `{en, zh}`, a date-and-place tag under the chapter title
* `gap` (optional): the pause after the line

Visual cues match words in `say` (or `en` when there's no `say`). If you rename a cued word, update the matching `S.w(...)` in `web/scenes*.js`. `node tools/render.mjs snap …` lists any cue it can't find.

## Previewing

**Live preview with sound.** Serve the project root and open the page (fonts need HTTP, so `file://` won't work). The page plays `build/preview_mix.m4a`, which `mix.py` writes. Space plays and pauses, ←/→ jump 5 seconds, and `?t=SECONDS` starts at a given time.

```powershell
python -m http.server 8000
```
Then open <http://localhost:8000/web/index.html>.

**Stills**, written to `build/snaps/`:

```powershell
node tools/render.mjs snap 12.5 98 213
```

**Partial render:**

```powershell
node tools/render.mjs video --from 180 --to 240 --out part.mp4
```

## Project layout

```
script.json          narration, subtitles, scene structure (the main input)
tools/
  tts.py             narration, timeline, subtitles
  data.py            E8 projection, root braids, QR code -> web/data.js
  music.py           the original score, synced to the timeline
  render.mjs         headless-Chrome renderer (snap / video)
  mix.py             voice processing, mix, loudness, final mux
  lab.mjs, profile.mjs   development tools: shader lab screenshots, frame-capture timing
web/
  index.html, style.css  1920×1080 stage, subtitle styling, preview controls
  core.js            palette, drawing helpers, KaTeX overlay, scene timing, background, HUD, subtitles
  gl.js              WebGL 2: kaleidoscope shader and the 17 wallpaper groups
  objects.js         D4 and its square, snowflake, Rubik's cube, icosahedron, E8, star-and-cross tiling
  scenes1.js         opening, I Symmetry, II The Group, III Clockwork
  scenes2.js         IV Isomorphism, V The Unsolvable, VI Rings & Fields
  scenes3.js         VII Symmetry of Nature, VIII The Cube, IX The Monster
  scenes4.js         X Keeping Secrets, closing
  main.js            frame compositor, preview player
  timeline.js        generated by tts.py
  data.js            generated by data.py
  lab.html, lab.js   scratch page for tuning shaders (used by tools/lab.mjs)
build/               intermediate files (TTS cache, narration, music, chunks, snapshots)
out/                 deliverables
```

## Notes

* **Rendering is deterministic.** Each frame depends only on its time, so chunks render in parallel and any frame can be re-rendered exactly.
* **Colour.** Chrome captures full-range JPEG frames. The encoder converts them to BT.709 TV range and writes the colour tags into the bitstream.
* **Voice licensing.** The narration uses Microsoft's online neural TTS through `edge-tts`. Review Microsoft's terms before distributing the video commercially. The music, visuals and code are original to this project.

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
