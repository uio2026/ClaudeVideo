# 报任安书 · Letter to Ren An

*司马迁的一封回信 · 背景与全文诵读*

A 21-minute film, entirely in Chinese, about the most famous letter in Chinese literature. In 99 BC the historian Sima Qian (司马迁) spoke up at court for the defeated general Li Ling, was sentenced to death for "deceiving the emperor", and, unable to pay a ransom, chose castration over death so that he could finish his history, the *Shiji* (《史记》). Years later his friend Ren An (任安), condemned to death after the witchcraft affair of 91 BC, was waiting in prison for the winter executions. Sima Qian finally answered a letter Ren An had once sent him. The answer explains why he chose to live: 人固有一死，死或重于泰山，或轻于鸿毛.

The film has two parts:

1. **The story** (about 6 minutes), told by a Mandarin narrator over real Han-dynasty stone-relief rubbings, Han bamboo slips, portraits from the Palace Museum's albums of sages, and paintings by Fan Kuan, Wang Ximeng, Ma Yuan, Chen Hongshou and Chen Juzhong: Sima Qian and his father's dying charge, the Li Ling affair, the castration, the *Shiji*, Ren An and the witchcraft affair, and why the letter was written.
2. **The letter, read in full** (about 14 minutes), in classical Chinese, following the 《文选》 text. The letter is written onto one long handscroll as it is read: every character appears in ink at the moment the narrator speaks it, the punctuation is marked in vermilion as an editor's brush would, and the scroll unrolls from right to left. Paintings and rubbings are mounted on the scroll where the letter speaks of them (Li Ling's battle, Mount Tai, the sages who wrote in adversity, the famous mountain where the book would be stored). A modern Chinese translation of each sentence, written for this film, is shown under the scroll. When the letter ends, Sima Qian's seal is stamped at its foot.

A short epilogue tells what became of the book, and the film closes with 「本视频由 Uio 与 Claude 制作。感谢观看！」.

Everything in the film is made by the code in this folder, except the pictures, which come from Wikimedia Commons:

* **Pictures**: 25 public-domain or freely licensed works (`art/catalog.json`). `tools/fetch_art.py` downloads them, checks each licence (public domain, CC0, CC BY or CC BY-SA, with an author to credit) and writes [`CREDITS.md`](CREDITS.md). Each picture's label and credit is shown while it is on screen, and the CC-licensed ones are named again on the end card.
* **Picture**: a web page (Canvas 2D) draws any moment of the film from the timeline: the camera moves over the paintings, the chapter cards with their seals, the typographic cards, and the handscroll with its paper, silk borders, rods and roll of unopened paper. The scroll's camera and the roll are critically damped springs following the writing.
* **Narration**: a neural male Mandarin voice, Microsoft *Yunjian* (`zh-CN-YunjianNeural`, through [edge-tts](https://github.com/rany2/edge-tts)), a deeper, more dramatic storytelling voice, chosen at Uio's request (it replaced the flatter news voice *Yunyang* of the first cut). The story is read at a natural pace and the letter more slowly. Classical Chinese has many characters whose reading depends on the meaning (少卿 *shào*, 单于 *chán yú*, 士为知己者用 *wèi*, 参乘 *shèng*, 备行伍 *háng*, 佴 *èr* …). `script.json` gives each of these a spoken form (`readings`) of the same length, so the voice says the right sound and every shown character keeps its own timing.
* **Subtitles and timing**: the voice reports when each word is spoken; `tools/tts.py` turns that into the time of every character. The story's subtitles are short phrases timed to the speech; in the letter, the characters on the scroll are themselves the subtitles. Both are also written as `.srt` files.
* **Music**: a sustained score synthesized in Python (`tools/music.py`): a bowed-string ensemble pad moving through slow D-minor chord progressions, one per scene, darker with low drum pulses under the Li Ling chapter; a *xiao*-like bamboo flute sings a short phrase over each chapter card and the opening; a bronze bell marks the title, the word cards and the seal. It plays throughout, about 9.5 LU under the voice, swelling between scenes and settling a little lower under the reading of the letter. There are no plucked notes between lines or paragraphs.

## Output

| File | What it is |
|---|---|
| `out/ren_an_letter.mp4` | 1920×1080, 30 fps, H.264 (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 21:05 |
| `cover.jpg`, `cover-vertical.jpg` | Covers: 1920×1080 and 1080×1920 JPEG |
| `out/subtitles_zh.srt` | What is spoken: the narration, and the letter in classical Chinese |
| `out/subtitles_zh_translation.srt` | The same, with the modern translation under each sentence of the letter |
| [`translation.md`](translation.md) | The whole script in Chinese and English side by side (for the letter: original, modern Chinese, English) |

## Chapters

| Time | Part | |
|---|---|---|
| 0:00 | 开篇 | 「人固有一死，死或重于泰山，或轻于鸿毛。」 The writer and the reader of the letter. Title |
| 0:32 | 一 · 太史公 | Sima Qian's birth at Longmen, his father the Grand Historian, his travels at twenty, his father's dying words, Emperor Wu |
| 1:34 | 二 · 李陵之祸 | 99 BC: Li Ling's five thousand foot soldiers against the Xiongnu, his surrender, Sima Qian's defence of him, the charge of 诬上, the choice |
| 3:04 | 三 · 隐忍 | Palace Secretary; the *Shiji*: 130 chapters, 526,500 characters |
| 3:36 | 四 · 任安 | Ren An; the witchcraft affair of 91 BC in detail (what *wugu* sorcery was, the deaths of the chancellor and two princesses, Jiang Chong's hunt, the crown prince's rising, five days of fighting, the prince's and the empress's deaths, the emperor's late remorse); the closed gates of the Northern Army, the death sentence; when the letter was written |
| 5:48 | 五 · 一封回信 | What the letter sets out to explain, and how it survived (《汉书》, 《文选》) |
| 6:20 | 全文 · 一 迟复之由 | Why he has not answered (paragraph 1) |
| 7:47 | 二 刑余之人 | The five virtues; no disgrace greater than castration (2) |
| 8:51 | 三 尚何言哉 | Twenty years at court, and nothing to show (3) |
| 9:58 | 四 李陵之事 | The Li Ling affair in his own words (4–5) |
| 13:34 | 五 重于泰山 | Some deaths weigh more than Mount Tai; the ten degrees of disgrace; great men in chains (6) |
| 16:24 | 六 隐忍苟活 | Why he did not take his own life (7) |
| 17:15 | 七 发愤著书 | King Wen, Confucius, Qu Yuan, Zuo Qiu, Sun Bin, Lü Buwei, Han Fei (8) |
| 18:11 | 八 藏之名山 | The *Shiji*: 究天人之际，通古今之变，成一家之言 (9) |
| 19:07 | 九 是非乃定 | 死日然后是非乃定 (10); the seal |
| 20:12 | 尾声 | What became of Ren An, Sima Qian and the book; Lu Xun's verdict |
| 20:50 | 结尾 | Closing line and credits |

## Notes on the sources

* **The text** of the letter is the 《文选》 (卷四十一) version, from Chinese Wikisource, in simplified characters. How it was prepared, and how it differs from the 《汉书·司马迁传》 version, is in [`text/README.md`](text/README.md). `tools/check_script.py` checks that the script's lines reproduce it exactly, character for character.
* **The date** of the letter is uncertain. The film follows the majority view (the winter of 91 BC, after the witchcraft affair) and says that some scholars date it to 93 BC.
* **The story** follows the 《史记·太史公自序》, the 《汉书·司马迁传》 and 《汉书·李广苏建传》, and, for Ren An, Chu Shaosun's addition to the 《史记·田叔列传》. The year of Sima Qian's birth is disputed (145 or 135 BC); the film says "about 145 BC".
* **The pictures** are true to period where possible (Eastern Han rubbings from the Wu family shrines, Han bamboo slips, a Han tomb mural, the Eastern Han bronze horse). The portraits of Sima Qian, Emperor Wu, Confucius, Zuo Qiuming and King Wen are later imaginings, from Yuan to Qing albums. The landscapes are Song and Yuan paintings, used for mood: Fan Kuan's mountain for Mount Tai, Wang Ximeng's mountains for the "famous mountain", Cao Zhibai's snow for the winter of the executions.
* **The translations.** The modern Chinese translation on screen and the English in `translation.md` were written for this film, following the standard annotations of the letter.

## How it works

```
text/wenxuan.txt ─┐
script.json ──────┴─check_script.py──► tts.py ──► narration + the time of every character ──► web/timeline.js ──► music.py
art/catalog.json ──fetch_art.py──► build/art, web/art.js, CREDITS.md                               │
                                                                                                     ▼
              web/film.js (story shots, cards, the handscroll) ◄────────────────────────────────────┘
                      │ render.mjs: headless Chrome, frame by frame
                      ▼
               build/video.mp4 ──mix.py --mux──► out/ren_an_letter.mp4
```

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy`, `scipy`, `Pillow` and `fonttools` (with `brotli`, to read the web fonts)
* **Node.js 18+**. `npm install` (in this folder or the repository root) adds `puppeteer-core` and two fonts under the SIL Open Font License: **LXGW WenKai** (霞鹜文楷, for the letter, titles and cards) and **Noto Serif SC** (for subtitles and the translation). They go into the `node_modules` folder shared by all films.
* **A system Kai font** for five rare characters of the letter that LXGW WenKai lacks (弮 憯 瑑 箠 阘): KaiTi on Windows or Kaiti SC (STKaiti) on macOS, both installed with the system. On Linux, install Noto Serif CJK (`fonts-noto-cjk`). The `check` step names the font that will draw each of them and stops the build if none can.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is elsewhere.
* **ffmpeg and ffprobe** on `PATH`
* **An internet connection** for the fetch and narration steps only. Wikimedia rate-limits downloads, so the first fetch can take 20–40 minutes; pictures are cached in `build/art_src`, and the narration in `build/tts`, and are never fetched twice.

Supported platforms: Windows, macOS and Linux. The film was built and checked on Windows 11.

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/ren_an_letter.mp4` and the covers to `cover.jpg` and `cover-vertical.jpg`. A full build takes about 40 minutes on an 8-core machine, most of it the first download of the pictures; the render itself takes about 16 minutes. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; it keeps the downloaded pictures and the cached narration, and `-All` (`--all`) removes those too.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `check`, `fetch`, `tts`, `music`, `mix`, `render`, `mux` and `cover`. By hand, from this folder (on macOS and Linux, type `python3` for `python`):

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy pillow fonttools brotli
```
```powershell
python tools/check_script.py
```
```powershell
python tools/translation.py
```
```powershell
python tools/fetch_art.py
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

`web/timeline.js`, `web/art.js` and `CREDITS.md` are committed, but the pictures are not, so the `fetch` step must run once before anything can be rendered.

### Previewing

* `node tools/render.mjs snap 300 600 900` renders single frames to `build/snaps/` and reports console errors and failed requests. `python tools/contact.py sheet.jpg build/snaps/*.jpg` tiles them into one sheet.
* Open `web/index.html` through a local web server run from the repository root (for example `npx http-server -p 8080`, then `http://localhost:8080/ren-an-video/web/index.html`) for a live preview with sound (after the `mix` step). Click or press space to play, the arrow keys skip 10 seconds, and `?t=600` starts at 10:00.

## Changing the film

* **The words**: edit `script.json` and run `./build.ps1 -From check`. Story lines are split into subtitle phrases with ` | `; each has its English for `translation.md`. Each sentence of the letter has `tr` (the modern translation shown on screen) and `en`. An `img` on a line of the letter mounts that picture on the scroll before the line.
* **A misread character**: add a pair to `readings` in `script.json`: the text as shown, and a same-length text with the right sound (for example `["单于", "蝉于"]`).
* **The pictures and camera**: `shot` on a story line names a picture and a camera move, `from` and `to`, each `[x, y, zoom]` with x and y as fractions of the picture, or a card (`title`, `quote`, `word`, `numbers`, `dark`, `scroll`).

## Project layout

```
script.json          the film: scenes, narration, the letter with its translations, pictures, spoken forms
text/wenxuan.txt     the letter (《文选》 text), and text/README.md on how it was prepared
art/catalog.json     the pictures: Commons file, wall label; art/credits.json: their authors and licences
CREDITS.md           picture credits, text, fonts and voice
translation.md       the script in Chinese and English (written by tools/translation.py)
tools/
  check_script.py    the letter matches its source, translations complete, readings keep length, every glyph present
  translation.py     writes translation.md
  fetch_art.py       downloads, checks and prepares the pictures
  tts.py             narration, the time of every character, subtitles
  music.py           the score
  mix.py             mix and mux
  render.mjs         frames, snapshots, the video and the covers
  contact.py         contact sheets of snapshots, for checking frames
web/
  film.js            everything on screen: story shots, cards, subtitles, the handscroll, the covers
  index.html         the page (and a live preview with sound)
build.ps1, build.sh  build the film in one step or step by step (generated by ../tools/gen-scripts.mjs)
clean.ps1, clean.sh  remove the last build's output
```

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, subtitles, translations and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). The letter itself is in the public domain. The pictures keep their own status: most are in the public domain or CC0, and five are under CC BY or CC BY-SA, credited in the film and in [CREDITS.md](CREDITS.md). Fonts and the narration voice keep their own licenses (see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
