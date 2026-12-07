#!/usr/bin/env sh
# Removes the files the last build produced (the committed subtitles in out/ are kept).
#   ./clean.sh         remove build outputs, the final film and the cover; keep build/art_src (the downloaded pictures)
#   ./clean.sh --all   remove the whole build/ folder too
set -e
cd "$(dirname "$0")"
if [ "$1" = "--all" ]; then
  rm -rf build && echo "removed build"
elif [ -d build ]; then
  for p in build/*; do
    [ -e "$p" ] || continue
    case "$p" in build/art_src) ;; *) rm -rf "$p" && echo "removed $p" ;; esac
  done
fi
rm -f out/ballade_pour_adeline.mp4 out/cover.png out/cover.jpg
echo "clean."
