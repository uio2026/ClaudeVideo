# Galois Quintic Film Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 45–50 minute film, `galois-video/out/why_no_quintic_formula.mp4`, that fully proves the general polynomial of degree ≥ 5 has no solution in radicals, via Galois theory with the fundamental theorem proved on screen.

**Architecture:** A new folder `galois-video/` built like `algebra-video/`: `script.json` drives narration (edge-tts, word timings) → `web/timeline.js`; a deterministic web page (Canvas 2D + KaTeX overlay) draws every frame; `tools/render.mjs` renders it in headless Chrome; `tools/music.py` and `tools/mix.py` make the sound. A new `tools/verify.py` checks every computed claim and is the first build step.

**Tech Stack:** Python 3.10 (numpy, scipy, edge-tts, sympy if present, otherwise plain-Python exact arithmetic with `fractions`), Node 26 + puppeteer-core, KaTeX and fonts from the shared root `node_modules`, ffmpeg.

**Spec:** `docs/superpowers/specs/2026-12-06-galois-quintic-film-design.md`

## Global Constraints

- New folder `galois-video/` in this repository; register it in the root `package.json` workspaces.
- Bilingual subtitles: every line has `en` and `zh`; symbols get spoken forms in `say`.
- Narrator: `en-US-AvaMultilingualNeural` (female), as in the other films.
- Original background music synthesized in code; no samples.
- Last scene `end` speaks exactly: "This video was created by Uio and Claude." and "If you enjoyed it, please consider subscribing."
- Cover: `out/cover.png` (1920×1080) and `out/cover.jpg` (1280×720) via `node tools/render.mjs cover` and `web/cover.html`.
- `build.ps1`, `build.sh`, `clean.ps1`, `clean.sh` from the repository's script generator; steps `verify, tts, music, mix, render, mux, cover`; Windows, macOS and Linux.
- `galois-video/README.md` with one-step and step-by-step builds; a summary paragraph and table row in the root `README.md`.
- Length 45–50 minutes; chapter outline and proof chain exactly as in the spec (12 chapters).
- Permutations composed right to left; [g, h] = g h g⁻¹ h⁻¹; (a b c) = [(a b d), (a c e)].
- Commit on branch `uio-2026-12-05`; do not push (push only `main`, only when asked).

## Review Focus

- A line's spoken symbols (`say`) disagree with its on-screen formula: narration and picture must state the same mathematics.
- A Chinese term deviates from the standard vocabulary in the spec (域, 扩张, 次数, 群, 正规子群, 商群, 伽罗瓦群, 可解群, 根式, 对称群, 交错群, 换位子, 不动域).
- A proof step appears on screen before the narration reaches it, or lingers into the next lemma: cues must come from word timings.
- KaTeX formulas overflow the 1920×1080 frame or overlap the subtitles (bottom 180 px).
- The proof map lights a result before its proof finishes, or misses one.

---

### Task 1: Verified mathematics

**Files:**
- Create: `galois-video/tools/verify.py`

**Interfaces:**
- Produces: `python tools/verify.py` exits 0 and prints `ok  <claim>` per check; exits 1 on the first failure. Writes nothing.

- [ ] **Step 1: Write the checks** (each is an `ok(cond, claim)` call):
  - quadratic formula on x² − 5x + 6 gives {2, 3};
  - Cardano on x³ − 6x − 9 gives the real root 3 (numerically, |residual| < 1e-9);
  - Ferrari's resolvent approach solves x⁴ − 10x² + 1 (roots ±√2 ± √3);
  - [ℚ(√2,√3):ℚ] = 4, minimal polynomial of √2+√3 is x⁴ − 10x² + 1;
  - Gal(ℚ(√2,√3)/ℚ) has 4 elements, each of order ≤ 2;
  - x³ − 2: splitting field degree 6, group ≅ S₃ (all 6 permutations of the roots preserve the relations generating the ideal);
  - derived series: S₃ ⊃ A₃ ⊃ 1; S₄ ⊃ A₄ ⊃ V₄ ⊃ 1; S₅ ⊃ A₅ = [A₅, A₅];
  - every 3-cycle of S₅ is a commutator of two 3-cycles; (a b c) = [(a b d), (a c e)] right to left;
  - the same lemma fails in S₄ (some 3-cycle is not such a commutator);
  - leading-monomial claim for n = 3, 4: distinct exponent tuples give distinct leading monomials of s₁^{a₁}…sₙ^{aₙ};
  - Vieta for n = 5 numerically on random roots.
- [ ] **Step 2: Run** `python tools/verify.py` → every line `ok`, exit 0.
- [ ] **Step 3: Commit** `galois-video/tools/verify.py`.

### Task 2: The script

**Files:**
- Create: `galois-video/script.json` (format of `puzzle-video/script.json`: `title`, `subtitle`, `voice`, `rate`, `gap`, `scenes[{id, pre, post, chapter?, lines[{en, say?, zh, gap?}]}]`)
- Create: `galois-video/tools/tts.py` (copy of `puzzle-video/tools/tts.py`)

**Interfaces:**
- Produces: scene ids `intro, formulas, groups, fields, splitting, galois, artin, fundamental, radicals, general, five, conclusion, end`; chapters I–XI on all but `intro` and `end`.

- [ ] **Step 1:** Write the lines chapter by chapter following the spec's proof chain; each proved result has one line stating it and the proof's steps as following lines.
- [ ] **Step 2: Check** with a one-off node count: 5,800–6,800 English words; every line has `zh`.
- [ ] **Step 3: Run** `python tools/tts.py` → prints total duration between 44:00 and 51:00.
- [ ] **Step 4: Commit** script, `tools/tts.py`, `web/timeline.js`, `out/*.srt`.

### Task 3: Engine and proof map

**Files:**
- Create: `galois-video/web/{index.html, style.css, core.js, main.js, math.js}`; `galois-video/tools/{render.mjs, mix.py, lab.mjs}` (copied from `algebra-video` with the shared-node_modules and platform fixes already there; output name `why_no_quintic_formula.mp4`)

**Interfaces:**
- Produces in `math.js`: `defTex(id, latex, size, color)`, `tex(id, x, y, {alpha, scale, reveal, anchor})` (from algebra's core); `theorem(ctx, {x, y, w, title, zh, kind:'lemma'|'theorem'|'definition'}, alpha)`; `steps(ctx, S, lineIdx[], x, y)` revealing one proof step per line; `PROOF_MAP.draw(ctx, T)` with nodes `tower, distinct, extend, order, artin, ftgt, unity, kummer, quotients, radical, independent, sn, commutator, notsolvable, theorem`, each lit when its owning scene's marked line ends.

- [ ] **Step 1:** Assemble the engine; scenes file empty except a test scene.
- [ ] **Step 2: Run** `node tools/render.mjs snap 5 60 600` → 3 frames, no `CONSOLE:` lines.
- [ ] **Step 3: Commit.**

### Task 4: Scenes I–IV (intro, formulas, groups, fields)

**Files:** Create `galois-video/web/scenes1.js`.

- [ ] **Step 1:** Draw each scene: history timeline; the three formulas typeset and evaluated on Task 1's examples; permutation diagrams with right-to-left composition; quotient G/N as cosets; field towers with bases multiplying (tower law).
- [ ] **Step 2: Run** `node tools/render.mjs snap <30%,60%,90% of each scene>` → no `CONSOLE:` and no `MISSED WORD CUES`; look at the frames.
- [ ] **Step 3: Commit.**

### Task 5: Scenes V–VIII (splitting, galois, artin, fundamental)

**Files:** Create `galois-video/web/scenes2.js`.

- [ ] **Step 1:** Draw: derivative/gcd lemma; extension lemma as a growing tree of choices counting to [L:K]; roots of x³ − 2 in the complex plane with automorphisms as arrows; Artin's linear system; the two lattices of ℚ(∛2, ω) mirrored.
- [ ] **Step 2: Run** snaps as in Task 4 → same expectations.
- [ ] **Step 3: Commit.**

### Task 6: Scenes IX–XII and end (radicals, general, five, conclusion, end)

**Files:** Create `galois-video/web/scenes3.js`.

- [ ] **Step 1:** Draw: roots of unity on the circle, ζ ↦ ζᵏ; Kummer multiplication by roots of unity; the radical tower and its group chain side by side; leading monomials as a staircase; S₄'s chain; the 3-cycle commutator computed step by step on five dots; the assembled proof map; end card.
- [ ] **Step 2: Run** snaps as in Task 4 → same expectations; also every `PROOF_MAP` node is lit by the start of `conclusion`.
- [ ] **Step 3: Commit.**

### Task 7: Sound, cover, scripts, READMEs

**Files:** Create `galois-video/tools/music.py`, `galois-video/web/cover.html`, `galois-video/README.md`, `galois-video/package.json`; generate `build.ps1/sh`, `clean.ps1/sh`; modify root `README.md`, `package.json`.

- [ ] **Step 1:** Music: calm, contemplative score following the chapters, ducking under the voice (as `puzzle-video/tools/music.py`).
- [ ] **Step 2: Run** `python tools/music.py` and `python tools/mix.py` → final line reads `I: -16.0 LUFS`.
- [ ] **Step 3: Run** `node tools/render.mjs cover` → `out/cover.png`, `out/cover.jpg`.
- [ ] **Step 4: Run** `sh -n build.sh clean.sh` and parse-check the `.ps1` files → no errors.
- [ ] **Step 5: Commit.**

### Task 8: Render and review

- [ ] **Step 1: Run** `./build.ps1 -From render` → `out/why_no_quintic_formula.mp4`, duration = timeline duration.
- [ ] **Step 2:** Contact sheet of one frame every 30 s; check subtitles, formulas, proof map; fix and re-render if needed.
- [ ] **Step 3: Commit** with the executable bit on the `.sh` files.
