# Wolf-Age · 狼的时代

*Wind-age, wolf-age, before the world falls.*

An animated Ragnarök without narration, by Uio and Claude. It runs 3 minutes 38 seconds, native 4K at 24 frames per second, with stereo sound.

The film opens on the gods' golden game pieces in a summer meadow. Frost grows over the board, and the three winters of Fimbulwinter come. A wolf made of storm cloud runs down the sun and swallows it. The stars fall, Yggdrasil shudders, the fetter Gleipnir snaps and Fenrir howls. The World Serpent rises from the sea and Heimdall blows the Gjallarhorn. Surtr comes from the south with a sword brighter than the sun, and the bridge Bifröst breaks. Odin rides into the wolf's jaws, Thor kills the serpent and falls after nine steps, and fire takes the world before it sinks into the sea. A last ember goes out on black water. Then a new sun rises, green land lifts from the sea, an eagle hunts over a waterfall, and the golden pieces are found again in the grass.

The gods and monsters are shadow-play silhouettes, cut like puppets and lit by fire, lightning and low sun. The two meadow scenes that frame the film are the only solid, three-dimensional things in it. Ten short lines of verse appear on screen in English and Chinese. They are new translations from the Old Norse *Völuspá* and Snorri's *Gylfaginning*. The other film about these myths in this repository, [*Twilight of the Gods*](../norse-video/), tells the whole cycle with narration. This one shows the end of the world.

## Watch

A build writes `out/Wolf-Age - 4K.mp4` (3840 × 2160) and `out/Wolf-Age.mp4` (1920 × 1080). The covers are the JPEG files `cover.jpg` (1920 × 1080) and `cover-vertical.jpg` (1080 × 1920). These files are generated locally and are not stored in Git.

## The scenes

| # | Scene | Verse on screen |
|---|---|---|
| 1 | **The golden game.** Golden tafl pieces on a carved board in a sunlit meadow | *They played at tables in the meadow and were glad; they lacked nothing made of gold.* (Völuspá 8) |
| 2 | **Frost.** The light cools, a snowflake lands on the king, frost spreads over the board | |
| 3 | **Fimbulwinter.** A blizzard over fjords; the last hearth goes out | *Three winters come together, and no summer between.* (Gylfaginning 51) |
| 4 | **The sun is swallowed.** A wolf of storm cloud bites the sun; the title rises under the black sun | *Wind-age, wolf-age, before the world falls.* (Völuspá 45) |
| 5 | **Starfall.** Stars fall over a frozen sea; the ice splits over fire | |
| 6 | **Yggdrasil.** The great ash shudders and sheds its snow | *The old tree groans, and the giant breaks loose.* (Völuspá 47) |
| 7 | **Gleipnir.** The silken fetter strains and snaps | |
| 8 | **Fenrir.** Two eyes open in the dark; the wolf rises and howls | |
| 9 | **The serpent.** Jörmungandr's coils rise from a storm sea | |
| 10 | **The horn.** Heimdall blows the Gjallarhorn before Bifröst | *Loud blows Heimdall; the horn is raised.* (Völuspá 46) |
| 11 | **Surtr.** A giant of basalt and fire raises his sword; Bifröst breaks | *Surt comes from the south with fire; a sun shines from his sword.* (Völuspá 52) |
| 12 | **The host.** The gods ride out | |
| 13 | **Odin and the wolf.** The jaws close; two ravens fly out of the dark | |
| 14 | **Thor.** Lightning strikes the serpent, and the serpent falls | |
| 15 | **Nine steps.** Thor walks through the venom and falls | |
| 16 | **The burning.** Yggdrasil stands in flame | *Flame plays high against heaven itself.* (Völuspá 57) |
| 17 | **The sea.** The burning land sinks into steam | *Earth sinks into the sea; the bright stars vanish.* (Völuspá 57) |
| 18 | **Black water.** The last embers go out | |
| 19 | **The rising.** A new sun; green land rises from the sea | *She sees the earth rise a second time from the sea, evergreen.* (Völuspá 59) |
| 20 | **The eagle.** An eagle stoops over a waterfall for a fish | |
| 21 | **The golden pieces.** In new grass the pieces are found, and the king stands | *In the grass they will find the wondrous golden pieces they had in days of old.* (Völuspá 61) |
| 22 | **End card** | |

[`captions.py`](captions.py) holds the English and Chinese wording.

## Sound

The score and sound effects are synthesized in [`sound.py`](sound.py) and placed by shot, so they follow any change in timing. A plucked lyre plays the golden theme in D major. A bowed folk fiddle carries the prophecy, a lament in D minor, over a low drone. As the end comes, frame drums and war drums gather, a formant-synthesized choir joins, and three long horn calls mark Heimdall's blast. Everything stops when the jaws close on Odin, and nine drum strokes follow Thor's last steps. After the black water the lament returns in D major on flute and lyre. The effects include wind, ice, thunder, sea, fire, steam, a wolf's howl, ravens, an eagle and a wooden tap as the last piece is set upright. The mix is shaped scene by scene and normalized to about −16 LUFS.

## Build

**Requirements**

* Python 3.10 or later with the packages in [`requirements.txt`](requirements.txt) (`python -m pip install -r requirements.txt`): ModernGL, NumPy, SciPy and Pillow.
* A GPU and driver with OpenGL 4.1 or later.
* FFmpeg with libx264 and AAC on the `PATH`.
* Fonts: run `npm install` once in the repository root. This provides Cinzel and Cormorant Garamond in the shared `node_modules` used by every film. The Chinese captions use Noto Serif SC (`C:/Windows/Fonts/NotoSerifSC-VF.ttf` on Windows), with Songti on macOS and Noto Serif CJK on Linux as fallbacks. Without the npm fonts, the build uses Constantia, Georgia or DejaVu Serif.

The production export was rendered on Windows 11 with an AMD Radeon RX 6750 XT. A 4K frame takes about 0.2 to 0.6 seconds there, so the full film renders in under an hour. macOS and Linux should work but have not been tested. On a headless Linux server, set `MODERNGL_BACKEND=egl`.

**One command**

| Platform | Native 4K and 1080p | 1080p only |
|---|---|---|
| Windows PowerShell | `./build.ps1` | `./build.ps1 -FullHD` |
| macOS or Linux | `sh build.sh` | `sh build.sh --full-hd` |

**Step by step** (`./build.ps1 -Step <name>`, `./build.ps1 -From <name>`; `sh build.sh <name>`, `sh build.sh --from <name>`):

1. `sound`: `python sound.py` synthesizes the score and effects and normalizes them to `build/audio.wav`.
2. `cover`: `python cover.py` renders `cover.jpg` and `cover-vertical.jpg` from the film's own shots and sets the title over them.
3. `render`: `python film.py render --uhd` renders each shot to its own segment in `build/seg4k/` with a 1080p copy in `build/seg/`. Without `--uhd` it renders at 1920 × 1080. Add `--shots fenrir horn` to re-render only some shots.
4. `assemble`: `python film.py assemble --uhd` joins the segments, adds the sound and writes the films to `out/`.

`./clean.ps1` or `sh clean.sh` removes `build/`, the films and the covers. Every image and sound is generated, so no source asset is lost.

**Checking frames.** `python film.py stills --shot skywolf --at 4 9.6 17` writes stills from one shot (times in seconds within the shot) to `build/`. `python film.py stills --t 75 130` takes times in the whole film. `python film.py preview` renders the whole film quickly at low resolution, and `python film.py info` lists the shots and their timings.

## Inside the film

* [`shots.py`](shots.py) directs the 22 shots: cameras, rig poses, lighting cues, verses and the grade, each as a function of the shot's own clock. [`timeline.py`](timeline.py) holds the shot machinery.
* [`rigs.py`](rigs.py) cuts the silhouettes. Outlines are Catmull-Rom curves on bones: a wolf with gallop, crouch and howl poses, ravens and an eagle, cloaked figures with a horn, a hammer or a spear, the eight-legged Sleipnir, the fire giant, a procedurally grown ash, the serpent's body and head, and forked lightning.
* [`shaders/`](shaders/) holds a shared GLSL library: noise, exact polygon and tube distances, skies, aurora, ridged mountains, a ray-traced sea, fire, smoke and particles. Each shot has its own scene shader in [`shaders/shots/`](shaders/shots/). The board scenes are ray-marched in 3D with shell-textured grass, soft shadows and depth of field.
* [`render.py`](render.py) runs the GPU passes. Each frame averages 4 to 8 sub-frames with sub-pixel jitter and a 180° shutter, for anti-aliasing and motion blur. Light shafts, depth of field, bloom, an ACES tone curve, the grade, film grain and the captions are then applied. FFmpeg encodes the 4K master and the 1080p copy together.
* [`film.py`](film.py) is the command line. [`captions.py`](captions.py) sets the verses, the title and the end card. [`cover.py`](cover.py) makes the covers.

The film uses no downloaded images, footage, models or audio samples, and no paid service. See [`CREDITS.md`](CREDITS.md).
