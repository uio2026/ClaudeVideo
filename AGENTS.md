# Film production rules

These rules apply to all coding agents working in this repository. Follow the user's current brief and preserve security, licensing, verification and Git requirements.

## Creative direction

Choose the tools, narrative structure and visual language that best serve each film. Prioritize storytelling, originality, natural movement, sound and emotional impact. Reuse earlier techniques when they fit. Combine footage, original imagery, animation, simulation, code or editing tools freely. Use image generation when it improves a scene.

## Public repository

- Everything committed may become public. Keep credentials, tokens, passwords and personal information such as emails, local paths and account details out of Git.
- Code follows [MIT](LICENSE). Films, covers, scripts, subtitles and music follow [CC BY-NC 4.0](LICENSE-CONTENT.md). Preserve third-party terms.
- Commit only shareable original work and material licensed for redistribution. Record third-party sources and licences in the film's `CREDITS.md`. Use public-domain or appropriately licensed Creative Commons images for downloaded illustrations in explainers.
- Keep media binaries, covers and build output outside Git. Preserve unique assets separately and document how to obtain them, including names and locations. Share them only as permitted.
- Prefer freely available tools. Document any paid dependencies, access requirements and alternatives in the film README. Obtain authorization before incurring costs.

## Delivering a film

- Use a new `<topic>-video` folder. Default to 1920×1080. Choose 4K or higher when requested or when the visual benefit justifies the production cost. Adapt dimensions and framing to the intended format.
- Deliver high-quality 4:4:4 JPEGs named `cover.jpg` (1920×1080) and `cover-vertical.jpg` (1080×1920). For cover encoding and inspection, see [export and cover guidance](docs/production/export-and-covers.md).
- Verify the final export for visual defects, motion, sound, synchronization and technical correctness as applicable. Use direct video or audio review where appropriate. Inspect individual frames or use technical probes when precise checks help.
- Provide reproducible build and cleanup scripts for Windows (`.ps1`) and macOS/Linux (`.sh`) where supported. Protect original assets during cleanup. In the film README introduce the film, list prerequisites and supported platforms, and explain how to reproduce the export, including manual steps and a one-command build where practical.
- Add a short summary to the root README and use the same next sequence number in both film tables. Keep statuses aligned. Use `Not started` for planned work, `In progress` during production and `Finished` after building and checking the rendered film.

## Language, narration and credits

- Use the requested language for narration, captions, on-screen text, covers and closing lines. For languages the user may not read, include a side-by-side English and Chinese script in `translation.md`.
- For educational films default to natural female English narration and bilingual English-Chinese subtitles. Use text-to-speech and subtitles when they aid understanding. For other films choose speech, sound effects, music and silence to suit the brief.
- When producing or changing captions, follow the [subtitle guidance](docs/production/subtitles.md). Keep them readable, synchronized and clear of essential details. Verify font coverage for all displayed languages.
- Choose a closing that suits the film. The optional spoken or visual credit is "This video was created by Uio and <tool>. Thanks for watching!" Substitute the tool name and translate when appropriate. Subtitle it when spoken in a captioned film.

## Git

Work on the user's personal branch. Commit completed changes locally and leave staging clean. Push only when explicitly requested. For an authorized push, merge into main locally, then run `git push origin main`. Keep other branches local.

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
| 23 | `euphoria-video` | Euphoria | A solo waltz opens a concert hall to the sky with light from every note | None | None | Finished |
| 24 | `daybreak-video` | Daybreak | A courier carries a spark through an asteroid belt to restart an orbital sun | None | None | Finished |
