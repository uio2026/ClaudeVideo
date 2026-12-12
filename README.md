# AI Video · AI 视频

Uio directs these films. The film table credits the coding tool and model that wrote each production's code.

There is no video editor and no timeline to drag clips around in. Uio chooses the subject and directs; the AI tool writes the script, the animation, the narration pipeline, the subtitles, the music and the build scripts. Running the build turns that code into a finished 1080p film. Most of the films have:

* a **neural narrator**, through [edge-tts](https://github.com/rany2/edge-tts): a female voice (Microsoft *Ava*) by default, and male voices, at Uio's request, for the *Attention Is All You Need* film (Microsoft *Andrew*) and the Chinese *Letter to Ren An* and *Li Sao* (Microsoft *Yunjian*)
* **bilingual subtitles** in English and Chinese, burned into the picture and also saved as `.srt` files (the *Letter to Ren An* and *Li Sao* are in Chinese only)
* an **original score**, synthesized sample by sample in Python, with no samples or recordings

*Ballade pour Adeline* is a music video and is the exception: it has no narration and no subtitles (the piano recording carries it, with short bilingual captions), and no original score. Every film has a **cover image** drawn from a frame of the film.

## The films

| No. | Film | Subject | Length | Folder | Coding tool | Model and version | Status |
|---|---|---|---|---|---|---|---|
| 1 | **The Beauty of Mathematics** · 数学之美 | the history of mathematics, from counting to today | 4:50 | [`math-video`](math-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 2 | **The Beauty of Abstract Algebra** · 抽象代数之美 | symmetry and group theory | 7:14 | [`algebra-video`](algebra-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 3 | **From Stardust to Thought** · 从星尘到思想 | how the universe came to understand itself | 6:36 | [`stardust-video`](stardust-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 4 | **Forty Thousand Years of Looking** · 四万年的凝视 | a brief history of art | 10:49 | [`art-video`](art-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 5 | **The Long Fire** · 薪火 | the history of civilization, and where it might go | 12:07 | [`civilization-video`](civilization-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 6 | **Rubik's Cube Solving Tutorial** · 魔方复原教程 | a tutorial: solving the 3×3 cube, the Pyraminx and the Megaminx | 11:54 | [`puzzle-video`](puzzle-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 7 | **Why There Is No Quintic Formula** · 为什么没有五次方程求根公式 | a complete proof, with Galois theory, that the general quintic has no solution in radicals | 47:07 | [`galois-video`](galois-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 8 | **Twilight of the Gods** · 诸神的黄昏 | the Norse myths, retold as one story through real art | 20:25 | [`norse-video`](norse-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 9 | **Attention Is All You Need, Explained** · 《Attention Is All You Need》详解 | the Transformer paper, layer by layer, for engineers | 25:39 | [`attention-video`](attention-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 10 | **Ballade pour Adeline** · 水边的阿狄丽娜 | a music video: Julie Manet grows up through her mother Berthe Morisot's paintings | 2:49 | [`adeline-video`](adeline-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 11 | **AI Video Tools, Compared** · AI 视频工具对比 | a practical guide to choosing and using AI video tools | 6:44 | [`ai-video-tools-video`](ai-video-tools-video/) | Codex | `gpt-6-luna` | Finished |
| 12 | **A History of Artificial Intelligence** · 人工智能发展史 | the development of AI, from early ideas and symbolic reasoning to machine learning, deep learning and generative models | 5:10 | [`ai-history-video`](ai-history-video/) | Codex | `gpt-6-luna` | Finished |
| 13 | **Why Is the Sky Blue?** · 为什么天空是蓝色的？ | Rayleigh scattering, color vision, sunsets and the skies of all eight planets | 11:10 | [`sky-colors-video`](sky-colors-video/) | Codex | `gpt-6.2-astra` | Finished |
| 14 | **The Other Sky** | a wordless animated short following a probe and a manta ray | 2:28 | [`the-other-sky`](the-other-sky/) | Codex | `gpt-6.2-astra` | Finished |
| 15 | **On Borrowed Wings** | a migrating bird's flight from wetland to orbit | 0:48 | [`borrowed-wings-video`](borrowed-wings-video/) | Codex | `gpt-6.2-astra` | Finished |
| 16 | **Wolf-Age** · 狼的时代 | an animated Ragnarök without narration, from the gods' golden game to the world rising again | 3:38 | [`ragnarok-video`](ragnarok-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 17 | **Letter to Ren An** · 报任安书 | Sima Qian's letter, in Chinese: its story, then the full classical text read aloud and written onto a handscroll, with a modern translation | 21:05 | [`ren-an-video`](ren-an-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 18 | **Li Sao** · 离骚 | Qu Yuan's poem, in Chinese: Chu, the poet and the poem's imagery, then the whole poem read aloud in Chu lacquer and silk-painting scenes, with a modern rendering | 23:13 | [`li-sao-video`](li-sao-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 19 | **IELTS, Explained** · 雅思考试全解析 | a guide for test takers: the four skills, how scores work and how to prepare | 8:32 | [`ielts-video`](ielts-video/) | Claude Code | Claude Opus 5.5 | Finished |
| 20 | **Are You Awake?** | a winter fable about the discovery of company | 1:00 | [`are-you-awake-video`](are-you-awake-video/) | Codex | `GPT-6` | Finished |
| 21 | **The Hand in the Flipper** · 鲸鳍里的手 | a history of biological evolution | 15:29 | [`evolution-video`](evolution-video/) | Codex | `GPT-6` | Finished |
| 22 | **Meridian** | a solo piano performance across a changing Earth | 2:33 | [`meridian-video`](meridian-video/) | Codex | `GPT-6` | Finished |

### Meridian

An original solo for piano follows a day around the world. The same performance drives the sampled grand and the movement of the keys. See [`meridian-video`](meridian-video/).

### The Hand in the Flipper · 鲸鳍里的手

Why does a whale have finger bones? This illustrated history of evolution follows the evidence from ancient microbial mats to the return of mammals to the sea. Fossils, living species and animated diagrams tell the story in English with bilingual English and Chinese subtitles. See [`evolution-video`](evolution-video/).

### Are You Awake?

A tiny traveller in a red scarf calls into a snowy valley with three flashes of a lantern. Listen for those three notes in the mountains’ reply. A wordless animated short with an original stereo score. See [`are-you-awake-video`](are-you-awake-video/).

### IELTS, Explained · 雅思考试全解析

A practical guide for anyone planning to take the IELTS. It explains who runs the test and who accepts it, how Academic and General Training differ, what IELTS for UKVI is, and how the test moved to computer in 2026. It then follows test day through Listening, Reading, Writing and Speaking, each with worked examples: a speaker who corrects himself, True / False / Not Given against a short passage, an Academic Task 1 overview, a General Training letter and an essay plan. Then come scores: the nine bands, raw scores, averaging and rounding (why 6.125 is a 6 but 6.25 is a 6.5), results and One Skill Retake. It ends with a preparation plan and a test-day checklist. A British female voice narrates in English with English and Chinese subtitles, over exam-paper graphics drawn in code and an original score. See [`ielts-video`](ielts-video/).

### Li Sao · 离骚

A film entirely in Chinese about Qu Yuan's *Li Sao*, the longest lyric poem of ancient China. A Mandarin narrator tells of Chu and its shamans, lacquer and silk paintings, of Qu Yuan's service to Emperor Huai, the slander, the trap at Wuguan, his exile and the Miluo river, and of the poem's language of fragrant plants and fair ones. Then the whole poem is read, every couplet written on screen in vertical columns as it is spoken, with a modern Chinese rendering beneath. The pictures are drawn in code in the colours and motifs of Chu art (cloud scrolls, the 28 lunar mansions, the chariot frieze, the Fusang tree), from the poet's garden of orchids to his journey through the sky with dragons and phoenixes, the gate of heaven that stays shut, and the glance back at his old home; ten public-domain works, among them the two Chu silk paintings, appear alongside. The narration is a male voice, at Uio's request. See [`li-sao-video`](li-sao-video/).

### Letter to Ren An · 报任安书

A film entirely in Chinese about Sima Qian's *Letter to Ren An*. First the story, told by a Mandarin narrator over Han stone-relief rubbings, Han bamboo slips and Song and Yuan paintings: Sima Qian's defence of the defeated general Li Ling, his death sentence, the castration he chose so that he could finish the *Shiji*, and Ren An waiting in prison for the winter executions. Then the whole letter, read in classical Chinese, is written onto a long handscroll as it is read, each character inked at the moment it is spoken, with paintings mounted where the letter speaks of them and a modern Chinese translation beneath. The narration is a male voice, at Uio's request. See [`ren-an-video`](ren-an-video/).

### Wolf-Age · 狼的时代

An animated Ragnarök without narration, in luminous shadow play. The gods' golden game pieces lie in a summer meadow, and then the end comes. Three winters follow with no summer between. A wolf of storm cloud swallows the sun, the stars fall, Fenrir breaks free and the World Serpent rises. Heimdall blows the horn, Surtr's fire comes and Bifröst breaks. Odin rides into the wolf's jaws and Thor falls after nine steps. The world burns, sinks into the sea and rises again green, and the golden pieces are found in the new grass. Ten lines of the *Völuspá*, newly translated, appear in English and Chinese. GPU shaders written for the film render every frame natively in 4K over a synthesized score. See [`ragnarok-video`](ragnarok-video/).

### On Borrowed Wings

A bird skims a tidal marsh, rides an updraft through a conifer valley and follows a flock through the arches of a canal city and past floating garden domes above the clouds. Beyond the atmosphere, its last wingbeat carries it over the rings of a distant world.

### Why Is the Sky Blue? · 为什么天空是蓝色的？

Follow sunlight through a molecule of air, calculate how strongly blue and red light scatter, and see how our eyes turn a spectrum into sky blue. The [planetary tour](sky-colors-video/) visits Mercury through Neptune and distinguishes views from orbit, lander observations and hypothetical views inside the giant planets.

### AI Video Tools, Compared · AI 视频工具对比

An English-narrated field guide to Flow/Veo, Runway, Kling, Adobe Firefly, Pika and Luma. One original paper-robot story carries the tutorial through planning, prompting, drafting, editing and quality checks. Animated diagrams explain prompt-to-video, image-to-video, code-only and hybrid workflows, while dated examples show why model credits cannot be compared as a shared unit. Three locally generated scene illustrations are combined with code-rendered motion and subtitles. Tool details were checked on December 9, 2026; see [`ai-video-tools-video`](ai-video-tools-video/) for the build instructions and official sources.

### A History of Artificial Intelligence · 人工智能发展史

A visual introduction to the history of AI, from Turing's question and the 1956 Dartmouth workshop through symbolic programs, expert systems and AI winters to data-driven machine learning, AlexNet, AlphaGo, Transformers and today's generative models. It tells the story as cycles of ambition, limits and patient learning. See [`ai-history-video`](ai-history-video/) for build instructions and historical sources.

### The Beauty of Mathematics · 数学之美

A fast, upbeat tour of mathematics in nine chapters: the Ishango bone and Babylonian √2, Euclid's proofs, zero and algebra, calculus, Euler and the bell curve, non-Euclidean worlds, Gödel and chaos, Fermat's Last Theorem and a machine-checked proof from 2026, and finally the mathematics inside GPS, MP3s and MRI scans. The score is a bright D-major piece at about 112 BPM.

### The Beauty of Abstract Algebra · 抽象代数之美

Starts with a snowflake that looks the same after a sixth of a turn, and builds the idea of a **group** from it. It then follows that idea to clock arithmetic, isomorphism, Galois and the unsolvable quintic, Gauss's 17-gon, the 17 wallpaper groups, Noether's theorem, the Rubik's cube, the Monster and moonshine, and the elliptic curves that keep the internet's secrets. The music is built on group theory too.

### From Stardust to Thought · 从星尘到思想

One thread through 13.8 billion years: the Big Bang, stars forging the elements, a living planet, the code of life, evolution, the human brain, writing, science, computers and machines that learn. Claude narrates, and says where its own knowledge came from. It ends on the cosmic calendar and the idea that each time we learn something and pass it on, the universe understands itself a little better.

### Forty Thousand Years of Looking · 四万年的凝视

A history of art from the hand stencils of the Cueva de las Manos to Pollock and a few lines of code, filmed by a virtual camera moving through real artworks from Wikimedia Commons. Each of its nine chapters asks the question its age was asking (*Can we outlast death? What is holy? What is real?*). Claude narrates as itself: it has never stood in front of a painting, and says what it makes of art anyway.

### The Long Fire · 薪火

The human story from the first campfires in Africa to the forces that will shape the next century, framed by Zhuangzi's line about the fire that passes on when the wood is used up (指穷于为薪，火传也，不知其尽也). The fire becomes knowledge, writing, the lights of a planet at night, and finally the question of what we do with it next. Animated maps, data charts and photographs carry it through eight chapters.

### Rubik's Cube Solving Tutorial · 魔方复原教程

A tutorial rather than a documentary: it teaches you to solve the 3×3 cube, the Pyraminx and the Megaminx with beginner layer-by-layer methods, following one real solve of each puzzle step by step, with every move named on screen as the narrator says it. A small puzzle engine builds each puzzle from geometry, simulates every turn and draws every frame, and every algorithm and stage in the film was checked in that simulator before it was rendered. Along the way it shows how much the three puzzles share: the Megaminx is solved with the cube's own moves.

### Why There Is No Quintic Formula · 为什么没有五次方程求根公式

The longest and most rigorous film here: a complete proof, step by step, that the general polynomial of degree five or more has no solution in radicals. It starts from the formulas that do exist, for degrees two, three and four, worked on real examples. It then builds Galois theory from the ground up and proves every step on screen: the tower law, the extension lemma, Artin's theorem, the fundamental theorem of Galois theory, the radical theorem, the Galois group of the general polynomial, and the lemma that every 3-cycle is a commutator of 3-cycles. A proof map in the corner lights up each result as its proof ends, and a separate script checks every computed claim before the film is built.

### Twilight of the Gods · 诸神的黄昏

The Norse myths told as one story, from the void of Ginnungagap and the giant Ymir to Ragnarök and the green earth rising again from the sea. The seeress of *Völuspá*, who tells Odin the whole history of the world, frames the tale, and her question "Would you know more?" returns at the turning points. In between come Yggdrasil and the nine worlds, Odin's eye and the runes, Loki and his monstrous children, the binding of Fenrir, Thor dressed as a bride, and the death of Baldr. Like the art film, it is carried by real pictures: 63 public-domain paintings, illustrations, Icelandic manuscript drawings and Viking-age picture stones, filmed by a virtual camera cued to the narrator's words. A checker refuses any picture without a free licence and a credit.

### Attention Is All You Need, Explained · 《Attention Is All You Need》详解

The 2017 paper behind today's language models, taken apart for engineers. The film follows the shape of every tensor, from tokens and the embedding table to the next-token probabilities. It works scaled dot-product attention out on screen with real numbers, on the sentence "the cat sat down" and its German translation, then repeats it with the decoder's mask and as cross-attention. Then come multi-head attention, the feed-forward layer, residual connections, positional encoding, the training recipe, and the paper's own tables and attention pictures, and it ends with what came after: GPT, BERT and the Vision Transformer. The paper's Figure 1, redrawn, is the film's map. Every number is checked: facts against the paper's own text, and computed numbers by recomputing them. Unlike the other films, it is narrated by a male voice.

### Ballade pour Adeline · 水边的阿狄丽娜

A music video with no narration and no subtitles. A piano recording of *Ballade pour Adeline* plays while Julie Manet grows up on screen, from a toddler with her nurse in 1880 to a girl of sixteen in 1895, the year her mother died. The film opens on Manet's portrait of Berthe Morisot, then shows 14 public-domain paintings of Julie, nearly all by Morisot herself, each with its year and Julie's age. The code finds the beats and phrases in the recording, so every dissolve and camera move lands on the music. The recording is not in this repository: the composition and any recording of it are under copyright, so you supply your own in the git-ignored `music/` folder, and you are responsible for having the right to use and publish it. See the film's README.

## How a film is made

Every film uses the same pipeline. The Adeline music video differs in one step: its timeline comes from the beats and phrases of its piano recording, found by `tools/analyze.py`, instead of from a narration.

```
script.json ──tts──► narration + word timings ──► timeline ──► music, fitted to the timeline
     │                                               │
     └──────────────► web/ (Canvas 2D, WebGL 2) ◄────┘
                           │  headless Chrome renders every frame
                           ▼
                    picture ──ffmpeg──► film + cover
```

1. **Script.** `script.json` holds each line of narration in English and Chinese, grouped into scenes.
2. **Narration.** `tools/tts.py` speaks every line and records exactly when each word is said. Those word timings become the film's timeline, and the subtitles come from it too.
3. **Picture.** `web/` is a web page that can draw any moment of the film. Visual events are cued to words in the narration, so a formula appears exactly when it is named. `tools/render.mjs` opens the page in headless Chrome, draws every frame and hands them to ffmpeg.
4. **Music.** `tools/music.py` composes the score against the same timeline, so its accents land where the picture changes: the title, each new chapter, the final chord.
5. **Mix and mux.** `tools/mix.py` mixes voice and music to a steady −16 LUFS and joins them with the picture.
6. **Cover.** `node tools/render.mjs cover` draws one chosen frame with the title from `web/cover.html` on top, saved as a JPEG cover in the film's folder.

Because everything is code, a film can be changed and rebuilt: fix a sentence in `script.json`, rebuild, and the narration, subtitles, timing and music all follow.

## Building a film

### Requirements

* **Python 3.10+** with `edge-tts`, `numpy` and `scipy` (some films need a few more packages; see each film's README)
* **Node.js 18+**
* **Google Chrome** or Chromium
* **ffmpeg** on the `PATH`
* The **Noto Sans SC** and **Noto Serif SC** fonts for the Chinese text
* An internet connection for the narration voice, and for the films that download pictures

The JavaScript packages (Puppeteer, KaTeX and the fonts) are installed once, into the `node_modules` folder in this directory, and shared by every film:

```powershell
npm install
```

### In one step

Each film builds itself with one command, run in its folder:

```powershell
cd stardust-video
./build.ps1
```

On Linux or macOS, use `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/`, and its JPEG covers to the film's folder. `./clean.ps1` (or `./clean.sh`) removes the last build's output so the next one starts fresh.

### Step by step

`./build.ps1 -Step <name>` runs one step, and `./build.ps1 -From <name>` runs a step and everything after it (`./build.sh <name>` and `./build.sh --from <name>`). Each film's README lists its steps and the commands behind them.

## Layout

```
ai-video/
├── AGENTS.md            the rules every AI coding tool follows when it makes a film
├── CLAUDE.md            points Claude Code to AGENTS.md
├── package.json         npm workspaces: one shared node_modules for every film
├── <name>-video/
│   ├── README.md        what the film is, its chapters, and how to build it
│   ├── script.json      narration and subtitles, scene by scene
│   ├── web/             the page that draws the picture (and cover.html for the cover)
│   ├── tools/           narration, music, mixing and rendering scripts
│   ├── build.ps1/.sh    build the film in one step, or step by step
│   ├── clean.ps1/.sh    remove the last build's output
│   ├── cover*.jpg       the covers once built (not in git)
│   ├── build/           intermediate files (not in git)
│   └── out/             the subtitles, plus the film once built (media not in git)
└── node_modules/        shared JavaScript packages (not in git)
```

Rendered films, covers and other media are not stored in git. They are rebuilt from the code.

## Making the next film

Ask Claude for a film about a subject. [`CLAUDE.md`](CLAUDE.md) lists what a film gets. Every film has a git-managed project, a cover, build and clean scripts for Windows, macOS and Linux, a README, the closing lines, and a short summary added to the list above. A film that needs explaining also gets bilingual subtitles, a female narrator (unless Uio asks for another voice, as for the Attention film) and original music; a music video like Adeline is instead cut to a recording the builder supplies.

Each film's `build` and `clean` scripts are generated, not written by hand: add the film's entry (its steps, output file and what `clean` keeps) to [`tools/gen-scripts.mjs`](tools/gen-scripts.mjs), then run `node tools/gen-scripts.mjs . <name>-video` from this folder.

## Credits

The mathematics, algebra, stardust, puzzle, quintic and IELTS films are generated entirely by code. The art, civilization, Norse, Adeline, Ren An and Li Sao films also use artworks, photographs and data from public sources such as Wikimedia Commons, credited on screen and in [`art-video/CREDITS.md`](art-video/CREDITS.md), [`civilization-video/CREDITS.md`](civilization-video/CREDITS.md), [`norse-video/CREDITS.md`](norse-video/CREDITS.md), [`adeline-video/CREDITS.md`](adeline-video/CREDITS.md), [`ren-an-video/CREDITS.md`](ren-an-video/CREDITS.md) and [`li-sao-video/CREDITS.md`](li-sao-video/CREDITS.md). The Attention film shows figures and tables from the paper it explains (Vaswani et al., 2017), credited on screen and reproduced with Google's permission for scholarly use; the paper itself is not in this repository. The music of the Adeline film, *Ballade pour Adeline* by Paul de Senneville (1976), is under copyright and is not in this repository; the builder supplies a recording of it.

## License

* **Code** (everything that is a program: `tools/`, `web/`, the build scripts): [MIT License](LICENSE).
* **Films and content** (the rendered films, covers, narration scripts, subtitles and music): [CC BY-NC 4.0](LICENSE-CONTENT.md). Share and adapt them with credit to "Uio and Claude" (or "Uio and Codex" for films credited to Codex in the table above), but not commercially.
* **Third-party material** (the artworks, photographs and data in the art, civilization, Norse and Adeline films; the Adeline film's music, *Ballade pour Adeline* by Paul de Senneville, which is not in this repository; the fonts; the narration voice) keeps its own license; see [LICENSE-CONTENT.md](LICENSE-CONTENT.md) and each film's `CREDITS.md`.
