"""Writes translation.md: everything the film says and shows, in Chinese and English side by side.

    python tools/translation.py

The narration is given as Chinese | English. The letter is given as classical original | modern Chinese
translation (shown on screen) | English translation (written for this file; not in the film).
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
script = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
cell = lambda s: s.replace("|", "").replace("  ", " ").strip()

out = ["# 报任安书 · Letter to Ren An — script and translation", "",
       "The film is entirely in Chinese. This file gives every spoken line in Chinese and English so the script can be checked.",
       "The narration is spoken in Mandarin. The letter is read aloud in classical Chinese, and the modern Chinese translation",
       "is shown on screen under the scroll; the English column of the letter is for this file only.", "",
       "Text of the letter: 《文选》卷四十一 (as in Chinese Wikisource, 報任少卿書), in simplified characters; see `text/README.md`.", ""]
for sc in script["scenes"]:
    kind = sc["kind"]
    if "chapter" in sc:
        num = sc["chapter"]["num"]
        head = f"{num} · {sc['chapter']['title']}" if num else sc["chapter"]["title"]
        part = "Letter, part" if kind == "letter" else "Background"
        out += [f"## {head}", "", f"*{part}*", ""]
    elif kind == "quote":
        out += ["## 开篇 · Opening", ""]
    elif kind == "end":
        out += ["## 结尾 · Closing", ""]
    elif kind == "letter":
        out += [f"*(paragraph {sc['para']})*", ""]
    else:
        out += ["## 引子 · Prologue", ""]
    if kind == "letter":
        out += ["| 原文 · Original | 今译 · Modern Chinese | English |", "|---|---|---|"]
        out += [f"| {cell(l['zh'])} | {cell(l['tr'])} | {cell(l['en'])} |" for l in sc["lines"]]
    else:
        out += ["| 中文 | English |", "|---|---|"]
        out += [f"| {cell(l['zh'])} | {cell(l['en'])} |" for l in sc["lines"]]
    out.append("")
with open(os.path.join(ROOT, "translation.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("translation.md written")
