# The Other Sky

A small survey probe follows a manta ray into a part of the ocean where the stars are below it. A wordless animated short by Uio and Codex. Running time 2 minutes 28 seconds.

## Watch

The local exports are `out/The Other Sky.mp4` (1080p) and `out/The Other Sky - 4K.mp4` (2160p). Both play at 30 frames per second with stereo sound. The covers are the JPEG files `cover.jpg` and `cover-vertical.jpg`. The project generates these files locally.

## Render

The production machine ran Windows with Python 3.10, a GPU supporting OpenGL 4.3, FFmpeg with libx264 and AAC on PATH, and the Windows fonts Constantia and Segoe UI Light. Run the following from this folder.

```powershell
python -m pip install -r requirements.txt
python make.py
```

For the native 3840 × 2160 edition, run `python make.py --uhd`. The default edition renders at 2560 × 1440 and downsamples to 1920 × 1080. Each command also creates the two covers and renders the stereo effects. The intermediate picture and sound files live under `build/`.

To explore individual shots, try `python render.py --width 1280 --stills 5 40 47 61 78 95 131`. Frame times are in seconds. The stills appear in `build/`.

## Inside the film

- `film.py` directs the 21 shots. It sets each lens, camera path, creature position and lighting cue.
- `geometry.py` constructs the probe, marine life, reef, gate and asteroid field. The vertex shaders animate the fins, tentacles, seagrass, water particles and thruster wakes.
- `sky.frag` shades the sea surface, the water overhead, the passage and the planet. `scene.frag` handles the materials. `veil.frag` uses the depth buffer to place light shafts, the headlamp beam and the gate opening. `post.frag` combines the bloom, exposure, grain and typography.
- `foley.py` generates the stereo soundscape from filtered noise, bubbles, impacts and mechanical friction. The surf from the opening returns over the final card.
- `render.py` runs the OpenGL passes. `cover.py` sets up separate cameras for the two posters. `make.py` assembles the selected edition.

The film uses procedural models, shaders and sound effects. It requires no stock footage, downloaded models, audio samples or online services.
