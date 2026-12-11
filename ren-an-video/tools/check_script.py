"""Checks script.json before anything is built.

  * the letter's lines, joined paragraph by paragraph, reproduce text/wenxuan.txt exactly (no character lost or changed);
  * every line of the letter has a modern translation and an English translation; every story line has English;
  * every "reading" keeps the length of the text it replaces, and every picture named exists in art/catalog.json;
  * every character shown on screen is in the font that draws it (LXGW WenKai for the letter, titles and cards,
    Noto Serif SC for subtitles and translations), read from the web-font files in node_modules.

    python tools/check_script.py
"""
import glob, json, os, re, sys
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NM = os.path.join(ROOT, "..", "node_modules")
script = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
art = {w["id"]: w for w in json.load(open(os.path.join(ROOT, "art", "catalog.json"), encoding="utf-8"))["works"]}
problems = []

# 1. the letter
src = [p.strip() for p in open(os.path.join(ROOT, "text", "wenxuan.txt"), encoding="utf-8").read().split("\n\n") if p.strip()]
paras = {}
for sc in script["scenes"]:
    if sc["kind"] == "letter":
        paras[sc["para"]] = "".join(l["zh"] for l in sc["lines"])
        for l in sc["lines"]:
            if not l.get("tr") or not l.get("en"):
                problems.append(f"letter line without translation: {l['zh'][:16]}")
for i, p in enumerate(src, 1):
    if paras.get(i) != p:
        a = paras.get(i, "")
        k = next((j for j in range(min(len(a), len(p))) if a[j] != p[j]), min(len(a), len(p)))
        problems.append(f"paragraph {i} differs from text/wenxuan.txt at character {k}: '{a[k:k + 12]}' vs '{p[k:k + 12]}'")
if len(paras) != len(src):
    problems.append(f"{len(paras)} paragraphs in the script, {len(src)} in the text")

# 2. story lines, readings, pictures
for sc in script["scenes"]:
    for l in sc["lines"]:
        if not l.get("en"):
            problems.append(f"line without English: {l['zh'][:16]}")
        if sc["kind"] == "story" and l["zh"].count("|") != l["en"].count("|"):
            problems.append(f"Chinese and English chunk counts differ: {l['zh'][:16]}")
        for k in ("img",):
            if k in l and l[k] not in art:
                problems.append(f"unknown picture {l[k]}")
        if "shot" in l and "art" in l["shot"] and l["shot"]["art"] not in art:
            problems.append(f"unknown picture {l['shot']['art']}")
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


kai = cmap_of(os.path.join(NM, "lxgw-wenkai-webfont", "files", "lxgwwenkai-regular-subset-*.woff2"))
serif = cmap_of(os.path.join(NM, "@fontsource", "noto-serif-sc", "files", "noto-serif-sc-*-500-normal.woff2"))
if not kai or not serif:
    problems.append("font files not found: run npm install")
kai_text, serif_text = [], []
for sc in script["scenes"]:
    if "chapter" in sc:
        kai_text.append(sc["chapter"]["title"] + sc["chapter"]["num"])
    for l in sc["lines"]:
        z = l["zh"].replace("|", "")
        if sc["kind"] in ("letter", "quote"):
            kai_text.append(z)
            serif_text.append(l.get("tr", ""))
        else:
            serif_text.append(z)
        shot = l.get("shot", {})
        kai_text += [shot.get("text", ""), shot.get("src", "")]
kai_text += [w["label"] + w.get("where", "") for w in art.values()]
kai_text.append("报任安书司马迁太史公汉一百三十篇五十二万六千五百字诬上第段尾声本视频由与制作感谢观看图片来源摄影公有领域﹁﹂")
# A few rare characters of the letter are missing from LXGW WenKai; the page draws them with the system's Kai font
# (KaiTi on Windows, STKaiti / Kaiti SC on macOS) or, failing that, Noto Serif CJK. One of these must have them.
FALLBACKS = ["C:/Windows/Fonts/simkai.ttf", "C:/Windows/Fonts/STKAITI.TTF",
             "/System/Library/Fonts/Supplemental/Kaiti.ttc", "/Library/Fonts/Kaiti.ttc",
             *glob.glob("/System/Library/AssetsV2/*/*/AssetData/Kaiti.ttc"),
             *glob.glob("/usr/share/fonts/**/NotoSerifCJK*.tt[cf]", recursive=True),
             *glob.glob("/usr/share/fonts/**/NotoSansCJK*.tt[cf]", recursive=True)]


def fallback_has(c):
    for f in FALLBACKS:
        if os.path.exists(f):
            try:
                font = TTFont(f, fontNumber=0)
                if ord(c) in font.getBestCmap():
                    return os.path.basename(f)
            except Exception:
                pass
    return None


fallback_used = {}
for name, cmap, texts in (("LXGW WenKai", kai, kai_text), ("Noto Serif SC", serif, serif_text)):
    miss = sorted({c for c in "".join(texts) if not c.isspace() and ord(c) not in cmap})
    for c in miss:
        fb = fallback_has(c)
        if fb:
            fallback_used[c] = fb
        else:
            problems.append(f"{name} has no glyph for {c}, and no fallback font installed here has it (see README)")
if fallback_used:
    print("drawn with a fallback font:", ", ".join(f"{c} ({f})" for c, f in fallback_used.items()))

n_letter = sum(len(re.findall(r"[㐀-鿿]", p)) for p in src)
print(f"letter: {len(src)} paragraphs, {n_letter} characters; fonts: WenKai {len(kai)} glyphs, Noto Serif SC {len(serif)} glyphs")
if problems:
    print("PROBLEMS:\n  " + "\n  ".join(problems))
    sys.exit(1)
print("script OK: text matches the source, translations complete, readings keep length, every glyph present")
