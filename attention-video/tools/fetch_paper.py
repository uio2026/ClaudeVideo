"""Get the paper, check it is the right one, and render the figures and tables the film shows.

    python tools/fetch_paper.py              use ../papers/attention_is_all_you_need.pdf if present,
                                             else the cached build/paper copy, else download from arXiv
    python tools/fetch_paper.py --pdf FILE   use FILE instead

Writes
  build/paper/attention_is_all_you_need_v7.pdf   the paper (never committed: it is not ours to redistribute)
  build/paper/paper.txt                          its text, one '===== page N' section per page (for tools/verify.py)
  build/paper/<id>.png                           Figures 1-5 and Tables 1-4
  web/paper.js                                   sizes and on-screen credits of those pictures

Page 1 of the paper: "Provided proper attribution is provided, Google hereby grants permission to reproduce
the tables and figures in this paper solely for use in journalistic or scholarly works." So the film shows
only figures and tables, each with its credit on screen.
"""
import json, os, shutil, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "build", "paper")
PDF = os.path.join(OUT, "attention_is_all_you_need_v7.pdf")
LOCAL = os.path.join(os.path.dirname(ROOT), "papers", "attention_is_all_you_need.pdf")
URL = "https://arxiv.org/pdf/1706.03762v7"
UA = "AttentionFilmBuilder/1.0 (offline educational video render)"
PAGES, VERSION, TITLE = 15, "1706.03762v7", "Attention Is All You Need"
WIDE = ("table1", "table2", "table3", "table4", "fig3", "fig4", "fig5")   # rendered from vector: >= 2000 px wide
IDS = ("fig1", "fig2a", "fig2b") + WIDE


def fail(msg):
    print("FAIL", msg)
    sys.exit(1)


def check_pdf(path):
    """Exit unless path is the 15-page v7 of the paper. Returns the open document."""
    import pymupdf
    with open(path, "rb") as f:
        if f.read(5) != b"%PDF-":
            fail(f"not a PDF: {path}")
    doc = pymupdf.open(path)
    if doc.page_count != PAGES:
        fail(f"expected {PAGES} pages (arXiv {VERSION}), got {doc.page_count}: {path}")
    first = doc[0].get_text()
    for want in (TITLE, VERSION):
        if want not in first:
            fail(f"page 1 does not contain '{want}' (expected arXiv {VERSION}): {path}")
    return doc


def source(argv):
    if "--pdf" in argv:
        return argv[argv.index("--pdf") + 1], False
    if os.path.exists(LOCAL):
        return LOCAL, False
    if os.path.exists(PDF):
        return PDF, False
    print("downloading", URL)
    req = urllib.request.Request(URL, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    tmp = PDF + ".part"
    with open(tmp, "wb") as f:
        f.write(data)
    return tmp, True


# id -> (page, top, bottom). top/bottom: ('above', phrase) = just above that phrase, ('below', phrase) = just
# below its last occurrence, or a number in PDF points. Tables run from their caption to the next paragraph;
# the attention figures run from their drawings to the end of their caption.
CROPS = {
    "table1": (6, ("above", "Table 1:"), ("above", "3.5")),
    "table2": (8, ("above", "Table 2:"), ("above", "Residual Dropout")),
    "table3": (9, ("above", "Table 3:"), ("above", "development set, newstest2013. We used")),
    "table4": (10, ("above", "Table 4:"), ("above", "increased the maximum output length")),
    "fig3": (13, ("below", "Attention Visualizations"), ("below", "Best viewed in color.")),
    "fig4": (14, 60, ("below", "very sharp for this word.")),
    "fig5": (15, 60, ("below", "learned to perform different tasks.")),
}
EMBEDDED = {"fig1": (3, 0), "fig2a": (4, 0), "fig2b": (4, 1)}    # id -> (page, index of the image on the page)
DPI = 400
FIG = {"fig1": ("Figure 1", "图 1"), "fig2a": ("Figure 2 (left)", "图 2（左）"), "fig2b": ("Figure 2 (right)", "图 2（右）"),
       "fig3": ("Figure 3", "图 3"), "fig4": ("Figure 4", "图 4"), "fig5": ("Figure 5", "图 5"),
       "table1": ("Table 1", "表 1"), "table2": ("Table 2", "表 2"), "table3": ("Table 3", "表 3"), "table4": ("Table 4", "表 4")}


def edge(page, spec):
    if isinstance(spec, (int, float)):
        return spec
    side, phrase = spec
    hits = page.search_for(phrase)
    if not hits:
        fail(f"page {page.number + 1}: cannot find '{phrase}'")
    return hits[0].y0 - 3 if side == "above" else hits[-1].y1 + 3


def trim(im, pad=28):
    """Cut the white margins, leaving a small even border."""
    import numpy as np
    from PIL import Image
    a = np.asarray(im.convert("L"))
    ys, xs = np.nonzero(a < 245)
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, a.shape[1]), min(ys.max() + pad + 1, a.shape[0]))
    return im.crop(box)


def on_white(im):
    from PIL import Image
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(bg, im)
    return im.convert("RGB")


def render(doc):
    import io
    import pymupdf
    from PIL import Image
    sizes = {}
    for i, (pn, k) in EMBEDDED.items():
        xref = doc[pn - 1].get_images(full=True)[k][0]
        im = on_white(Image.open(io.BytesIO(doc.extract_image(xref)["image"])))
        im.save(os.path.join(OUT, i + ".png"), optimize=True)
        sizes[i] = im.size
    for i, (pn, top, bottom) in CROPS.items():
        page = doc[pn - 1]
        clip = pymupdf.Rect(100, edge(page, top), page.rect.width - 100, edge(page, bottom))
        pix = page.get_pixmap(dpi=DPI, clip=clip, alpha=False)
        im = trim(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
        im.save(os.path.join(OUT, i + ".png"), optimize=True)
        sizes[i] = im.size
    paper = {}
    for i in IDS:
        en, zh = FIG[i]
        paper[i] = {"src": f"../build/paper/{i}.png", "w": sizes[i][0], "h": sizes[i][1], "credit": {
            "en": f"{en} · Vaswani et al., “Attention Is All You Need”, NIPS 2017 · reproduced with Google's permission for scholarly use",
            "zh": f"{zh} · Vaswani 等，《Attention Is All You Need》，NIPS 2017 · 经 Google 许可用于学术用途"}}
    with open(os.path.join(ROOT, "web", "paper.js"), "w", encoding="utf-8") as f:
        f.write("window.PAPER = " + json.dumps(paper, ensure_ascii=False, indent=1) + ";\n")


def check_pngs():
    from PIL import Image
    for i in IDS:
        p = os.path.join(OUT, i + ".png")
        if not os.path.exists(p):
            fail(f"missing {os.path.relpath(p, ROOT)}")
        w, h = Image.open(p).size
        if i in WIDE and w < 2000:
            fail(f"{i}.png is only {w} px wide (want at least 2000)")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    os.makedirs(OUT, exist_ok=True)
    src, downloaded = source(sys.argv[1:])
    doc = check_pdf(src)
    if downloaded:
        doc.close()
        os.replace(src, PDF)
        src = PDF
        import pymupdf
        doc = pymupdf.open(PDF)
    elif os.path.abspath(src) != os.path.abspath(PDF):
        shutil.copyfile(src, PDF)
    with open(os.path.join(OUT, "paper.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(f"===== page {i + 1}\n" + p.get_text() for i, p in enumerate(doc)))
    render(doc)
    check_pngs()
    print(f"paper ok: {PAGES} pages, {len(IDS)} figures and tables")


if __name__ == "__main__":
    main()
