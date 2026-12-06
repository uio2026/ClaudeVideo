"""No worked-example number is typed into a scene: on-screen strings in web/scenes_*.js contain no
two-decimal numbers (those come from web/example.js), except facts quoted from the paper, which
tools/facts.json lists and tools/verify.py checks against the paper's text (0.98, 26.36).
Colour strings such as rgba(...) are ignored, and so are longer numbers such as an arXiv id (1706.03762).

    python tools/check_literals.py   -> 'literals ok', or exit 1 listing each offending number
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STR = re.compile(r"""'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`""")
COLOUR = re.compile(r"""^['"`](rgba?|hsla?)\(""")
TWO_DEC = re.compile(r"(?<![\d.])\d+\.\d{2}(?!\d)")
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
facts = json.load(open(os.path.join(ROOT, "tools", "facts.json"), encoding="utf-8"))
quoted = {f["value"] for k in ("paper", "computed") for f in facts[k]}
bad = []
for f in sorted(glob.glob(os.path.join(ROOT, "web", "scenes_*.js"))):
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        for m in STR.finditer(line):
            s = m.group(0)
            if COLOUR.match(s):
                continue
            for num in TWO_DEC.findall(s):
                if num not in quoted:
                    bad.append(f"{os.path.basename(f)}:{n}: {num} in {s[:70]}")
if bad:
    print("FAIL typed numbers in scene strings:\n  " + "\n  ".join(bad))
    sys.exit(1)
print("literals ok")
