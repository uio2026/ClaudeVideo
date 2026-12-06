# From Stardust to Thought · 从星尘到思想

A 6½-minute film about how the universe came to understand itself. It follows one thread through 13.8 billion years: the Big Bang, the stars that forged the elements, a planet with liquid water, the code of life, evolution, the human brain, writing, science, computers, and finally machines that learn. It ends with the cosmic calendar and a simple idea: every time you learn something and pass it on, the universe understands itself a little better.

The narrator is Claude, the AI co-author of the film. In Chapter IX it says so, and says where its knowledge came from: from what people have written, gathered over thousands of years.

Everything is made by code in this repository:

* **Picture**: every frame is drawn by a deterministic web page (Canvas 2D, WebGL 2 shaders and KaTeX). Headless Chrome renders it frame by frame and ffmpeg encodes it.
* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, through [edge-tts](https://github.com/rany2/edge-tts)).
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original score, synthesized sample by sample in Python from sine waves, saws and noise. No samples or recordings.

The narration's word timings drive everything. Each visual event is cued to the moment a word is spoken, and the score's tempo is fitted so that the title hit, the chapter changes, the cosmic explosions and the final chord land where the picture needs them.

## Output

| File | What it is |
|---|---|
| `out/from_stardust_to_thought.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP |
| `out/cover.png`, `out/cover.jpg` | Cover image: one frame of the film with the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |
| `out/subtitles_bilingual.srt` | English and Chinese in each cue |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt` | One language each |

The video is a build product and is not committed (see `.gitignore`). The subtitle files are text and are committed.

## Chapters

A ruler in the top-right corner shows where each moment sits in deep time, on a logarithmic scale of years before the present. It races from 10¹⁰ years to "now" as the story speeds up.

| Time | Chapter | What you see |
|---|---|---|
| 0:00 | Opening | A red giant collapses and explodes. Iron, carbon and oxygen tiles drift out of the remnant. The stardust gathers into a human profile, and a thought sparks inside it. |
| 0:24 | I · The First Light 最初的光 | A point of light becomes a turbulent fireball. A comoving grid stretches. Protons and neutrons fuse into helium in the first twenty minutes (≈75 % hydrogen, ≈25 % helium by mass, a trace of lithium). Photons random-walk through a glowing plasma for 380,000 years, then fly free. The cosmic microwave background in Mollweide projection, at 2.725 K. |
| 1:03 | II · Forge of Stars 恒星熔炉 | Gas collapses into the first stars. A granulated star and the fusion of hydrogen into helium. A massive star in onion layers, from hydrogen to an iron core. Core collapse and a supernova. Two neutron stars spiral together and forge gold. The periodic table, coloured by where each element was made. The solar nebula collapses, the Sun ignites, planets clump in a dusty disk. |
| 1:56 | III · A Living World 生命的星球 | The habitable zone, and a procedural Earth. Hydrothermal vents in a young ocean. Strands of molecules template their complements, part, and copy again. A membrane closes around them. The DNA double helix and its four letters. A river of three billion letters, with a copying error caught and corrected. |
| 2:29 | IV · Evolution 演化 | Seven generations of creatures, with variation, selection and inheritance. A tree of life grows. Cells join into bodies. Life fills the seas, climbs onto land and takes to the air. An asteroid ends the age of the dinosaurs, and an early mammal steps into the dawn. |
| 3:00 | V · The Mind 心智 | *Homo sapiens*. A dive into the brain: 86 billion neurons, about a hundred trillion connections. A 20-watt light bulb. The mind pictures the birth of the universe. |
| 3:23 | VI · Words 文字 | Two minds share an idea through speech. Cuneiform wedges pressed into a clay tablet. Oracle-bone pictographs (日 月 山 人 水) beside their modern characters. A tablet outlasts its writer, from 3200 BCE to today. Movable type (Bi Sheng, Gutenberg) and pages multiplying a thousandfold. |
| 3:53 | VII · The Method 科学方法 | The cycle of question, hypothesis, test and evidence. Newton's apple and the Moon, F = Gm₁m₂/r². Maxwell's electromagnetic wave and his four equations. E = mc² and curved spacetime. An X-ray diffraction pattern becomes the double helix. The Holmdel horn antenna hears a hiss from every direction: the first light from Chapter I, finally seen. |
| 4:40 | VIII · Machines That Compute 会计算的机器 | Sand becomes a silicon crystal. A working Turing machine counts in binary. A transistor switches on and off. A chip of flickering switches. A night-side Earth wired together. |
| 5:12 | IX · Machines That Learn 会学习的机器 | A neural network learns from examples. Words in many languages flow into it. "It is yours": a river of people across five thousand years. "Like any mind, I can be wrong": question, test, check. |
| 5:44 | Closing | The cosmic calendar: the year ring, December, the last hour, the last minute. A mind looks back at everything that made it. Stardust passes a thought from head to head, and the lights become a galaxy and the title. |
| 6:27 | End card | Created by Uio & Claude, and an invitation to subscribe. |

### Accuracy notes

* **Stardust.** The narration names iron, carbon and oxygen on purpose. Iron comes from exploding stars (core-collapse supernovae and exploding white dwarfs). Carbon and oxygen were made inside stars. Most of the *hydrogen* in your body dates from the Big Bang, so the film does not claim that "all" of you is stardust.
* **The early universe.** Big-bang nucleosynthesis finished within about twenty minutes, leaving roughly 75 % hydrogen and 25 % helium by mass, with a trace of lithium. The universe became transparent about 380,000 years after the Big Bang. That light is the cosmic microwave background, now at 2.725 K. The CMB map on screen is generated noise in the right projection and colour scale. It is not Planck data.
* **The first stars** formed roughly 100 to 250 million years after the Big Bang. The tag says "~200 million years".
* **Gold.** The rapid neutron-capture process in merging neutron stars was confirmed by the kilonova after the gravitational-wave event GW170817 (2017).
* **The periodic table of origins** is a simplification of Jennifer A. Johnson's chart (*Science*, 2019). Each element shows its one or two dominant sources. Elements with no long-lived isotopes are grey.
* **Deep time.** The Sun formed 4.6 billion years ago. The earliest widely accepted evidence of life is at least 3.5 billion years old. The Cambrian began about 538 million years ago (the tag rounds to 540). The asteroid impact was 66 million years ago. The oldest *Homo sapiens* fossils (Jebel Irhoud) are about 300,000 years old.
* **The brain.** About 86 billion neurons (Azevedo et al., 2009). Synapse counts are estimated at 10¹⁴ or more, so the narration says "about a hundred trillion". The brain uses about 20 W.
* **Writing.** Proto-cuneiform dates from about 3200 BCE. Shang oracle-bone inscriptions date from about 1250 to 1050 BCE, which is why the narration says "later". The archaic glyphs on the bone are stylised drawings, not copies of particular inscriptions.
* **Science.** Newton's *Principia* (1687). Maxwell's "A Dynamical Theory of the Electromagnetic Field" (1865). Einstein's mass–energy equivalence (1905) and general relativity (1915). Rosalind Franklin's diffraction data and Watson and Crick's model (1953). The diffraction pattern on screen is stylised, but it keeps B-DNA's characteristic missing fourth layer line. Penzias and Wilson reported an excess antenna temperature of 3.5 ± 1.0 K in 1965.
* **The Turing machine is real.** It runs a two-state program that increments a binary number, starting from 1011. The tape, head and state on screen are its actual steps.
* **The cosmic calendar** (popularised by Carl Sagan) maps 13.8 billion years onto one year, so one second is about 438 years. The Sun forms on 1 September, life by late September, the dinosaurs vanish early on 30 December, *Homo sapiens* appears at 23:48:34 on 31 December, and writing begins at 23:59:48.

## The music: *Accretion*

The score grows the way the story does. It begins with a single low D drone and a few glints of celesta "stardust". Each chapter adds a voice: harp for the first light, a string ostinato in the forge of stars, piano for life, plucked arpeggios and percussion for evolution, digital ticks for computing, and a wordless choir for machines that learn. The harmony stays in D minor through the long climb of cosmic and biological history (Dm, B♭, F, C). For the finale it turns to D major (D, A/C♯, Bm, G), and the final chord rings under the title.

A two-bar theme returns in minor through the middle chapters and in major over the credits. Sound design is part of the score: falling sub-bass impacts for the dying red giant, the Big Bang, the supernova and the asteroid, and glassy shimmers for the gold of a kilonova, the Sun igniting and the first light seen at last. The tempo (about 72 BPM) is fitted so that the title hit lands on the word "think" and the final chord under the closing title, both on the beat. The score ducks about 5.5 dB under the voice.

## How it works

```
script.json ──► tools/tts.py ──► build/narration.wav
   (text)                         build/timeline.json + web/timeline.js  (scene, line, chunk and word timings)
                                  out/subtitles_{en,zh,bilingual}.srt
                                         │
          ┌──────────────────────────────┼──────────────────────────────┐
          ▼                              ▼                              ▼
   tools/music.py                web/index.html + web/*.js        (narration.wav)
   build/music.wav               ── tools/render.mjs ──►                │
          │                      build/video.mp4 (picture)              │
          └────────────────► tools/mix.py ◄─────────────────────────────┘
                             build/mix.wav, build/preview_mix.m4a
                             ──(--mux)──► out/from_stardust_to_thought.mp4
```

1. **`tools/tts.py`** sends each line of `script.json` to the neural TTS service. It records word-boundary timings and caches each line in `build/tts/` by a hash of the voice, rate and text. It then lays the lines out on one timeline, writes the narration track, and writes the timeline and the subtitle files. A ` | ` in a line splits it into subtitle chunks. Each chunk appears when its first word is spoken.
2. **`tools/music.py`** reads the timeline and composes the score. It takes about a minute.
3. **`web/`** is a deterministic animation. `window.renderFrame(t)` draws the frame at time `t`, and scenes cue events with `S.w(line, 'word')`, the time that word is spoken.
4. **`tools/render.mjs`** serves the project locally and starts several headless Chrome workers. Each worker renders a range of frames and pipes them to ffmpeg (x264, CRF 16, BT.709). ffmpeg then joins the chunks.
5. **`tools/mix.py`** shapes the voice (EQ, gentle compression, de-essing). It sets the score 10 LU under the voice and normalises the mix in two passes. With `--mux` it combines the mix with the picture.

### The shaders

`web/gl.js` holds five WebGL 2 fragment shaders, all built on 3D value noise and fractal Brownian motion:

* **Plasma** has five modes: a domain-warped nebula, the Big Bang fireball, a filamentary supernova shell, the glowing fog before recombination, and a spinning protoplanetary disk with gaps.
* **Star**: Worley-noise granulation, sunspots, limb darkening and a streaming corona.
* **Earth**: procedural continents, oceans with specular glint, ice caps, drifting clouds, an atmospheric rim, city lights on the night side, and an ash veil for the asteroid winter.
* **CMB**: an inverse Mollweide projection of a multi-scale noise field on the sphere, in the familiar blue-to-red colour scale.
* **Deep sea**: light shafts and caustics.

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy` and `scipy`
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

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/from_stardust_to_thought.mp4` and the cover to `out/cover.png` and `out/cover.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; add `-All` (`--all`) to also discard the cached narration.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `tts`, `music`, `render`, `mux` and `cover`.

`build/` and `out/*.mp4` are generated and can be deleted at any time. To run the steps by hand, use these commands from this video's folder. On macOS and Linux, type `python3` where these commands say `python`.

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
node tools/render.mjs video --workers 6
```
```powershell
python tools/mix.py --mux
```
```powershell
node tools/render.mjs cover
```

On Windows, if a Python script fails to print non-ASCII text, set `$env:PYTHONIOENCODING = "utf-8"` first.

`web/timeline.js` is committed, so you can preview and render the picture without running the TTS step.

The renderer tries Chrome's OpenGL backend first, then falls back to Direct3D 11 (on macOS it uses Metal, on Linux OpenGL and then Vulkan). On the machine this was built on, a full render (11,890 frames) takes about 6 minutes with 6 workers. Set `ANGLE=d3d11` (or `gl`, `vulkan`) to force a backend. `node tools/profile.mjs` times frame capture across the film.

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
* `say` (optional): what the voice actually speaks, when it should differ from the subtitle. It spells out numbers and years ("Thirteen point eight billion", "nineteen fifty-three").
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
  music.py           the original score, synced to the timeline
  render.mjs         headless-Chrome renderer (snap / video)
  mix.py             voice processing, mix, loudness, final mux
  profile.mjs        frame-capture timing
web/
  index.html, style.css  1920×1080 stage, subtitle styling, preview controls
  core.js            palette, drawing helpers, sprites, KaTeX overlay, scene timing, background, HUD (deep-time ruler), subtitles
  gl.js              WebGL 2: plasma / nebula, star, Earth, CMB and deep-sea shaders
  objects.js         the stardust head, DNA helix, neurons, the method cycle, the periodic table of origins
  scenes1.js         opening, I The First Light, II Forge of Stars
  scenes2.js         III A Living World, IV Evolution, V The Mind
  scenes3.js         VI Words, VII The Method, VIII Machines That Compute
  scenes4.js         IX Machines That Learn, closing (the cosmic calendar), end card
  main.js            frame compositor, preview player
  timeline.js        generated by tts.py
build/               intermediate files (TTS cache, narration, music, chunks, snapshots)
out/                 deliverables
```

## Notes

* **Rendering is deterministic.** Each frame depends only on its time, so chunks render in parallel and any frame can be re-rendered exactly.
* **Colour.** Chrome captures full-range JPEG frames. The encoder converts them to BT.709 TV range and writes the colour tags into the bitstream.
* **Voice licensing.** The narration uses Microsoft's online neural TTS through `edge-tts`. Review Microsoft's terms before distributing the video commercially. The music, visuals and code are original to this project.

---

This video was created by Uio and Claude.

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
