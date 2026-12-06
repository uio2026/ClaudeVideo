"""No worked-example number is typed into a scene: on-screen strings in web/scenes_*.js contain no
two-decimal numbers (those come from web/example.js). Colour strings such as rgba(...) are ignored.

    python tools/check_literals.py   -> 'literals ok', or exit 1 listing each offending string
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STR = re.compile(r"""'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`""")
COLOUR = re.compile(r"""^['"`](rgba?|hsla?)\(""")
bad = []
for f in sorted(glob.glob(os.path.join(ROOT, "web", "scenes_*.js"))):
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        for m in STR.finditer(line):
            s = m.group(0)
            if re.search(r"\d\.\d\d", s) and not COLOUR.match(s):
                bad.append(f"{os.path.basename(f)}:{n}: {s}")
if bad:
    print("FAIL typed numbers in scene strings:\n  " + "\n  ".join(bad))
    sys.exit(1)
print("literals ok")
