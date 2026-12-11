"""Checks text/lisao.txt, character by character, against its source: 《楚辞补注》 卷第一 as transcribed in Chinese Wikisource.

    python tools/verify_text.py            (downloads the source once into build/src/, then works offline)

The source's main text (王逸's and 洪兴祖's commentary removed) is converted to simplified characters with OpenCC,
the few graphic variants listed in VARIANTS are given their standard simplified forms, and the result must equal the
film's text exactly: every Han character in order, and every line break at a sentence end. Punctuation is compared too.
"""
import os, re, sys, urllib.parse, urllib.request

try:
    import opencc
except ImportError:
    sys.exit("verify_text.py needs OpenCC: pip install opencc-python-reimplemented")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "build", "src")
PAGE = "楚辭補註/卷第一"
URL = "https://zh.wikisource.org/w/index.php?title=" + urllib.parse.quote(PAGE) + "&action=raw"
UA = {"User-Agent": "LiSaoFilmBuilder/1.0 (educational video; python-urllib)"}

# Graphic variants of the Wikisource transcription -> the standard simplified form used in modern editions.
# Readings that differ in substance (中情/忠情, 何不改此度 without 乎, 曼曼, 沬, 榝 ...) keep 补注's text.
VARIANTS = {"擥": "揽", "㠯": "以", "雧": "集", "椉": "乘", "恖": "思", "臯": "皋", "鮌": "鲧", "焭": "茕", "緫": "总",
            "翶": "翱", "敶": "陈", "猒": "厌", "竢": "俟", "昡": "眩",
            # OpenCC's rare simplified forms that most fonts lack; editions keep the traditional form or the common one
            "𫄥": "纚", "𬙋": "纕", "𫄬": "绁", "𫉁": "薆"}
HAN = re.compile(r"[㐀-鿿\U00020000-\U0003ffff]")


def strip_templates(s):
    out, i, depth = [], 0, 0
    while i < len(s):
        if s.startswith("{{", i):
            depth, i = depth + 1, i + 2
            continue
        if s.startswith("}}", i) and depth:
            depth, i = depth - 1, i + 2
            continue
        if depth == 0:
            out.append(s[i])
        i += 1
    return "".join(out)


os.makedirs(SRC_DIR, exist_ok=True)
cache = os.path.join(SRC_DIR, "buzhu_juan1.wikitext")
if not os.path.exists(cache):
    print("downloading", PAGE, "from Chinese Wikisource")
    with urllib.request.urlopen(urllib.request.Request(URL, headers=UA), timeout=120) as r:
        open(cache, "wb").write(r.read())
raw = open(cache, encoding="utf-8").read()

s = re.sub(r"<ref[^>]*/>", "", raw)
s = re.sub(r"<ref[^>]*>.*?</ref>", "", s, flags=re.S)
s = re.sub(r"-\{(?:[^{}]*?zh-hans:([^;{}]*))[^{}]*\}-", lambda m: m.group(1), s)
s = re.sub(r"-\{([^{}]*)\}-", r"\1", s)
s = strip_templates(s)                                   # the commentary is in {{*|...}} templates
s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)
body = "".join(l.strip(" 　:") for l in s.split("\n") if "兮" in l).replace("<p>", "")
src = opencc.OpenCC("t2s").convert(body)
for a, b in VARIANTS.items():
    src = src.replace(a, b)
src = src.replace("《", "").replace("》", "")

film = open(os.path.join(ROOT, "text", "lisao.txt"), encoding="utf-8").read()
film_flat = "".join(l.strip() for l in film.split("\n"))

a, b = HAN.findall(src), HAN.findall(film_flat)
problems = []
for k in range(max(len(a), len(b))):
    if k >= len(a) or k >= len(b) or a[k] != b[k]:
        ctx = "".join(b[max(0, k - 6):k])
        problems.append(f"character {k + 1}: source '{''.join(a[k:k + 6])}' vs film '{''.join(b[k:k + 6])}' (after '{ctx}')")
        break
p_src = [c for c in src if not HAN.match(c) and not c.isspace()]
p_film = [c for c in film_flat if not HAN.match(c) and not c.isspace()]
if p_src != p_film:
    k = next((i for i in range(min(len(p_src), len(p_film))) if p_src[i] != p_film[i]), min(len(p_src), len(p_film)))
    problems.append(f"punctuation mark {k + 1} differs: source '{''.join(p_src[k:k + 5])}' vs film '{''.join(p_film[k:k + 5])}'")
for n, line in enumerate(l for l in film.split("\n") if l.strip()):
    if not re.search(r"[。？；：！]$", line):
        problems.append(f"line {n + 1} does not end at a sentence end: {line}")

print(f"source: 《楚辞补注》卷第一 (Wikisource), {len(a)} characters; film text: {len(b)} characters, "
      f"{sum(1 for l in film.split(chr(10)) if l.strip())} lines, {len([p for p in film.split(chr(10) * 2) if p.strip()])} chapters")
if problems:
    print("PROBLEMS:\n  " + "\n  ".join(problems))
    sys.exit(1)
print("text OK: text/lisao.txt reproduces the 补注 text character for character")
