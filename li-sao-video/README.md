# 离骚 · Li Sao

*屈原 · 导读与全文诵读*

A 23-minute film, entirely in Chinese, about the longest lyric poem of ancient China: Qu Yuan's 《离骚》, written in the
state of Chu in the fourth century BC. A Mandarin narrator first tells the story behind it, then reads the whole poem,
all 2,486 characters, while it is written on screen in vertical columns and a modern Chinese rendering runs beneath.

The film is painted in the colours of Chu itself: black and vermilion lacquer with gold, for heaven, the court and the
spirits; aged silk with ink and mineral greens, for the earth, the river and the fragrant plants. Almost every picture
is drawn by code, in motifs taken from Chu art: the cloud scrolls of its lacquerware, the 28 lunar mansions round a great
斗 from the lacquer chest of Marquis Yi of Zeng, the chariot frieze of the Baoshan lacquer box, the Fusang tree with its
suns and crow from the Mawangdui banner. The poet's journey through the sky is shown as he tells it: the jade dragon, the
phoenixes, the sun held back above Mount Yanzi, the gate of heaven that stays shut, the eight dragons carrying him west
over the shifting sands and the Red River, and the moment he glances down at his old home and his horses will go no
further.

The film has three parts:

1. **导读 · The introduction** (about 7 minutes): Chu and its culture, Qu Yuan's life (Emperor Huai, Zhang Yi's deceit,
   the trap at Wuguan, exile south of the Yangtze, the fall of Ying, the Miluo river), the title and how it was
   understood, the story the poem tells, its language of fragrant plants and fair ones (香草美人, in Wang Yi's words),
   Peng Xian, and Sima Qian's judgement. It is told over a map of the Warring States, the two Chu silk paintings, a Chu
   lacquer piece, the Mawangdui banner, Chen Hongshou's Qu Yuan, Zhang Wo's *Nine Songs*, Wen Zhengming's goddesses of the
   Xiang and the *Nymph of the Luo River*, with typographic cards for the quotations.
2. **全文 · The whole poem** (about 15 minutes), read in thirteen chapters with titles written for the film. Each couplet
   is written in two columns at the moment it is spoken, its 兮 in vermilion; a quatrain stays on screen until the next
   begins. The ink turns to gold when the scene turns from silk to lacquer. Under the columns runs a modern Chinese
   rendering of each couplet, written for this film.
3. **尾声 · Epilogue**: the end of Chu, Jia Yi and Sima Qian at the Xiang, the dragon boats of the fifth day of the fifth
   month, and 「亦余心之所善兮，虽九死其犹未悔」. The film closes with 「本视频由 Uio 与 Claude 制作。感谢观看！」.

* **Narration**: a neural male Mandarin voice, Microsoft *Yunjian* (`zh-CN-YunjianNeural`, through
  [edge-tts](https://github.com/rany2/edge-tts)), the voice of the *Letter to Ren An*, at a natural pace for the story and
  slower for the poem. The poem has many characters whose reading depends on the meaning or that a speech engine may not
  know: 夫 as a particle (*fú*), 好修 (*hào*), 朝 'morning' (*zhāo*), 灵氛为余占之 (*wèi*), 宓妃 (*fú*), 说操筑 (*yuè*),
  释女 (*rǔ*), 县圃 (*xuán*), 揭车, 茝, 謇, 鹈鴂 … `script.json` gives each a spoken form of the same length (`readings`),
  so the voice says the right sound and every shown character keeps its own timing.
* **Music**: synthesized in Python (`tools/music.py`) after the instruments of Chu: a sheng-like reed pad in pentatonic
  chords (E 羽 mode, G 宫 for the journeys through the sky, a low drone for the end), bronze chime bells for the title and
  every chapter, a dark xun flute over the cards and quotations, and slow drums under the departure with eight dragons.
  It plays throughout about 9.5 LU under the voice, lower under the poem; nothing is struck between lines.
* **Pictures**: ten public-domain or CC0 works from Wikimedia Commons (`art/catalog.json`), labelled and credited on screen
  while they are shown, and listed in [`CREDITS.md`](CREDITS.md). Everything else on screen is drawn by `web/`.

## Output

| File | What it is |
|---|---|
| `out/li_sao.mp4` | 1920×1080, 30 fps, H.264 (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 23:13 |
| `cover.jpg`, `cover-vertical.jpg` | Covers: 1920×1080 and 1080×1920 JPEG (4:4:4) |
| `out/subtitles_zh.srt` | What is spoken: the narration and the poem |
| `out/subtitles_zh_rendering.srt` | The same, with the modern rendering under each couplet of the poem |
| [`script.md`](script.md) | Everything spoken, in order, with the modern rendering of the poem (written by `tools/script_md.py`) |

## Chapters

| Time | Part | |
|---|---|---|
| 0:00 | 开篇 | 「路曼曼其修远兮，吾将上下而求索。」 Title |
| 0:16 | 导读 一 · 楚 | Chu: the descendants of Gaoyang, shamans and spirits, lacquer and silk paintings, the Chu songs and their 兮 |
| 1:17 | 二 · 屈原 | Qu Yuan; Emperor Huai, the slander, Zhang Yi's six hundred *li*, Wuguan, exile, the fall of Ying, the Miluo |
| 2:59 | 三 · 离骚 | What the title means (Sima Qian, Ban Gu, Wang Yi); the length of the poem |
| 3:32 | 四 · 诗中的故事 | The story of the poem, from his birth to the last section, the 乱 |
| 5:16 | 五 · 香草美人 | Wang Yi on its images; the fragrant plants; the fair one and the search for a woman |
| 6:13 | 六 · 彭咸 | Peng Xian |
| 6:40 | 七 · 风骚 | Sima Qian's judgement; the *Shijing* and the *Li Sao* |
| 7:10 | 全文 一 · 内美修能 | Birth, name, the fragrant plants, time running out (lines 1–12) |
| 8:08 | 二 · 灵修数化 | The former kings, the faction, the king's change of heart (13–25) |
| 9:12 | 三 · 滋兰树蕙 | The garden of orchids and the withering of the fragrant plants; Peng Xian (26–39) |
| 10:23 | 四 · 九死未悔 | 「虽九死其犹未悔」; compass and square; the hawk that does not flock (40–53) |
| 11:31 | 五 · 退修初服 | Turning back; clothes of lotus, the tall hat (54–65) |
| 12:28 | 六 · 申申其詈 | Nü Xu's reproach; south over the Yuan and the Xiang to Chonghua (66–73) |
| 13:10 | 七 · 陈词重华 | Before Shun: the fall of Qi, Yi, Jiao, Jie and Zhou; the rise of Tang, Yu and Zhou (74–91) |
| 14:35 | 八 · 上下求索 | The journey through the sky; the gate of heaven (92–107) |
| 15:51 | 九 · 三求佚女 | Fu Fei, the lady of Yousong, the two Yao (108–129) |
| 17:35 | 十 · 灵氛占卜 | Divination with Ling Fen (130–139) |
| 18:27 | 十一 · 巫咸降神 | Wu Xian and the hundred spirits; the orchid that changed (140–167) |
| 20:38 | 十二 · 八龙远逝 | The departure with eight dragons; the old home (168–185) |
| 22:02 | 尾 · 乱曰 | 「吾将从彭咸之所居」 (186–188) |
| 22:21 | 尾声 | Epilogue; 「亦余心之所善兮，虽九死其犹未悔」; closing |

## Notes on the sources

* **The text** is 洪兴祖《楚辞补注》卷第一 from Chinese Wikisource, in simplified characters, checked character by character
  by `tools/verify_text.py` on every build. How it was prepared and where other editions differ (曼曼 for the familiar
  漫漫, the two lines 曰黄昏以为期兮，羌中道而改路 …) is in [`text/README.md`](text/README.md).
* **The story** follows 《史记·屈原贾生列传》 and 《楚世家》, 王逸's preface to the 《楚辞章句》 (the 香草美人 passage) and his note on
  Peng Xian, Ban Gu's 《离骚序》 and 黄伯思's 「书楚语，作楚声，纪楚地，名楚物」. Qu Yuan's dates are uncertain; the film says
  "about 340 BC" for his birth and that he drowned himself "soon after" the fall of Ying in 278 BC, as tradition holds.
  The dating of the poem itself is disputed, so the film says only that it was written in the years of his estrangement and exile.
* **The modern rendering** follows the usual annotations (王逸, 洪兴祖, 朱熹 and modern editions). Where they disagree, it
  takes one common reading: both 「曰」 of lines 131 and 133 are Ling Fen's words, 鹈鴂 is left as the bird's name.
* **The map** is drawn from approximate coordinates of rivers and cities; the states are soft washes round their heartlands,
  not borders.
* **The pictures** are true to Chu where possible (the two Warring States silk paintings from Changsha, a lacquered crane
  stand). The others are later imaginings: the Mawangdui banner (Western Han, in the Chu tradition), Chen Hongshou's Qu
  Yuan (1616), Zhang Wo's *Nine Songs* (1361), Xiao Yuncong's woodcuts (1645), Wen Zhengming's goddesses of the Xiang
  (1517) and a Southern Song copy of Gu Kaizhi's *Nymph of the Luo River*, shown for Fu Fei.

## How it works

```
Wikisource 补注 ──verify_text.py──► text/lisao.txt ─┐
script.json ────────────────check_script.py─────────┴─► tts.py ──► narration + the time of every character ──► web/timeline.js ──► music.py
art/catalog.json ──fetch_art.py──► build/art, web/art.js, CREDITS.md                                                │
                                                                                                                       ▼
   web/core.js (grounds, brushes) · scenes1.js, scenes2.js (the painted scenes) · film.js (timeline, poem, cards, covers)
                        │ render.mjs: headless Chrome, frame by frame
                        ▼
                 build/video.mp4 ──mix.py --mux──► out/li_sao.mp4
```

## Requirements

* **Python 3.10+** with `edge-tts` (7.x), `numpy`, `scipy`, `Pillow`, `fonttools` (with `brotli`, to read the web fonts)
  and OpenCC (`opencc-python-reimplemented`, for the text check)
* **Node.js 18+**. `npm install` (in this folder or the repository root) adds `puppeteer-core` and three fonts under the SIL
  Open Font License: **LXGW WenKai GB** (霞鹜文楷 GB, package `lxgw-wenkai-gb-web`, for the poem, cards and labels; it has
  every rare character of the poem), **Noto Serif SC** (subtitles and the modern rendering) and **Zhi Mang Xing** (志莽行书,
  the brushed titles). They go into the `node_modules` folder shared by all films. No system fonts are needed.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set
  `CHROME_PATH` if yours is elsewhere.
* **ffmpeg and ffprobe** on `PATH`
* **An internet connection** for the check (once, for the source text), fetch and narration steps. Downloads are cached in
  `build/src`, `build/art_src` and `build/tts`, and are never fetched twice.

Supported platforms: Windows, macOS and Linux. The film was built and checked on Windows 11.

## Build

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/li_sao.mp4` and the covers to
`cover.jpg` and `cover-vertical.jpg`. A full build takes about 30 minutes on a 12-core machine; the render itself takes
about 18 minutes. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; it keeps the downloads and the
cached narration, and `-All` (`--all`) removes those too.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>`
and `build.sh --from <name>`). The steps are `check`, `fetch`, `tts`, `music`, `mix`, `render`, `mux` and `cover`. By hand,
from this folder (on macOS and Linux, type `python3` for `python`):

```powershell
npm install
```
```powershell
pip install edge-tts numpy scipy pillow fonttools brotli opencc-python-reimplemented
```
```powershell
python tools/verify_text.py
```
```powershell
python tools/check_script.py
```
```powershell
python tools/script_md.py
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
node tools/render.mjs video --workers 8
```
```powershell
python tools/mix.py --mux
```
```powershell
node tools/render.mjs cover
```

`web/timeline.js`, `web/art.js` and `CREDITS.md` are committed, but the pictures are not, so the `fetch` step must run once
before anything can be rendered.

### Previewing

* `node tools/render.mjs snap 300 600 900` renders single frames to `build/snaps/` and reports console errors.
  `python tools/contact.py sheet.jpg build/snaps/*.jpg` tiles them into one sheet.
* Open `web/index.html` through a local web server run from the repository root (for example `npx http-server -p 8080`,
  then `http://localhost:8080/li-sao-video/web/index.html`) for a live preview with sound (after the `mix` step). Click or
  press space to play, the arrow keys skip 10 seconds, and `?t=600` starts at 10:00.

## Changing the film

* **The words**: edit `script.json` and run `./build.ps1 -From check`. Story lines are split into subtitle phrases with
  ` | `. Each couplet of the poem has `tr`, the modern rendering shown on screen.
* **A misread character**: add a pair to `readings`: the text as shown and a same-length text with the right sound
  (for example `["宓妃", "伏妃"]`).
* **The pictures on screen**: `look` on a line chooses the scene from that line on, until the next `look`: a painter `p`
  (`night`, `clouds`, `garden`, `river`, `chariot`, `court`, `ding`, `sun`, `flight`, `gate`, `divine`, `home`, `water`,
  `map`, `art`, `card`) and its settings, for example `{ "p": "garden", "plants": ["lan", "hui"], "time": "dusk", "wither": 1 }`
  or `{ "p": "flight", "dragons": 8, "land": "desert" }`. Each painter's settings are described in `web/scenes1.js` and
  `web/scenes2.js`.

## Project layout

```
script.json          the film: scenes, narration, the poem with its modern rendering, scene directions, spoken forms
script.md            everything spoken, in order (generated)
text/lisao.txt       the poem (《楚辞补注》 text), and text/README.md on how it was prepared
art/catalog.json     the pictures: Commons file, label, crop; art/credits.json: their authors and licences
CREDITS.md           picture credits, text, fonts, voice and music
tools/
  verify_text.py     the poem matches 《楚辞补注》 on Wikisource, character for character
  check_script.py    the script's poem matches the text, every couplet rendered, readings keep length, every glyph present
  script_md.py       writes script.md
  fetch_art.py       downloads, checks and prepares the pictures
  tts.py             narration, the time of every character, subtitles
  music.py           the score
  mix.py             mix and mux
  render.mjs         frames, snapshots, the video and the covers
  contact.py         contact sheets of snapshots, for checking frames
web/
  core.js            palette, noise, brush strokes, the silk and lacquer grounds, pictures, type
  scenes1.js         night sky and lunar mansions, cloud scrolls, the garden of fragrant plants, the river
  scenes2.js         chariot frieze, court, ding, sun, the sky journey, gate of heaven, divination, home, water, map
  film.js            the timeline of scenes, the poem in columns, captions, chapter and typographic cards, covers
  index.html         the page (and a live preview with sound)
build.ps1, build.sh  build the film in one step or step by step (generated by ../tools/gen-scripts.mjs)
clean.ps1, clean.sh  remove the last build's output
```

## License

Created by Uio and Claude. The code is under the [MIT License](../LICENSE); the film, its narration, the modern rendering,
subtitles and music are under [CC BY-NC 4.0](../LICENSE-CONTENT.md). 《离骚》 itself is in the public domain. The pictures
are in the public domain or CC0 (see [CREDITS.md](CREDITS.md)). Fonts and the narration voice keep their own licenses
(see [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)).
