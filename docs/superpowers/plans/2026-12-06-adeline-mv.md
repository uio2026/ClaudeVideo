# Ballade pour Adeline (Julie Manet Music Video) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 2:50 music video, `adeline-video/out/ballade_pour_adeline.mp4`, in which Julie Manet grows up through her mother Berthe Morisot's paintings, cut and moved to Uio's recording of *Ballade pour Adeline*.

**Architecture:** A new folder `adeline-video/` built from `norse-video/`'s picture machinery. `art/catalog.json` lists the paintings; `tools/fetch_art.py` downloads and credits them and `tools/check_art.py` gates them. `tools/analyze.py` reads the recording named in `audio.json` (in the git-ignored `music/`), finds its beats and phrases, levels it, and writes `web/timeline.js` with each painting's slot; `tools/check_timeline.py` gates that. A deterministic Canvas 2D page (`web/mv.js` on `norse-video`'s camera) draws every frame; `tools/render.mjs` renders it and `tools/mux.py` joins it with the levelled recording.

**Tech Stack:** Python 3.10+ (numpy, scipy, Pillow), Node 18+ (tested 26) with puppeteer-core and fonts from the shared root `node_modules`, ffmpeg, Wikimedia Commons API.

**Spec:** `docs/superpowers/specs/2026-12-06-adeline-mv-design.md`

## Global Constraints

- New folder `adeline-video/`; title *Ballade pour Adeline* · 水边的阿狄丽娜; film `out/ballade_pour_adeline.mp4`; register it in the root `package.json` workspaces.
- No narration, no subtitles, no original score, no spoken closing (CLAUDE.md: those are for videos that need explanation). On-screen words are only: the title, each painting's year-and-age caption and credit, the epilogue line, the end card.
- The music is only the recording named in `adeline-video/audio.json` (now `music/josepmonter-ballade-pour-adeline-835.mp3`, 163.76 s); it is never copied into git or altered beyond levelling to −16 LUFS / −1.5 dBTP.
- Every painting shown as Julie is Julie, with its real year; caption age = year − 1879 (born November 1878). *The Cradle* (1872) is not used.
- Public-domain paintings from Wikimedia Commons only (artists died before 1956), credited on screen and in `CREDITS.md`; never drawn at more than 1.5 × their pixels.
- Cuts on half-phrase (8-beat) or phrase boundaries, as dissolves of 1.5–2.5 s centred on a beat; each painting on screen 6–20 s; tempo searched in 50–90 BPM.
- Epilogue exactly: "Berthe Morisot painted her daughter until her death in 1895. Julie was sixteen." · "贝尔特·莫里索一直画着女儿，直到 1895 年去世。那年朱莉十六岁。"
- Credits: performer Josep Monter; composer Paul de Senneville (1976); end card "Created by Uio and Claude" and, as text, "If you enjoyed it, please consider subscribing".
- Build steps `fetch, analyze, render, mux, cover`; scripts from the repository's generator for Windows, macOS and Linux; `clean` keeps `build/art_src`. `README.md` with one-step and step-by-step builds and the rights note; summary paragraph and table row in the root `README.md`.
- Commit on branch `uio-2026-12-05`; do not push (push only `main`, only when asked).

## Review Focus

- A different recording (another tempo or length) named in `audio.json`: the analysis must still find its beats and fit the paintings, or fail saying which constraint broke. Test in Task 2 (a synthetic 72 BPM recording).
- The recording missing, or `audio.json` naming a file that is not there: `analyze.py` must stop with a message naming the path and `music/`, before anything is written. Test in Task 2.
- A detector locking onto double time (about 130 BPM): the tempo must come out in 50–90 BPM for the real recording. Test in Task 2.
- A painting too small for its camera move: `drawArt`'s `ART SCALE` warning must fire, and the film's snapshots must show none. Test in Task 3.
- The recording reaching git: `git ls-files music` must stay empty and `git check-ignore` must match it. Test in Task 5.

---

### Task 1: Paintings: survey, catalog, fetch, check

**Files:**
- Create: `adeline-video/art/catalog.json`, `adeline-video/audio.json` (`{"file": "../music/josepmonter-ballade-pour-adeline-835.mp3", "duration": 163.76, "performer": "Josep Monter", "composer": "Paul de Senneville", "year": 1976}`), `adeline-video/tools/fetch_art.py` (copy of `norse-video/tools/fetch_art.py`; User-Agent "AdelineMVBuilder/1.0 (offline educational video render)"; `CREDITS.md` gains a "Music" section from `audio.json`: the performer, the composer and year, and that the recording is supplied by the builder and not in the repository), `adeline-video/tools/check_art.py`
- Produces (generated, committed): `adeline-video/web/art.js`, `adeline-video/art/credits.json`, `adeline-video/CREDITS.md`

**Interfaces:**
- Produces: catalog entries in `norse-video`'s schema (`id, file, dl, died, title{en,zh}, artist{en,zh}, date{en,zh}, medium{en,zh}, place{en,zh}, details?`) plus `year` (int), `julie` (bool), `hold` (1 or 2: preferred number of half-phrases) and `move: {from: {u, v, z}, to: {u, v, z}}`; listed in film order, the opening portrait of the mother first. `web/art.js` defines `ART` as in `norse-video`.

- [ ] **Step 1: Write `check_art.py`** (from `norse-video`'s, BEATS removed): exit 1 printing the offender if an entry lacks a Commons credit, has a licence outside the FREE pattern, has `died` > 1955, has a prepared image under 800 px on its long side, if any entry after the first has `julie` false, if years are not non-decreasing, if the first entry is not a picture of Berthe Morisot, or if there are fewer than 14 or more than 18 entries. Run it now → FAIL (no catalog).
- [ ] **Step 2: Survey** Commons for the spec's candidates (and higher-resolution files of them: Google Art Project, museum scans), the finished *Cherry Tree* (1891), and the opening portrait (a Morisot self-portrait, or Édouard Manet's *Berthe Morisot with a Bouquet of Violets*, 1872). Write `catalog.json` with 15–17 works; `hold` 2 for the high-resolution and the key pictures (with her father, the doll, the cat, the violin, the 1894 mother-and-daughter, the Liberty hat).
- [ ] **Step 3: Run** `python tools/fetch_art.py` then `python tools/check_art.py` → `art ok: <N> works, 1880-1895`. Replace any rejected file and repeat.
- [ ] **Step 4: Commit** catalog, `audio.json`, tools, `web/art.js`, `art/credits.json`, `CREDITS.md`.

### Task 2: The recording: analysis, levelling, timeline

**Files:**
- Create: `adeline-video/tools/analyze.py`, `adeline-video/tools/check_timeline.py`
- Produces (generated): `build/audio.wav` (levelled, 48 kHz stereo), `build/preview_mix.m4a`, `build/analysis.json`; `web/timeline.js` (committed)

**Interfaces:**
- Consumes: `art/catalog.json` order, `year` and `hold`, and `audio.json` (Task 1).
- Produces: `python tools/analyze.py [--audio PATH]` (PATH overrides `audio.json`, for tests) → `window.TIMELINE = {duration, end_note, bpm, beats: [s...], units: [[t0, t1]...] (8-beat half-phrases of the body), opening: [0, t], fade: [t, end_note], slots: [{id, t0, t1}] (one per catalog entry, the first covering the opening), loud: [dB per 0.1 s], credits: {performer, composer, year} (from `audio.json`), scenes: [{id: 'mv', start: 0, end: duration, lines: []}]}`; `duration` = last note + 6.0 s.
- Produces: `python tools/check_timeline.py [timeline.js]` → `timeline ok: <bpm> BPM, <n> paintings, <duration>`, or exit 1 listing problems.

- [ ] **Step 1: Write `check_timeline.py`** asserting: the audio file in `audio.json` exists and its duration (ffprobe) is within 0.05 s of `duration`; 50 ≤ bpm ≤ 90; every slot boundary after the first lies within 0.1 s of a beat; every slot lasts 6–20 s; slots follow the catalog order and cover 0 … `end_note` without gaps; `duration` − `end_note` is 6.0 ± 0.5 s. Run it → FAIL (no timeline).
- [ ] **Step 2: Write the failing analysis tests** as a script `tools/test_analyze.py`: (a) a synthetic 120 s recording of soft piano-like plucks at 72 BPM, quiet first 6 s and a fade over the last 10 s, written to a temp WAV → `analyze.py --audio tmp.wav --out tmpdir` gives bpm within 1 of 72, every detected beat within 0.03 s of a true beat, and a timeline `check_timeline.py` accepts; (b) `--audio missing.mp3` exits 1 with a message containing "missing.mp3" and "music/", and writes nothing. Run → FAIL (no `analyze.py`).
- [ ] **Step 3: Implement `analyze.py`**: decode with ffmpeg to mono 22.05 kHz; RMS envelope and spectral-flux onsets (hop 512); tempo by autocorrelation of the flux restricted to 50–90 BPM; beat phase by maximising flux at the grid, then each beat nudged to the strongest onset within ±60 ms; `opening` ends at the first beat after the quiet start, `fade` starts where the 4-s smoothed loudness falls 6 dB below the body's median; body units = 8-beat groups whose phase is chosen so unit boundaries sit at the lowest flux; slots: opening portrait on `opening`, then catalog entries in order, each given `hold` units, then units added or removed (from `hold`-2 entries first) until they fill the body exactly, the last two entries spanning the fade; level the full recording with two-pass loudnorm (I −16, TP −1.5) to `build/audio.wav` and `build/preview_mix.m4a`.
- [ ] **Step 4: Run** `python tools/test_analyze.py` → all ok; `python tools/analyze.py` → bpm 50–90; `python tools/check_timeline.py` → `timeline ok`.
- [ ] **Step 5: Commit** the three tools and `web/timeline.js`.

### Task 3: Engine

**Files:**
- Create: `adeline-video/web/{index.html, style.css, core.js, main.js}` (from `norse-video/web`, keeping `IMG`/`loadImg`, `artGeom`, `drawArt` with its `ART SCALE` guard, `camAt`, `runShots`, `credit`, `text`, `BG`, vignette and grain; dropping `SUBS`, `HUD` chapter cards, word cues and the Norse furniture; a light, warm `BG`), `adeline-video/tools/render.mjs` (from `norse-video/tools`; title metadata "Ballade pour Adeline · 水边的阿狄丽娜"), `adeline-video/tools/mux.py` (joins `build/video.mp4` with `build/audio.wav`, padding silence to `duration`, AAC 256 kbps → `out/ballade_pour_adeline.mp4`), `adeline-video/package.json` (from `norse-video`, name `adeline-video`)

**Interfaces:**
- Consumes: `web/art.js` (Task 1), `web/timeline.js` (Task 2).
- Produces: `SCENES.mv = {draw(ctx, S)}` is the film's only scene (Task 4 writes it); `render.mjs snap/video/cover` as in `norse-video`.

- [ ] **Step 1: Write the guard test**: a test `SCENES.mv` drawing the smallest catalog picture at `z` 2.5 → `node tools/render.mjs snap 20` prints `CONSOLE: ART SCALE` (FAIL as intended).
- [ ] **Step 2: Assemble the engine** and replace the test scene with one running `runShots` over three catalog pictures at their catalog moves.
- [ ] **Step 3: Run** `node tools/render.mjs snap 5 40 80` → 3 frames, no `CONSOLE:`; look at them.
- [ ] **Step 4: Commit.**

### Task 4: The film

**Files:** Create `adeline-video/web/mv.js`.

**Interfaces:** Consumes `TIMELINE.slots`, `opening`, `fade`, `end_note`, `duration`, `loud`, `beats` (Task 2) and catalog `move`, `year`, `julie` (Task 1).

- [ ] **Step 1: Draw**: shots built from `TIMELINE.slots` (dissolve `xf` 2.5 s in the opening and the fade, else 1.8 s, centred on the slot boundary), each camera going from `move.from` to `move.to` with its pace eased by that slot's mean loudness; the title (*Ballade pour Adeline* · 水边的阿狄丽娜, and "Julie Manet, painted by her mother, Berthe Morisot, 1880–1895" · "朱莉·马奈，母亲贝尔特·莫里索笔下，1880–1895") over the opening; on each Julie painting a caption "<year> · Julie, <year − 1879> · 朱莉，<year − 1879> 岁" (bottom-left) with the credit (top-right, as `norse-video`); the epilogue over the last painting from the start of `fade`; the end card from `end_note` (the painting credits, the performer and composer from `TIMELINE.credits`, "Created by Uio and Claude", the subscribe line).
- [ ] **Step 2: Run** `node tools/render.mjs snap <the middle of every slot, the opening, a frame in each dissolve, the end card>` → no `CONSOLE:` (so no `ART SCALE`); contact sheets checked: captions never over the credit or the painting's subject, the epilogue legible, every dissolve on the beat.
- [ ] **Step 3: Commit.**

### Task 5: Cover, scripts, READMEs

**Files:** Create `adeline-video/web/cover.html`, `adeline-video/README.md`; generate `build.ps1/sh`, `clean.ps1/sh` (an `adeline-video` entry in the scratchpad `gen-scripts.mjs`: steps `fetch` → `tools/fetch_art.py`, `analyze` → `tools/analyze.py`, `render`, `mux` → `tools/mux.py`, `cover`; keep `art_src`); modify root `README.md` and `package.json`.

- [ ] **Step 1: Run** `node tools/render.mjs cover` → `out/cover.png`, `out/cover.jpg` (a high-resolution painting of Julie under the bilingual title); look at it.
- [ ] **Step 2:** README: what it is, the paintings in order with years and Julie's ages, where the audio goes (`music/`, `audio.json`) and the rights note (the composition and any recording are under copyright; the builder supplies the recording and is responsible for the right to use and publish it), requirements, one-step and step-by-step builds; root README summary paragraph and table row; root `package.json` workspaces.
- [ ] **Step 3: Run** `sh -n build.sh clean.sh`, parse the `.ps1` files, `./build.ps1 -Step analyze`, `git ls-files music` (→ empty) and `git check-ignore music/josepmonter-ballade-pour-adeline-835.mp3` (→ matched) → no errors.
- [ ] **Step 4: Commit** (with the executable bit on the `.sh` files).

### Task 6: Render and review

- [ ] **Step 1: Run** `./build.ps1 -From render` → `out/ballade_pour_adeline.mp4`, duration equal to `TIMELINE.duration`.
- [ ] **Step 2:** Contact sheets of one frame every 6 s from the film itself; check pictures, captions, credits, dissolves; fix and re-render if needed.
- [ ] **Step 3: Run** `python tools/check_art.py`, `python tools/check_timeline.py` and `python tools/test_analyze.py` once more → ok.
- [ ] **Step 4: Commit.**
