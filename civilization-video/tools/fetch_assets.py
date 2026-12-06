"""Download and prepare every picture, map and data series the film uses (catalogue: data/assets.json).

    python tools/fetch_assets.py          download (cached in build/src) + prepare
    python tools/fetch_assets.py --prep   prepare only

Writes
  build/src/<id>.<ext>       downloads, never fetched twice
  build/img/<id>.jpg         pictures (long side at most 2400 px)
  build/img/bluemarble.jpg   NASA Blue Marble, equirectangular 4096 x 2048 (the globe by day)
  build/img/nightlights.jpg  NASA Black Marble 2016, equirectangular 4096 x 2048 (the globe at night)
  build/img/terrain.jpg      the Blue Marble re-projected to Equal Earth and toned to warm sepia (the map)
  build/geo.js               Natural Earth 1:50m land and rivers, projected to Equal Earth
  build/data.js              NOAA Mauna Loa monthly CO2
  build/assets.js            sizes, captions and credits of the pictures, for the page
  data/credits.json, CREDITS.md   author, licence and source of every picture (from Wikimedia Commons)
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
SRC, IMG = os.path.join(BUILD, "src"), os.path.join(BUILD, "img")
UA = "CivilizationFilmBuilder/1.0 (offline educational video render)"
API = "https://commons.wikimedia.org/w/api.php"
MAIN = 2400
for d in (SRC, IMG):
    os.makedirs(d, exist_ok=True)

with open(os.path.join(ROOT, "data", "assets.json"), encoding="utf-8") as f:
    CAT = json.load(f)


def http(url, binary=False):
    for a in range(8):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
            print(f"  HTTP {e.code}, waiting {15 * (a + 1)}s")
            time.sleep(15 * (a + 1))
        except (urllib.error.URLError, TimeoutError) as e:
            print(f"  {e}, retrying")
            time.sleep(10 * (a + 1))
    raise SystemExit("giving up on " + url)


def strip_html(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def cached(name):
    return next((os.path.join(SRC, f) for f in os.listdir(SRC) if os.path.splitext(f)[0] == name), None)


# ------------------------------------------------------------------ 1. downloads
cred_path = os.path.join(ROOT, "data", "credits.json")
credits = json.load(open(cred_path, encoding="utf-8")) if os.path.exists(cred_path) else {}
online = "--prep" not in sys.argv
if online:
    for item in CAT["images"] + CAT["textures"]:
        have = cached(item["id"])
        if have and credits.get(item["id"], {}).get("file") == item["file"]:
            continue
        if have:
            os.remove(have)
        q = {"action": "query", "format": "json", "titles": "File:" + item["file"], "prop": "imageinfo",
             "iiprop": "url|size|extmetadata", "iiextmetadatafilter": "Artist|LicenseShortName|LicenseUrl|Credit"}
        if item.get("dl"):
            q["iiurlwidth"] = item["dl"]
        page = next(iter(http(API + "?" + urllib.parse.urlencode(q))["query"]["pages"].values()))
        if "imageinfo" not in page:
            raise SystemExit(f"{item['id']}: no such file on Commons: {item['file']}")
        ii = page["imageinfo"][0]
        md = ii.get("extmetadata", {})
        url = ii.get("thumburl") or ii["url"]
        ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".jpg"
        print(f"{item['id']}: {ii['width']}x{ii['height']} -> {url[-70:]}")
        with open(os.path.join(SRC, item["id"] + ext), "wb") as f:
            f.write(http(url, binary=True))
        credits[item["id"]] = {
            "file": item["file"], "page": ii["descriptionurl"],
            "author": strip_html(md.get("Artist", {}).get("value", "")),
            "license": strip_html(md.get("LicenseShortName", {}).get("value", "")),
            "license_url": md.get("LicenseUrl", {}).get("value", ""),
            "credit": strip_html(md.get("Credit", {}).get("value", "")),
            "original_size": [ii["width"], ii["height"]],
        }
        with open(cred_path, "w", encoding="utf-8") as f:
            json.dump(credits, f, ensure_ascii=False, indent=1)
        time.sleep(2)
    for key in ("land", "rivers", "co2"):
        url = CAT["data"][key]
        dst = os.path.join(SRC, key + os.path.splitext(urllib.parse.urlparse(url).path)[1])
        if not os.path.exists(dst):
            print(f"{key}: {url}")
            with open(dst, "wb") as f:
                f.write(http(url, binary=True))


def credit_line(item, c):
    if item.get("credit"):
        return item["credit"]
    lic = c["license"]
    if re.search(r"public domain|^pd", lic, re.I):
        return "Wikimedia Commons · Public domain"
    if "CC0" in lic:
        return "Wikimedia Commons · CC0"
    who = re.sub(r"\s*\(talk\)|\s*\(.*?contribs.*?\)|\s*from .*$", "", c["author"] or "unknown")[:60]
    return f"Photo: {who} · {lic} · Wikimedia Commons"


# ------------------------------------------------------------------ 2. Equal Earth projection (Šavrič, Patterson & Jenny 2018)
A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
M = np.sqrt(3) / 2


def ee_forward(lon, lat):
    lam, phi = np.radians(lon), np.radians(lat)
    th = np.arcsin(M * np.sin(phi))
    t2 = th * th; t6 = t2 * t2 * t2
    x = 2 * np.sqrt(3) * lam * np.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1))
    y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    return x, y


def ee_inverse(x, y):
    th = y.copy()
    for _ in range(12):
        t2 = th * th; t6 = t2 * t2 * t2
        f = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)) - y
        fp = A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)
        th = th - f / fp
    t2 = th * th; t6 = t2 * t2 * t2
    lam = M * x * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)) / np.cos(th)
    phi = np.arcsin(np.clip(2 * np.sin(th) / np.sqrt(3), -1, 1))
    return np.degrees(lam), np.degrees(phi)


XMAX, YMAX = ee_forward(np.array(180.0), np.array(0.0))[0], ee_forward(np.array(0.0), np.array(90.0))[1]

# ------------------------------------------------------------------ 3. pictures
ASSETS = {"images": {}, "textures": {}, "proj": {"xmax": float(XMAX), "ymax": float(YMAX)}}
for item in CAT["images"]:
    im = Image.open(cached(item["id"]))
    if im.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", im.size, (0, 0, 0))
        im = im.convert("RGBA"); bg.paste(im, mask=im.split()[3]); im = bg
    im = im.convert("RGB")
    s = min(1.0, MAIN / max(im.size))
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(os.path.join(IMG, item["id"] + ".jpg"), quality=92)
    ASSETS["images"][item["id"]] = {"src": f"../build/img/{item['id']}.jpg", "w": im.width, "h": im.height,
                                    "title": item["title"], "date": item["date"], "place": item["place"],
                                    "credit": credit_line(item, credits[item["id"]])}
    print(f"{item['id']:10s} {im.width}x{im.height}  {credits[item['id']]['license']}")

for item in CAT["textures"]:
    im = Image.open(cached(item["id"])).convert("RGB")
    im = im.resize((4096, 2048), Image.LANCZOS if item["id"] == "bluemarble" else Image.BOX)
    if item["id"] == "nightlights":       # keep small towns visible after the downscale; deepen the black
        a = np.asarray(im).astype(np.float32) / 255
        lum = a.max(axis=2, keepdims=True)
        a = np.clip((a - 0.06) / 0.94, 0, 1) ** 1.1 * (1 + 1.6 * np.clip(lum * 3, 0, 1))
        im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    im.save(os.path.join(IMG, item["id"] + ".jpg"), quality=93)
    ASSETS["textures"][item["id"]] = {"src": f"../build/img/{item['id']}.jpg", "credit": item["credit"]}

# ------------------------------------------------------------------ 4. vector map (Natural Earth 1:50m), projected
with open(os.path.join(SRC, "land.geojson"), encoding="utf-8") as f:
    land = json.load(f)
with open(os.path.join(SRC, "rivers.geojson"), encoding="utf-8") as f:
    rivers = json.load(f)


def rings(geom):
    if geom["type"] == "Polygon":
        return geom["coordinates"]
    if geom["type"] == "MultiPolygon":
        return [r for poly in geom["coordinates"] for r in poly]
    return []


def lines(geom):
    if geom["type"] == "LineString":
        return [geom["coordinates"]]
    if geom["type"] == "MultiLineString":
        return geom["coordinates"]
    return []


def proj_flat(coords):
    a = np.asarray(coords, dtype=np.float64)[:, :2]
    x, y = ee_forward(a[:, 0], a[:, 1])
    return [round(float(v), 4) for pair in zip(x, y) for v in pair]


LAND = [proj_flat(r) for feat in land["features"] for r in rings(feat["geometry"]) if len(r) >= 4]
WANT = {"Nile": "nile", "Tigris": "tigris", "Euphrates": "euphrates", "Indus": "indus", "Huang": "yellow", "Yangtze": "yangtze",
        "Chang Jiang": "yangtze", "Huang He": "yellow", "Ganges": "ganges", "Danube": "danube", "Niger": "niger", "Amazon": "amazon",
        "Mississippi": "mississippi", "Volga": "volga", "Congo": "congo", "Rhine": "rhine", "Mekong": "mekong"}
RIV = {"all": [], "named": {}}
for feat in rivers["features"]:
    p = feat.get("properties", {})
    if p.get("featurecla", "").startswith("Lake"):
        continue
    name = p.get("name_en") or p.get("name") or ""
    for ln in lines(feat["geometry"]):
        if len(ln) < 2:
            continue
        flat = proj_flat(ln)
        RIV["all"].append(flat)
        for k, v in WANT.items():
            if name == k or name.startswith(k + " ") or name.endswith(" " + k):
                RIV["named"].setdefault(v, []).append(flat)
print("rivers found:", sorted(RIV["named"]))
with open(os.path.join(BUILD, "geo.js"), "w", encoding="utf-8") as f:
    f.write("window.GEO = " + json.dumps({"land": LAND, "rivers": RIV}, separators=(",", ":")) + ";\n")
print(f"geo.js: {len(LAND)} land rings, {sum(len(r) // 2 for r in LAND)} points, {len(RIV['all'])} river lines")

# ------------------------------------------------------------------ 5. the map's terrain: Blue Marble -> Equal Earth, warm sepia
TW = 6144
TH = round(TW * YMAX / XMAX)
xs = (np.arange(TW) + 0.5) / TW * 2 * XMAX - XMAX
ys = YMAX - (np.arange(TH) + 0.5) / TH * 2 * YMAX
X, Y = np.meshgrid(xs, ys)
lon, lat = ee_inverse(X, Y)
inside = np.abs(lon) <= 180.0001
bm = np.asarray(Image.open(cached("bluemarble")).convert("RGB")).astype(np.float32) / 255
bh, bw = bm.shape[:2]
u = np.clip((lon + 180) / 360 * bw - 0.5, 0, bw - 1.001)
v = np.clip((90 - lat) / 180 * bh - 0.5, 0, bh - 1.001)
i0, j0 = v.astype(np.int32), u.astype(np.int32)
fv, fu = (v - i0)[..., None], (u - j0)[..., None]
src = (bm[i0, j0] * (1 - fu) * (1 - fv) + bm[i0, j0 + 1] * fu * (1 - fv) + bm[i0 + 1, j0] * (1 - fu) * fv + bm[i0 + 1, j0 + 1] * fu * fv)
del bm
# land mask from the Natural Earth polygons, drawn at the raster's resolution (2x supersampled)
mask = Image.new("L", (TW * 2, TH * 2), 0)
dr = ImageDraw.Draw(mask)
for r in LAND:
    pts = [((r[k] + XMAX) / (2 * XMAX) * TW * 2, (YMAX - r[k + 1]) / (2 * YMAX) * TH * 2) for k in range(0, len(r), 2)]
    dr.polygon(pts, fill=255)
mask = np.asarray(mask.resize((TW, TH), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)[..., None] / 255
lum = (0.3 * src[..., 0] + 0.55 * src[..., 1] + 0.15 * src[..., 2])[..., None]
green = np.clip((src[..., 1] - src[..., 0]) * 3.0, 0, 1)[..., None]           # forests read darker, deserts lighter
ice = np.clip((src.min(axis=2) - 0.55) * 3.0, 0, 1)[..., None]
k = np.clip(1 - np.exp(-np.maximum(lum - green * 0.08, 0) * 2.3), 0, 1)       # soft shoulder: deserts keep their texture
dark, mid, light = np.array([0.105, 0.078, 0.052]), np.array([0.33, 0.25, 0.16]), np.array([0.66, 0.55, 0.38])
landc = np.where(k < 0.5, dark + (mid - dark) * (k / 0.5), mid + (light - mid) * ((k - 0.5) / 0.5))
landc = landc * (1 - ice * 0.35) + np.array([0.80, 0.78, 0.72]) * ice * 0.35
yy = (np.arange(TH) / TH)[:, None, None]
ocean = np.array([0.052, 0.046, 0.04]) + np.array([0.012, 0.012, 0.012]) * np.cos((yy - 0.5) * np.pi)
out = landc * mask + ocean * (1 - mask)
out = np.where(inside[..., None], out, 0.0)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(os.path.join(IMG, "terrain.jpg"), quality=90)
ASSETS["terrain"] = {"src": "../build/img/terrain.jpg", "w": TW, "h": TH}
print(f"terrain.jpg {TW}x{TH}")

# ------------------------------------------------------------------ 6. data: Mauna Loa CO2
rows = []
with open(os.path.join(SRC, "co2.csv"), encoding="utf-8") as f:
    for line in f:
        if line.startswith("#") or not line.strip() or line.startswith("year"):
            continue
        p = line.strip().split(",")
        try:
            y, ppm = float(p[2]), float(p[3])
        except (ValueError, IndexError):
            continue
        if ppm > 0:
            rows.append([round(y, 3), ppm])
with open(os.path.join(BUILD, "data.js"), "w", encoding="utf-8") as f:
    f.write("window.DATA = " + json.dumps({"co2": rows}, separators=(",", ":")) + ";\n")
print(f"co2: {len(rows)} months, {rows[0]} .. {rows[-1]}")

with open(os.path.join(BUILD, "assets.js"), "w", encoding="utf-8") as f:
    f.write("window.ASSETS = " + json.dumps(ASSETS, ensure_ascii=False) + ";\n")

# ------------------------------------------------------------------ 7. credits
out = ["# Picture and data credits", "",
       "The pictures below come from Wikimedia Commons. Each is credited on screen while it is shown, and the authors of the",
       "Creative Commons photographs are also named on the end card.", "",
       "| Picture | Image author | Licence | Source |", "|---|---|---|---|"]
for item in CAT["images"] + CAT["textures"]:
    c = credits[item["id"]]
    lic = f"[{c['license']}]({c['license_url']})" if c["license_url"] else c["license"]
    name = item["title"]["en"] if "title" in item else item["credit"].split(" · ")[0]
    author = (c["author"] or "—").replace("|", "/")[:90]
    out.append(f"| {name} | {author} | {lic} | [Commons]({c['page']}) |")
out += ["", "## Data", "",
        "* Coastlines and rivers: [Natural Earth](https://www.naturalearthdata.com/) 1:50m (public domain).",
        "* Atmospheric CO₂: NOAA Global Monitoring Laboratory, Mauna Loa monthly means (Dr. Xin Lan, NOAA/GML, and Dr. Ralph Keeling, Scripps).",
        "* Other figures are cited in the accuracy notes of README.md."]
with open(os.path.join(ROOT, "CREDITS.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(out) + "\n")
print("build/assets.js, build/geo.js, build/data.js, CREDITS.md written")
