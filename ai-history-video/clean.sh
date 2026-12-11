#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"
rm -rf build out
rm -f cover.jpg cover-vertical.jpg
mkdir -p build out
echo "Cleaned previous video build output."
