# Are You Awake?

One minute, eleven shots, no dialogue. A little wanderer crosses the snow with a lantern growing from its head. Three flashes travel out into the cold. By the time the valley answers, the wanderer has almost given up.

The melody doubles as a language. The traveller sings E, G and D. Listen for the same call two octaves lower and for the way it spreads across the stereo field. The English title appears at the end.

## Watch

- `out/are-you-awake-4K.mp4` is the native 3840 × 2160 master.
- `out/are-you-awake-1080p.mp4` is a Lanczos reduction to 1920 × 1080 in the default build.
- Both play at 24 fps for 60 seconds with H.264 video and stereo AAC at 48 kHz.
- `cover.jpg` and `cover-vertical.jpg` are separately framed 1920 × 1080 and 1080 × 1920 JPEGs at 4:4:4.

Media is generated locally and excluded from Git.

## Build

The Windows production used Python 3.10, a Radeon RX 6750 XT and FFmpeg with libx264 and AAC. The renderer needs an OpenGL 3.3 context and a local serif typeface. Garamond was used for this edition. The script can also use Baskerville, Georgia or DejaVu Serif. Different fonts change the title spacing. No other assets, manual editing, accounts or paid services are required.

Run these commands from this folder with FFmpeg on PATH. A virtual environment is recommended.

```powershell
python -m pip install -r requirements.txt
.\build.ps1
```

On macOS or Linux with a working ModernGL standalone context, use the following commands. The Unix scripts have not been tested on this production. Linux normally needs a graphical session for the default backend.

```sh
python3 -m pip install -r requirements.txt
sh build.sh
```

Add `--hd` to the build command to render directly at 1080p and skip the 4K output. Allow a few GB of free space. To remove generated renders, covers and previews, run `.\clean.ps1` or `sh clean.sh`.

## Recreate individual stages

1. `python score.py` synthesizes the music, calls, wind, snow and steps into `build/music.wav`.
2. `python film.py proof` renders a contact sheet in `build/proof.jpg`. Supply times in seconds to inspect individual beats, for example `python film.py proof 15 15.5 16.5 26 26.6 27.7`.
3. `python film.py picture` draws 1,440 frames and pipes them to FFmpeg for `build/picture.mp4`.
4. `python film.py covers` renders the posters with their own cameras.
5. `python film.py mix` combines picture and score, then makes the smaller copy. If you use `--hd` on the picture command, use it on the mix command too.

The camera moves and cuts live in `film.py`. Edit the models, performance, lighting cues and terrain in `world.py`. The GLSL programs in `shaders.py` shade the miniatures, render the sky, animate airborne snow and sparks, and apply depth of field and bloom. All random generators have fixed seeds. See [credits](CREDITS.md).
