# Design: a film explaining "Attention Is All You Need"

Date: 2026-12-06 · Folder: `attention-video/` (new, in the claudevideo repository)

## Intent

A clear, roughly **25-minute** film that explains the 2017 paper *Attention Is All You Need* (Vaswani et al.) to **engineers**: every part of the Transformer, with the shape of every tensor, the arithmetic of attention done on screen with real numbers, and the paper's training recipe and results. Uio asked for it "for engineer, make it clear", narrated by a **male voice**, kept on every rebuild.

A viewer should come away able to:

* draw the whole architecture (paper Figure 1) from memory and say what each block does;
* give the shape of every tensor at every step of the base model ([n × 512] in, eight heads of [n × 64], [n × 2048] inside the feed-forward layer, [m × 37,000] logits out);
* compute scaled dot-product attention by hand for a tiny example, with and without the causal mask;
* explain *why* each design choice is there: the √dₖ scaling, the multiple heads, the positional encoding, the mask, the residual connections;
* explain why it trains so much faster than a recurrent network (all positions at once in training; one token at a time only when generating);
* read the paper's Tables 1–3.

## Goals

* Clarity first: one idea at a time, each with a picture that *is* the idea (a tensor, a matrix product, a mask), never decoration.
* Faithful to the paper: the film explains the 2017 architecture as written (post-norm `LayerNorm(x + Sublayer(x))`, sinusoidal positions, encoder–decoder for translation). Later changes are named only in the coda, and labelled as later.
* Every number on screen is checked. Paper facts are checked against the paper's own text; computed numbers (the worked example, parameter counts, the learning-rate peak, the FLOPs estimates) are recomputed by a script. The build stops if any check fails.
* Everything the house rules (CLAUDE.md) require: a new folder, bilingual English and Chinese subtitles, TTS narration, original background music, the two closing sentences, a cover, clean and build scripts for Windows, macOS and Linux, a README (one-step and step-by-step builds), and a summary in the root README.

## Non-goals

* Backpropagation, autograd, or how to code a Transformer in a framework.
* Training a model. (Considered and set aside: approach 3 below.)
* The BPE and word-piece algorithms beyond one sentence; the parsing experiment beyond a glance at Table 4.
* Later work beyond a short coda: no FlashAttention, KV caches, mixture-of-experts or scaling laws, except at most one sentence each in the coda.

## Anti-goals (failure even if it renders)

* A wrong shape, a wrong number, or a number that is not in the paper or not checked.
* Hype: "AI magic", or claiming the Transformer was built for chatbots. It was built for translation.
* Claiming this paper invented attention. Attention was already used with recurrent networks (Bahdanau et al., 2014); the paper's step was to drop the recurrence.
* Mixing up the paper's post-norm block with the later pre-norm one without saying so.
* A lecture read over static slides, or the paper's pages filmed instead of explained.
* The Chinese 变压器 ("electrical transformer") for the model's name.

## Constraints

* **Pipeline** (same as the other films): `script.json` → `tools/tts.py` (edge-tts, word timings) → `web/timeline.js` and `.srt` subtitles; a deterministic Canvas 2D page with KaTeX for typeset maths, rendered frame by frame in headless Chrome by `tools/render.mjs`; `tools/music.py` and `tools/mix.py` for the sound (−16 LUFS); the shared `node_modules` in the repository root.
* **Narrator: a male voice, `en-US-AndrewMultilingualNeural`, pinned in `script.json`'s `voice` field.** This is an explicit exception to CLAUDE.md's female default, for this film only. Uio asked that it never change on a rebuild, so `tools/check_script.py` fails the build if the voice is anything else, and the README says why.
* **Length** about 25 minutes (agreed): about 3,100–3,500 words of narration, each line also in Chinese. The builder tunes pauses to land between 24 and 26 minutes.
* **Closing**: the last scene speaks exactly "This video was created by Uio and Claude." and "If you enjoyed it, please consider subscribing."
* **The paper**: arXiv 1706.03762 (v7). It is not committed (the repository ignores `papers/`). A fetch step downloads it from arXiv into `build/paper/` (cached; it uses `papers/attention_is_all_you_need.pdf` if present) and renders the figures it needs with PyMuPDF.
* **Reproduction**: page 1 of the paper says: "Provided proper attribution is provided, Google hereby grants permission to reproduce the tables and figures in this paper solely for use in journalistic or scholarly works." So the film reproduces **only figures and tables**, each with a credit on screen while it is shown ("Figure 1 · Vaswani et al., *Attention Is All You Need*, 2017 · reproduced with Google's permission for scholarly use"), and credits the paper in the README. Equations are re-typeset with KaTeX; the paper's text appears only as short quotations. The authors' names are typeset in code, not cropped from page 1 (which carries their email addresses).
* **Git**: work on the personal branch `uio-2026-12-05`; merge to `main` and push only when Uio asks.

## Approaches

| Approach | What it is | Trade-off |
|---|---|---|
| **1. Code-drawn explainer with real numbers (chosen)** | Everything drawn and animated in code, as in `galois-video/`: tensors as coloured grids with their shapes, the architecture built block by block, a small worked example computed on screen and checked by a script; the paper's own figures and tables shown as sources, credited | The most work, but every picture explains something; no new dependencies |
| 2. Paper-led walkthrough | A camera moving over the paper's pages, highlighting sentences, equations and figures, with a few animations | Quicker and close to the text, but static: shapes described, not seen moving |
| 3. Option 1 plus a tiny trained Transformer | A small model trained on a toy task, so the attention maps and decoding shown come from a real model | Most convincing, but needs PyTorch (not installed, ~2 GB) or hand-written backprop, and adds training time and risk to every build. The paper's own Figures 3–5 already show a real trained model's attention |

Uio chose **approach 1**.

## The film (chapters, about 25 minutes)

A redrawn **Figure 1** is the film's map. It is built up block by block as the film goes; between chapters it returns, with the block about to be explained lit, so the viewer always knows where they are. Its colours follow the paper's figure (attention orange, feed-forward blue, Add & Norm yellow, embeddings pink), so the viewer can map it straight onto the original.

A **running example** carries the film: the English sentence "the cat sat down" and its German translation "die Katze setzte sich", four tokens each. The worked example uses toy sizes (d_model = 4, dₖ = 4, so √dₖ = 2) with small numbers chosen so that the products can be checked by hand. The real sizes are always shown next to the toy ones.

0. **Opening, about 1 min.** June 2017: eight researchers at Google, fifteen pages, a title that sounds like a slogan. The models behind today's chatbots are built from its parts. The promise: by the end you can draw the architecture and compute attention by hand. Title card.
1. **The problem, about 2 min.** Translation as sequence in, sequence out. A recurrent network reads one token at a time: hᵗ depends on hᵗ⁻¹, so the positions of one sentence cannot be computed in parallel, and a signal between distant words passes through every step in between. Attention (Bahdanau et al., 2014) let the decoder look back at every input word, but it sat on top of a recurrent network. The paper's bet: keep the attention, drop the recurrence.
2. **Tokens to vectors, about 1.5 min.** Byte-pair tokens (a shared vocabulary of about 37,000); the embedding table [37,000 × 512]; the sentence becomes a matrix X of shape [n × 512]. Embeddings are scaled by √512.
3. **Scaled dot-product attention, about 4 min.** The core of the film. Queries, keys and values as a soft dictionary lookup. Q = XW^Q, K = XW^K, V = XW^V. The worked example, step by step, on screen: the scores QKᵀ [4 × 4], divided by √dₖ, softmax across each row (each row sums to 1), multiplied by V. Equation (1), and the paper's Figure 2 (left), shown as the source. **Why divide by √dₖ**: with components of mean 0 and variance 1, q·k has variance dₖ (the paper's footnote 4), so with dₖ = 64 the scores spread about ±8 and the softmax saturates into a near one-hot with tiny gradients; dividing by 8 brings them back.
4. **Multi-head attention, about 2 min.** h = 8 heads, each with its own W^Q, W^K, W^V of [512 × 64]; eight [n × 64] outputs, concatenated to [n × 512], projected by W^O [512 × 512]. The same cost as one full-width head. Why: each head can attend to something different (with one head, the averaging blurs it). Table 3 rows (A): one head is 0.9 BLEU worse; too many heads hurt too. Figure 2 (right) as the source.
5. **One layer, then six, about 2 min.** The residual connection and layer normalization, LayerNorm(x + Sublayer(x)), as the paper has it (normalization after the addition). The position-wise feed-forward network, max(0, xW₁ + b₁)W₂ + b₂, 512 → 2048 → 512, applied to every position separately ("two convolutions with kernel size 1"). Dropout 0.1. Parameter count of one encoder layer, computed. Six identical layers: [n × 512] in, [n × 512] out, the encoder's output becoming the decoder's memory.
6. **Where is the order? About 2 min.** Without positions, self-attention is blind to order: shuffle the words and the outputs are shuffled the same way (shown, and checked). The sinusoidal encoding, PE(pos, 2i) = sin(pos / 10000^(2i/d_model)) and its cosine twin, drawn as a heatmap, with wavelengths from 2π to 10000·2π. Why sinusoids: PE(pos + k) is a fixed linear function (a rotation of each sine–cosine pair) of PE(pos). Learned position embeddings did as well (Table 3 row E: 25.7 against 25.8 BLEU); the sinusoids were kept because they might extend to longer sentences.
7. **The decoder, about 3 min.** The output shifted right by one position. **Masked self-attention**: the worked example again, with −∞ above the diagonal, so each position sees only itself and earlier positions. Because of the mask, training computes every position of the target sentence at once, while generation goes one token at a time. **Encoder–decoder (cross-) attention**: queries from the decoder, keys and values from the encoder's output, shown on the running example ("Katze" looking at "cat"). The final linear layer and softmax over the vocabulary, [m × 37,000]; the embedding matrix shared three ways (both embeddings and the pre-softmax layer). Decoding with beam search (beam 4, length penalty α = 0.6).
8. **Training, about 2 min.** WMT 2014 English–German (about 4.5 million sentence pairs) and English–French (36 million sentences); batches of about 25,000 source and 25,000 target tokens; one machine with 8 P100 GPUs; the base model 100,000 steps (about 12 hours), the big model 300,000 steps (3.5 days). Adam with β₁ = 0.9, β₂ = 0.98, ε = 10⁻⁹. The learning-rate schedule (equation 3) drawn as a curve: a linear rise for 4,000 warm-up steps, then a fall with the inverse square root of the step, peaking near 7 × 10⁻⁴. Residual dropout 0.1. Label smoothing 0.1, drawn as the target distribution (about 0.9 on the right token, the remaining 0.1 spread over the others): it hurts perplexity but improves BLEU. Checkpoint averaging (the last 5 or 20).
9. **Why self-attention, about 1.5 min.** Table 1, explained: complexity per layer O(n²·d) against O(n·d²) for recurrent layers, O(1) sequential operations against O(n), and the longest path between two positions O(1) against O(n). Self-attention is cheaper whenever the sentence length n is smaller than d = 512, which it usually is. Drawn as a chain of n steps against all-to-all connections. Restricted attention, for very long inputs, in one sentence.
10. **Results, about 2 min.** Table 2: 28.4 BLEU English→German, more than 2 BLEU above the best earlier results including ensembles; 41.8 English→French; at a fraction of the training cost (the FLOPs estimates recomputed from the paper's own method). Table 3: what each variation does. One line on parsing (Table 4). Then the paper's own attention pictures (Figures 3–5) from the trained model: heads following "making … more difficult", and heads resolving "its".
11. **What came after, about 1.5 min.** The paper ended hoping to apply attention to images, audio and video, and to make generation less sequential. In the next years the halves were taken apart: a decoder alone, with the mask, became the GPT models (2018); an encoder alone became BERT (2018); images cut into patches became the Vision Transformer (2020). Later models also moved the normalization before each sub-layer and changed the position encoding, but the block is still recognizably this one. The eight authors, listed as equal contributors in random order. Closing sentences and end card.

Durations add up to about 25 minutes, with chapter cards and breathing room.

## How it is built (decided)

* **Folder** `attention-video/`, structured like `galois-video/`: `script.json` (lines in English and Chinese, with a `say` field where symbols need spoken words), `tools/`, `web/`, build and clean scripts from the repository's generator, `README.md`, a cover, an entry in the root `README.md` (summary and table row) and in the root `package.json` workspaces.
* **Engine**: start from `galois-video/`'s engine (word-timed scenes, KaTeX overlay, subtitles, `cue`/`vis`/`show` helpers). Add:
  * a **tensor** component: a grid of cells coloured by value (with the numbers written in for small examples), its shape label in monospace ([n × 512]), and animations for a matrix product (a row of one sweeping across the columns of the other), softmax along rows, masking, splitting into heads and concatenating;
  * the **architecture map** (the redrawn Figure 1) with lit blocks, also used as a small "you are here" map;
  * a **plot** component for curves and bars (the softmax saturation, the learning-rate schedule, label smoothing, the positional-encoding heatmap);
  * a **paper figure** component: shows a figure or table rendered from the PDF, with its credit line, and lets the camera zoom to a row or region.
* **The paper's figures** (`tools/fetch_paper.py`, the `fetch` step): downloads the PDF (or copies it from `papers/`), checks it is v7 (15 pages, the expected title), extracts its text to `build/paper/paper.txt`, and renders Figures 1–5 and Tables 1–4 to PNGs by clip rectangles, at a resolution high enough that the camera's zooms never enlarge past their pixels.
* **The worked example** (`tools/example.py`): defines the toy embeddings and weights, computes every intermediate matrix (Q, K, V, scores, scaled scores, softmax weights, outputs, the masked versions, the cross-attention example), and writes them to `web/example.js`, which the page draws. The numbers on screen are therefore the numbers the script computed, never typed by hand.
* **Verification** (`tools/verify.py`, a build step after `fetch` and before narration), one `ok` line per claim, exit 1 at the first failure:
  * the worked example: the matrix formula against a per-query loop; every softmax row sums to 1; the masked weights above the diagonal are exactly 0;
  * self-attention without positions is permutation-equivariant (random seeded inputs);
  * the variance of q·k is dₖ (seeded sampling, within 2 %), and the saturation numbers shown;
  * PE(pos + k) is a rotation of PE(pos) for every frequency pair; the wavelengths run from 2π to 10000·2π;
  * the parameter counts shown (attention 4 × 512 × 512, feed-forward 2 × 512 × 2048 plus biases, one layer, the whole base model). Counted from the paper's sizes with a 37,000-token shared vocabulary, the base model has about 63.1 million parameters against the paper's 65 million (and the big model 214 million against 213 million). The film shows its count and says plainly that the paper reports 65 million (the exact vocabulary and bookkeeping differ), instead of rounding the gap away;
  * the learning-rate peak at step 4,000; the Table 2 training costs from time × GPUs × 9.5 TFLOPS;
  * **every paper fact the film states** (a list in `tools/facts.json`: each number with the phrase it must appear in) is found in the paper's extracted text (the phrase written as PyMuPDF extracts it, e.g. `warmup_steps = 4000`), so a mistyped number cannot reach the screen. The few facts from outside the paper (the June 2017 arXiv date, GPT, BERT, the Vision Transformer) are listed in the README with their sources.
* **Script checks** (`tools/check_script.py`, run with the narration step): the voice is exactly `en-US-AndrewMultilingualNeural`; 3,100–3,500 words; the two closing sentences; every line with a symbol (ᵀ, √, subscripts, ×, Greek letters) has a `say` form; banned renderings (变压器, and 41.0 for the English→French score; see below).
* **Narration**: Andrew (male), calm and precise, at a slightly slow rate as in the other films. Spoken forms: "Q K transpose", "the square root of d k", "n by 512", "d model", "ten to the minus nine", "P one hundred".
* **Subtitles**: maths in Unicode where it exists (QKᵀ, √dₖ, β₁), the projection matrices in code style (W_Q, W_K, W_V, W_O, since Unicode has no superscript Q), shapes as [n × 512]. On screen, KaTeX typesets them as the paper does (W^Q).
* **Chinese terms**: Transformer stays in English; 注意力, 自注意力, 多头注意力, 缩放点积注意力, 查询 / 键 / 值, 编码器 / 解码器, 编码器-解码器注意力 (交叉注意力), 词元, 嵌入, 位置编码, 残差连接, 层归一化, 前馈网络, 掩码, 束搜索, 学习率, 预热, 标签平滑, 困惑度, 循环神经网络, 卷积, 并行. One rendering per term throughout.
* **Music**: an original score synthesized in Python, no samples: calm and precise, for thinking rather than drama. Soft electronic colours (sine and FM pads, a mallet or plucked motif, a light clock-like pulse), ducked under the voice. One idea worth trying: in the multi-head chapter, the motif splits into eight voices in canon.

## Deliverables

* `attention-video/out/attention_is_all_you_need.mp4` (1920×1080, 30 fps, −16 LUFS), `out/cover.png` and `out/cover.jpg`, `out/subtitles_{en,zh,bilingual}.srt`.
* `README.md` with the chapters, the paper's credit and Google's permission line, the 41.8/41.0 note, the outside facts and their sources, the male-voice note, and one-step and step-by-step builds.
* Build and clean scripts (`build.ps1`, `build.sh`, `clean.ps1`, `clean.sh`) from the repository's generator, with the steps `fetch, verify, tts, music, mix, render, mux, cover`; `clean` keeps the downloaded paper and the cached narration unless asked to remove them too.
* An entry in the root `README.md` (summary paragraph and table row) and in the root `package.json` workspaces.

## Calls made by Claude (not decided by Uio)

* **Title**: *Attention Is All You Need, Explained · 《Attention Is All You Need》详解*, subtitle "The Transformer, layer by layer · 逐层拆解 Transformer"; film file `attention_is_all_you_need.mp4`; folder `attention-video/`.
* **The voice**: Andrew (`en-US-AndrewMultilingualNeural`). Uio asked for a male voice; the choice of which male voice is mine. It is the male counterpart of Ava, used in the other films.
* **Audience level**: engineers who know vectors, matrix multiplication and what a neural-network layer and softmax are; the film recaps softmax and recurrent networks in a sentence or two each, and teaches everything else.
* **The running example** ("the cat sat down" → "die Katze setzte sich") and the toy sizes (d_model = dₖ = 4).
* **41.8, not 41.0**: the paper's abstract and Table 2 give 41.8 BLEU for English→French, but section 6.1 says 41.0. The film uses 41.8, and the README notes the mismatch.
* **The redrawn Figure 1 as the film's map**, in the paper's own colours.
* **Only figures and tables from the PDF**, credited on screen; authors' names typeset, not cropped.
* **The coda's content**: GPT, BERT and the Vision Transformer as the three lines of descent, plus the move to pre-norm; nothing more recent than that by name.
* **Music** as described.

## Left to the builder

* The toy numbers of the worked example (small, hand-checkable, giving a softmax that is neither uniform nor one-hot), and which cross-attention weights to show.
* The visual identity (palette beyond the Figure 1 colours, typography, motion style) within the house style of the other films; the look of the tensor grids.
* Exact wording and pacing within each chapter, keeping to the outline and the 24–26 minute target.
* Which rows and regions of the paper's tables and figures the camera zooms to.
* The cover design (suggestion: the redrawn architecture, lit, behind the bilingual title).
