# Meridian

A piano plays to an empty hall the size of the Earth. A four-note question rises out of the bass. An aurora folds above a fjord, an eclipse passes over the Sahara and a flock crosses Mount Fuji. Rolling sixteenths bring in a Pacific storm. At the return to orbit, one changed pitch turns the question from D minor into D major.

**2 min 33 s · solo piano · 6/8 · 68 bars · 30 fps**

## Listen and watch

| Time | Passage | Picture |
| --- | --- | --- |
| 0:00 | The listening earth | Sunrise in orbit |
| 0:23 | Arctic glass | Northern lights and snow |
| 0:41 | Sun under sand | The shadow of the Moon |
| 1:00 | First flowers | Dawn, petals and cranes |
| 1:16 | A sea in motion | Four flashes of lightning |
| 1:29 | Fireline | Octaves and an eruption |
| 1:41 | Windows | A city lights up |
| 1:56 | All the hours at once | Earth and its night lights |
| 2:14 | Afterimage | A final chord in orbit |

The city is imaginary and the geography and passage of time follow the score. The soundtrack contains only piano. The visual credit appears over the last decay.

The local `out/` folder holds `Meridian-4K.mp4` (3840×2160), `Meridian-1080p.mp4`, `Meridian.wav` (44.1 kHz stereo) and `Meridian.mid`. Two JPEG covers sit beside this file. Media and intermediate renders stay outside Git.

## Music and animation

Edit [meridian.txt](meridian.txt) to change the composition. Each bar gives its tempo in dotted quarters per minute, melody velocity, chord and pitches. A pitch lasts one eighth note by default. For example, `A4,C5:3` holds two notes for three eighths. A dash is a rest. The accompaniment patterns, timing variations and pedal changes live in [play.py](play.py).

The same list of attacks and releases drives the sampler, performance MIDI and 88 hinged keys. The MIDI preserves the played timing on a fixed time grid. Use the text score for bar lines. The virtual camera follows the phrasing. The background uses a rotating day and night globe, six panoramas, shaders for the changing light and water, animated birds and particles. The stage reflects the environment.

## Rebuild

Windows with Python 3.10 and AMD graphics was used for the master. macOS and Linux wrappers are included for systems with a working standalone ModernGL context. Those platforms are untested. Use a desktop OpenGL 3.3+ GPU with support for a 13,500-pixel-wide texture, Python 3.10+, FFmpeg with libx264 and AAC, and ffprobe. The type falls back from Garamond to Georgia to DejaVu Serif. Install DejaVu Serif regular and italic if needed.

1. From this folder, install the Python dependencies with `python -m pip install -r requirements.txt`. Use `python3` on Unix.
2. Restore the six PNGs directly under `assets/` from the separately retained artwork. [PLATES.md](PLATES.md) lists their filenames and generation prompts. A new generation will differ. Reusing the original files requires no paid services or credentials. Regenerating them requires access to an image generator, which may cost money.
3. Run `.\build.ps1` on Windows or `./build.sh` on Unix. Use `.\build.ps1 --amf` to match the AMD hardware encoder used for the master. The default uses libx264. For a contact sheet, audio, MIDI and posters without movie encoding use `--proof`.

The first run downloads maps and piano samples. For individual stages, run the following commands from this folder.

```sh
python assets.py
python play.py
python render.py
python covers.py
python verify.py
```

The check compares MIDI and camera framing with each note, checks WAV timing, inspects both movies and verifies the JPEG covers. Run `.\clean.ps1` or `./clean.sh` to remove the known generated deliverables and preview files. It leaves the artwork, piano samples and maps intact.

See [credits and sources](CREDITS.md).
