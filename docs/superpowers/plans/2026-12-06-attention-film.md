# Attention Is All You Need, Explained: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 24–26 minute film for engineers, `attention-video/out/attention_is_all_you_need.mp4`, explaining the Transformer of *Attention Is All You Need* layer by layer, with every tensor's shape, attention computed on screen with checked numbers, and a male narrator pinned in the script.

**Architecture:** A new folder `attention-video/` built like `galois-video/`. `tools/fetch_paper.py` downloads the paper from arXiv (or copies `papers/`), extracts its text and renders its figures and tables to `build/paper/` (not committed), writing `web/paper.js`. `tools/example.py` computes the worked example into `web/example.js`, and `tools/verify.py` checks every number against the paper's text or a recomputation. `script.json` drives narration (edge-tts, word timings, checked first by `tools/check_script.py`) → `web/timeline.js`. A deterministic Canvas 2D + KaTeX page draws every frame, using tensor, architecture-map and paper-figure components. `tools/render.mjs`, `tools/music.py` and `tools/mix.py` finish the film.

**Tech Stack:** Python 3.10+ (numpy, scipy, edge-tts 7.x, PyMuPDF ≥ 1.24 as `import pymupdf`), Node 18+ (tested 26) with puppeteer-core, KaTeX and fonts from the shared root `node_modules`, ffmpeg, arXiv.

**Spec:** `docs/superpowers/specs/2026-12-06-attention-film-design.md`

## Global Constraints

- New folder `attention-video/`; title *Attention Is All You Need, Explained · 《Attention Is All You Need》详解*, subtitle "The Transformer, layer by layer · 逐层拆解 Transformer"; film `out/attention_is_all_you_need.mp4`; register it in the root `package.json` workspaces.
- **Narrator `en-US-AndrewMultilingualNeural` (male), pinned in `script.json` `voice`: an explicit exception to CLAUDE.md's female default, for this film only; never changed on rebuilds.**
- Length 24:00–26:00; 3,100–3,500 English words. Bilingual subtitles: every line has `en` and `zh`; symbols get spoken forms in `say`.
- Last scene `end` speaks exactly: "This video was created by Uio and Claude." and "If you enjoyed it, please consider subscribing."
- The 2017 architecture as written: post-norm `LayerNorm(x + Sublayer(x))`, sinusoidal positions, encoder–decoder. Later changes only in the `after` scene, labelled as later.
- From the PDF, only figures and tables are shown, each with its credit on screen while visible; equations re-typeset in KaTeX; the authors' names typeset, never cropped from page 1. The PDF and its renders live in `build/` and are never committed.
- English→French BLEU is 41.8 (never 41.0). Base-model parameters: the film shows its own count (63.1 million) and says the paper reports 65 million.
- Chinese terms exactly as the spec (Transformer untranslated; 注意力, 自注意力, 多头注意力, 缩放点积注意力, 查询 / 键 / 值, 编码器 / 解码器, 编码器-解码器注意力, 词元, 嵌入, 位置编码, 残差连接, 层归一化, 前馈网络, 掩码, 束搜索, 学习率, 预热, 标签平滑, 困惑度, 循环神经网络, 卷积, 并行); never 变压器.
- Build steps `fetch, verify, tts, music, mix, render, mux, cover`; scripts from the repository's generator for Windows, macOS and Linux; `clean` keeps `build/tts` and `build/paper` unless `-All`/`--all`.
- `README.md` with one-step and step-by-step builds; summary paragraph and table row in the root `README.md`.
- Commit on branch `uio-2026-12-05`; do not push (push only `main`, only when asked).

## Review Focus

- A rebuild with a changed narrator (someone sets `voice` back to Ava, the house default): `check_script.py` must fail naming the voice, and `tts.py` must stop before synthesizing. Test in Task 3.
- arXiv unreachable or serving a different version: `fetch_paper.py` must use `papers/attention_is_all_you_need.pdf` when present, and must reject any PDF that is not v7 with 15 pages, saying what it expected. Test in Task 1.
- A number in the narration that is in neither the paper nor the checked computations (a typo such as 41.0 or 2,084): `check_script.py` must fail naming the number. Test in Task 3.
- A paper figure zoomed past its pixels, or a tensor grid drawn over the subtitles (below y = 900) or off-frame: the page must `console.warn` (`FIG SCALE`, `LAYOUT`), which `render.mjs snap` reports as `CONSOLE:`. Tests in Task 4.
- A worked-example number typed into a scene by hand instead of read from `EX`: the scene files must contain no two-decimal numeric literals. Test in Task 5.

---

### Task 1: The paper: fetch, check, figures

**Files:**
- Create: `attention-video/tools/fetch_paper.py`
- Produces (generated): `build/paper/attention_is_all_you_need_v7.pdf`, `build/paper/paper.txt`, `build/paper/<id>.png`; `attention-video/web/paper.js` (committed)

**Interfaces:**
- Produces: `python tools/fetch_paper.py [--pdf PATH]` → prints `paper ok: 15 pages, 10 figures and tables`, exit 0; exit 1 with the reason otherwise. `--pdf` uses that file instead of downloading (for the test).
- Produces: `window.PAPER = {<id>: {src: '../build/paper/<id>.png', w, h, credit: {en, zh}}}` with ids `fig1, fig2a, fig2b, table1, table2, table3, table4, fig3, fig4, fig5`; `paper.txt` with one `===== page N` header per page (the scratchpad extraction's format).

- [ ] **Step 1: Write the checks first**: the script exits 1 unless the PDF has 15 pages, page 1 contains "Attention Is All You Need" and "1706.03762v7", and every PNG exists with Figures 3–5 and Tables 1–4 at least 2,000 px wide. Run `python tools/fetch_paper.py --pdf tools/fetch_paper.py` → `FAIL not a PDF …`; run it on a one-page PDF made with pymupdf in the scratchpad → `FAIL expected 15 pages (arXiv 1706.03762v7), got 1`.
- [ ] **Step 2: Implement.** Source order: `--pdf`, then `../papers/attention_is_all_you_need.pdf`, then `https://arxiv.org/pdf/1706.03762v7` (User-Agent "AttentionFilmBuilder/1.0 (offline educational video render)", cached in `build/paper/`). Extract the text. `fig1`, `fig2a`, `fig2b`: the embedded images on pages 3 and 4 at native size (1520×2239, 445×884, 835×1282). Tables 1–4 (pages 6, 8, 9, 10) and Figures 3–5 (pages 13, 14, 15): render at 400 dpi, clipped to the region between the caption and the surrounding text (found with `page.search_for`), with white margins trimmed. Credit per id, e.g. en "Figure 1 · Vaswani et al., “Attention Is All You Need”, NIPS 2017 · reproduced with Google's permission for scholarly use", zh "图 1 · Vaswani 等，《Attention Is All You Need》，NIPS 2017 · 经 Google 许可用于学术用途".
- [ ] **Step 3: Run** `python tools/fetch_paper.py` → `paper ok: 15 pages, 10 figures and tables`; look at a contact sheet of the 10 PNGs (each crop holds its whole figure or table and nothing else).
- [ ] **Step 4: Commit** `tools/fetch_paper.py`, `web/paper.js`.

### Task 2: The worked example and verification

**Files:**
- Create: `attention-video/tools/example.py`, `attention-video/tools/verify.py`, `attention-video/tools/facts.json`
- Produces (generated, committed): `attention-video/web/example.js`

**Interfaces:**
- Consumes: `build/paper/paper.txt` (Task 1).
- Produces: `window.EX = {tokens: {en: ['the','cat','sat','down'], de: ['die','Katze','setzte','sich'], dec: ['<s>','die','Katze','setzte']}, X, Wq, Wk, Wv, Q, K, V, S, Ss, A, O, masked: {X, Q, K, V, S, Ss, A, O}, cross: {Xd, Q, K, V, S, Ss, A, O}, sat: {raw, scaled, pRaw, pScaled}, params: {att, ffn, enc, dec, emb, total, bigTotal}, cost: {n, d, attn, rnn}}`; matrices as arrays of rows, full floats; masked entries above the diagonal of `masked.Ss` as `null` (drawn "−∞").
- Produces: `tools/facts.json` = `{paper: [{value, phrase}], computed: [{value, key}], outside: [{value, what, source}], free: [value]}`, read by `check_script.py` (Task 3).
- Produces: `python tools/verify.py` → one `ok  <claim>` line per check, exit 0; `FAIL <claim>` and exit 1 at the first failure.

- [ ] **Step 1: Write `verify.py`** with these checks, each recomputing independently (per-query loops, not the matrix formulas `example.py` uses):
  - toy sizes d_model = dₖ = 4, √dₖ = 2; Q = XWq, K = XWk, V = XWv; `O` equals softmax(QKᵀ/2)V within 1e-9;
  - every row of `A`, `masked.A`, `cross.A` sums to 1 within 1e-12; every row of `A` has its largest weight in (0.35, 0.9); row "sat" of `A` puts its largest off-diagonal weight on "cat";
  - `masked.A[i][j] == 0` exactly for j > i, and row 0 is [1, 0, 0, 0];
  - each row of `cross.A` has its largest weight on the aligned word (die→the, Katze→cat, setzte→sat, sich→down);
  - self-attention without positions is permutation-equivariant (seeded X of 6 × 8, random permutation, within 1e-9);
  - Var(q·k) for dₖ = 64 over 200,000 seeded samples is within 2 % of 64; for `sat`, max softmax(raw) > 0.95 and max softmax(raw / 8) < 0.8;
  - PE(pos + k) is the rotation by k·ωᵢ of PE(pos) for every pair i, pos 0–50, k ∈ {1, 5, 20}, within 1e-9; wavelengths lie in [2π, 10000·2π], the longest within 4 % of 10000·2π;
  - `params` = attention 1,050,624, feed-forward 2,099,712, encoder layer 3,152,384, decoder layer 4,204,032, embedding 18,944,000, total 63,082,496, big model 214,245,376 (vocabulary 37,000, biases and LayerNorm included);
  - learning rate 512^−0.5·min(s^−0.5, s·4000^−1.5) peaks at s = 4,000 with 6.99 × 10⁻⁴ over s = 1…100,000;
  - training cost = hours × 8 GPUs × 9.5 TFLOPS: 3.3 × 10¹⁸ (12 h) and 2.3 × 10¹⁹ (3.5 days), to two significant figures;
  - every `facts.paper` phrase occurs in `paper.txt` (whitespace normalized); every `facts.computed` value equals the formatted value of its key (e.g. `params_total_M` → "63.1").
- [ ] **Step 2: Run** `python tools/verify.py` → `FAIL` (no `web/example.js` yet).
- [ ] **Step 3: Write `example.py`**: X, Wq, Wk, Wv of small integers in −2…2 for "the cat sat down", chosen (by a seeded search if needed) to pass the checks above; the decoder side the same way for the masked and cross-attention examples; writes `web/example.js`. Write `facts.json` with every paper number the script will use (at least: 2017, 8 authors, 6 layers, 512, 8 heads, 64, 2048, 37000, 4.5 million, 36M, 25000, 8 P100, 100,000 steps, 12 hours, 300,000, 3.5 days, 0.9, 0.98, 10^−9, 4000, 0.1, 28.4, 41.8, 2.0 BLEU, 65 million, 213, 0.9 BLEU for one head, 25.7 / 25.8, beam 4, α 0.6, 5 and 20 checkpoints, 91.3, 92.7, 2014, 1409.0473), each with its phrase as PyMuPDF extracts it; the outside facts (June 2017 arXiv submission; GPT 2018; BERT 2018; Vision Transformer 2020) with their sources.
- [ ] **Step 4: Run** `python tools/verify.py` → every line `ok`, exit 0.
- [ ] **Step 5: Commit** the three tools and `web/example.js`.

### Task 3: The script

**Files:**
- Create: `attention-video/script.json` (format of `galois-video/script.json`), `attention-video/tools/check_script.py`, `attention-video/tools/tts.py` (copy of `galois-video/tools/tts.py`, keeping the ∣ display rule; it runs `check_script.py` first and exits 1 if it fails)
- Produces (generated): `web/timeline.js`, `out/subtitles_{en,zh,bilingual}.srt`

**Interfaces:**
- Consumes: `tools/facts.json` (Task 2).
- Produces: scene ids `opening, problem, tokens, attention, heads, layer, order, decoder, training, why, results, after, end`; chapters I–XI on `problem … after` with `{num, en, zh}`: The Problem · 问题所在; Tokens to Vectors · 从词元到向量; Scaled Dot-Product Attention · 缩放点积注意力; Multi-Head Attention · 多头注意力; One Layer, Then Six · 一层，然后六层; Where Is the Order? · 顺序在哪里; The Decoder · 解码器; Training · 训练; Why Self-Attention · 为什么用自注意力; Results · 结果; What Came After · 之后的故事.
- Produces: `python tools/check_script.py [path]` → `script ok: <words> words, <lines> lines`, or exit 1 listing every problem.

- [ ] **Step 1: Write `check_script.py`** asserting:
  - `voice == "en-US-AndrewMultilingualNeural"`, else "the narrator is pinned to Andrew (male) at Uio's request; do not change it";
  - the 13 scene ids in order; chapters on the 11 middle scenes; every line has `en` and `zh` with matching `|` chunk counts; 3,100–3,500 English words;
  - the two exact closing sentences in `end`;
  - every line whose `en` contains ᵀ, √, a Unicode subscript or superscript, ×, α, β, ε, `^` or `_` has a `say`;
  - every number token in `en` (`\d[\d,]*(\.\d+)?`) is a `value` in `facts.json` (`paper`, `computed`, `outside` or `free`);
  - `zh` never contains 变压器, 变换器, 转换器, 自我注意, 令牌, 遮罩, 层标准化, 集束搜索 or 热身; `en` never matches `/invent\w* (the )?attention|41\.0/i`.

  Run it with no `script.json` → FAIL; then on a scratch copy of a valid script with `voice` set to `en-US-AvaMultilingualNeural` → FAIL naming the voice; and with "41.0" in a line → FAIL naming 41.0. (These scratch runs happen after Step 2 for the last two.)
- [ ] **Step 2: Write `script.json`**, scene by scene from the spec's chapter outline, with the running example and the spoken forms ("Q K transpose", "the square root of d k", "n by 512", "d model", "ten to the minus nine", "P one hundred"). Subtitles write W_Q, W_K, W_V, W_O and shapes as [n × 512].
- [ ] **Step 3: Run** `python tools/check_script.py` → `script ok`; run the two scratch failures from Step 1 → both FAIL as expected.
- [ ] **Step 4: Run** `python tools/tts.py` → total between 24:00 and 26:00; tune `gap`, `pre` and `post` if outside.
- [ ] **Step 5: Commit** script, tools, `web/timeline.js`, `out/*.srt`.

### Task 4: Engine

**Files:**
- Create: `attention-video/web/{index.html, style.css, core.js, main.js, math.js}` (from `galois-video/web`, keeping `defTex`/`tex`, `cue`/`vis`/`prog`/`show`/`label`/`panels`/`defs`, `SceneTime`, `SUBS`; dropping `PROOF_MAP` and the permutation drawings), `attention-video/web/{tensor.js, arch.js, figs.js}`, `attention-video/tools/{render.mjs, mix.py}` (from `galois-video/tools`; output `attention_is_all_you_need.mp4`, title metadata "Attention Is All You Need, Explained · 《Attention Is All You Need》详解"), `attention-video/package.json` (from `galois-video`, name `attention-video`)

**Interfaces:**
- Consumes: `web/paper.js` (Task 1), `web/example.js` (Task 2), `web/timeline.js` (Task 3).
- Produces in `tensor.js`:
  - `valueColor(v, kind)`: diverging colour; kinds `'q' | 'k' | 'v' | 'o' | 'w' | 'a'` (blue, amber, green, violet, grey, heat);
  - `grid(ctx, M, x, y, o)` → `{x, y, w, h}`; `o = {cell, digits = 2, kind, label, shape, alpha, reveal (0..1, row by row), hi: {rows, cols, cells}, mask (0..1: shade above the diagonal, show −∞), values = true}`; `console.warn('LAYOUT', label)` if the box extends below y = 900 or outside 0…1920 × 0…1080;
  - `slab(ctx, x, y, w, h, o)` → box: an abstract tensor with its shape label ("[n × 512]"), `o = {kind, shape, depth (stacked copies, for heads), alpha}`;
  - `matmul(ctx, A, B, Cm, boxes, p, o)`: row i of A sweeping column j of B and filling C cell by cell as p goes 0 → 1 (`boxes` from `grid`);
  - `rowBars(ctx, values, x, y, w, h, o)`: one row as bars (softmax weights, label smoothing);
  - `splitHeads(ctx, x, y, p, o)`: one [n × 512] slab splitting into 8 [n × 64] (p 0 → 1) and concatenating back (p 1 → 2).
- Produces in `arch.js`: `ARCH.draw(ctx, x, y, s, {built, lit, a})` with block ids `in-emb, in-pe, enc-mha, enc-an1, enc-ff, enc-an2, out-emb, out-pe, dec-mmha, dec-an1, dec-cross, dec-an2, dec-ff, dec-an3, linear, softmax` (plus their arrows and residual paths), colours sampled from the `fig1` image (attention orange, feed-forward blue, Add & Norm yellow, embedding pink, linear lavender, softmax green); `ARCH.mini(ctx, lit, a)`: a small map in the top-right corner.
- Produces in `figs.js`: `paperFig(ctx, id, cam, a)` with `cam = {u, v, z}` (centre in image fractions, z = 1 fits the area above the subtitles), drawing `PAPER[id]` and its credit at bottom-left above the subtitles; `console.warn('FIG SCALE', id, density)` when drawn at more than 1.5 screen pixels per image pixel. `plot(ctx, box, series, o)` (axes, ticks, curves); `heat(ctx, M, x, y, w, h, o)` (heatmaps: positional encoding, attention).

- [ ] **Step 1: Write the guard tests**: a test scene drawing `paperFig('fig2a', {u: .5, v: .5, z: 4})` and a `grid` at y = 950 → `node tools/render.mjs snap 5` prints `CONSOLE:` with `FIG SCALE` and `LAYOUT` (FAIL as intended).
- [ ] **Step 2: Assemble the engine**; replace the test scene with one using every `tensor.js`, `arch.js` and `figs.js` function at sane sizes, with `EX` data.
- [ ] **Step 3: Run** `node tools/render.mjs snap 5 60 600` → 3 frames, no `CONSOLE:`; look at them.
- [ ] **Step 4: Commit.**

### Task 5: Opening and chapters I–III (opening, problem, tokens, attention)

**Files:** Create `attention-video/web/scenes_a.js`.

- [ ] **Step 1:** Draw: the opening (title card; the authors' names typeset; "June 2017"); a recurrent chain hᵗ⁻¹ → hᵗ against attention's all-to-all; tokens → embedding lookup → X [n × 512] (×√512); the core worked example from `EX`: Q, K, V by `matmul`, scores, ÷2, softmax rows as `rowBars`, × V, with Equation (1) in KaTeX and `fig2a` as its source; the √dₖ argument with `EX.sat` (unscaled softmax collapsing to one-hot, scaled spreading out). `ARCH.draw` building up the input side; `ARCH.mini` during chapters.
- [ ] **Step 2: Run** `grep -nE "[^0-9.][0-9]+\.[0-9]{2}\b" web/scenes_a.js` → no matches (worked-example numbers come from `EX`).
- [ ] **Step 3: Run** `node tools/render.mjs snap <the middle of every line of these scenes>` → no `CONSOLE:` and no `MISSED WORD CUES`; contact sheets checked for text over the subtitles and for formulas against the narration.
- [ ] **Step 4: Commit.**

### Task 6: Chapters IV–VII (heads, layer, order, decoder)

**Files:** Create `attention-video/web/scenes_b.js`. Steps as Task 5, drawing: `splitHeads` with the real shapes and W_O; Table 3 rows (A) by `paperFig('table3', …)` zoomed to the rows; `fig2b`; LayerNorm(x + Sublayer(x)) with the residual path lit on `ARCH`; the feed-forward 512 → 2048 → 512; the parameter count from `EX.params` (63.1 million, with the paper's 65 million beside it); six layers stacking; the shuffle demonstration; the positional-encoding `heat` map and one sine–cosine pair rotating; Table 3 row (E) (learned positions 25.7 against 25.8 BLEU); the decoder: shifted input, the masked example from `EX.masked` (−∞ above the diagonal), cross-attention from `EX.cross` with "Katze" lighting "cat", the vocabulary softmax [m × 37,000], the shared embedding matrix, and beam search.

### Task 7: Chapters VIII–XI and the end (training, why, results, after, end)

**Files:** Create `attention-video/web/scenes_c.js`. Steps as Task 5, drawing: the data and hardware facts; the learning-rate curve by `plot` with the peak at step 4,000 marked; label smoothing as `rowBars`; Table 1 by `paperFig('table1', …)` beside a drawn chain-versus-all-to-all and the `EX.cost` example; Table 2 with its rows lit and the recomputed costs; Table 3 and Table 4 glimpses; Figures 3–5 with "making … more difficult" and "its" zoomed; the descendants (decoder alone → GPT 2018, encoder alone → BERT 2018, patches → Vision Transformer 2020) split off the full `ARCH`; normalization moving before each sub-layer, labelled as later; the eight authors' names, equal contributors in random order; the end card with the two closing sentences and the paper's credit.

### Task 8: Sound, cover, scripts, READMEs

**Files:** Create `attention-video/tools/music.py`, `attention-video/web/cover.html`, `attention-video/README.md`; generate `build.ps1/sh`, `clean.ps1/sh` (add an `attention-video` entry to the scratchpad `gen-scripts.mjs`: steps `fetch` → `tools/fetch_paper.py`, `verify`, `tts`, `music`, `mix`, `render`, `mux`, `cover`; keep `tts` and `paper`); modify root `README.md` and `package.json`.

- [ ] **Step 1:** Music per the spec: calm, precise, soft electronic colours (sine and FM pads, a mallet or plucked motif, a light clock-like pulse); the motif in eight voices in canon during `heads`; ducking under the voice.
- [ ] **Step 2: Run** `python tools/music.py` and `python tools/mix.py` → `final: I: -16.0 LUFS`; per-chapter RMS within 4 dB of each other.
- [ ] **Step 3: Run** `node tools/render.mjs cover` → `out/cover.png`, `out/cover.jpg` (the lit architecture behind the bilingual title); look at it.
- [ ] **Step 4:** README per the spec's Deliverables (chapters with times, the paper's credit and Google's permission line, the 41.8/41.0 and 63.1/65 notes, the outside facts and their sources, **the male narrator and why it stays**, requirements including PyMuPDF, one-step and step-by-step builds); root README summary paragraph and table row; root `package.json` workspaces.
- [ ] **Step 5: Run** `sh -n build.sh clean.sh`, parse the `.ps1` files, and `./build.ps1 -Step verify` → no errors, verify all `ok`.
- [ ] **Step 6: Commit** (with the executable bit on the `.sh` files).

### Task 9: Render and review

- [ ] **Step 1: Run** `./build.ps1 -From render` → `out/attention_is_all_you_need.mp4`, duration equal to the timeline's.
- [ ] **Step 2:** Contact sheets of one frame every 30 s; check shapes, numbers, figures, credits, the map and subtitles; fix and re-render if needed.
- [ ] **Step 3: Run** `python tools/verify.py` and `python tools/check_script.py` once more → ok; confirm with `ffprobe` that the film's voice track is the Andrew narration (the `tts` cache keys include the voice).
- [ ] **Step 4: Commit.**
