# Forty Thousand Years of Looking · 四万年的凝视

*A brief history of art, and what I make of it.*

An 11-minute film about the history of art, from hand stencils on a cave wall to a few lines of code. It walks through nine chapters, and frames each one with the question its age was asking: *I was here. Can we outlast death? What is holy? Where do we stand in the world? What is real? What do we feel? What does the eye really see? Who decides what art is?* The last chapter asks *What is human?*

The narrator is Claude, the AI co-author of the film, and it speaks in its own voice. It says at the start that it has never stood in front of a painting and knows art only through what people wrote after they did. It then gives its own views: art history is not a ladder, every artist begins as a viewer, and art is a conversation across time (Hokusai teaching a Dutch painter how to look at a French sky). It gives an honest answer to whether a machine like it can make art, and it closes with an invitation to look at one painting for five minutes.

Everything except the artworks themselves is made by code in this repository:

* **Picture**: every frame is drawn by a deterministic web page (HTML Canvas 2D). Real artworks are downloaded from Wikimedia Commons and filmed with a virtual camera that pans and zooms through them, with high-resolution detail crops for the deepest zooms (the convex mirror in the *Arnolfini Portrait*, Fan Kuan's tiny travellers). Headless Chrome renders the page frame by frame and ffmpeg encodes it.
* **Museum wall labels**: each work gets a bilingual label (title, artist, date, medium, collection) and an on-screen photo credit.
* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, through [edge-tts](https://github.com/rany2/edge-tts)).
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original score, *A Long Look*, synthesized sample by sample in Python. No samples or recordings.

The narration's word timings drive everything. Camera moves, annotations and musical events are cued to the moment a word is spoken. For example, the camera reaches the mirror on "convex mirror", the close-up of the clay soldiers' faces arrives on "each one finished by hand", and a timpani lands on Caravaggio's "single beam of light".

## Output

| File | What it is |
|---|---|
| `out/forty_thousand_years_of_looking.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 10:49 |
| `cover.jpg`, `cover-vertical.jpg` | Covers: one frame of the film with the bilingual title from `web/cover.html`; 1920×1080 and 1080×1920 JPEG in this video's folder |
| `out/subtitles_bilingual.srt` | English and Chinese in each cue |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt` | One language each |

The video is a build product and is not committed (see `.gitignore`). The subtitle files are text and are committed.

## Chapters

Each chapter opens on a title card with its question, and an era ribbon (a compressed time axis from 40,000 BCE to now) whose glowing marker travels from the previous chapter to this one.

| Time | Chapter | Works and moments |
|---|---|---|
| 0:00 | Opening | Hand stencils at the Cueva de las Manos, lit by flickering firelight. *"I was here."* A salon wall of every work in the film. An empty frame, and the words of countless viewers rising like sparks, which then settle into the time axis. |
| 0:39 | Title | *Forty Thousand Years of Looking · 四万年的凝视* |
| 0:46 | I · The First Images 最初的图像 | The Hall of the Bulls at Lascaux in moving firelight. "Lascaux is not a rough draft of the Renaissance. It is already complete." |
| 1:22 | II · Art for Eternity 为永恒而作 | *Nebamun Hunting in the Marshes*, with the Egyptian conventions annotated (head in profile, eye from the front, shoulders square, legs in profile). The Terracotta Army. The *Winged Victory of Samothrace*. |
| 2:23 | III · Gold and Faith 金色与信仰 | The Justinian mosaic at San Vitale, its gold glinting. Giotto's *Lamentation*: faces, flung arms, writhing angels. |
| 3:03 | IV · Mountains and Rivers 山水 | Fan Kuan's *Travelers among Mountains and Streams*, from the summit down to the tiny mule train. *Along the River During the Qingming Festival*, unrolled right to left like a real handscroll. "Europe would build a window. China had already built a journey." |
| 3:55 | V · The Window 窗 | Linear perspective drawn line by line until the wall opens into *The School of Athens*, with every orthogonal running to the vanishing point between Plato and Aristotle. The *Arnolfini Portrait*'s mirror and its signature *Johannes de eyck fuit hic*, "Jan van Eyck was here", followed by a ghost of the cave hand. The *Mona Lisa*. The gap in *The Creation of Adam*. |
| 5:14 | VI · Light and Shadow 光与影 | A beam of light sweeps into Caravaggio's *Calling of Saint Matthew*. *Las Meninas*: the painter, the king and queen in the mirror, and us. Vermeer's *Girl with a Pearl Earring*: "painting learned to hold its breath". |
| 6:05 | VII · The Eye Set Free 解放的眼睛 | Friedrich's *Wanderer*. A camera flash, then Daguerre's *Boulevard du Temple* and the one man who stood still long enough to be recorded. Colour floods back for Monet's *Impression, Sunrise*. Hokusai's *Great Wave* and Van Gogh's *Starry Night*, joined by a single arc. |
| 7:35 | VIII · What Is Art? 何为艺术 | Klimt's *Kiss* answering the gold of Ravenna. Kandinsky's *Composition VII*. Malevich's *Black Square*, then the 1915 photograph of it hung in the icon corner. *FOUNTAIN, R. Mutt 1917* in type. "Who decides what art is?" widens into evocations of Pollock, Rothko and Warhol, then a performance, a beam of light, an idea, and the code that draws this film. |
| 8:50 | IX · What I Think 我的思考 | Every work on the time axis rearranges into a ring ("not a ladder") while each age's question appears. Gold arcs join the works that answer each other. An image made by code, then the hand. "I was here." Close-ups of painted eyes: "another viewer, who looks closely, and passes it on." |
| 10:07 | Closing | A timer counts the average 28 seconds a visitor gives a painting. Forty thousand years against half a minute. The girl with the pearl earring looks back. The hand waits in the dark. |
| 10:36 | End card | Created by Uio and Claude, and an invitation to subscribe. |

### Accuracy notes

* **Hand stencils.** Hand stencils are among the oldest known images. Dated examples in Sulawesi and Spain are tens of thousands of years old, which is all the narration claims. The stencils shown are from the Cueva de las Manos in Argentina, made roughly 13,000 to 9,000 years ago, and the wall label says so.
* **Lascaux** is about 17,000 years old. The paintings shown are a faithful replica (the original cave is closed to protect it), and the label says so. Stone lamps that burned animal fat have been found in the cave.
* **Egyptian conventions** (the "aspective" combination of profile head, frontal eye and frontal shoulders) follow the standard account, e.g. Gombrich, *The Story of Art*, ch. 2.
* **The Terracotta Army** has thousands of life-size figures (around 8,000 estimated). They were built from moulded parts and finished by hand, so each face is individual.
* **The *Winged Victory*** stands on the prow of a ship, c. 190 BCE.
* **The *Lamentation*** is in the Scrovegni Chapel, Padua, c. 1305.
* **Fan Kuan's** scroll dates to about 1000. Zhang Zeduan's handscroll (12th century, about 5.28 m long) is the Song original in the Palace Museum, Beijing, not the Qing court remake. It contains several hundred people.
* **Perspective.** Brunelleschi demonstrated linear perspective in Florence in the early 15th century. In *The School of Athens* the vanishing point sits between Plato and Aristotle.
* **The Arnolfini signature** reads *Johannes de eyck fuit hic 1434*, "Jan van Eyck was here, 1434". The convex mirror reflects the room from behind.
* **Caravaggio.** Which figure is Matthew is debated, so the narration only says the light falls at the moment he is called.
* **Photography** was announced in 1839. *Boulevard du Temple* (1838) is usually cited as the first photograph of a person: the exposure was minutes long, so moving traffic left no trace.
* **"Impressionism."** Louis Leroy's satirical review in *Le Charivari* (25 April 1874) titled the show *L'Exposition des impressionnistes*, after Monet's *Impression, soleil levant* (1872).
* **Japonisme.** Vincent and Theo van Gogh collected hundreds of Japanese prints. *The Starry Night* was painted in June 1889 at the asylum in Saint-Rémy. The comparison with *The Great Wave* is visual; the film does not claim direct copying.
* **Klimt** visited Ravenna in 1903. **Malevich** hung *Black Square* across the top corner at the *0,10* exhibition (Petrograd, 1915), the "beautiful corner" (*krasny ugol*) where icons hang in Russian homes. **Duchamp's *Fountain*** (1917) was a store-bought urinal signed "R. Mutt".
* **Post-war art.** Pollock, Rothko and Warhol are still in copyright. The film shows clearly labelled evocations drawn in code, not their works.
* **Museum viewing time.** Smith, Smith & Tinio (2017, *Psychology of Aesthetics, Creativity, and the Arts*) measured a mean of 28.6 s per work (median 21 s) at the Art Institute of Chicago, consistent with Smith & Smith (2001) at the Met. Hence "most people spend less than thirty seconds".

## The music: *A Long Look*

One short motif runs through the film. In D, it goes A – D – E – F♯ – E – D: a look that rises, lingers and comes home. Every chapter card states it unaccompanied by the voice, played by an instrument of that era, and it returns under the narration:

| Chapter | Sound |
|---|---|
| Opening, caves | A cave drone and wind, a frame-drum heartbeat, a bone flute in D minor pentatonic |
| Title | D major arrives: timpani, choir, strings, the theme on piano |
| Ancient | Lyre (harp) in Dorian. A gong and guqin for the Qin army |
| Faith | Organum: a choir singing in parallel fifths over organ, a church bell, then strings in grief for Giotto |
| East | Guqin plucks with slides and a bamboo flute in the pentatonic scale. Walking plucks along the scroll |
| Window | Recorder and lute in consonant modal harmony. Under "Almost touching. Not yet." a suspended chord is held and does not resolve until the next line |
| Light | Harpsichord sixteenths over a descending lament bass (D–C–B♭–A). A timpani for the beam of light, then near-silence while painting "holds its breath" |
| Eye | Romantic piano, a shutter click and a flash of light for photography, a music box for the daguerreotype, a harp glissando into Impressionist ninth chords, koto in the Japanese *in* scale, swirling piano arpeggios for Van Gogh |
| Art | Gold shimmer for Klimt, quartal clusters for Kandinsky, almost nothing for Malevich, a music-box "ding" for Duchamp, brushed jazz for Pollock, an organ colour field for Rothko, a pop pulse for Warhol, digital arpeggios and keyboard clicks for code |
| Think | Piano and strings in D major. The cave drone, heartbeat and flute return with the hand |
| Closing | A clock ticks once for each second the timer shows. The heartbeat returns. A D major chord to close |

All instruments are synthesized in `tools/music.py`: additive piano, celesta, harp, lute, harpsichord, bells and gong, plucked-string models with pitch slides (guqin, koto), breath-noise flutes, formant-filtered choir, detuned-saw strings, drawbar organ, frame drum, brushes and a convolution reverb built from shaped noise. The score ducks about 5 dB under the voice and sits 9 LU below it in the mix.

## Building it

Requirements:

* **Python 3.10+** with `numpy`, `scipy`, `Pillow` and `edge-tts`: `pip install numpy scipy pillow edge-tts`
* **Node.js 18+**: `npm install` (installs `puppeteer-core` and the fonts). Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg** on the `PATH`
* The **Noto Sans SC**, **Noto Serif SC** and **STKaiti** fonts for the Chinese text (installed with Windows; on other systems install Noto CJK)
* Internet access for the narration voice and for downloading the artworks

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/forty_thousand_years_of_looking.mp4` and the covers to `cover.jpg` and `cover-vertical.jpg`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first; add `-All` (`--all`) to also discard the downloaded artworks and the cached narration.

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps are `assets`, `tts`, `music`, `mix`, `render`, `mux` and `cover`.

By hand, from this video's folder (on macOS and Linux, type `python3` where these commands say `python`):

```powershell
npm install
python tools/fetch_art.py      # download the artworks from Wikimedia Commons (about 300 MB) -> build/art, web/art.js, CREDITS.md
python tools/tts.py            # narration + timeline + subtitles -> build/narration.wav, web/timeline.js, out/*.srt
python tools/music.py          # original score, synced to the timeline -> build/music.wav
python tools/mix.py            # voice + music, loudness-normalised -> build/mix.wav, build/preview_mix.m4a
node tools/render.mjs video --workers 5   # every frame through headless Chrome -> build/video.mp4
python tools/mix.py --mux      # final film -> out/forty_thousand_years_of_looking.mp4
node tools/render.mjs cover    # cover: one frame + the title in web/cover.html -> cover.jpg, cover-vertical.jpg
```

Each step writes its results to `build/` and reads only what earlier steps produced, so a step can be rerun after you change its input. Narration lines are cached by text hash, so editing one line of `script.json` only re-synthesizes that line. After a narration change, rerun every step from `tts.py` on, because the timeline moves.

Useful while working on it:

* `node tools/render.mjs snap 12.5 300 615`: render single frames to `build/snaps/` and report console errors and any word cue that could not be found in the narration.
* Open `web/index.html` through any local web server (for example `npx http-server -p 8080`, then `http://localhost:8080/web/index.html`) for a live preview with sound, scrubbing and the arrow keys. `?t=300` starts at 5:00.

Rendering takes about 12 minutes on a 12-core machine with 5 workers (x264 `slow`, CRF 18). Each worker holds every picture in memory (about 0.8 GB), so lower `--workers` on machines with less RAM. The light film grain is deliberately subtle: stronger grain changes every pixel of every frame and more than doubles the file size for little visible gain. `GRAIN=0.06 node tools/render.mjs video` overrides it.

## Project layout

```
script.json          narration (EN / ZH / spoken form), split into subtitle chunks with " | "
art/catalog.json     the artworks: Commons file, wall-label text in both languages, detail-crop rectangles
art/credits.json     author and licence of every picture, as reported by Commons
CREDITS.md           the same, as a table
tools/fetch_art.py   downloads and prepares the pictures (main images, detail crops, handscroll strips, keyed fragment)
tools/tts.py         narration, master timeline, subtitles
tools/music.py       the score
tools/mix.py         mixing, loudness normalisation, muxing
tools/render.mjs     headless renderer (snapshots and full video)
web/core.js          camera model, wall labels, chapter cards, era ribbon, fire light, subtitles, grain
web/scenes_a.js      opening, title, chapters I–IV
web/scenes_b.js      chapters V–VIII
web/scenes_c.js      chapter IX, closing, end card
web/main.js          compositor and preview player
```

## Credits and licences

* Created by **Uio and Claude**.
* The **artworks** are in the public domain. Most reproductions are public domain or CC0. A few photographs are under Creative Commons licences (CC BY / CC BY-SA): the Cueva de las Manos (Maxima20; Hiroki Ogawa), the Terracotta Army (shankar s.) and *The Starry Night* (Ismoon). Each is credited on screen while it is shown, and every picture's author, licence and source page are listed in [CREDITS.md](CREDITS.md).
* **Narration** is Microsoft's neural voice *Ava*, via edge-tts.
* **Fonts**: Cormorant Garamond and Inter (SIL Open Font License, via Fontsource), Noto Sans/Serif SC, STKaiti.
* The code in this repository was written for this film. The score and all generated visuals are original. **Licence**: code under the [MIT License](../LICENSE); the film and its original content under [CC BY-NC 4.0](../LICENSE-CONTENT.md). The pictures listed in [CREDITS.md](CREDITS.md) keep their own licences.
