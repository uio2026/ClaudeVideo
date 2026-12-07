"""Check the film's pictures before anything uses them (run after tools/fetch_art.py).

    python tools/check_art.py   -> 'art ok: N works, 1880-1895', or exit 1 at the first problem

Every picture must have a credit from Commons, a public-domain or free licence, an artist who died before
1956, and a usable resolution. The first picture shows the mother (Berthe Morisot); every later one shows
Julie Manet; the years never go backwards; there are 14 to 18 pictures; every camera move stays within the
film's 1.5x enlargement guard.
"""
import json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FREE = re.compile(r"^(public domain|pd\b|pd-|cc0|cc by(-sa)? [\d.]+( [a-z]{2})?$|cc by(-sa)?-[\d.]+)", re.I)
MIN_SIDE = 800


def fail(msg):
    print("FAIL", msg.encode("ascii", "backslashreplace").decode())
    sys.exit(1)


cat_path = os.path.join(ROOT, "art", "catalog.json")
cred_path = os.path.join(ROOT, "art", "credits.json")
if not os.path.exists(cat_path):
    fail("art/catalog.json is missing")
works = json.load(open(cat_path, encoding="utf-8"))["works"]
credits = json.load(open(cred_path, encoding="utf-8")) if os.path.exists(cred_path) else {}
if not 14 <= len(works) <= 18:
    fail(f"{len(works)} pictures; the film needs 14 to 18")
if works[0].get("sitter") != "Berthe Morisot" or works[0].get("julie"):
    fail(f"{works[0]['id']}: the first picture must show Berthe Morisot, not Julie")
last_year = 0
for i, w in enumerate(works):
    c = credits.get(w["id"])
    if not c or c.get("file") != w["file"]:
        fail(f"{w['id']}: no credit from Commons (run tools/fetch_art.py)")
    if not FREE.match(c["license"].strip()):
        fail(f"{w['id']}: licence '{c['license']}' is not public domain or a free CC licence")
    if w.get("died") is None or w["died"] > 1955:
        fail(f"{w['id']}: {w['artist']['en']} died in {w.get('died')}; the work may still be in copyright")
    if i > 0 and (not w.get("julie") or w.get("sitter") != "Julie Manet"):
        fail(f"{w['id']}: every picture after the first must show Julie Manet")
    if not isinstance(w.get("year"), int) or w["year"] < last_year:
        fail(f"{w['id']}: year {w.get('year')} is missing or earlier than the previous picture ({last_year})")
    last_year = w["year"]
    if w.get("hold") not in (1, 2):
        fail(f"{w['id']}: hold must be 1 or 2")
    main = os.path.join(ROOT, "build", "art", w["id"] + ".jpg")
    if not os.path.exists(main):
        fail(f"{w['id']}: prepared picture {main} is missing")
    aw, ah = Image.open(main).size
    if max(aw, ah) < MIN_SIDE:
        fail(f"{w['id']}: only {max(aw, ah)} px on its long side (minimum {MIN_SIDE})")
    zmax = 1.45 * (aw / 1920 if aw / ah < 1920 / 1080 else ah / 1080)
    mv = w.get("move") or {}
    for end in ("from", "to"):
        p = mv.get(end) or {}
        if not all(isinstance(p.get(k), (int, float)) for k in "uvz"):
            fail(f"{w['id']}: move.{end} needs numeric u, v, z")
        if not (0 <= p["u"] <= 1 and 0 <= p["v"] <= 1):
            fail(f"{w['id']}: move.{end} centre ({p['u']}, {p['v']}) is outside the picture")
        if p["z"] > zmax + 1e-9:
            fail(f"{w['id']}: move.{end}.z {p['z']} is beyond {zmax:.3f} (1.5x enlargement guard) for {aw}x{ah}")
# CC BY licences require attribution: the on-screen credit must name someone
art_js = open(os.path.join(ROOT, "web", "art.js"), encoding="utf-8").read()
ART = json.loads(art_js[art_js.index("{"): art_js.rindex("}") + 1])
for w in works:
    for k in ("move", "year", "julie", "hold", "sitter"):
        if ART[w["id"]].get(k) != w.get(k):
            fail(f"{w['id']}: web/art.js is stale: '{k}' differs from art/catalog.json (run tools/fetch_art.py --prep)")
for w in works:
    if re.match(r"cc by", credits[w["id"]]["license"], re.I) and "unknown" in ART[w["id"]]["credit"].lower():
        fail(f"{w['id']}: {credits[w['id']]['license']} needs an attribution, but the credit reads '{ART[w['id']]['credit']}'")
print(f"art ok: {len(works)} works, {works[1]['year']}-{works[-1]['year']}")
