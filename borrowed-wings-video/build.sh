#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "${1:-}" = "--full-hd" ]; then
    exec python3 film.py
fi
exec python3 film.py --4k
