# Twilight of the Gods (Norse Mythology Film) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 19–22 minute film, `norse-video/out/twilight_of_the_gods.mp4`, retelling the Norse myths from Ginnungagap to the world's rising, carried by real public-domain pictures filmed with a virtual camera.

**Architecture:** A new folder `norse-video/` built like `art-video/`: `art/catalog.json` lists Wikimedia Commons pictures that `tools/fetch_art.py` downloads (cached in `build/art_src/`) and prepares (`build/art/`, `web/art.js`, `CREDITS.md`); `script.json` drives narration (edge-tts, word timings) → `web/timeline.js`; a deterministic Canvas 2D page films the pictures with camera moves cued to words (`runShots`); `tools/render.mjs` renders it; `tools/music.py` and `tools/mix.py` make the sound. Two new checkers gate the content: `tools/check_art.py` (licences, credits, coverage) and `tools/check_script.py` (length, names, refrain, closing).

**Tech Stack:** Python 3.10 (numpy, scipy, Pillow, edge-tts), Node 26 + puppeteer-core, fonts from the shared root `node_modules`, ffmpeg, Wikimedia Commons API.

**Spec:** `docs/superpowers/specs/2026-12-06-norse-mythology-film-design.md`

## Global Constraints

- New folder `norse-video/`; register it in the root `package.json` workspaces; title *Twilight of the Gods · 诸神的黄昏*; film `out/twilight_of_the_gods.mp4`.
- Length about 20 minutes: narration 19:00–22:30 total; about 2,700–3,000 English words.
- Narrator `en-US-AvaMultilingualNeural` (female). Bilingual subtitles: every line has `en` and `zh`; Old Norse names get spoken forms in `say`.
- Last scene `end` speaks exactly: "This video was created by Uio and Claude." and "If you enjoyed it, please consider subscribing."
- Pictures: only public-domain works or freely licensed photographs from Wikimedia Commons; credit on screen while shown, in `CREDITS.md`, and CC photographers named on the end card. Downloads live in `build/` and are not committed.
- Faithful to Snorri's *Prose Edda* and the *Poetic Edda*; follow Snorri where they differ. No pop-culture versions (Loki is Odin's blood-brother, not Thor's brother; no horned helmets), no modern extremist emblems, gore in one plain line at most.
- The seeress's refrain "Would you know more?" (*vituð ér enn, eða hvat?*) appears at most four times.
- Chinese names exactly as the spec's Language section (奥丁, 托尔, 洛基, 巴德尔, 提尔, 弗丽嘉, 海姆达尔, 弗雷, 芙蕾雅, 霍德尔, 赫尔, 芬里尔, 耶梦加得, 尤弥尔, 苏尔特尔, 世界树, 诸神黄昏, 阿斯加德, 米德加德, 约顿海姆, 妙尔尼尔, 女先知).
- Build steps `fetch, tts, music, mix, render, mux, cover`; scripts from the repository's generator for Windows, macOS and Linux; `README.md` with one-step and step-by-step builds; summary paragraph and table row in the root `README.md`.
- Commit on branch `uio-2026-12-05`; do not push (push only `main`, only when asked).

## Review Focus

- A picture whose licence is unclear (no `LicenseShortName`, or "fair use", or a modern artist still in copyright): `check_art.py` must reject it, and the film must not show it.
- The camera zooming into a picture beyond its resolution (soft, blurry frames): `drawArt` must warn on the console when a picture is drawn at more than 1.5× its pixel size, and the snapshot runs must show no such warning.
- Old Norse names mispronounced by the voice: every line whose `en` contains a name from the name list must have a `say` with its spoken form.
- On-screen text colliding: name tags, credits and chapter cards over the subtitles (bottom 180 px) or over each other.
- Pop-culture slips in narration or labels (Loki as Thor's brother, Valhalla as heaven, horned helmets in a chosen picture).

---

### Task 1: Pictures: survey, catalog, fetch, check

**Files:**
- Create: `norse-video/art/catalog.json`, `norse-video/tools/fetch_art.py` (copy of `art-video/tools/fetch_art.py`; UA "NorseMythFilmBuilder/1.0 (offline educational video render)"), `norse-video/tools/check_art.py`
- Produces (generated): `norse-video/web/art.js`, `norse-video/art/credits.json`, `norse-video/CREDITS.md`

**Interfaces:**
- Produces: catalog entries `{id, file, dl, beats: [beat ids], title{en,zh}, artist{en,zh}, date{en,zh}, medium{en,zh}, place{en,zh}, details?}` (art-video's schema plus `beats`); `web/art.js` defining the same `ART` object art-video's page reads; art ids used by Tasks 4–6.
- Beat ids (fixed list in `check_art.py`): `seeress, void, ymir, auðumbla, worldmaking, askembla, yggdrasil, norns, worldtree-creatures, mimir, odin-hanged, ravens, sif, dwarves-gifts, loki-children, fenrir-chains, tyr-hand, thor-hammer, thrym-bride, baldr-dreams, baldr-death, baldr-funeral, hermod-hel, loki-net, loki-bound, fimbulwinter, wolves-sun, heimdall-horn, naglfar, odin-fenrir, vidar, thor-serpent, surtr, rising, manuscript`.

- [ ] **Step 1: Survey.** Search Commons for every beat (illustrated Icelandic manuscripts such as SÁM 66 and NKS 1867 4to; Gotland picture stones; Gosforth Cross; Doepler, Frølich, Gehrts, Collingwood, Winge, Eckersberg, Pogany, Rackham, Dollman, Ernst Hansen, Hamilton). Record each pick in `catalog.json`, 40–60 works, every beat covered by at least one; note in `_note` any beat filled by a related work.
- [ ] **Step 2: Write `check_art.py`** (run after fetch): exit 1 and print the offender if any catalog entry lacks a credit in `credits.json`, has a licence outside `{Public domain, PD-*, CC0, CC BY *, CC BY-SA *}`, has an artist who died after 1955, has a prepared main image under 1,200 px on its long side, or if any beat id is uncovered. Run it now → FAIL (nothing fetched).
- [ ] **Step 3: Run** `python tools/fetch_art.py` then `python tools/check_art.py` → `art ok: <N> works, 35 beats covered`. Replace any rejected picture and repeat.
- [ ] **Step 4: Commit** catalog, tools, `web/art.js`, `art/credits.json`, `CREDITS.md`.

### Task 2: The script

**Files:**
- Create: `norse-video/script.json` (format of `galois-video/script.json`), `norse-video/tools/check_script.py`, `norse-video/tools/tts.py` (copy of `galois-video/tools/tts.py`, including the ∣ display rule)

**Interfaces:**
- Produces: scene ids `opening, void, tree, wisdom, loki, fenrir, hammer, baldr, bound, ragnarok, rising, epilogue, end`; chapters I–XI on `void … epilogue` with `{num, en, zh}`; `web/timeline.js`, `out/subtitles_*.srt`.

- [ ] **Step 1: Write `check_script.py`** asserting: the 13 scene ids in order; every line has `en` and `zh` with matching chunk counts; 2,700–3,100 English words; the refrain "Would you know more?" in at most 4 lines; the two exact closing sentences in `end`; for each name in `NAMES = {'Óðinn','Odin','Thor','Loki','Baldr','Týr','Tyr','Frigg','Heimdall','Freyr','Freyja','Höðr','Hel','Fenrir','Jörmungandr','Ymir','Surtr','Yggdrasil','Ragnarök','Ásgarðr','Asgard','Miðgarðr','Midgard','Jötunheimr','Mjölnir','Gleipnir','Sleipnir','Níðhöggr','Ratatoskr','Mímir','Hermóðr','Sigyn','Víðarr','Þrymr','Gjallarhorn','Naglfar','Huginn','Muninn','Auðumbla','Angrboða'}` whose spelling has a non-ASCII letter, a line containing it has a `say`; the Chinese renders each god with only the spec's form (reject 索尔, 雷神托尔 as a name, 巴德尔 variants 巴尔德/博德尔, 芬里厄, 尤弥尔 variants 伊米尔); and no `en` line matches `/Loki[^.]*Thor's brother|Thor's brother Loki|horned helmet/i`. Run on an empty file → FAIL.
- [ ] **Step 2: Write `script.json`**, chapter by chapter from the spec's story section, each chapter ending on a hook.
- [ ] **Step 3: Run** `python tools/check_script.py` → `script ok`.
- [ ] **Step 4: Run** `python tools/tts.py` → total duration between 19:00 and 22:30; tune line gaps if outside.
- [ ] **Step 5: Commit** script, tools, `web/timeline.js`, `out/*.srt`.

### Task 3: Engine

**Files:**
- Create: `norse-video/web/{index.html, style.css, core.js, main.js, norse.js}` (from `art-video/web`), `norse-video/tools/{render.mjs, mix.py}` (from `galois-video/tools`; output `twilight_of_the_gods.mp4`, title metadata "Twilight of the Gods · 诸神的黄昏")

**Interfaces:**
- Consumes: `web/art.js` (Task 1), `web/timeline.js` (Task 2).
- Produces in `core.js` (kept from art-video): `K(t, u, v, z)`, `camAt`, `drawArt(ctx, id, cam, o)`, `runShots(ctx, S, shots)`, `credit(ctx, id, a)`, `SceneTime` with `S.s(i)`, `S.e(i)`, `S.w(i, word, k)`; art-video's `chapterCard`, era ribbon (`yearX`, `ribbon`) and museum `wallLabel` removed, so `norse.js` owns the chapter card. Produces in `norse.js`: `chapterCard(ctx, S, a)` (number, English and Chinese title, a thin knotwork rule), `nameTag(ctx, on, en, zh, x, y, a)` ("Óðinn · Odin · 奥丁"), `refrain(ctx, a)` (Old Norse and English, centred), `grade(ctx, kind, a)` with kinds `'fire' | 'cold' | 'blaze' | 'dawn'`, `worldMap(ctx, cx, cy, s, a, burn)` (nine labelled worlds on the tree, burn 0..1 setting them alight), `ember(ctx, t, a)` (rising sparks).

- [ ] **Step 1: Add the resolution guard test**: in `drawArt`, `console.warn('ART SCALE', id, scale)` when the drawn scale exceeds 1.5 (once per id per frame); a test scene zooming one picture to 3× → `node tools/render.mjs snap 5` prints `CONSOLE: ART SCALE` (FAIL as intended).
- [ ] **Step 2: Assemble the engine** with a test scene that uses every `norse.js` function at a sane zoom.
- [ ] **Step 3: Run** `node tools/render.mjs snap 5 60 600` → 3 frames, no `CONSOLE:` lines; look at them.
- [ ] **Step 4: Commit.**

### Task 4: Scenes I–IV and the opening (opening, void, tree, wisdom, loki)

**Files:** Create `norse-video/web/scenes_a.js`.

- [ ] **Step 1:** Draw each scene as `runShots` lists whose camera keys land on spoken words; the opening in firelight (`grade('fire')`) with the seeress and the title card; `worldMap` over Yggdrasil; name tags at each first mention; the refrain where the script has it.
- [ ] **Step 2: Run** `node tools/render.mjs snap <the middle of every line of these scenes>` → no `CONSOLE:` (so no `ART SCALE`) and no `MISSED WORD CUES`; contact sheets checked for text over subtitles.
- [ ] **Step 3: Commit.**

### Task 5: Scenes V–VIII (fenrir, hammer, baldr, bound)

**Files:** Create `norse-video/web/scenes_b.js`. Steps as Task 4 (the hammer chapter lighter in grade and pace; Baldr's funeral in `grade('fire')`).

### Task 6: Scenes IX–XI and the end (ragnarok, rising, epilogue, end)

**Files:** Create `norse-video/web/scenes_c.js`. Steps as Task 4, plus: Fimbulwinter in `grade('cold')`, Surtr's fire in `grade('blaze')` with `worldMap(…, burn)` rising to 1, the rising in `grade('dawn')`, the epilogue on manuscript pages, and the end card with the two closing sentences and the names of the CC-licensed photographers from `art/credits.json`.

### Task 7: Sound, cover, scripts, READMEs

**Files:** Create `norse-video/tools/music.py`, `norse-video/web/cover.html`, `norse-video/README.md`, `norse-video/package.json`; generate `build.ps1/sh`, `clean.ps1/sh` (steps `fetch, tts, music, mix, render, mux, cover`; keep `build/tts` and `build/art_src`); modify root `README.md`, `package.json`.

- [ ] **Step 1:** Music per the spec's Sound section (drones, bowed-string melody, frame and deep drum, Heimdall's horn call on the line naming the Gjallarhorn, choir pad for the rising, a seeress theme on each refrain), ducking under the voice.
- [ ] **Step 2: Run** `python tools/music.py` and `python tools/mix.py` → `final: I: -16.0 LUFS`; per-chapter RMS within 4 dB of each other except Ragnarök (louder) and the rising (softer).
- [ ] **Step 3: Run** `node tools/render.mjs cover` → `out/cover.png`, `out/cover.jpg`; look at it.
- [ ] **Step 4: Run** `sh -n build.sh clean.sh` and parse the `.ps1` files → no errors.
- [ ] **Step 5: Commit** (with the executable bit on the `.sh` files).

### Task 8: Render and review

- [ ] **Step 1: Run** `./build.sh --from render` → `out/twilight_of_the_gods.mp4`, duration equal to the timeline's.
- [ ] **Step 2:** Contact sheets of one frame every 30 s; check pictures, credits, labels and subtitles; fix and re-render if needed.
- [ ] **Step 3:** Run `python tools/check_art.py` and `python tools/check_script.py` once more → ok.
