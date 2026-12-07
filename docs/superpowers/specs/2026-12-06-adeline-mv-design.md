# Design: a music video for *Ballade pour Adeline* — Julie Manet, painted by her mother

Date: 2026-12-06 · Folder: `adeline-video/` (new, in the claudevideo repository)

## Intent

A music video for *Ballade pour Adeline* (composed by Paul de Senneville in 1976 for his newborn daughter), set to a recording Uio provides, in which **a girl grows up through real paintings**: Julie Manet, painted by her mother Berthe Morisot (and a few times by Renoir) from her infancy in 1880 to 1895, the year her mother died, when Julie was sixteen. A father's music for his daughter, carried by a mother's paintings of hers.

A viewer should feel the years pass, gently: a baby, a small girl with her father in the garden, a doll, a cat, a book, a violin, a greyhound, a young woman in a hat; and at the end understand, in one line, why the paintings stop in 1895.

## Goals

* The paintings follow Julie's life in order, one phrase of music each, with cuts on the music's phrase endings and a camera that moves with the music: calm where it is quiet, a little fuller where it swells.
* A true story: every painting shown as Julie really is Julie, with its real year; the only words on screen are facts (title, each painting's credit and Julie's age, a one-line epilogue, the end card).
* The house rules for every video (CLAUDE.md, as Uio revised it): a new folder, a masterpiece, a cover, clean and build scripts for Windows, macOS and Linux, a README with one-step and step-by-step builds, and a summary in the root README.

## Non-goals

* Narration, subtitles, an original score and the spoken closing sentences: CLAUDE.md now asks for those only in videos that need explanation. This is a music video.
* Playing or transcribing the composition in code. The music is only Uio's recording.
* A biography of Morisot or Julie beyond the one-line epilogue; other Impressionists' children; Julie's adult life (she lived until 1966) beyond, at most, half a line.

## Anti-goals (failure even if it renders)

* Any painting presented as Julie that is not her (for example Morisot's *The Cradle*, 1872, shows her sister Edma and Edma's daughter Blanche, before Julie was born).
* A slideshow: still pictures cut on a timer, off the music.
* Soft, over-enlarged pictures: the camera never shows a painting at more than 1.5 × its pixels (the guard from the art films).
* The recording in git, or the recording altered beyond level and a fade at the very end.

## Constraints

* **Audio**: Uio's file in `music/` at the repository root (git-ignored), named in `adeline-video/audio.json` (the file name and, for a check, its duration; never the audio). Currently `music/josepmonter-ballade-pour-adeline-835.mp3`: MP3, 44.1 kHz stereo, 256 kbps, 163.76 s; quiet piano opening for about 8 s, a steady body at about 65 BPM, a fade from about 2:32 to the last note at 2:42.6. The build must work with any recording named there: the timeline is computed from the audio, not typed in.
* **Rights**: the composition is still under copyright (de Senneville died in 2023), and so is any recording of it. The repository holds only code, never the audio. The README says plainly that the recording is supplied by the builder, who is responsible for having the right to use and publish it.
* **Pictures**: public-domain paintings only (Morisot d. 1895, Renoir d. 1919, Édouard Manet d. 1883), downloaded from Wikimedia Commons with author, licence and source recorded, credited on screen and in `CREDITS.md`, as in `norse-video/`.
* **Length**: the recording (2:44) plus an end card of about 6 s after the last note: about 2:50.
* **Git**: work on the personal branch `uio-2026-12-05`; merge to `main` and push only when Uio asks.

## Approaches

| Approach | What it is | Trade-off |
|---|---|---|
| **The art films' pipeline, timed by the recording (chosen)** | `fetch_art.py`/`check_art.py` for the paintings, a new analysis step that turns the recording into the timeline, the Canvas virtual camera, frame-by-frame rendering, then the recording muxed in | Reuses proven code; every cut and move lands on the music; rebuildable from code |
| ffmpeg slideshow (zoompan) | Pictures and pans assembled by ffmpeg filters | Simple, but cannot time moves to the music or draw credits well |
| Editing by hand | A video editor | Not rebuildable from code; against the point of the repository |

Within the content, Uio chose **paintings**, **a girl growing up**, and **Julie Manet** (one real girl, painted by her mother) over many girls by many painters.

## The film

**Opening (about 0:00–0:10, the quiet piano opening).** Darkness, then the title fades in over a softly lit first painting: *Ballade pour Adeline* · 水边的阿狄丽娜, and beneath it "Julie Manet, painted by her mother, Berthe Morisot, 1880–1895" · 朱莉·马奈，母亲贝尔特·莫里索笔下，1880–1895. The opening picture is the mother herself (a Morisot self-portrait, or Édouard Manet's portrait of Berthe Morisot, 1872; chosen by the survey).

**The paintings (about 0:10–2:32, the body).** The body has room for about nine four-bar phrases (about 15 s each at 65 BPM) but about sixteen paintings, so the unit is the **half-phrase of two bars (8 beats, about 7.4 s)**: each painting holds one or two half-phrases, the most important (and the high-resolution ones the camera can travel through) holding two. They follow the order of Julie's life. Candidates found on Commons, all public domain (the survey confirms and picks the best files):

| Year | Julie | Painting | Commons size found |
|---|---|---|---|
| 1880 | 1 | Morisot, *Julie Manet and her Nurse* | 817×1008 |
| 1881 | 2 | Morisot, *Eugène Manet and his Daughter at Bougival* | 1146×910 |
| 1883 | 4 | Morisot, *Eugène Manet and his Daughter in the Garden* | 1085×841 |
| 1884 | 5 | Morisot, *Julie with her Doll* (*Jeune fille à la poupée*) | 2048×1663 |
| 1887 | 8 | Renoir, *Julie Manet with Cat* | 3972×4849 |
| 1888 | 9 | Morisot, *Julie Listening* | 617×800 |
| 1890 | 11 | Morisot, *Julie Reading in a Chaise Longue* | 1053×831 |
| 1890 | 11 | Morisot, *Julie with a Budgie* | 637×982 |
| 1891 | 12 | Morisot, *Julie at the Table* | 998×1213 |
| 1891 | 12 | Morisot, *The Cherry Tree* (Julie and her cousin) | study 659×1027; the finished painting to be found |
| 1892 | 13 | Morisot, *Julie with a Straw Hat* | 805×1021 |
| 1893 | 14 | Morisot, *Julie Playing the Violin* | 869×1103 |
| 1893 | 14 | Morisot, *Julie Manet and her Greyhound Laërte* | 1500×1383 |
| 1894 | 15 | Morisot, *Julie Daydreaming* (*Julie rêveuse*) | 2587×3200 |
| 1894 | 15 | Renoir, *Berthe Morisot and her Daughter Julie Manet* | 1008×1251 |
| 1895 | 16 | Morisot, *Julie Manet in a Liberty Hat* | 2342×3200 |

While each painting is on screen, a small bilingual caption gives its year and Julie's age ("1884 · Julie, 5 · 朱莉，5 岁"; Julie was born in November 1878, so for a painting dated to a year Y her age is Y − 1879), with the painting's credit (artist, title, year, source) as in the art films.

**The close (about 2:32–2:44, the fade).** The two 1894–1895 pictures: Renoir's portrait of mother and daughter together, then the last painting, *Julie in a Liberty Hat*, 1895. As the last note fades, one line of epilogue: "Berthe Morisot painted her daughter until her death in 1895. Julie was sixteen." · "贝尔特·莫里索一直画着女儿，直到 1895 年去世。那年朱莉十六岁。"

**End card (about 2:44–2:50, after the last note).** "Created by Uio and Claude" (and, as text only, "If you enjoyed it, please consider subscribing"), the performer, the composer, and the painting credits.

## Music and picture

* **Analysis step** (`tools/analyze.py`, numpy and scipy only): decodes the recording with ffmpeg, computes a loudness envelope, an onset (spectral-flux) curve, the tempo (searched between 50 and 90 BPM: the piece is slow, and a detector can otherwise lock onto double time, about 130), the beat times, and phrase boundaries (two- and four-bar groups of beats, aligned to the quiet points between phrases). It writes `build/analysis.json` and `web/timeline.js` with the beat grid, the phrases, the loudness curve and each painting's slot.
* **Cuts**: on half-phrase or phrase boundaries, as slow cross-dissolves (about 1.5–2.5 s, longer in the quiet opening and the fade), centred on a beat.
* **Camera**: one slow, continuous move per painting (push in, drift, or rise), eased to start and end on beats, its speed scaled a little by the loudness of that phrase; the camera comes to rest on Julie's face where the composition allows. Never beyond 1.5 × the picture's pixels.
* **Look**: Morisot's palette is light and airy, so the frame is soft rather than dark: a warm, low-contrast surround, gentle vignette and light film grain, in the house style of the art films.
* **Sound**: the recording as it is, levelled to −16 LUFS integrated with a −1.5 dBTP ceiling, ending in natural silence under the end card.

## Checks

* `tools/check_art.py` (from `norse-video/`): every catalogue entry has a free licence and a credit, an artist who died before 1956, a usable size; every picture is marked as showing Julie (except the opening picture of the mother) with a year; the order is chronological.
* `tools/check_timeline.py`: the recording named in `audio.json` exists and matches its duration; every cut lies within ±0.1 s of a detected beat; every painting is on screen for 6–20 s; the paintings appear in chronological order; the film ends about 6 s after the last note.
* Snapshots of every painting with no console warning (`ART SCALE`) and no text over the credits.

## Deliverables

* `adeline-video/out/ballade_pour_adeline.mp4` (1920×1080, 30 fps), `out/cover.png` and `out/cover.jpg`.
* `CREDITS.md` (paintings, performer, composer); `README.md` (what it is, the paintings in order, the rights note, one-step and step-by-step builds); build and clean scripts from the repository's generator with the steps `fetch, analyze, render, mux, cover`; `clean` keeps the downloaded pictures. A summary paragraph and table row in the root `README.md`; the root `package.json` workspaces.

## Calls made by Claude (not decided by Uio)

* **Folder and title**: `adeline-video/`, *Ballade pour Adeline* · 水边的阿狄丽娜 (the title the piece is known by in Chinese), film `ballade_pour_adeline.mp4`.
* **Performer credit**: "Josep Monter", read from the file name; to be corrected if wrong.
* **Year and age captions** on each painting, and the one-line epilogue about 1895.
* **Opening on the mother** (a portrait of Berthe Morisot) before the first picture of Julie.
* **End card text** including "Created by Uio and Claude" and, as text, the invitation to subscribe, although the spoken closing is now only for explained videos.
* **Chinese names**: 贝尔特·莫里索 (Berthe Morisot), 朱莉·马奈 (Julie Manet), 雷诺阿 (Renoir), 欧仁·马奈 (Eugène Manet), 爱德华·马奈 (Édouard Manet).

## Left to the builder

* The final pick and order of paintings from the survey (about 14–17 including the opening), and which phrases hold two paintings; better-resolution files where Commons has them.
* Each painting's camera move and resting point; dissolve lengths; the exact look of captions and cards within the house style.
* The cover: a painting of Julie (the *Liberty Hat* or *Julie Daydreaming*, both high resolution) under the bilingual title.
