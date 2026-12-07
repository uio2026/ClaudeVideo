# Rules for AI coding agents in this repository

These rules apply to every AI coding tool used here (Claude Code, Codex and others).

## When creating a video
- Create a new folder in this repository, named `<topic>-video`.
- Aim for the highest quality: 1080p, narration in sync with the picture, no text cut off, and check rendered frames before saying it is done.
- When the AI agent can generate images, create original images for scenes that would benefit from them and use them in the video; not every scene needs one.
- Generate two covers in the video folder: horizontal `cover.png` (1920×1080) and vertical `cover-vertical.png` (1080×1920).
- Write clean and build scripts for Windows (`.ps1`) and macOS/Linux (`.sh`): `clean` deletes the previous build output; `build` builds the whole video from code.
- Write a README.md in the video folder: introduce the video, list the prerequisites, and explain how to build it with one command and step by step.
- Add a short summary of the video to the README.md at the repository root (not the video folder).

## When the video needs explanation (documentaries, tutorials, explainers; not music videos — ask me if unsure)
- Narrate with text-to-speech and add subtitles, following the Language rules below.
- Compose original background music in code.
- Images may be downloaded when needed, only public domain or Creative Commons; record credits in the video's CREDITS.md.
- End the video with these two sentences, spoken and subtitled: "This video was created by Uio and <tool>. If you enjoyed it, please consider subscribing." (in the video's language). Replace `<tool>` with the name of the AI tool that made the video, e.g. Claude or Codex.

## Language
- Default (when I don't say otherwise): narrate in English with a female voice; bilingual Chinese-English subtitles.
- When I name a language for a video (e.g. "Chinese only", "Japanese only"): narration, subtitles, on-screen text, covers and the ending sentences all in that language, with a native-sounding female TTS voice by default.
- For a language I may not read: also write a `translation.md` in the video folder with the script in English and Chinese side by side, so I can check what is said.
- Use fonts that display the chosen language correctly; check rendered frames for missing characters.

## Git
- Work on my personal branch. Push only when I ask: merge into main locally, then `git push origin main`. Never push other branches.
