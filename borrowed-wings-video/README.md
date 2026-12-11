# On Borrowed Wings

A 48-second, wordless animated short by Uio and Codex. The camera flies with a migrating flock. Its own primary feathers brush the edges of the frame as it banks above feeding flamingos, climbs through an alpine conifer valley and threads the arches of a canal city and emerges among floating garden domes above the clouds. The final climb opens onto the rings of a gas giant. A recurring musical phrase changes register along the route.

## Build

Install Python 3.10 or later, FFmpeg with libx264 and AAC on the command path, and an OpenGL 3.3 graphics driver. For the covers, install Georgia or DejaVu Serif. From this folder, install the Python dependencies once with `python -m pip install -r requirements.txt`.

| Platform | Rebuild native 4K | Build 1080p |
|---|---|---|
| Windows PowerShell | `./build.ps1` | `./build.ps1 -FullHD` |
| macOS or Linux | `sh build.sh` | `sh build.sh --full-hd` |

The production export was rendered on Windows. Linux supports headless rendering with an EGL driver. The macOS and Linux launchers require a working ModernGL context and have not been tested on those platforms.

1. The build synthesizes the original stereo score and field effects at 48 kHz from oscillators and filtered noise.
2. It renders two cover compositions directly at 1920×1080 and 1080×1920 and writes them as the JPEG files `cover.jpg` and `cover-vertical.jpg`.
3. It builds the landscapes, buildings and birds from seeded geometry, renders each frame from the bird's perspective, and encodes at 24 fps. The final file is `out/On Borrowed Wings - 4K.mp4` or `out/On Borrowed Wings.mp4`.

All picture and sound sources ship as code. No downloaded assets, paid services or manual editing are required. Run `./clean.ps1` or `sh clean.sh` to remove the generated audio, covers and exports.
