#!/usr/bin/env sh
# Builds "The Beauty of Abstract Algebra" from source (Linux, macOS, or Git Bash on Windows).
#   ./build.sh                 everything, in order  -> out/the_beauty_of_abstract_algebra.mp4
#   ./build.sh music           one step only (tts, data, music, render, mux, cover)
#   ./build.sh --from music    this step and every step after it
#   WORKERS=4 ./build.sh       fewer render workers on a smaller machine
set -e
cd "$(dirname "$0")"
WORKERS="${WORKERS:-6}"
STEPS="tts data music render mux cover"
# Use the first Python that really runs: macOS and most Linux systems have python3, Windows has python
# (where python3 may be only the Microsoft Store placeholder).
PY=""
for c in python3 python; do "$c" -c "import sys" >/dev/null 2>&1 && { PY="$c"; break; }; done

run_step() {
  echo "== $1"
  case "$1" in
    tts)    "$PY" tools/tts.py ;;
    data)   "$PY" tools/data.py ;;
    music)  "$PY" tools/music.py ;;
    render) node tools/render.mjs video --workers "$WORKERS" ;;
    mux)    "$PY" tools/mix.py --mux ;;
    cover)  node tools/render.mjs cover ;;
    *) echo "unknown step: $1 (use one of: $STEPS)"; exit 1 ;;
  esac
}

[ -n "$PY" ] || { echo "python3 is not on the PATH (see README.md)"; exit 1; }
for tool in node ffmpeg; do command -v "$tool" >/dev/null 2>&1 || { echo "$tool is not on the PATH (see README.md)"; exit 1; }; done
# Packages are shared by all videos in ../node_modules; npm install here fills that shared folder.
[ -d ../node_modules ] || npm install

if [ "$1" = "--from" ]; then
  on=0
  for s in $STEPS; do [ "$s" = "$2" ] && on=1; [ $on = 1 ] && run_step "$s"; done
  [ $on = 1 ] || { echo "unknown step: $2"; exit 1; }
elif [ -n "$1" ]; then
  run_step "$1"
else
  for s in $STEPS; do run_step "$s"; done
fi
[ -f out/the_beauty_of_abstract_algebra.mp4 ] && echo "-> out/the_beauty_of_abstract_algebra.mp4"
