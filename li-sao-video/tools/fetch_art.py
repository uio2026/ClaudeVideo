"""Download the pictures in art/catalog.json from Wikimedia Commons, check their licences and prepare them.

    python tools/fetch_art.py            download (cached in build/art_src) + check + prepare
    python tools/fetch_art.py --prep     prepare only (after editing a crop)

Writes
  build/art_src/<id>.<ext>     the downloaded file (never fetched twice)
  build/art/<id>.jpg           the picture the film uses (cropped, at most MAX px on its long side)
  art/credits.json             author, licence and source page of every picture, from Commons
  web/art.js                   sizes, wall labels and on-screen credits for the page
  CREDITS.md                   the credits as a table

Fails if a picture is not public domain, CC0, CC BY or CC BY-SA, or has no author to credit.
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "build", "art_src")
DST = os.path.join(ROOT, "build", "art")
API = "https://commons.wikimedia.org/w/api.php"
UA = "LiSaoFilmBuilder/1.0 (educational video render; python-urllib)"
MAX = 3600          # long side of a prepared picture
WIDE_H = 1400       # height of very wide pictures (handscroll sections)
OK_LICENCE = re.compile(r"public domain|^pd|cc0|cc[ -]by(-sa)?[ -]\d", re.I)
for d in (SRC, DST):
    os.makedirs(d, exist_ok=True)


def get(url, binary=False):
    for a in range(10):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=300) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
            wait = 30 * (a + 1)
            print(f"  HTTP {e.code}, waiting {wait}s")
            time.sleep(wait)
    raise SystemExit("giving up on " + url)


def strip_html(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


works = json.load(open(os.path.join(ROOT, "art", "catalog.json"), encoding="utf-8"))["works"]
cred_path = os.path.join(ROOT, "art", "credits.json")
credits = json.load(open(cred_path, encoding="utf-8")) if os.path.exists(cred_path) else {}


def save_credits():
    with open(cred_path, "w", encoding="utf-8") as f:
        json.dump(credits, f, ensure_ascii=False, indent=1)


if "--prep" not in sys.argv:
    for w in works:
        have = [f for f in os.listdir(SRC) if os.path.splitext(f)[0] == w["id"]]
        if have and credits.get(w["id"], {}).get("file") == w["file"]:
            continue
        for f in have:
            os.remove(os.path.join(SRC, f))
        q = {"action": "query", "format": "json", "titles": "File:" + w["file"], "prop": "imageinfo",
             "iiprop": "url|size|extmetadata|user", "iiurlwidth": 3200,
             "iiextmetadatafilter": "Artist|LicenseShortName|LicenseUrl|Credit|DateTimeOriginal|ImageDescription"}
        page = next(iter(get(API + "?" + urllib.parse.urlencode(q))["query"]["pages"].values()))
        if "imageinfo" not in page:
            raise SystemExit(f"{w['id']}: no such file on Commons: {w['file']}")
        ii = page["imageinfo"][0]
        md = ii.get("extmetadata", {})
        url = ii["url"] if w.get("full") else (ii.get("thumburl") or ii["url"])
        ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".jpg"
        print(f"{w['id']}: {ii['width']}x{ii['height']} -> ...{url[-50:]}")
        with open(os.path.join(SRC, w["id"] + ext), "wb") as f:
            f.write(get(url, binary=True))
        val = lambda k: strip_html(md.get(k, {}).get("value", ""))
        credits[w["id"]] = {
            "file": w["file"], "page": ii["descriptionurl"], "author": val("Artist"), "uploader": ii.get("user", ""),
            "license": val("LicenseShortName"), "license_url": md.get("LicenseUrl", {}).get("value", ""),
            "credit": val("Credit"), "date": val("DateTimeOriginal"), "description": val("ImageDescription")[:300],
            "original_size": [ii["width"], ii["height"]],
        }
        save_credits()
        time.sleep(6)   # upload.wikimedia.org rate-limits fast downloads


def is_free(lic):
    return bool(re.search(r"public domain|^pd|cc0", lic, re.I))


def who(w, c):
    """The person a CC licence asks us to name: the photographer, not the maker of the object photographed."""
    a = w.get("attribution") or c["author"] or c["credit"] or c["uploader"]
    a = re.sub(r"\s*\(talk\)|\s*\(.*?contribs.*?\)", "", a)
    return a[:60]


def credit_line(w, c):
    if is_free(c["license"]):
        return "Wikimedia Commons · " + ("CC0" if "CC0" in c["license"] else "公有领域")
    return f"摄影/图像：{who(w, c)} · {c['license']} · Wikimedia Commons"


# ------------------------------------------------------------------ check
bad = []
for w in works:
    c = credits.get(w["id"])
    if not c:
        bad.append(f"{w['id']}: not downloaded")
    elif not OK_LICENCE.search(c["license"]):
        bad.append(f"{w['id']}: licence '{c['license']}' is not public domain, CC0, CC BY or CC BY-SA")
    elif not is_free(c["license"]) and not who(w, c):
        bad.append(f"{w['id']}: CC licence but no author to credit")
if bad:
    raise SystemExit("picture check failed:\n  " + "\n  ".join(bad))

# ------------------------------------------------------------------ prepare
ART = {}
for w in works:
    src = next(os.path.join(SRC, f) for f in os.listdir(SRC) if os.path.splitext(f)[0] == w["id"])
    im = Image.open(src).convert("RGB")
    if w.get("crop"):
        x0, y0, x1, y1 = w["crop"]
        W, H = im.size
        im = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
    W, H = im.size
    s = WIDE_H / H if W > 3 * H else MAX / max(W, H)
    if s < 1:
        im = im.resize((round(W * s), round(H * s)), Image.LANCZOS)
    im.save(os.path.join(DST, w["id"] + ".jpg"), quality=92)
    c = credits[w["id"]]
    ART[w["id"]] = {"src": f"../build/art/{w['id']}.jpg", "w": im.size[0], "h": im.size[1],
                    "label": w["label"], "where": w.get("where", ""), "credit": credit_line(w, c),
                    "cc": not is_free(c["license"]), "who": who(w, c) if not is_free(c["license"]) else ""}
    print(f"{w['id']:13s} {W}x{H} -> {im.size[0]}x{im.size[1]}  {c['license']}")

with open(os.path.join(ROOT, "web", "art.js"), "w", encoding="utf-8") as f:
    f.write("window.ART = " + json.dumps(ART, ensure_ascii=False) + ";\n")

rows = ["# 图片与来源 · Credits", "",
        "Most of what is on screen is drawn by the code in `web/film.js`. The ten pictures below come from Wikimedia Commons "
        "and are in the public domain or under a free licence. In the film each picture's label and credit is shown while it is on screen.", "",
        "| 图 · Work | Image author | Licence | Source |", "|---|---|---|---|"]
for w in works:
    c = credits[w["id"]]
    lic = f"[{c['license']}]({c['license_url']})" if c["license_url"] else c["license"]
    author = (w.get("attribution") or c["author"] or c["credit"] or c["uploader"] or "—").replace("|", "/")[:90]
    rows.append(f"| {w['label']} | {author} | {lic} | [Commons]({c['page']}) |")
rows += ["", "## Text, fonts, voice and music", "",
         "* 《离骚》 follows 洪兴祖《楚辞补注》卷第一 as transcribed in Chinese Wikisource, "
         "[楚辭補註/卷第一](https://zh.wikisource.org/wiki/楚辭補註/卷第一) (public domain), in simplified characters; "
         "`tools/verify_text.py` checks it character by character (see `text/README.md`).",
         "* The narration, the chapter titles and the modern Chinese rendering of the poem were written for this film. "
         "Quotations in the narration are from 《史记·屈原贾生列传》, 王逸《楚辞章句》, 班固《离骚序》, 黄伯思《校定楚辞序》 and 《渔父》.",
         "* Fonts: [LXGW WenKai GB 霞鹜文楷 GB](https://github.com/lxgw/LxgwWenkaiGB) (web package "
         "[lxgw-wenkai-gb-web](https://www.npmjs.com/package/lxgw-wenkai-gb-web)), [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) "
         "and [Zhi Mang Xing 志莽行书](https://fonts.google.com/specimen/Zhi+Mang+Xing), all under the SIL Open Font License 1.1.",
         "* Narration: Microsoft neural voice `zh-CN-YunjianNeural`, through [edge-tts](https://github.com/rany2/edge-tts).",
         "* Music: synthesized in Python for this film (`tools/music.py`)."]
with open(os.path.join(ROOT, "CREDITS.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(rows) + "\n")
print(f"{len(works)} pictures checked and prepared; web/art.js, CREDITS.md written")
