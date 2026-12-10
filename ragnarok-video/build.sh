#!/usr/bin/env sh
# Builds "Wolf-Age" from source (Linux, macOS, or Git Bash on Windows).
#   ./build.sh                  everything -> "out/Wolf-Age - 4K.mp4" and out/Wolf-Age.mp4
#   ./build.sh --full-hd        render at 1920 x 1080 only -> out/Wolf-Age.mp4
#   ./build.sh sound            one step only (sound, cover, render, assemble)
#   ./build.sh --from render    this step and every step after it
#   SHOTS="fenrir horn" ./build.sh render    re-render some shots; then ./build.sh assemble
# On a headless Linux server, run with MODERNGL_BACKEND=egl.
set -e
cd "$(dirname "$0")"
UHD="--uhd"
if [ "${1:-}" = "--full-hd" ]; then UHD=""; shift; fi
STEPS="sound cover render assemble"
# Use the first Python that really runs: macOS and most Linux systems have python3, Windows has python
# (where python3 may be only the Microsoft Store placeholder).
PY=""
for c in python3 python; do "$c" -c "import sys" >/dev/null 2>&1 && { PY="$c"; break; }; done
[ -n "$PY" ] || { echo "python3 is not on the PATH (see README.md)"; exit 1; }
command -v ffmpeg >/dev/null 2>&1 || { echo "ffmpeg is not on the PATH (see README.md)"; exit 1; }

run_step() {
  echo "== $1"
  case "$1" in
    sound)    "$PY" sound.py ;;
    cover)    "$PY" cover.py ;;
    render)   if [ -n "${SHOTS:-}" ]; then "$PY" film.py render $UHD --shots $SHOTS; else "$PY" film.py render $UHD; fi ;;
    assemble) "$PY" film.py assemble $UHD ;;
    *) echo "unknown step: $1 (use one of: $STEPS)"; exit 1 ;;
  esac
}

if [ "${1:-}" = "--from" ]; then
  on=0
  for s in $STEPS; do [ "$s" = "${2:-}" ] && on=1; [ $on = 1 ] && run_step "$s"; done
  [ $on = 1 ] || { echo "unknown step: ${2:-}"; exit 1; }
elif [ -n "${1:-}" ]; then
  run_step "$1"
else
  for s in $STEPS; do run_step "$s"; done
fi
echo "-> out/"
