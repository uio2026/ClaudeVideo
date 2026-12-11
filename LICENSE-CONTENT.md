# Content license: CC BY-NC 4.0

The films in this repository and the creative content they are made from are licensed under the
**Creative Commons Attribution-NonCommercial 4.0 International License** (CC BY-NC 4.0).

Full legal text: <https://creativecommons.org/licenses/by-nc/4.0/legalcode>
Summary: <https://creativecommons.org/licenses/by-nc/4.0/>

Copyright (c) 2026 Uio. The films were created by Uio with an AI coding tool: Claude for most of them, and Codex for *AI Video Tools, Compared*. The film table in [README.md](README.md) names the tool behind each film.

## What this license covers

* the rendered films and their cover images
* the narration scripts and the English and Chinese subtitles (`script.json`, `out/*.srt`)
* the original music scores, as rendered audio
* the visuals drawn by code, as they appear in the films

The **source code** (the `tools/` and `web/` scripts, build scripts and everything else that is a program) is
licensed separately under the MIT License: see [LICENSE](LICENSE).

## What you may do

You may share the films and adapt them (cut clips, translate the subtitles, show them in class, re-edit them),
as long as you:

* **give credit**: "*Film title* by Uio and Claude, CC BY-NC 4.0" (or "by Uio and Codex" for a film made with Codex), with a link to this repository or the license, and say if you changed anything;
* **do not use them commercially**: no selling, no paid products, and no advertising revenue from the films or adaptations of them.

For commercial use, ask the copyright holder first.

## What this license does not cover

Some material in the films belongs to others and keeps its own license:

* **Artworks, photographs and data** in *Forty Thousand Years of Looking* (`art-video`) and *The Long Fire*
  (`civilization-video`) are downloaded at build time from public sources. Most are in the public domain, CC0
  or from NASA. A few are under other Creative Commons licenses (CC BY or CC BY-SA). Every item, with its author,
  license and source page, is listed in [art-video/CREDITS.md](art-video/CREDITS.md) and
  [civilization-video/CREDITS.md](civilization-video/CREDITS.md), and credited on screen while it is shown.
  Reusing one of those items means following its own license.
* **Fonts** are used under their own licenses: Cormorant Garamond, Inter, Cinzel, Noto Serif SC, LXGW WenKai,
  LXGW WenKai GB and Zhi Mang Xing under the SIL Open Font License (via npm), and the Chinese system fonts under
  their vendors' terms.
* **The narration voices** are Microsoft's neural voices (*Ava* by default; *Andrew*, and *Yunjian* for the Chinese
  films, where a film's README says so), generated through edge-tts. Microsoft's terms for that service apply to
  the voices themselves.
* **The music of *Ballade pour Adeline*** (`adeline-video`): the composition by Paul de Senneville (1976) and
  any recording of it are not covered by this license and are not in this repository. Whoever builds the film
  supplies the recording, and is responsible for having the right to use it and to publish the film.
