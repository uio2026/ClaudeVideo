# Design: a retelling of the Norse myths, told through real pictures

Date: 2026-12-06 · Folder: `norse-video/` (new, in the claudevideo repository)

## Intent

A gripping, roughly 20-minute retelling of the Norse myths as one story: the world made from a dead giant, the great tree, the gods who buy wisdom and make enemies, the death of the most beloved god, and the end of the world and its rising again. A viewer should come away knowing the story from beginning to end and who its people are (Odin, Thor, Loki, Baldr, Tyr, Frigg, Heimdall, Fenrir, the World Serpent), and should feel Ragnarök land, because by then they know who is dying.

The film is carried by **real pictures**: public-domain paintings, book illustrations, Icelandic manuscript drawings and Viking-age picture stones, filmed with a virtual camera that moves through them on the narrator's words, as in `art-video/`.

## Goals

* One continuous story with momentum, not a gallery of gods: every chapter ends on a hook that the next one pays off.
* Faithful to the medieval sources (the *Prose Edda* of Snorri Sturluson and the *Poetic Edda*, especially *Völuspá*, *Þrymskviða* and *Baldrs draumar*). Where they disagree, follow Snorri and do not stop to argue.
* Every chapter shown with real, credited artwork; the camera does the storytelling (push in on the wolf's jaws, rise up the tree, pan along the line of gods at the final battle).
* Everything the house rules (CLAUDE.md) require: a new folder, bilingual English and Chinese subtitles, a female TTS narrator, original background music, the two closing sentences, a cover, clean and build scripts for Windows, macOS and Linux, a README (one-step and step-by-step builds), and a summary in the root README.

## Non-goals

* Scholarship: reconstructing what Viking-age people actually believed, the Christian lens of the sources, or comparative mythology. One short epilogue says where the stories come from (Snorri, about 1220; the *Codex Regius*, about 1270), and that is all.
* An encyclopedia of every god and every tale. Freyr, Freyja, Njörðr and the Vanir appear only where the main story needs them (Freyr's death at Ragnarök).
* Viking history, sagas, or the heroic cycle (Sigurd, the Volsungs).

## Anti-goals (failure even if it renders)

* Modern pop-culture versions passed off as myth: Loki as Thor's brother, horned helmets, comic-book costumes, "Valhalla" as a plain heaven.
* A slideshow: pictures that sit still while the narrator reads.
* Gore for its own sake. Loki's binding with his son's entrails and Tyr's hand are told plainly, in one line each, without lingering.
* Imagery bound up with modern extremist use (for example a valknut or sunwheel shown as an emblem). The myths' own pictures are fine; modern symbols are not.
* Any picture without a clear public-domain or free licence and a credit.

## Constraints

* **Pipeline** (same as `art-video/`): `script.json` → `tools/tts.py` (edge-tts, word timings) → `web/timeline.js`; `tools/fetch_art.py` downloads from Wikimedia Commons into `build/art_src/` (cached, not in git), prepares `build/art/`, writes `web/art.js` and `CREDITS.md`; a deterministic Canvas 2D page films the pictures; `tools/render.mjs` renders it frame by frame in headless Chrome; `tools/music.py` and `tools/mix.py` make the sound. Shared root `node_modules`.
* **Length** about 20 minutes (agreed). At roughly 140 words a minute this is about 2,700–3,000 words, each line also in Chinese.
* **Narrator**: `en-US-AvaMultilingualNeural` (female, as in every film).
* **Closing**: the last scene speaks exactly "This video was created by Uio and Claude." and "If you enjoyed it, please consider subscribing."
* **Pictures**: only works in the public domain (or freely licensed photographs of them, such as photos of picture stones), downloaded from Wikimedia Commons with author, licence and source recorded. Credits on screen while a picture is shown, in `CREDITS.md`, and for CC-licensed photographs also on the end card (as in `art-video/`).
* **Git**: work on the personal branch `uio-2026-12-05`; merge to `main` and push only when Uio asks.

## Approaches

| Approach | What it is | Trade-off |
|---|---|---|
| **Real pictures, filmed by a virtual camera (chosen)** | Reuse `art-video/`'s fetch-and-film machinery with Norse paintings, book illustrations, manuscript drawings and picture stones | Real, beautiful and creditable images, and the pipeline already exists; the risk is a myth with no good picture (see below) |
| Drawn in code | Canvas/WebGL animation, as in the mathematics films | Full control over every scene, but cannot paint a convincing Odin, and Uio chose real pictures |
| AI-generated images | Generate a matching picture for every scene | Any scene can be pictured, but these are not real pictures, sit badly beside the other films, and are hard to credit honestly |

Uio chose **real pictures** and **a gripping retelling**, about **20 minutes**.

## The story (chapters, about 21 minutes)

The framing device comes from the sources themselves: in *Völuspá* a seeress (a *völva*) tells Odin the whole history of the world, from before its making to its end and rebirth, and keeps asking him "Would you know more?" (*vituð ér enn, eða hvat?*). The narrator tells the story; the seeress's question returns as a short refrain at a few turning points (at most four times), in English and Old Norse on screen.

0. **Opening, about 1 min.** Darkness, a wolf's eyes, a tree. The seeress, summoned by Odin. "I remember giants, born at the dawn of time." The promise: she will tell all of it, to the very end. Title card.
1. **Fire and Ice (Ginnungagap), about 2 min.** The yawning void between Muspelheim's fire and Niflheim's ice; Ymir and the cow Auðumbla; Odin and his brothers kill Ymir and build the world from his body (sea from blood, sky from skull, clouds from brains); Ask and Embla, the first humans, made from two trees.
2. **The Tree (Yggdrasil), about 2 min.** The ash that holds the nine worlds; its three roots and the three wells; the Norns who carve fate; the eagle at the top, the dragon Níðhöggr gnawing below, and the squirrel Ratatoskr carrying insults between them. Ásgarðr, Miðgarðr, Jötunheimr, Hel.
3. **The Price of Wisdom, about 2 min.** Odin gives an eye for one drink from Mímir's well; hangs nine nights on the tree, wounded by his own spear, "myself given to myself", and seizes the runes; his ravens Huginn and Muninn (Thought and Memory). End on what he learns: how it will all end.
4. **Loki, about 2.5 min.** Odin's blood-brother, half-giant, clever and faithless. He shaves Sif's golden hair and must make amends: the dwarves' wagers produce Sif's new hair, Odin's spear Gungnir, Freyr's ship, Odin's ring and Thor's hammer Mjölnir, its handle too short because Loki, as a fly, bit the smith. Then Loki's three children by the giantess Angrboða: the wolf Fenrir, the World Serpent Jörmungandr, and Hel. Odin casts them out; the serpent into the sea, Hel below, the wolf kept among the gods.
5. **The Binding of Fenrir, about 2 min.** The wolf grows; two chains break; the dwarves make Gleipnir from the sound of a cat's footfall, a woman's beard, the roots of a mountain and other things that do not exist. The wolf asks for a hand in its mouth as a pledge; only Tyr dares. The ribbon holds; Tyr loses his hand. The wolf waits.
6. **The Theft of the Hammer, about 2.5 min.** (*Þrymskviða*) Thor wakes and Mjölnir is gone; the giant Þrymr will return it only for Freyja as his bride. Freyja refuses so hard her necklace bursts. Thor goes as the bride, Loki as the bridesmaid; the bride eats an ox and eight salmon ("she has not eaten for eight nights, so eager was she"); the hammer is laid in the bride's lap to bless the marriage, and Thor takes it back. The film's one comic chapter, and the last time the gods laugh.
7. **The Death of Baldr, about 3 min.** Baldr, the brightest god, dreams of death. Frigg makes everything swear never to harm him, except the mistletoe, too young to ask. The gods' game of throwing things at him; Loki puts a mistletoe dart in the hand of blind Höðr. Baldr dies. His ship-funeral; his wife Nanna dies of grief. Hermóðr rides Sleipnir to Hel, who will release Baldr if everything weeps for him. Everything weeps, except one giantess, Þökk, in a cave: Loki in disguise.
8. **Loki Bound, about 1.5 min.** Loki flees, becomes a salmon, is caught in his own net. He is bound to three stones; a serpent drips venom on his face; his wife Sigyn holds a bowl, and when she turns to empty it the venom falls and his writhing shakes the earth. He waits too.
9. **Ragnarök, about 3 min.** The signs: three winters with no summer (Fimbulwinter), brothers kill brothers, the wolves swallow the sun and moon, the earth shakes, every bond breaks. Fenrir runs free; the serpent rises; the ship Naglfar sails with Loki at the helm; Surtr comes with fire. Heimdall blows the Gjallarhorn. Odin against Fenrir, swallowed; Víðarr avenges him, tearing the wolf's jaws apart; Thor kills the serpent, walks nine steps, and falls from its venom; Freyr, without his sword, falls to Surtr; Loki and Heimdall kill each other; Tyr and the hound Garmr. Surtr's fire burns the world; the earth sinks into the sea.
10. **The World Rises, about 1 min.** The earth rises again from the water, green; fields grow unsown. Baldr and Höðr return; the gods find the golden game pieces in the grass. Two humans, Líf and Lífþrasir, hidden in the tree, come out. The seeress sees the dragon fly overhead, and sinks.
11. **Epilogue, about 0.5 min.** Where these stories survive: a handful of poems in one Icelandic manuscript, and a handbook written around 1220 by Snorri Sturluson, two centuries after Iceland became Christian. Then the closing sentences and end card.

Total about 21 minutes of narration plus title and end cards.

## Pictures

Candidate sources, all public domain or freely licensed on Wikimedia Commons (to be confirmed by a survey, below):

* **Icelandic manuscripts**: the 18th-century illustrated Edda manuscripts (e.g. *SÁM 66*, *NKS 1867 4to*), with drawings of Odin, Yggdrasil, Heimdall, Loki, Thor, Ratatoskr, Sleipnir; the *Codex Regius* and *Codex Upsaliensis* pages (for the epilogue).
* **Picture stones and carvings** (photographs, often CC-licensed): Gotland picture stones (Tjängvide, Ardre; Sleipnir), the Gosforth Cross (Víðarr and the wolf), the Altuna and Hørdum stones (Thor fishing), the Ramsund carving.
* **19th- and early 20th-century illustrators and painters**: Carl Emil Doepler (*Walhall*, 1905), Lorenz Frølich, Johannes Gehrts, W. G. Collingwood (*The Elder or Poetic Edda*, 1908), Mårten Eskil Winge, Nils Blommér, Constantin Hansen, Christoffer Wilhelm Eckersberg (*Baldr's death*), Arthur Rackham (*The Rhinegold & the Valkyrie*, 1910), Emil Doepler, Ernst Hansen, John Charles Dollman, Willy Pogany (*The Children of Odin*, 1920), Hugo Hamilton, Ludwig Pietsch.

**Coverage survey (first task)**: before the script is final, search Commons for every story beat above and record, per beat, the best picture (file name, artist, date, licence, resolution) or "none". A beat with no picture uses, in this order: a detail of a related work, a manuscript drawing, a picture stone, or a dark animated card with the name and a line of the source text. The survey result is checked in as `art/catalog.json` with notes.

## Picture and screen

* **Virtual camera**: pans and zooms through each picture, with moves cued to narration words (the camera reaches a detail as it is named), slow parallax drift between cues, cross-dissolves between pictures. High-resolution detail crops for deep zooms, as in `art-video/`.
* **Look**: candle-dark grading, firelight flicker on the opening, a cold blue cast for Fimbulwinter, Surtr's fire glowing at Ragnarök; film grain and vignette as in the other films.
* **Text on screen**: chapter cards (number, English title, Chinese title); name labels the first time a god, place or object appears (Old Norse form, English, Chinese, e.g. "Óðinn · Odin · 奥丁"); a small picture credit (artist, title, date) while a picture is shown; the seeress's refrain in Old Norse and English.
* **A map of the nine worlds**: a simple diagram drawn in code over the Yggdrasil picture in chapter 2, used again at Ragnarök as the worlds burn.

## Sound

* **Narration**: Ava, a calm storyteller's voice, rate slightly slow (as in the other films). `say` forms for Old Norse names so they are pronounced well (Mjölnir as "MYOL-neer", Yggdrasil as "IG-dra-sil", Ragnarök as "RAG-na-rook"), with the on-screen form keeping the Old Norse spelling.
* **Music**: an original, dark, folk-tinged score synthesized in Python: low drones, a bowed-string melody (in the manner of a tagelharpa or Hardanger fiddle), frame drum and deep drum, a horn-like call for Heimdall's Gjallarhorn, a sparse choir pad for the world's rising. Modal (Aeolian and Dorian), one theme for the seeress that returns with her refrain. It swells for Ragnarök and resolves for the rising, and ducks under the voice.

## Language

Chinese names follow the most common Chinese renderings: 奥丁 (Odin), 托尔 (Thor), 洛基 (Loki), 巴德尔 (Baldr), 提尔 (Tyr), 弗丽嘉 (Frigg), 海姆达尔 (Heimdall), 弗雷 (Freyr), 芙蕾雅 (Freyja), 霍德尔 (Höðr), 赫尔 (Hel), 芬里尔 (Fenrir), 耶梦加得 (Jörmungandr), 尤弥尔 (Ymir), 苏尔特尔 (Surtr), 世界树 (Yggdrasil), 诸神黄昏 (Ragnarök), 阿斯加德 (Ásgarðr), 米德加德 (Miðgarðr), 约顿海姆 (Jötunheimr), 雷神之锤 / 妙尔尼尔 (Mjölnir), 女先知 (völva), 《埃达》 (Edda). The builder keeps one rendering per name throughout.

## Deliverables

* `norse-video/out/<film>.mp4` (1920×1080, 30 fps, −16 LUFS), `out/cover.png` and `out/cover.jpg`, `out/subtitles_{en,zh,bilingual}.srt`.
* `CREDITS.md` listing every picture; `README.md` with chapters, one-step and step-by-step builds; build and clean scripts from the repository's generator, with steps `fetch, tts, music, mix, render, mux, cover`; an entry in the root `README.md` (summary paragraph and table row) and the root `package.json` workspaces.

## Calls made by Claude (not decided by Uio)

* **Title**: *Twilight of the Gods · 诸神的黄昏* (film file `twilight_of_the_gods.mp4`); folder `norse-video/`.
* **The seeress of *Völuspá* as the framing device**, with her refrain "Would you know more?" at most four times.
* **Which myths**: the eleven chapters above; the mead of poetry, the giant builder and Sleipnir's birth, Thor's fishing trip and Útgarða-Loki are left out (Thor fishing appears only as a picture-stone image when the serpent is introduced).
* **Follow Snorri where sources differ**, without commentary.
* **Music** as described: dark Nordic folk colours, synthesized, no samples.
* **Old Norse spellings on screen**, English pronunciations in the narration.

## Left to the builder

* The exact picture for each beat (from the survey), its crops and camera moves.
* Exact durations within the 19–22 minute range; line pacing.
* The look of chapter cards and name labels, within the house style of the other films.
* The cover frame.
