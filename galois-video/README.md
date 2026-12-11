# Why There Is No Quintic Formula · 为什么没有五次方程求根公式

*A complete proof, step by step, with Galois theory · 伽罗瓦理论 · 一步一步的完整证明*

A 47-minute film that proves the general polynomial of degree five or more cannot be solved by radicals: no formula built from the coefficients with +, −, ×, ÷ and n-th roots gives its roots. It does not just state Galois theory. Every step is proved on screen, from the tower law to the fundamental theorem of Galois theory and the lemma on 3-cycles. The film assumes only school algebra and complex numbers.

The argument has three parts, and a proof map in the corner of the screen lights up each result as its proof ends:

1. **Radicals give solvable groups.** If the roots lie at the top of a radical tower, the Galois group can be taken apart into commutative layers.
2. **The general polynomial has every symmetry.** Its Galois group is the whole symmetric group Sₙ.
3. **Sₙ cannot be taken apart for n ≥ 5.** Every 3-cycle is a commutator of 3-cycles, for example (a b c) = [(a b d), (a c e)], so the 3-cycles never disappear down any chain of subgroups.

Everything is made by code in this folder:

* **Checked mathematics**: `tools/verify.py` checks every computed claim the film shows before anything is narrated or rendered. These include the worked formulas, the example fields and their Galois groups, the chains of S₃, S₄ and S₅, the commutator identity in both composition orders, and the leading-monomial argument. The build stops if a check fails.
* **Picture**: every frame is drawn by a deterministic web page (Canvas 2D, with formulas typeset by [KaTeX](https://katex.org)). Headless Chrome renders it frame by frame; ffmpeg encodes it. Each proof step appears on the word of the narration that states it.
* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, through [edge-tts](https://github.com/rany2/edge-tts)). Every symbol has a spoken form, so "[L : K]" is read as "the degree of L over K".
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original, contemplative 66 BPM score in D minor, synthesized sample by sample in Python: felt piano, strings, a soft bass and glass bells. Each chapter opens with a five-note motif, and the conclusion turns to D major. It ducks under the voice. No samples or recordings.

## Output

| File | What it is |
|---|---|
| `out/why_no_quintic_formula.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 47:07 |
| `cover.png`, `cover-vertical.png` | Covers: the film's closing frame with the bilingual title from `web/cover.html`; 1920×1080 and 1080×1920 PNG |
| `out/cover.jpg` | The horizontal cover as a 1280×720 JPEG, for upload sites |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt`, `out/subtitles_bilingual.srt` | Subtitles |

## Chapters

| Time | Chapter | What is proved or shown |
|---|---|---|
| 0:00 | Opening | Babylon, the Italian contest of secrets, three centuries of failure; Ruffini, Abel and Galois; what the theorem does and does not say |
| 1:52 | I · Formulas That Exist 已有的公式 | The quadratic formula by completing the square; Cardano's formula derived and worked on x³ − 6x − 9; Ferrari's quartic; expressions in radicals and radical towers |
| 6:10 | II · Groups 群 | Permutations, composed right to left; Sₙ; abelian groups and commutators; Aₙ; homomorphisms, normal subgroups, cosets, quotients, Lagrange; G/N is abelian exactly when N contains every commutator |
| 10:59 | III · Fields and Degrees 域与次数 | Fields, extensions as vector spaces, degree; the **tower law**; minimal polynomials; [K(α) : K] equals the degree of α's minimal polynomial |
| 15:27 | IV · Roots and Splitting Fields 根与分裂域 | Splitting fields; irreducible polynomials have **distinct roots**; the **extension lemma**: exactly [L : K] extensions |
| 18:33 | V · The Galois Group 伽罗瓦群 | Automorphisms permute the roots; Gal(ℚ(√2, √3)/ℚ) and Gal(ℚ(∛2, ω)/ℚ) = S₃; **∣Gal(L/K)∣ = [L : K]** |
| 22:32 | VI · Fixed Fields 不动域 | Fixed fields; **Artin's theorem** [L : Lᴳ] = ∣G∣ (a linear system, and Dedekind's lemma) |
| 26:33 | VII · The Fundamental Theorem 基本定理 | Subgroups ↔ intermediate fields; normal subgroups ↔ splitting fields, with the quotient as the Galois group; the lattices of x³ − 2 |
| 31:27 | VIII · Radicals Make Commutative Layers 根式只能造出交换的层 | Roots of unity and n-th roots give abelian groups; solvable groups, their subgroups and quotients; **a radical tower gives a solvable Galois group** |
| 35:55 | IX · The General Polynomial 一般多项式 | Roots as independent variables; elementary symmetric polynomials; **algebraic independence** by leading monomials; **Gal = Sₙ** |
| 40:08 | X · Five Is Where It Breaks 在五处断裂 | S₂, S₃, S₄ are solvable; **every 3-cycle is a commutator of 3-cycles** for n ≥ 5; **Sₙ is not solvable** |
| 44:07 | XI · Why There Is No Formula 为什么没有公式 | The proof assembled; Galois's criterion; x⁵ − 2 versus x⁵ − x − 1; Galois's last night, and Abel |
| 46:57 | End card | Created by Uio and Claude, and an invitation to subscribe |

### Notes on the mathematics

* The base field is ℚ, so every field in the film contains ℚ (characteristic 0), which is what makes roots of irreducible polynomials distinct.
* Permutations are composed **right to left**, like functions: gh means "first h, then g", and [g, h] = g h g⁻¹ h⁻¹. With that convention (a b c) = [(a b d), (a c e)]; composed left to right, the same commutator is (a e d). The lemma holds either way, but the film keeps one convention throughout, and `tools/verify.py` checks both.
* The converse (a solvable group gives a formula) and the facts that x⁵ − 2 is solvable and x⁵ − x − 1 is not are stated, not proved.
* `tools/mapcheck.cjs` checks that the proof map lights each result after every result it depends on, and that the final theorem lights only in the conclusion.

## How it works

```
tools/verify.py ──(every computed claim checked)
script.json ──tts.py──► narration + word timings ──► web/timeline.js ──► music.py
                                                          │
web/math.js + web/scenes*.js ◄────────────────────────────┘   (proof steps appear on their spoken words)
        │ render.mjs: headless Chrome, frame by frame
        ▼
   build/video.mp4 ──mix.py --mux──► out/why_no_quintic_formula.mp4
```

* `web/core.js` holds the palette, scene timing, the KaTeX overlay, the background, the chapter card and the subtitles.
* `web/math.js` holds the film's furniture: theorem, lemma and definition cards; proof steps revealed one per spoken line; the proof map with its fifteen results; and shared pictures (permutations on dots, the roots of x³ − 2, Hasse diagrams).

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy` and `scipy`
* **Node.js 18+** (tested with 26). `npm install` adds `puppeteer-core`, KaTeX and the Cormorant Garamond and Inter fonts. Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg and ffprobe** on `PATH`
* **Noto Serif SC** and **Noto Sans SC** installed as system fonts, for the Chinese text
* **An internet connection, for the narration step only.** Everything else runs offline.

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/why_no_quintic_formula.mp4`, the covers to `cover.png` and `cover-vertical.png`, and a 1280×720 copy of the horizontal one to `out/cover.jpg`. Rendering 47 minutes takes a while: about 85,000 frames on six Chrome workers. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; add `-All` (`--all`) to also discard the cached narration.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `verify`, `tts`, `music`, `mix`, `render`, `mux` and `cover`. To run them by hand, use these commands from this video's folder. On macOS and Linux, type `python3` where these commands say `python`.

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy
```
```powershell
python tools/verify.py
```
```powershell
python tools/tts.py
```
```powershell
python tools/music.py
```
```powershell
python tools/mix.py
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

`web/timeline.js` is committed, so you can preview and render the picture without running the narration step.

### Previewing

* `node tools/render.mjs snap 100 200 300`: render single frames to `build/snaps/` and report console errors and any word cue that could not be found in the narration.
* `node tools/mapcheck.cjs`: check the proof map against the timeline.
* Open `web/index.html` through a local web server run from the repository root (for example `npx http-server -p 8080`, then `http://localhost:8080/galois-video/web/index.html`) for a live preview with sound (after the `mix` step), scrubbing, the arrow keys, and `?t=600` to start at 10:00.

## Project layout

```
script.json          narration and subtitles, scene by scene (English, Chinese, and how to say the symbols)
tools/
  verify.py          checks every computed claim the film shows
  mathlib.py         exact and numerical helpers for verify.py
  tts.py             narration, timeline, subtitles
  music.py           the score
  mix.py             mix and mux
  render.mjs         frame renderer, snapshots and the covers
  mapcheck.cjs       checks the proof map's order against the timeline
web/
  core.js            palette, scene timing, KaTeX overlay, background, chapter HUD, subtitles
  math.js            theorem cards, proof steps, cues and panels, the proof map, shared pictures
  scenes1.js         opening and chapters I-III
  scenes2.js         chapters IV-VII
  scenes3.js         chapters VIII-XI and the end card
  cover.html         the covers' title layers, horizontal and vertical
build.ps1, build.sh  build the film in one step, or step by step
clean.ps1, clean.sh  remove the last build's output
```

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)); KaTeX is under the MIT License.
