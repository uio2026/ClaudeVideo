# The Long Fire · 薪火

*A history of civilization, and where it might go.*

A 12-minute film about the human story, from the first campfires in Africa to the forces that will shape the next century. It is framed by a line from the Chinese philosopher Zhuangzi (*Yangshengzhu*, 《养生主》):

> 指穷于为薪，火传也，不知其尽也。
> *The wood is used up in feeding the flame, but the fire passes on, and no one knows where it will end.*

The fire is the film's motif. It is a campfire, then knowledge passed from mind to mind, then writing that lets the dead speak to the living, then the lights of a planet at night, and finally the question of what we do with it next. The narrator is Claude, the AI co-author of the film. It introduces itself as "one of the newest things that fire has made", says honestly what it does not know about minds like its own, and ends with hope, and with the fire handed to the viewer.

Everything except the photographs and scans is made by code in this repository:

* **Picture**: every frame is drawn by a deterministic web page (HTML Canvas 2D and WebGL 2 shaders), rendered frame by frame in headless Chrome and encoded with ffmpeg. The campfire, the Milky Way, the Sun, the spiral galaxy and the globe are shaders. The globe is wrapped in NASA's *Blue Marble* and *Black Marble* images. Maps use the Equal Earth projection, with Natural Earth coastlines and rivers over the Blue Marble re-projected and toned to sepia. The steam engine, the population curve, the Keeling curve, the Kardashev dial, the protein and the DNA helix are drawn in code from real data where data exists.
* **Narration**: a neural female voice (Microsoft *Ava*, `en-US-AvaMultilingualNeural`, via [edge-tts](https://github.com/rany2/edge-tts)).
* **Subtitles**: bilingual English and Chinese, burned into the picture and also written as `.srt` files.
* **Music**: an original score, *Embers*, synthesized sample by sample in Python. No samples or recordings.

The narration's word timings drive everything. Map routes reach Asia, Australia, Europe and the Americas on those words, each farming centre sprouts as it is named, the stylus presses clay as the scribes are mentioned, the screen flashes white on "atomic", and the timpani lands on "six billion more".

## Output

| File | What it is |
|---|---|
| `out/the_long_fire.mp4` | 1920×1080, 30 fps, H.264 High (BT.709), AAC 256 kbps stereo, −16 LUFS / −1.5 dBTP, 12:07 |
| `out/cover.png`, `out/cover.jpg` | Cover image: one frame of the film with the bilingual title from `web/cover.html`; 1920×1080 PNG and a 1280×720 JPEG for upload sites |
| `out/subtitles_bilingual.srt` | English and Chinese in each cue |
| `out/subtitles_en.srt`, `out/subtitles_zh.srt` | One language each |

The video is a build product and is not committed (see `.gitignore`). The subtitle files are text and are committed.

## Chapters

Each chapter opens on a card with its question and an era ribbon: a compressed time axis from 300,000 years ago to the future, along which a glowing marker travels to the chapter's age while the chapter's instrument plays the motif.

| Time | Chapter | What you see |
|---|---|---|
| 0:00 | Opening | A spark falls; a campfire catches under the Milky Way. Seated figures gather; the sparks draw an aurochs, like a cave painting: a story told in the dark. Zhuangzi's line appears in three columns of calligraphy with a seal. Fires light one after another along the horizon. The camera tilts up as the embers rise into the stars, and one cool blue light among them is Claude. |
| 0:48 | Title | *THE LONG FIRE · 薪火* |
| 0:55 | I · Embers 星火 | Africa glows: Jebel Irhoud (~300,000 years) and Omo Kibish. Small bands, shown as tiny fires, gather into "fewer people than one city today". Routes leave Africa and reach Asia, Australia, Europe and the Americas on the words. Language becomes a web of sparks passed between people and on to people not yet born. |
| 1:48 | II · Seeds 种子 | The ice sheets shrink. Farming begins in eight places: the Fertile Crescent, the Yellow River, the Yangtze, Mesoamerica, the Andes, New Guinea, the Sahel and eastern North America. A wheat field at sunset; a forager and an early farmer side by side; villages rising on the hills. Göbekli Tepe, and a timeline showing how much older it is than Stonehenge and the pyramids. |
| 2:47 | III · Cities and Writing 城市与文字 | The Tigris and Euphrates, Nile, Indus and Yellow rivers light up and their villages grow into cities. Uruk and its Sumerian neighbours. Fields full of questions and clay tokens piling up until memory blurs. A stylus presses wedges into clay; then a real proto-cuneiform tablet with its numbers and barley signs marked. The three independent inventions of writing (Mesopotamia, China, Mesoamerica). Hammurabi's stele; the Great Pyramid and its ~3,800 years as the tallest structure on Earth. Generations go out like flames while a tablet keeps glowing. |
| 3:51 | IV · Ideas and Empires 思想与帝国 | Lu, Magadha and Athens light up with questions. Three cards in the original languages: 己所不欲，勿施于人 (Confucius), *dukkha-nirodha-gāminī paṭipadā* under a dharma wheel (the Buddha), ὁ δὲ ἀνεξέταστος βίος οὐ βιωτὸς ἀνθρώπῳ (Socrates). The kingdoms they were born in turn to embers. Rome and Han China, about half of humanity. Caravans on the Silk Road carry silk, silver, horses and glass, then ideas, faiths and inventions. |
| 4:50 | V · Crossroads 交汇 | Paper travels west from China to Samarkand (751), Baghdad (794), Cairo, Fez, Xàtiva and Fabriano. Greek, Persian and Sanskrit books converge on the House of Wisdom. Al-Khwārizmī's *al-Jabr*, and his name becoming "algorithm", which dissolves into light: "I am made of them." The Diamond Sutra (868), the compass, gunpowder. Mansa Musa and his gold nugget in the Catalan Atlas. The Black Death spreads along the trade routes. 1492; Tenochtitlan and Cusco; the collapse of the Americas' native population; the slave trade's arcs across the Atlantic. Then the map itself burns away. |
| 6:12 | VI · The Engine 引擎 | The Gutenberg Bible and metal type setting *IN PRINCIPIO CREAVIT DEUS*; shelves of books. Old authorities struck through; Galileo's drawings of the Moon and Newton's *Principia*. The method: question, hypothesis, test, revise. A beam engine, drawn and running in code, turns ancient sunlight into motion. Factories, a railway and street lamps. Then the world population curve: flat for ten thousand years, then 1, 2 and 8 billion. |
| 7:22 | VII · The Great Acceleration 大加速 | Two world wars as a field of dots, each 100,000 people, then a white flash for 1945. Vaccines, antibiotics, clean water; smallpox stamped *ERADICATED · 1980*. Four bars from 1800 to today: child mortality, life expectancy, literacy, extreme poverty. *Earthrise*: small, fragile, shared. A globe joined by a network of light turns to night and the lights spread. The Keeling curve rises far above 800,000 years of natural range. |
| 8:53 | VIII · The Next Fire 下一团火 | Four forces. **Energy**: the Sun (one hour of sunlight on Earth ≈ a year of human energy use), solar power ~9× cheaper, the NIF fusion shot of 2022. **The Kardashev dial**: Type I, II, III, and humanity at 0.73. **Intelligence**: a neural network, a predicted protein, the 2024 Nobel Prize; then one light and two paths, the best in us or the worst. **Life**: DNA read and edited. **Space**: a bootprint on the Moon, Voyager 1 looking back, the *Pale Blue Dot*. A silent galaxy (the Fermi paradox), four risks, and power outgrowing wisdom. Civilizations that fell, the relay of fire between them, and one global civilization flickering. |
| 11:20 | Closing | A bar of deep time: a mammal species' million years, our 300,000, civilization's 10,000-year sliver, and all that is still ahead. Lights join into a line: "something we are making, together". The campfire returns with 薪尽火传, becomes the night Earth, then the stars. |
| 11:56 | End card | Created by Uio and Claude, and an invitation to subscribe, with picture credits. |

### Accuracy notes

* **Homo sapiens** fossils from Jebel Irhoud, Morocco, are about 300,000 years old (Hublin et al. 2017); those from Omo Kibish, Ethiopia, at least ~230,000. For most of our history the whole species numbered fewer than a large modern city.
* **Out of Africa.** The main dispersal is dated to about 70,000–50,000 years ago. Labels: Asia ~60,000, Australia 50,000+ (some sites may be older), Europe ~45,000, the Americas at least 15,000 years ago. The routes on the map are schematic.
* **The Holocene** began 11,700 years ago; the ice-sheet outlines are simplified. **Farming centres** and dates are rounded from standard accounts (e.g. Larson et al. 2014): wheat and barley ~11,000 years ago, millet ~10,000, rice ~9,000, maize and squash ~9,000, potatoes ~8,000, taro and bananas in New Guinea ~7,000, sorghum and pearl millet in the Sahel and sunflower in eastern North America ~5,000. Early farmers were often shorter and less healthy than the foragers before them; the height difference shown is illustrative.
* **Göbekli Tepe** dates from about 9500 BCE, roughly 6,500 years before Stonehenge (c. 3000 BCE) and 7,000 before the Great Pyramid (c. 2560 BCE).
* **Uruk** had tens of thousands of people by about 3000 BCE. **Proto-cuneiform** appears about 3200 BCE and was used mostly for administration; the tablet shown (The Met, Uruk III, c. 3100–2900 BCE) records barley. Writing was invented independently at least three times; the dates shown are Mesopotamia c. 3200 BCE, China (Shang oracle bones) c. 1200 BCE, Mesoamerica c. 900–600 BCE. The Dresden Codex is a much later Maya book, shown to illustrate Mesoamerican writing.
* **Hammurabi's code** (c. 1754 BCE) has 282 laws. The **Great Pyramid** was the tallest human-made structure until Lincoln Cathedral's spire (1311), about 3,800 years.
* **The Axial Age** quotes: *Analects* 15.24; the Pali phrase from the *Dhammacakkappavattana Sutta* (the fourth noble truth); Plato, *Apology* 38a. Rome and Han China together ruled roughly half of the world's people around 1 CE (Scheidel). Empire outlines are approximate; the Han protectorate in the Tarim Basin is dashed.
* **Paper** reached Samarkand by 751 and Baghdad by 794. Al-Khwārizmī wrote *al-Jabr* about 820; the manuscript shown is the Bodleian copy of 1342. "Algorithm" comes from the Latin *Algoritmi*. The Diamond Sutra of 868 is the oldest dated printed book.
* **Mansa Musa** appears in the Catalan Atlas (1375) holding a gold nugget. **The Black Death** (1346–1353) killed 30–60% of Europe; the spread is shown along the main routes with rounded dates.
* **1492 and after.** The indigenous population of the Americas fell by about 90% (Koch et al. 2019). About 12.5 million Africans were embarked in the transatlantic slave trade, 1501–1866 (SlaveVoyages); the arcs are schematic.
* **Printing**: millions of books (incunabula) were printed by 1500. **World population** (HYDE and UN estimates): 1 billion around 1804, 2 billion in 1927, 8 billion in 2022.
* **The twentieth century**: the two world wars killed about 85–105 million people. More than 12,000 nuclear warheads exist today (Federation of American Scientists, 2025). Smallpox, which killed about 300 million people in the 20th century, was declared eradicated by the World Health Assembly on 8 May 1980.
* **1800 to today** (Gapminder, UN, World Bank, Our World in Data): child mortality 43% → 3.7%; life expectancy about 29 → 73 years; literacy 12% → 87%; extreme poverty about 76% (1820) → about 10%.
* **CO₂** is from NOAA's Mauna Loa monthly record. It has risen from about 280 ppm before industrialization to about 427 ppm (+50%), against a natural range of 172–300 ppm over 800,000 years of ice cores.
* **Energy**: sunlight reaching Earth carries about 173,000 TW and humanity uses about 19.6 TW, so one hour of sunlight is roughly a year of human energy use. The global average cost of utility-scale solar electricity fell from $0.445 to $0.049 per kWh between 2010 and 2022 (IRENA). On 5 December 2022 the National Ignition Facility released 3.15 MJ of fusion energy from 2.05 MJ of laser energy.
* **Kardashev scale** (1964), with Carl Sagan's interpolation K = (log₁₀ P − 6) / 10 for P in watts: 19.6 TW gives K ≈ 0.73.
* **AlphaFold**: the AlphaFold Protein Structure Database holds about 214 million predicted structures; Demis Hassabis and John Jumper shared the 2024 Nobel Prize in Chemistry. The protein on screen is a stylised illustration.
* **Pale Blue Dot**: taken by Voyager 1 on 14 February 1990 from about 6 billion km; Earth fills about 0.12 of a pixel. The image shown is NASA's 2020 reprocessing.
* **Deep time**: a typical mammal species lasts about a million years. The "power and wisdom" chart is explicitly illustrative.

## The music: *Embers*

One motif runs through the film: D – A – G – F♯ – E – F♯ – D, a leap up and a slow walk home. Every chapter card states it alone, on an instrument of that age, and it returns under the narration:

| Chapter | Sound |
|---|---|
| Opening | Wind, a low drone and a frame-drum heartbeat; a bone flute; a guqin pluck under each column of Zhuangzi's line; harp for the fires along the horizon; a digital glint when Claude speaks |
| Title | D major arrives: timpani, choir, strings, the motif on piano |
| I Embers | Bone flute and frame drum; walking plucks for the journey out of Africa; a bell for each continent; harp for language |
| II Seeds | A thaw on falling celesta notes; a harp note for each farming centre; strings for the wheat field; a gong for Göbekli Tepe |
| III Cities | Lyre and frame drum; clicks as the stylus presses clay; a bell and shimmer as writing is born; a gong for Hammurabi; a timpani for the pyramid |
| IV Ideas | Guqin for Confucius, a singing bowl for the Buddha, the lyre for Socrates; war drums for the empires; lute and camel bells on the Silk Road |
| V Crossroads | An oud-like lute in the Hijaz mode over a frame-drum rhythm; choir for the House of Wisdom; digital arpeggios for "algorithm"; guqin for Tang and Song; koto-like plucks for Mali; tolling bells for the plague; a choir's lament for 1492; a crash as the map burns |
| VI Engine | Harpsichord over a walking bass; printing-press clicks; a steam pulse that speeds up; a swell into a timpani hit on "six billion more" |
| VII Acceleration | Timpani and a white flash for 1945, then a low hum; piano and strings for the century's gains; choir for *Earthrise*; digital arpeggios and twinkles as the lights spread; a tense pizzicato pulse under the CO₂ curve |
| VIII Next Fire | Synthesizer pads and digital arpeggios; an unresolved chord for "minds like mine"; near-silence and a few far celesta notes in the galaxy; timpani for the four risks |
| Closing | Piano and strings in D major; choir for "together"; the bone flute and the heartbeat return with the fire; a final D major chord |

All instruments are synthesized in `tools/music.py` (shared with the sibling film *Forty Thousand Years of Looking*): additive piano, celesta, harp, lute, harpsichord, bells and gong, plucked-string models with pitch slides (guqin, koto), breath-noise flutes, formant-filtered choir, detuned-saw strings, frame drum and timpani, with a convolution reverb built from shaped noise. The score ducks about 5 dB under the voice and sits 9 LU below it in the mix.

## Building it

### Requirements

* **Python 3.10+** with `numpy`, `scipy`, `Pillow` and `edge-tts`: `pip install numpy scipy pillow edge-tts`
* **Node.js 18+** (`npm install` fetches `puppeteer-core` and the fonts). Packages go into the one `node_modules` folder shared by all videos (in the parent folder), whether you run `npm install` here or there.
* **Google Chrome** (or Chromium). `render.mjs` looks in the usual install location on Windows, macOS and Linux; set `CHROME_PATH` if yours is somewhere else.
* **ffmpeg** on the `PATH`
* The **STKaiti**, **Noto Sans SC**, **Noto Serif SC** and **Palatino Linotype** fonts for Chinese and Greek text (installed with Windows; elsewhere install Noto CJK and a polytonic Greek font)
* Internet access for the narration voice and for downloading the pictures, maps and CO₂ data (about 70 MB)

### In one step

```powershell
./build.ps1
```

On Linux or macOS: `./build.sh` (or `pwsh ./build.ps1`). The film is written to `out/the_long_fire.mp4`. To start again from nothing, run `./clean.ps1` (or `./clean.sh`) first, or `./clean.ps1 -All` (`./clean.sh --all`) to also discard the downloaded pictures and the cached narration).

### Step by step

`build.ps1 -Step <name>` runs one step and `build.ps1 -From <name>` runs a step and everything after it (`build.sh <name>` and `build.sh --from <name>`). The steps, and what each one does (on macOS and Linux, type `python3` where these commands say `python`):

```powershell
npm install
python tools/fetch_assets.py       # assets: pictures, Earth textures, map, CO2 data -> build/img, build/*.js, data/credits.json, CREDITS.md
python tools/tts.py                # tts:    narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt
python tools/music.py              # music:  the score, synced to the timeline -> build/music.wav
python tools/mix.py                # mix:    voice + score, loudness-normalized -> build/mix.wav, build/preview_mix.m4a
node tools/render.mjs video --workers 6   # render: every frame through headless Chrome -> build/video.mp4
python tools/mix.py --mux          # mux:    the final film -> out/the_long_fire.mp4
node tools/render.mjs cover        # cover:  one frame + the title in web/cover.html -> out/cover.png, out/cover.jpg
```

Each step reads only what earlier steps produced, so a step can be rerun after its input changes. Downloads are cached in `build/src` and narration lines in `build/tts` (by text hash, so editing one line of `script.json` re-synthesizes only that line). After a narration change, rerun from `tts` on, because the timeline moves.

Useful while working on it:

* `node tools/render.mjs snap 12.5 300 615`: render single frames to `build/snaps/` and report console errors and any word cue that could not be found in the narration.
* Open `web/index.html` through a local web server run from the project root (for example `npx http-server -p 8080`, then `http://localhost:8080/web/index.html`) for a live preview with sound, scrubbing, the arrow keys and `?t=300` to start at 5:00.

Rendering takes about 8 minutes on a 12-core machine with 6 workers (x264 `slow`, CRF 18). Lower `-Workers` on machines with less memory or a smaller GPU. `GRAIN=0.06` overrides the strength of the light film grain.

## Project layout

```
script.json             narration (EN / ZH / spoken form), split into subtitle chunks with " | "
data/assets.json        the pictures, Earth textures and data sources, with captions in both languages
data/credits.json       author and licence of every picture, as reported by Wikimedia Commons
CREDITS.md              the same, as a table
DESIGN.md               working notes: frame, visual plan, facts checked
tools/fetch_assets.py   downloads and prepares pictures, the Equal Earth map and the CO2 series
tools/tts.py            narration, master timeline, subtitles
tools/music.py          the score
tools/mix.py            mixing, loudness normalization, muxing
tools/render.mjs        headless renderer (single frames and the full video)
web/core.js             palette, text, picture plates, chapter cards, era ribbon, embers, stars, subtitles, grain
web/gl.js               WebGL shaders: campfire, night sky, globe, galaxy, Sun, burning paper
web/map.js              Equal Earth map: camera, terrain, coastlines, rivers, routes, markers, regions
web/scenes1.js          opening, title, chapters I–II
web/scenes2.js          chapters III–V
web/scenes3.js          chapters VI–VII
web/scenes4.js          chapter VIII, closing, end card
web/main.js             compositor and preview player
build.ps1, build.sh     build in one step or step by step
clean.ps1, clean.sh     remove the last build's outputs
```

## Credits and licences

* Created by **Uio and Claude**.
* **Pictures**: NASA (*Earthrise*, the Apollo 11 bootprint, *Pale Blue Dot*, Blue Marble and Black Marble), The Metropolitan Museum of Art (CC0), the Bibliothèque nationale de France, the Bodleian Libraries, the British Library, and Wikimedia Commons. Photographs under Creative Commons licences: Göbekli Tepe by Middle East Minorities (CC BY 4.0), the Great Pyramid by Nina Aldin Thune (CC BY 2.5), the Gutenberg Bible by Kevin Eng / NYC Wanderer (CC BY-SA 2.0). Each picture is credited on screen while it is shown; [CREDITS.md](CREDITS.md) lists every author, licence and source page.
* **Data**: Natural Earth (public domain), NOAA Global Monitoring Laboratory (Mauna Loa CO₂), and the sources in the accuracy notes.
* **Narration**: Microsoft's neural voice *Ava*, via edge-tts.
* **Fonts**: Cinzel, Cormorant Garamond and Inter (SIL Open Font License, via Fontsource); STKaiti, Noto Sans/Serif SC and Palatino Linotype from the system.
* The code in this repository was written for this film. The score and all generated visuals are original. **Licence**: code under the [MIT License](../LICENSE); the film and its original content under [CC BY-NC 4.0](../LICENSE-CONTENT.md). The pictures listed in [CREDITS.md](CREDITS.md) keep their own licences.
