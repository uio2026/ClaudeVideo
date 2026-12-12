# Rules for AI coding agents in this repository

These rules apply to every AI coding tool used here (Claude Code, Codex and others).

## Creative freedom and artistic direction
Prioritize storytelling, visual quality, originality and emotional impact. Choose the style, technology and narrative structure that best serve each film. Experiment with new approaches and avoid repeating templates across projects.

Treat creative conventions as defaults. A film may be wordless, hold a still composition for dramatic effect or use typography designed for its world. Follow the user's explicit brief and keep the security, licensing, quality checks and Git rules below.

## Open source
This is a public, open-source repository on GitHub: everything committed can be seen and reused by anyone.
- Code (`tools/`, `web/`, build scripts) is under the MIT License (`LICENSE`); films and their content (covers, scripts, subtitles, music) are under CC BY-NC 4.0 (`LICENSE-CONTENT.md`).
- Never commit secrets, API keys, tokens, passwords or personal information (emails, local paths, account details).
- Commit only our own shareable work or third-party material whose licence allows redistribution. Credit third-party assets in the video's `CREDITS.md` and record their sources and licences.
- Keep binary media, covers and build output out of Git. Preserve unique assets separately and document how to obtain or supply them, including expected filenames and locations. Share assets only where their licences permit it.
- Prefer free, publicly available tools. Commercial tools and services are also options when appropriate. Document any paid dependencies, access requirements and available alternatives in the video's README.

## When creating a video
- Create a new folder in this repository, named `<topic>-video`.
- Deliver at least 1080p. Inspect rendered frames for clipping and visual defects, and check narration and caption timing when present.
- Combine original generated images, footage, illustration, 3D animation, code and editing tools as the film requires. Use image generation where it improves a scene.
- Generate two covers in the video folder as JPG files, which take far less space than PNG: horizontal `cover.jpg` (1920×1080) and vertical `cover-vertical.jpg` (1080×1920). Save them at high quality without chroma subsampling (4:4:4), for example Pillow `quality=92, subsampling=0` or ffmpeg `-pix_fmt yuvj444p -q:v 2`, and check titles and coloured text for compression artifacts.
- Provide clean and build scripts for Windows (`.ps1`) and macOS/Linux (`.sh`) where supported. Automate repeatable steps and keep separately stored source assets safe during cleanup.
- Introduce the film in its README. List prerequisites, supported platforms, external assets and manual production steps. Include a one-command build where possible and step-by-step instructions for recreating the final export.
- Add a short summary of the video to the README.md at the repository root (not the video folder).
- Add a row for the video, with the next sequence number, to the "Videos in this repository" table below and to the film table in the root README.md.
- Use the table's Status column to track each video: set it to `Not started` while the video is planned, `In progress` once creation begins, and `Finished` after the video is built and its rendered frames have been checked.

## Documentaries, tutorials and explainers
- Default to text-to-speech narration and subtitles when they help viewers follow the explanation. Choose sound effects, ambience and silence to suit the story.
- Use public-domain or appropriately licensed Creative Commons images for downloaded illustrations. Record credits in the video's `CREDITS.md`.
- End in a way that suits the film. An optional spoken and subtitled closing in the video's language is "This video was created by Uio and <tool>. Thanks for watching!" Replace `<tool>` with the name of the AI tool used to make the video.

## Subtitle defaults
Adapt the typography, placement and transitions to the film's visual style. Always keep captions readable, synchronized and clear of essential picture details.

- Use compact, centered lower-third subtitles: English on the first line in warm white, Chinese below in soft gold, with medium-weight type and clear line spacing.
- Keep captions directly over the picture with a subtle dark text shadow for contrast. Avoid a large opaque panel, thick border, separator line, or decorative bar behind every caption.
- Time short, complete caption phrases to the speech. For bilingual projects using the shared `script.json` format, match ` | ` boundaries in `en` and `zh`. Supply custom `say` wording as a list of the same number of phrases without separators.
- Keep each language to one line where possible. Split long sentences at natural phrase boundaries instead of leaving a paragraph on screen while the narration continues. Use a restrained fade when a caption appears or clears.
- At 1080p, keep captions centered within about 1640 px, around 34 px for English and 31 px for Chinese, with at least 40 px below the Chinese line. Reduce the size slightly for longer phrases while keeping both languages readable.
- Check short and long caption frames for wrapping, clipping, contrast, CJK font support, and overlap with essential picture details.

## Language
- For educational videos, default to English narration with a female voice and bilingual Chinese-English subtitles. For other films, choose whether to use speech or captions according to the creative brief.
- When I specify a language, use it for any narration, subtitles, on-screen text, covers and closing lines. For narrated educational films, default to a native-sounding female voice.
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
| 13 | `sky-colors-video` | Why Is the Sky Blue? · 为什么天空是蓝色的？ | Explain scattering and human color vision on Earth, then compare surface skies and atmospheric views across the other seven planets | English, female voice | English-Chinese | Finished |
| 14 | `the-other-sky` | The Other Sky | Follow a survey probe and a manta ray through a submerged world | None | None | Finished |
| 15 | `borrowed-wings-video` | On Borrowed Wings | Fly with a migrating flock from marsh and alpine forest through two future cities to a ringed planet | None | None | Finished |
| 16 | `ragnarok-video` | Wolf-Age · 狼的时代 | An animated Ragnarök without narration, in luminous shadow play, from the gods' golden game through winter, fire and flood to the green world rising again | None | Short English-Chinese verse captions from the *Völuspá* | Finished |
| 17 | `ren-an-video` | Letter to Ren An · 报任安书 | Introduce Sima Qian's *Letter to Ren An*, entirely in Chinese: the story behind it (Li Ling, the castration, the *Shiji*, Ren An's death sentence), then the full classical text read aloud with a modern Chinese translation on screen | Mandarin, male voice (by request) | Chinese only: the letter inked onto a scroll as it is read, modern translation below | Finished |
| 18 | `li-sao-video` | Li Sao · 离骚 | Introduce Qu Yuan's *Li Sao*, entirely in Chinese: Chu, the poet's life, the poem's story and imagery (香草美人, the journey to heaven, 彭咸), then the complete poem read aloud, written in columns over painted Chu lacquer and silk scenes, with a modern Chinese rendering on screen | Mandarin, male voice (by request) | Chinese only: the poem written in vertical columns as it is read, modern rendering below | Finished |
| 19 | `ielts-video` | IELTS, Explained · 雅思考试全解析 | Help people planning to take the IELTS understand the test (versions, the four skills, test day, how scores and rounding work) and prepare for it with a practical plan | English, female voice | English-Chinese | Finished |
| 20 | `are-you-awake-video` | Are You Awake? | A small traveller asks a snowy valley a question in three flashes of light | None | None | Finished |
| 21 | `evolution-video` | The Hand in the Flipper · 鲸鳍里的手 | Trace the history of life from microbial mats to modern biodiversity through fossils, DNA and shared anatomy | English, female voice | English-Chinese | Finished |
| 22 | `meridian-video` | Meridian | An original solo piano performance with changing landscapes and an orbit around Earth | None | None | Finished |

## Git
- Work on my personal branch. Commit each completed change and leave the staging area clean. Push only when I ask: merge into main locally, then `git push origin main`. Never push other branches.
