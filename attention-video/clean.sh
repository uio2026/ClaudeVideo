#!/usr/bin/env sh
# Removes the files the last build produced (the committed subtitles in out/ are kept).
#   ./clean.sh         remove build outputs, the final film and the covers; keep build/paper (the downloaded paper and its figures) and build/tts (narration, cached by text)
#   ./clean.sh --all   remove the whole build/ folder too
set -e
cd "$(dirname "$0")"
if [ "$1" = "--all" ]; then
  rm -rf build && echo "removed build"
elif [ -d build ]; then
  for p in build/*; do
    [ -e "$p" ] || continue
    case "$p" in build/tts|build/paper) ;; *) rm -rf "$p" && echo "removed $p" ;; esac
  done
fi
rm -f out/attention_is_all_you_need.mp4 cover.jpg cover-vertical.jpg
echo "clean."
