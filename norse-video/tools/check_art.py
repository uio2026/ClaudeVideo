"""Check the film's pictures before anything uses them (run after tools/fetch_art.py).

    python tools/check_art.py   -> 'art ok: N works, 35 beats covered', or exit 1 at the first problem

Every picture must have a credit from Commons, a public-domain or free licence, an artist who died before
1956 (so the work is public domain everywhere with a life + 70 rule), a usable resolution, and every story
beat of the film must be covered by at least one picture.
"""
import json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BEATS = ["seeress", "void", "ymir", "auðumbla", "worldmaking", "askembla", "yggdrasil", "norns", "worldtree-creatures",
         "mimir", "odin-hanged", "ravens", "sif", "dwarves-gifts", "loki-children", "fenrir-chains", "tyr-hand",
         "thor-hammer", "thrym-bride", "baldr-dreams", "baldr-death", "baldr-funeral", "hermod-hel", "loki-net",
         "loki-bound", "fimbulwinter", "wolves-sun", "heimdall-horn", "naglfar", "odin-fenrir", "vidar",
         "thor-serpent", "surtr", "rising", "manuscript"]
FREE = re.compile(r"^(public domain|pd\b|pd-|cc0|cc by(-sa)? [\d.]+( [a-z]{2})?$|cc by(-sa)?-[\d.]+)", re.I)
MIN_SIDE = 500


def fail(msg):
    print("FAIL", msg.encode("ascii", "backslashreplace").decode())
    sys.exit(1)


cat_path = os.path.join(ROOT, "art", "catalog.json")
cred_path = os.path.join(ROOT, "art", "credits.json")
if not os.path.exists(cat_path):
    fail("art/catalog.json is missing")
works = json.load(open(cat_path, encoding="utf-8"))["works"]
credits = json.load(open(cred_path, encoding="utf-8")) if os.path.exists(cred_path) else {}
covered = set()
for w in works:
    c = credits.get(w["id"])
    if not c or c.get("file") != w["file"]:
        fail(f"{w['id']}: no credit from Commons (run tools/fetch_art.py)")
    if not FREE.match(c["license"].strip()):
        fail(f"{w['id']}: licence '{c['license']}' is not public domain or a free CC licence")
    if w.get("died") is not None and w["died"] > 1955:
        fail(f"{w['id']}: {w['artist']['en']} died in {w['died']}; the work may still be in copyright")
    if "died" not in w:
        fail(f"{w['id']}: catalog entry has no 'died' (use null for anonymous or ancient works)")
    main = os.path.join(ROOT, "build", "art", w["id"] + (".png" if w.get("key") else ".jpg"))
    if not os.path.exists(main):
        fail(f"{w['id']}: prepared picture {main} is missing")
    side = max(Image.open(main).size)
    if side < MIN_SIDE:
        fail(f"{w['id']}: only {side} px on its long side (minimum {MIN_SIDE})")
    for b in w.get("beats", []):
        if b not in BEATS:
            fail(f"{w['id']}: unknown beat '{b}'")
        covered.add(b)
# CC BY licences require attribution: the on-screen credit must name someone
art_js = open(os.path.join(ROOT, "web", "art.js"), encoding="utf-8").read()
ART = json.loads(art_js[art_js.index("{"): art_js.rindex("}") + 1])
for w in works:
    if re.match(r"cc by", credits[w["id"]]["license"], re.I) and "unknown" in ART[w["id"]]["credit"].lower():
        fail(f"{w['id']}: {credits[w['id']]['license']} needs an attribution, but the credit reads '{ART[w['id']]['credit']}'")
missing = [b for b in BEATS if b not in covered]
if missing:
    fail("beats with no picture: " + ", ".join(missing))
print(f"art ok: {len(works)} works, {len(covered)} beats covered")
