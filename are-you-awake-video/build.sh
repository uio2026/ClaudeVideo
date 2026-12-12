#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 score.py
python3 film.py all "$@"
