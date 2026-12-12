# Euphoria

A waltz for an empty concert hall. Each key has its own colour. The first few notes light a small patch of night, then a butterfly appears inside a turning wheel of gold. As the tune climbs, the walls fall away. The music comes close to stopping over a lake before the opening dance returns in B major, a whole step brighter than it began.

**2 min 20 s · 3/4 · 92 bars · 1,037 notes · 1920×1080 at 60 fps**

## The performance

| Time | Passage | Listen for |
| --- | --- | --- |
| 0:00 | First light | The melody calls from the upper register. |
| 0:16 | The invitation | A rising A–B–C♯–E figure catches the waltz rhythm. |
| 0:37 | Over the parapet | The left hand breaks into running eighth notes. |
| 0:56 | Stars below | The harmony settles into F♯ minor. |
| 1:16 | One wing | The opening figure returns quietly, with space between the chords. |
| 1:31 | The turn | A rising sequence leads into F♯ dominant seventh. |
| 1:41 | All the doors open | The theme comes back in B major, with low octaves and high chords. |
| 1:59 | Afterglow | The tempo relaxes into a final answer high on the keyboard. |

The score is in [waltz.txt](waltz.txt). Each line specifies tempo in quarter notes per minute, melody velocity, a voicing identifier from [play.py](play.py), and a sequence of pitches. Durations are expressed in eighth notes. A comma joins notes in a chord, a dash marks a rest, and `A4:1.5` is a dotted eighth. The left hand varies by passage.

The sampler gives the second beat a slight push and delays the third. It rolls selected chords, changes touch, models damper releases and adds room reflections. The MIDI carries the played timing on a fixed grid. For the written bar divisions, consult the text score.

The same performance drives the physical movement of all played keys. Pitch determines colour, velocity affects brightness and releasing a key starts a short fade. A separate pedal track controls sustain. The GPU renders the keyboard, articulated wings, filigree, moving water, sunlight, particle trails and reflections over four original panoramic backgrounds.

## Local deliverables

- `out/Euphoria.mp4` is the master. `out/Euphoria-compact.mp4` retains 1080p60 and the same stereo audio.
- `out/Euphoria.wav` is the 44.1 kHz stereo recording. `out/Euphoria.mid` contains notes, pedal data and section markers.
- `cover.jpg` and `cover-vertical.jpg` are the landscape and portrait covers.
- `out/Euphoria-artwork.zip` is a separately preserved local copy of the four original backgrounds and prompts.

## Rebuild

Tested on Windows with Python 3.10 and AMD graphics. The Unix wrappers need a working desktop OpenGL context and have not been tested on macOS or Linux. Requirements include Python 3.10+, OpenGL 3.3+, FFmpeg with libx264 and AAC, ffprobe, and Garamond, Georgia or DejaVu Serif in regular and italic.

1. In this directory, run `python -m pip install -r requirements.txt`. Use `python3` on Unix.
2. Restore the PNGs to `assets/` from the local artwork archive or supply the four files listed in [ART.md](ART.md). Regenerating them requires access to an image generator and may cost money. The original assets require no subscription to reuse.
3. Run `.\build.ps1` on Windows or `./build.sh` on Unix. The first build downloads the free piano sample archive if the samples are absent. Use `--amf` for the AMD master encoder used here or `--proof` to build the sound, covers and contact sheet without encoding video.

For individual stages, run `python assets.py`, `python play.py`, `python render.py --amf` (omit the flag for software encoding), then `python covers.py`. To make the smaller export and verify both files, run the following commands.

```sh
ffmpeg -y -i out/Euphoria.mp4 -c:v libx264 -crf 20 -preset veryfast -threads 9 -c:a copy -movflags +faststart out/Euphoria-compact.mp4
python verify.py
```

The verifier checks the note timings, hand spans, camera projection, movie streams, durations and cover formats. The cleanup scripts `clean.ps1` and `clean.sh` remove known generated outputs and preserve the source artwork, backup ZIP and samples. See [credits](CREDITS.md).
