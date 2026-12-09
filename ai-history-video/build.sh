#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"
PY=""
for c in python3 python; do "$c" -c "import sys" >/dev/null 2>&1 && { PY="$c"; break; }; done
[ -n "$PY" ] || { echo "Python 3 is required (see README.md)."; exit 1; }
for tool in node ffmpeg; do command -v "$tool" >/dev/null 2>&1 || { echo "$tool is required (see README.md)."; exit 1; }; done
echo "== narration and subtitles"
"$PY" tools/tts.py
echo "== original music"
"$PY" tools/music.py
echo "== audio mix"
"$PY" tools/mix.py
echo "== video render"
node tools/render.mjs video --workers "${WORKERS:-6}"
echo "== final MP4"
"$PY" tools/mix.py --mux
echo "== covers"
node tools/cover.mjs
echo "Finished: out/history_of_artificial_intelligence.mp4"
