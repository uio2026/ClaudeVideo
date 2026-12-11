"""Checks script.json before anything is built.

  * the poem's lines, chapter by chapter, reproduce text/lisao.txt exactly (no character lost, changed or moved);
  * every line of the poem has its modern rendering (tr); every story line splits into subtitle chunks with " | ";
  * every "reading" keeps the length of the text it replaces, and every picture named exists in art/catalog.json;
  * every character shown on screen is in the font that draws it, read from the web-font files in node_modules:
    LXGW WenKai GB (the poem, cards, labels), Noto Serif SC (subtitles and the modern rendering, with WenKai GB as
    its fallback), Zhi Mang Xing (the chapter titles and the film's title, with WenKai GB as its fallback).

    python tools/check_script.py
"""
import glob, json, os, re, sys
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NM = os.path.join(ROOT, "..", "node_modules")
script = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
art = {w["id"]: w for w in json.load(open(os.path.join(ROOT, "art", "catalog.json"), encoding="utf-8"))["works"]}
problems = []

# 1. the poem
src = [p.strip() for p in open(os.path.join(ROOT, "text", "lisao.txt"), encoding="utf-8").read().split("\n\n") if p.strip()]
paras = {}
for sc in script["scenes"]:
    if sc["kind"] == "poem":
        paras[sc["para"]] = "\n".join(l["zh"] for l in sc["lines"])
        for l in sc["lines"]:
            if not l.get("tr"):
                problems.append(f"poem line without its modern rendering: {l['zh'][:16]}")
            if "|" in l["zh"]:
                problems.append(f"poem line with a chunk mark: {l['zh'][:16]}")
for i, p in enumerate(src, 1):
    if paras.get(i) != p:
        a = paras.get(i, "")
        k = next((j for j in range(min(len(a), len(p))) if a[j] != p[j]), min(len(a), len(p)))
        problems.append(f"chapter {i} differs from text/lisao.txt at character {k}: '{a[k:k + 12]}' vs '{p[k:k + 12]}'")
if len(paras) != len(src):
    problems.append(f"{len(paras)} poem chapters in the script, {len(src)} in the text")

# 2. story lines, readings, pictures
for sc in script["scenes"]:
    if sc["kind"] in ("story",) and not sc["lines"]:
        problems.append(f"story scene {sc['id']} has no lines")
    for l in sc["lines"]:
        look = l.get("look", {})
        if look.get("p") == "art" and look.get("art") not in art:
            problems.append(f"unknown picture {look.get('art')}")
        if sc["kind"] == "story" and max(len(c.strip()) for c in l["zh"].split("|")) > 34:
            problems.append(f"subtitle chunk longer than 34 characters: {l['zh'][:20]}")
for a, b in script["readings"]:
    if len(a) != len(b):
        problems.append(f"reading {a} -> {b} changes the length")


# 3. glyphs
def cmap_of(pattern):
    chars = set()
    for f in glob.glob(pattern):
        try:
            chars |= set(TTFont(f).getBestCmap().keys())
        except Exception as e:
            problems.append(f"cannot read {os.path.basename(f)}: {e}")
    return chars


kai = cmap_of(os.path.join(NM, "lxgw-wenkai-gb-web", "lxgwwenkaigb-medium", "*.woff2"))
serif = cmap_of(os.path.join(NM, "@fontsource", "noto-serif-sc", "files", "noto-serif-sc-*-500-normal.woff2"))
brush = cmap_of(os.path.join(NM, "@fontsource", "zhi-mang-xing", "files", "zhi-mang-xing-*-400-normal.woff2"))
if not kai or not serif or not brush:
    problems.append("font files not found: run npm install")

kai_text, serif_text, brush_text = [], [], ["离骚屈原楚辞全文诵读与导读"]
for sc in script["scenes"]:
    if "chapter" in sc:
        brush_text.append(sc["chapter"]["title"])
        kai_text.append(sc["chapter"]["num"] + "第章")
    for l in sc["lines"]:
        z = l["zh"].replace("|", "")
        if sc["kind"] in ("poem", "quote"):
            kai_text.append(z)
            serif_text.append(l.get("tr", ""))
        else:
            serif_text.append(z)
            if l.get("look", {}).get("p") == "card":
                kai_text.append(z)
        kai_text.append(l.get("look", {}).get("glyph", ""))
kai_text += [w["label"] + w.get("where", "") for w in art.values()]
# words drawn by web/film.js itself: map labels, plant names, the 28 lunar mansions, cards, credits
here = os.path.join(ROOT, "web", "film.js")
if os.path.exists(here):
    kai_text.append("".join(re.findall(r"[㐀-鿿]", open(here, encoding="utf-8").read())))
serif_text.append("图片来源公有领域摄影")

used_fallback = {}
for name, cmap, texts, fallback in (("LXGW WenKai GB", kai, kai_text, None), ("Noto Serif SC", serif, serif_text, kai),
                                    ("Zhi Mang Xing", brush, brush_text, kai)):
    miss = sorted({c for c in "".join(texts) if not c.isspace() and ord(c) > 0x2000 and ord(c) not in cmap})
    for c in miss:
        if fallback is not None and ord(c) in fallback:
            used_fallback.setdefault(name, []).append(c)
        else:
            problems.append(f"{name} has no glyph for {c}{' (nor LXGW WenKai GB)' if fallback is not None else ''}")
for name, cs in used_fallback.items():
    print(f"{name}: {len(cs)} characters drawn by its fallback LXGW WenKai GB: {''.join(cs)}")

n_poem = sum(len(re.findall(r"[㐀-鿿]", p)) for p in src)
n_lines = sum(1 for p in src for l in p.split("\n"))
print(f"poem: {len(src)} chapters, {n_lines} lines, {n_poem} characters; fonts: WenKai GB {len(kai)}, "
      f"Noto Serif SC {len(serif)}, Zhi Mang Xing {len(brush)} glyphs")
if problems:
    print("PROBLEMS:\n  " + "\n  ".join(problems))
    sys.exit(1)
print("script OK: the poem matches text/lisao.txt, every line rendered, readings keep length, every glyph present")
