"""Writes script.md: everything the film says, in order, with the modern rendering shown under each line of the poem.

    python tools/script_md.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
script = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
out = ["# 离骚 · 全片文稿", "",
       "影片的全部旁白与诵读，按出现顺序排列。导读与尾声为本片所写的普通话旁白；《离骚》全文按洪兴祖《楚辞补注》诵读，",
       "每句下为屏幕上显示的白话译文。英文简介见 [README.md](README.md)。", ""]
for sc in script["scenes"]:
    ch = sc.get("chapter")
    if sc["kind"] == "card":
        out += ["## 片名 · 离骚", "", "（无旁白）", ""]
        continue
    if ch:
        head = ("离骚全文 · " if sc["kind"] == "poem" else "导读 · ") + (f"{ch['num']} · " if ch["num"] else "") + ch["title"]
        out += [f"## {head}", ""]
    elif sc["id"] == "open":
        out += ["## 开篇", ""]
    elif sc["id"] == "coda":
        out += ["## 结语", ""]
    elif sc["id"] == "end":
        out += ["## 片尾", ""]
    for ln in sc["lines"]:
        z = ln["zh"].replace("|", "")
        if sc["kind"] in ("poem", "quote"):
            out += [f"> **{z}**  ", f"> {ln['tr']}", ""] if ln.get("tr") else [f"> **{z}**", ""]
        else:
            out += [z, ""]
open(os.path.join(ROOT, "script.md"), "w", encoding="utf-8").write("\n".join(out).rstrip() + "\n")
print("script.md written")
