# Rules for AI coding agents in this repository

These rules apply to every AI coding tool used here (Claude Code, Codex and others).

## Open source
This is a public, open-source repository on GitHub: everything committed can be seen and reused by anyone.
- Code (`tools/`, `web/`, build scripts) is under the MIT License (`LICENSE`); films and their content (covers, scripts, subtitles, music) are under CC BY-NC 4.0 (`LICENSE-CONTENT.md`).
- Never commit secrets, API keys, tokens, passwords or personal information (emails, local paths, account details).
- Commit only material we may share: our own work, or third-party material whose licence allows it, credited in the video's CREDITS.md. Binary media (videos, audio and images, covers included) and build output stay out of Git (see `.gitignore`); they are rebuilt from the code.
- Every video must build from this repository with free, publicly available tools, as described in its README.

## When creating a video
- Create a new folder in this repository, named `<topic>-video`.
- Aim for the highest quality: 1080p, narration in sync with the picture, no text cut off, and check rendered frames before saying it is done.
- Keep visuals moving with the narration: give each spoken statement or short beat a matching scene or animation, and time visual changes to the ideas being spoken.
- Avoid long stretches of narration over a completely static background; use purposeful motion, evolving compositions, or timed cutaways to maintain visual interest.
- When image generation is available, create original images for scenes that benefit from them and include those generated images in the rendered video. Use code-rendered visuals for the other scenes.
- Generate two covers in the video folder: horizontal `cover.png` (1920×1080) and vertical `cover-vertical.png` (1080×1920).
- Write clean and build scripts for Windows (`.ps1`) and macOS/Linux (`.sh`): `clean` deletes the previous build output; `build` builds the whole video from code.
- Write a README.md in the video folder: introduce the video, list the prerequisites, and explain how to build it with one command and step by step.
- Add a short summary of the video to the README.md at the repository root (not the video folder).
- Add a row for the video, with the next sequence number, to the "Videos in this repository" table below and to the film table in the root README.md.
- Use the table's Status column to track each video: set it to `Not started` while the video is planned, `In progress` once creation begins, and `Finished` after the video is built and its rendered frames have been checked.

## When the video needs explanation (documentaries, tutorials, explainers; not music videos — ask me if unsure)
- Narrate with text-to-speech and add subtitles, following the Language rules below.
- Compose original background music in code.
- Images may be downloaded when needed, only public domain or Creative Commons; record credits in the video's CREDITS.md.
- End the video with these two sentences, spoken and subtitled: "This video was created by Uio and <tool>. If you enjoyed it, please consider subscribing." (in the video's language). Replace `<tool>` with the name of the AI tool that made the video, e.g. Claude or Codex.

## Subtitle style
- Use compact, centered lower-third subtitles: English on the first line in warm white, Chinese below in soft gold, with medium-weight type and clear line spacing.
- Keep captions directly over the picture with a subtle dark text shadow for contrast. Avoid a large opaque panel, thick border, separator line, or decorative bar behind every caption.
- Write short, meaning-complete bilingual caption chunks and time each change to the spoken phrase. In `script.json`, use matching ` | ` boundaries in `en` and `zh`. If custom `say` wording is needed, provide it as a list of spoken phrases with the same count; do not put separators in that spoken text.
- Keep each language to one line where possible. Split long sentences at natural phrase boundaries instead of leaving a paragraph on screen while the narration continues. Use a restrained fade when a caption appears or clears.
- At 1080p, keep captions centered within about 1640 px, around 34 px for English and 31 px for Chinese, with at least 40 px below the Chinese line. Reduce the size slightly for longer phrases while keeping both languages readable.
- Check short and long caption frames for wrapping, clipping, contrast, CJK font support, and overlap with essential picture details.

## Language
- Default (when I don't say otherwise): narrate in English with a female voice; bilingual Chinese-English subtitles.
- When I name a language for a video (e.g. "Chinese only", "Japanese only"): narration, subtitles, on-screen text, covers and the ending sentences all in that language, with a native-sounding female TTS voice by default.
- For a language I may not read: also write a `translation.md` in the video folder with the script in English and Chinese side by side, so I can check what is said.
- Use fonts that display the chosen language correctly; check rendered frames for missing characters.

## Videos in this repository
Keep each video true to its goal and language when rebuilding or editing it.

| No. | Folder | Video | Main goal: what it is made for | Narration | Subtitles | Status |
|---|---|---|---|---|---|---|
| 1 | `math-video` | The Beauty of Mathematics · 数学之美 | A short, upbeat promotional film that makes viewers feel the beauty of mathematics, from a notched bone to a machine-checked proof and the maths of everyday life | English, female voice | English-Chinese | Finished |
| 2 | `algebra-video` | The Beauty of Abstract Algebra · 抽象代数之美 | Show a general audience the idea of symmetry and groups, and where it leads: Galois, crystals, physics, the Rubik's cube, cryptography | English, female voice | English-Chinese | Finished |
| 3 | `stardust-video` | From Stardust to Thought · 从星尘到思想 | Tell, in one thread, how the universe came to understand itself, from the Big Bang to machines that learn; narrated by Claude as co-author | English, female voice | English-Chinese | Finished |
| 4 | `art-video` | Forty Thousand Years of Looking · 四万年的凝视 | A brief history of art through the question each age asked, with Claude's own views on art | English, female voice | English-Chinese | Finished |
| 5 | `civilization-video` | The Long Fire · 薪火 | The human story from the first campfires to the forces shaping the next century, framed by Zhuangzi's image of the fire passed on | English, female voice | English-Chinese | Finished |
| 6 | `puzzle-video` | Rubik's Cube Solving Tutorial · 魔方复原教程 | Teach beginners to solve the 3×3 cube, the Pyraminx and the Megaminx, with one real solve of each shown move by move | English, female voice | English-Chinese | Finished |
| 7 | `galois-video` | Why There Is No Quintic Formula · 为什么没有五次方程求根公式 | A complete, step-by-step proof with Galois theory that the general quintic cannot be solved by radicals, assuming only school algebra | English, female voice | English-Chinese | Finished |
| 8 | `norse-video` | Twilight of the Gods · 诸神的黄昏 | Retell the Norse myths as one story, from creation to Ragnarök, through real public-domain art | English, female voice | English-Chinese | Finished |
| 9 | `attention-video` | Attention Is All You Need, Explained · 《Attention Is All You Need》详解 | Explain the Transformer paper to engineers, block by block, with every tensor shape and attention worked out with real numbers | English, male voice (by request) | English-Chinese | Finished |
| 10 | `adeline-video` | Ballade pour Adeline · 水边的阿狄丽娜 | A music video: Julie Manet grows up through her mother Berthe Morisot's paintings, cut to the beat of a piano recording | None (music only) | Short English-Chinese captions | Finished |
| 11 | `ai-video-tools-video` | AI Video Tools, Compared · AI 视频工具对比 | A practical guide to choosing AI video tools (Flow/Veo, Runway, Kling, Firefly, Pika, Luma): styles, cost and a step-by-step workflow | English, female voice | English-Chinese | Finished |
| 12 | `ai-history-video` | A History of Artificial Intelligence · 人工智能发展史 | Introduce the development of AI, from early ideas and symbolic reasoning through machine learning and deep learning to today's generative models | English, female voice | English-Chinese | Finished |

## Git
- Work on my personal branch. Commit each completed change and leave the staging area clean. Push only when I ask: merge into main locally, then `git push origin main`. Never push other branches.
