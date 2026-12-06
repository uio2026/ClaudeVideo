# Attention Is All You Need, Explained · 《Attention Is All You Need》详解

*The Transformer, layer by layer, for engineers · 逐层拆解 Transformer*

A 26-minute film that explains the 2017 paper *Attention Is All You Need* (Vaswani et al.) to engineers. It takes the Transformer apart block by block and follows the shape of every tensor, from the tokens to the next-token probabilities. It works scaled dot-product attention out on screen with real numbers, with and without the decoder's mask, and walks through the paper's training recipe and its Tables 1–4. Every number on screen is checked: facts quoted from the paper against the paper's own text, and computed numbers by recomputing them.

Everything is made by code in this folder:

* **The paper**: `tools/fetch_paper.py` takes arXiv 1706.03762 v7 from `../papers/` if it is there, or downloads it from arXiv. It refuses any other version and extracts the text for the fact checks. It also renders the paper's Figures 1–5 and Tables 1–4, which appear on screen with their credit. The PDF and the renders stay in `build/paper/` and are never committed.
* **The worked example**: `tools/example.py` computes attention for "the cat sat down" with toy sizes (d_model = d_k = 4), using small whole-number weights. They are made up, chosen so the pattern is easy to follow: the → cat, cat → sat, sat → cat, down → sat. Cross-attention links each German word to its English word: die → the, Katze → cat, setzte → sat, sich → down. The numbers on screen are the numbers in `web/example.js`, and `tools/check_literals.py` makes sure no scene types one in by hand.
* **The checks**: `tools/verify.py` recomputes the worked example query by query. It then checks the rest:
  * the √d_k argument and the positional encoding's rotations;
  * the parameter counts, the learning-rate peak and the training costs;
  * that every one of the 55 facts quoted from the paper (`tools/facts.json`) appears in the paper's text.

  The build stops at the first failure.
* **Picture**: a deterministic web page (Canvas 2D with KaTeX for the formulas) draws every frame, cued to the words of the narration. It draws:
  * tensors as grids with their shapes;
  * matrix products filling in cell by cell;
  * the paper's Figure 1, redrawn in its own colours as the film's map, with the current chapter's blocks lit in the corner;
  * the paper's own figures and tables under a moving camera.

  Guards warn if a figure is zoomed past its pixels or a tensor reaches into the subtitles.
* **Narration: a male voice**, Microsoft *Andrew* (`en-US-AndrewMultilingualNeural`), through [edge-tts](https://github.com/rany2/edge-tts). The other films in this repository use a female narrator. Uio chose a male voice for this film and asked that it never change on a rebuild. So the voice is pinned in `script.json`, and `tools/check_script.py` runs before any narration and stops the build if the voice is anything else. The same check refuses any number in the narration that is not a checked fact.
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original score at 80 BPM in A minor, synthesized in Python with no samples:
  * soft FM pads, a mallet arpeggio, a quiet clock-like tick and a sine sub bass;
  * each chapter opens on an eight-note glass-bell motif;
  * in the multi-head chapter the motif enters in eight voices, one per head, which meet on one chord when the heads are concatenated.

## Output

| File | What it is |
|---|---|
| `out/attention_is_all_you_need.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 25:39 |
| `out/cover.png`, `out/cover.jpg` | Cover image: the redrawn architecture, lit, beside the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt`, `out/subtitles_bilingual.srt` | Subtitles |

## Chapters

| Time | Chapter | What it covers |
|---|---|---|
| 0:00 | Opening | June 2017, eight authors, fifteen pages; the shapes we will follow |
| 0:52 | I · The Problem 问题所在 | Recurrent networks go one step at a time, with long paths; attention (Bahdanau et al., 2014) on top of recurrence; the bet: keep attention, drop recurrence |
| 2:33 | II · Tokens to Vectors 从词元到向量 | Byte-pair tokens, the 37,000 × 512 embedding table, X [n × 512], the √512 scale, the running example |
| 4:11 | III · Scaled Dot-Product Attention 缩放点积注意力 | Queries, keys and values; the worked example step by step (QKᵀ, ÷√d_k, softmax, × V); equation (1) beside Figure 2; why divide by √d_k |
| 8:15 | IV · Multi-Head Attention 多头注意力 | Eight heads of 64, W_O, the cost, 1.05 million parameters; Table 3 rows A; Figure 2 |
| 10:16 | V · One Layer, Then Six 一层，然后六层 | The feed-forward network (512 → 2048 → 512); residual connections and post-norm LayerNorm; dropout; one layer's parameters; six layers |
| 12:31 | VI · Where Is the Order? 顺序在哪里 | The shuffle test; sinusoidal positional encoding, its heatmap and its rotations; Table 3 row E |
| 14:43 | VII · The Decoder 解码器 | The shifted input, the mask on the worked example, training in parallel, cross-attention, the 37,000-way softmax, shared weights, beam search |
| 17:45 | VIII · Training 训练 | WMT 2014, batches, 8 P100 GPUs, 12 hours and 3.5 days; Adam; the warm-up schedule; dropout; label smoothing; checkpoint averaging |
| 19:54 | IX · Why Self-Attention 为什么用自注意力 | Table 1: work per layer, sequential steps, path length; restricted attention |
| 21:34 | X · Results 结果 | Table 2 with the recomputed training costs; Table 3; the parameter count; Table 4; what the heads learned (Figures 3–5) |
| 24:01 | XI · What Came After 之后的故事 | GPT, BERT and the Vision Transformer; pre-norm; the eight authors |
| 25:25 | End card | Created by Uio and Claude, the paper's credit, and an invitation to subscribe |

### Notes on the facts

* **The paper**: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser and I. Polosukhin, "Attention Is All You Need", NIPS 2017, [arXiv:1706.03762](https://arxiv.org/abs/1706.03762) (version 7 is used). Page 1 of the paper says: "Provided proper attribution is provided, Google hereby grants permission to reproduce the tables and figures in this paper solely for use in journalistic or scholarly works." The film reproduces only figures and tables, each credited on screen while it is shown. It re-typesets the equations and quotes the text only in short phrases.
* **41.8, not 41.0**: the abstract and Table 2 give 41.8 BLEU for English→French, but section 6.1 says 41.0. The film uses 41.8.
* **63.1 million, not 65 million**: counted from the paper's sizes with a 37,000-token shared vocabulary, the base model has 63,082,496 parameters, while the paper reports 65 million. The big model has 214,245,376, while the paper reports 213 million. The film shows its own count and says plainly what the paper reports.
* **Facts from outside the paper** (each also in `tools/facts.json`):
  * The paper was first posted to arXiv on 12 June 2017 (arXiv:1706.03762, submission history).
  * GPT: Radford, Narasimhan, Salimans and Sutskever, "Improving Language Understanding by Generative Pre-Training", OpenAI, June 2018.
  * BERT: Devlin, Chang, Lee and Toutanova, arXiv:1810.04805, October 2018.
  * The Vision Transformer: Dosovitskiy et al., "An Image is Worth 16x16 Words", arXiv:2010.11929, October 2020.
  * Pre-norm (normalization before each sub-layer): GPT-2 (Radford et al., 2019), and Xiong et al., "On Layer Normalization in the Transformer Architecture", arXiv:2002.04745, 2020.
* **Illustrations, labelled as such on screen**:
  * the worked example's weights;
  * the per-head attention patterns in chapter IV;
  * the byte-pair split of a rare word;
  * the beam-search tree.

  The real trained model's attention appears only in the paper's own Figures 3–5.

## How it works

```
papers/ or arXiv ──fetch_paper.py──► build/paper (text, figures) + web/paper.js
example.py ──► web/example.js ──verify.py──(worked example, formulas, counts, 55 quoted facts)
script.json ──check_script.py──► tts.py ──► narration + word timings ──► web/timeline.js ──► music.py
                                                                             │
web/tensor.js, arch.js, figs.js + scenes_*.js ◄──────────────────────────────┘  (cued to words)
        │ render.mjs: headless Chrome, frame by frame
        ▼
   build/video.mp4 ──mix.py --mux──► out/attention_is_all_you_need.mp4
```

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy`, `scipy`, `Pillow` and **`pymupdf`** (PyMuPDF 1.24 or later, to read the paper)
* **Node.js 18+** (tested with 26). `npm install` adds `puppeteer-core`, KaTeX and the Cormorant Garamond and Inter fonts. Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg and ffprobe** on `PATH`
* **Noto Serif SC** and **Noto Sans SC** installed as system fonts for the Chinese text
* **An internet connection, for the fetch and narration steps only.** The paper (about 2 MB) is downloaded once and cached in `build/paper`; put a copy at `../papers/attention_is_all_you_need.pdf` to skip the download.

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/attention_is_all_you_need.mp4`, and the cover to `out/cover.png` and `out/cover.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first. It keeps the downloaded paper and the cached narration; add `-All` (`--all`) to remove those too.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `fetch`, `verify`, `tts`, `music`, `mix`, `render`, `mux` and `cover`. To run them by hand, use these commands from this video's folder. On macOS and Linux, type `python3` where these commands say `python`.

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy pillow pymupdf
```
```powershell
python tools/fetch_paper.py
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

`python tools/example.py` rewrites `web/example.js` (it is committed, so this is only needed if you change the example). `python tools/check_script.py` and `python tools/check_literals.py` can be run on their own at any time. `web/paper.js`, `web/example.js` and `web/timeline.js` are committed, but the paper's figures are not, so the fetch step must run once before the picture can be rendered.

### Previewing

* `node tools/render.mjs snap 100 200 300`: render single frames to `build/snaps/` and report console errors, any figure drawn bigger than its pixels (`FIG SCALE`), any tensor over the subtitles (`LAYOUT`), and any word cue that could not be found in the narration.
* Open `web/index.html` through a local web server run from the repository root (for example `npx http-server -p 8080`, then `http://localhost:8080/attention-video/web/index.html`) for a live preview with sound (after the `mix` step), scrubbing, the arrow keys, and `?t=600` to start at 10:00.

## Project layout

```
script.json          narration and subtitles, scene by scene (English, Chinese, spoken forms of the symbols)
tools/
  fetch_paper.py     gets and checks the paper, renders its figures and tables
  example.py         the worked example -> web/example.js
  verify.py          recomputes every number the film shows; finds every quoted fact in the paper
  facts.json         every number the narration states: quoted (with its phrase), computed, or from outside the paper (with its source)
  check_script.py    the male narrator, length, closing lines, spoken forms, numbers, wording
  check_literals.py  no worked-example number typed into a scene
  tts.py             narration, timeline, subtitles (runs check_script.py first)
  music.py           the score
  mix.py             mix and mux
  render.mjs         frame renderer, snapshots and the cover
web/
  core.js            palette, scene timing, background, chapter cards, the corner map, subtitles, KaTeX overlay
  math.js            cards, word cues, panels, pills and arrows
  tensor.js          grids, slabs, matrix products, softmax bars, the split into heads
  arch.js            the paper's Figure 1, redrawn
  figs.js            the paper's figures and tables with their credits, plots, heatmaps
  scenes_a.js        opening and chapters I-III
  scenes_b.js        chapters IV-VII
  scenes_c.js        chapters VIII-XI and the end card
  cover.html         the cover's title layer
build.ps1, build.sh  build the film in one step, or step by step
clean.ps1, clean.sh  remove the last build's output
```

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). The paper's figures and tables belong to their authors and are reproduced with Google's permission for scholarly use, with attribution; the paper itself is not included in this repository. Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
