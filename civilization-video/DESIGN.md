# The Long Fire · 薪火: working notes (resume here)

**Status:** complete. `./build.ps1` builds `out/the_long_fire.mp4` (12:07). See README.md for the build steps and the accuracy notes.
The narration was trimmed by about 100 words, from 12:40 to 12:07: world L3/L5 merged (Mansa Musa; the Aztec and Inca now in the 1492 line), the Kardashev line shortened, the accel stats and Earthrise lines tightened, "Systems like me…" cut. Cutting further to 11:00 would have removed facts the picture is cued to, so the film stays at 12:07.

**Pipeline** (the same as `../art-video`): `fetch_assets.py` → `tts.py` → `music.py` → `mix.py` → `node tools/render.mjs video` → `mix.py --mux`, wrapped by `build.ps1` / `build.sh`; `clean.ps1` / `clean.sh` remove the outputs.

**Frame:** Zhuangzi, *Yangshengzhu*: 指穷于为薪，火传也，不知其尽也 (the English is my own translation). The fire is the motif throughout: campfire → knowledge → city lights → the future. Claude narrates briefly and humbly.

## Visual plan
- **intro**: a WebGL campfire whose embers rise into the Milky Way; the Zhuangzi line in calligraphy (STKaiti); title in Cinzel.
- **I Embers**: an Equal Earth vector map (Natural Earth 50m land and rivers, public domain). Africa glows at 300 ka (Jebel Irhoud). Migration routes are cued on the words "Asia / Australia / Europe / Americas". Sparks pass between people (language).
- **II Seeds**: domestication centres bloom on the map (Fertile Crescent, Yellow/Yangtze, Mesoamerica, Andes, New Guinea, Sahel, eastern North America). A procedural wheat field. A photo of Göbekli Tepe.
- **III Cities**: the Tigris–Euphrates, Nile, Indus and Yellow rivers light up. A cuneiform tablet (Met, CC0). The three independent origins of writing. The Hammurabi stele (Milkau, public domain). The Great Pyramid.
- **IV Ideas**: quotes in their original scripts (己所不欲，勿施于人; the dharma wheel; ὁ δὲ ἀνεξέταστος βίος οὐ βιωτὸς ἀνθρώπῳ). The extents of Rome and Han. Silk Road caravans.
- **V Crossroads**: paper travelling west. Al-Khwarizmi's algebra page and the Diamond Sutra of 868 (both public domain). Mansa Musa in the Catalan Atlas (public domain). The plague spreading in red along the trade routes. Atlantic arcs for 1492.
- **VI Engine**: the Gutenberg Bible, Galileo's Moon sketches and the *Principia* title page. A steam engine drawn and animated in code. A population "hockey stick" (UN/HYDE) with a timpani hit.
- **VII Acceleration**: a white flash for 1945. Smallpox eradicated in 1980. Four stat bars: child mortality 43% → 3.7%, life expectancy about 29 → 73, literacy 12% → 87%, extreme poverty about 76% → 10%. *Earthrise* (NASA, public domain). A WebGL globe with the Blue Marble and Black Marble textures (NASA) as the lights spread. The Keeling curve (NOAA Mauna Loa monthly data).
- **VIII Future**: four "force" cards. Sunlight: about one hour equals humanity's yearly energy use. Solar about 10× cheaper (2010–22). NIF ignition in 2022. A Kardashev dial: K = (log10 P − 6) / 10, with P ≈ 19.6 TW giving 0.73. A neural net. DNA. The Apollo 11 bootprint. *Pale Blue Dot*. A silent galaxy for Fermi's question. Branching futures.
- **outro**: a deep-time bar (a mammal species lasts about 1 Myr; civilization is a 10 kyr sliver). The fire returns and becomes the night Earth, then the stars. The end card speaks and shows the credit sentences.

## Music: "Embers"
The motif is D–A–G–F♯–E–F♯–D, played on an instrument from each era: bone flute and drum → lyre → oud/lute → guqin and harp → harpsichord → piano and strings → synth. Reuse the instruments from `../art-video/tools/music.py`.

## Facts checked (for the README accuracy notes)
- Homo sapiens about 300 ka (Jebel Irhoud).
- Out of Africa 70–50 ka; the Americas by at least 15 ka.
- Holocene began 11.7 ka; Göbekli Tepe about 9500 BCE.
- Uruk had tens of thousands of people by about 3000 BCE; proto-cuneiform about 3200 BCE, mostly administrative records.
- Hammurabi about 1754 BCE.
- The Great Pyramid was the tallest human-made structure until Lincoln Cathedral (1311).
- Rome plus Han held roughly half of humanity around 1 CE (Scheidel).
- The Black Death killed 30–60% of Europe.
- Indigenous population of the Americas fell about 90% (Koch et al. 2019).
- About 12.5 M people embarked in the Atlantic slave trade (SlaveVoyages).
- World population: 1 B about 1804, 2 B in 1927, 8 B in 2022 (UN).
- Combined deaths in the two world wars about 85–105 M.
- Smallpox declared eradicated in 1980; about 300 M deaths in the 20th century.
- CO₂ rose from 280 to about 425 ppm, the highest in at least 800 kyr.
- Global solar irradiance about 173,000 TW against human use of about 19.6 TW.
- Solar LCOE 0.445 → 0.049 $/kWh (IRENA, 2010–22).
- NIF shot of 5 Dec 2022: 3.15 MJ out for 2.05 MJ of laser energy in.
- AlphaFold DB about 214 M structures; Nobel Prize in Chemistry 2024.
- *Pale Blue Dot* taken 14 Feb 1990 from about 6 billion km.
- More than 12,000 nuclear warheads (FAS 2025).
