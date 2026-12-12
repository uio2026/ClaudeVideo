# Daybreak

After 117 years of darkness, the courier *Peregrine* has one chance to ignite a manufactured sun. This two-minute science-fiction film follows a single ember from its cryostat to the first sunrise in living memory.

## Watching and editing

- `out/Daybreak.mp4` is the master. `out/Daybreak-compact.mp4` is the smaller copy. Both run at 24 fps in a 1920 × 1080 frame, with a 1920 × 816 widescreen picture and stereo audio. Brief English intertitles carry the premise. There is no dialogue.
- `out/Daybreak-Blender.zip` includes the editable Blender projects, picture reels, soundtrack, covers, production code and licence information. Extract the entire archive together. Open `Daybreak/out/Daybreak-Edit.blend` in Blender to view or recut the film. The timeline links to three files in the adjacent `build` folder and `Daybreak.wav` in `out`.
- `Daybreak-Flight.blend` contains the ship, payload, asteroid meshes, linked rock instances, orbital machinery, hinged mirrors and animated camera. Start at frame 481 for the first flight shot. The file uses a proxy for the new sun. Blender's viewport shows the staging. The final planetary backgrounds, distant debris, exhaust, optical effects and colour come from the external rendering pass.
- `Daybreak-Spark.blend` contains the nine-second Cycles insert, with an animated procedural plasma material, rotating gimbals and a focus pull. Its 216 frames render at 75% resolution and are resampled to the picture size in the composite.
- The original score *After Winter* and effects are mixed in `out/Daybreak.wav`, a 48 kHz stereo PCM file. The pulse of the cargo becomes a fast bowed rhythm during the crossing. A double heartbeat breaks the silence before ignition.

## Building from source

Tested on Windows with Blender 5.3.1, Python 3.10, a discrete AMD GPU, FFmpeg and FFprobe. A Unix launcher is supplied for Linux or macOS with compatible graphics drivers. Those platforms are untested. Use a desktop OpenGL 3.3 context capable of 13500-pixel textures and a Blender installation with Cycles. The builder tries supported GPU devices and can use CPU Cycles. FFmpeg needs libx264 and AAC. No paid service is required.

1. Install Blender 5.3, Python 3.10 or newer and FFmpeg with FFprobe. Add their executables to PATH or set the environment variable `BLENDER` to the full Blender executable path. Install Python packages with `python -m pip install numpy scipy Pillow moderngl` using the same interpreter as the launcher.
2. Keep the adjacent `meridian-video/assets.py` helper. Only its two NASA maps are used. The builder retrieves missing `day.jpg` and `night.jpg` into `../meridian-video/assets/` on first run. Internet access is unnecessary for an existing cache or for playing the packaged edit. See [credits](CREDITS.md). The reference titles use Segoe UI. DejaVu Sans or Arial can substitute, or set `DAYBREAK_FONT` to a local TrueType file. Check text fit after a font change.
3. From this directory run `./build.ps1` in PowerShell or `sh build.sh` on Unix. Work in a fresh copy or save hand edits elsewhere first. The full build regenerates the Blender files, reels, mix, films, covers and archive. A full render can take tens of minutes depending on hardware.

### How the cut is made

`story.py` is the common shot list, camera path and flight choreography. `forge.py` runs inside Blender, builds the models, bakes the animation and exports evaluated triangles for the flight renderer. `heart.py` builds and renders the macro sequence in Cycles. `score.py` synthesizes music and sound design. `orbit.py` renders the evaluated meshes using ModernGL and the three GLSL files, accumulates multiple shutter samples per frame, grades the Cycles frames and prints the covers. FFmpeg encodes the three reels and joins them with the WAV master. `edit.py` reconstructs that cut as editable Blender strips. Changing a generated Blender project does not feed those changes back into the scripts.

For look development after a build, run `python orbit.py proof 4 12 22 34 52 68 76 93 106` for a contact sheet. `python verify.py` checks stream properties, frame timing, decoding, the soundtrack length, project presence and cover sampling.

Run `./clean.ps1` or `sh clean.sh` to remove known rendered files and caches. This also removes media linked by the edit. Keep the ZIP or a separate working copy before cleanup. The cleanup leaves the project files, archive, shared maps and original source intact.
