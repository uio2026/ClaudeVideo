#!/usr/bin/env sh
# Removes the files the last build produced.
#   ./clean.sh         remove build outputs and the final film; keep the download and narration caches
#   ./clean.sh --all   remove the whole build/ folder too
set -e
cd "$(dirname "$0")"
if [ "$1" = "--all" ]; then
  rm -rf build && echo "removed build"
elif [ -d build ]; then
  for p in build/*; do
    case "$p" in build/src|build/tts) ;; *) rm -rf "$p" && echo "removed $p" ;; esac
  done
fi
rm -f out/the_long_fire.mp4 out/cover.png out/cover.jpg
echo "clean."
