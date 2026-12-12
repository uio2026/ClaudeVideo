"""Production driver. Run inside an environment with requirements.txt installed."""

import os
import subprocess
import sys
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)
for cmd in [
    ["tools/assets.py"],
    ["tools/tts.py"],
    ["music.py"],
    ["render.py", "--proof"],
    ["render.py", *sys.argv[1:]],
    ["finish.py"],
    ["tools/check.py"],
]:
    print("Running", *cmd, flush=True)
    subprocess.run([sys.executable, *cmd], check=True)
