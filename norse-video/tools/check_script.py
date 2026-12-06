"""Check script.json before it is narrated.

    python tools/check_script.py   -> 'script ok: ...', or exit 1 listing every problem

Checks the scene order, bilingual chunks, length, the seeress's refrain, the closing sentences, spoken
forms for Old Norse names, the Chinese renderings of names, and a few pop-culture slips.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENES = ["opening", "void", "tree", "wisdom", "loki", "fenrir", "hammer", "baldr", "bound", "ragnarok", "rising", "epilogue", "end"]
CLOSING = ["This video was created by Uio and Claude.", "If you enjoyed it, please consider subscribing."]
REFRAIN = "Would you know more?"
NAMES = ['Óðinn', 'Odin', 'Thor', 'Loki', 'Baldr', 'Týr', 'Tyr', 'Frigg', 'Heimdall', 'Freyr', 'Freyja', 'Höðr', 'Hel', 'Fenrir',
         'Jörmungandr', 'Ymir', 'Surtr', 'Yggdrasil', 'Ragnarök', 'Ásgarðr', 'Asgard', 'Miðgarðr', 'Midgard', 'Jötunheimr', 'Mjölnir',
         'Gleipnir', 'Sleipnir', 'Níðhöggr', 'Ratatoskr', 'Mímir', 'Hermóðr', 'Sigyn', 'Víðarr', 'Þrymr', 'Gjallarhorn', 'Naglfar',
         'Huginn', 'Muninn', 'Auðumbla', 'Angrboða']
# the one Chinese rendering per name (spec, Language section), and renderings that must not appear
ZH_BANNED = {'托尔': ['索尔', '雷神索尔'], '巴德尔': ['巴尔德', '博德尔', '巴尔德尔'], '芬里尔': ['芬里厄', '芬尼尔'],
             '尤弥尔': ['伊米尔', '尤米尔'], '耶梦加得': ['约尔孟甘德', '耶梦加德'], '奥丁': ['欧丁', '沃坦'],
             '弗丽嘉': ['弗丽格', '弗里格'], '海姆达尔': ['海姆达', '海姆道尔'], '苏尔特尔': ['苏尔特尔特', '史尔特'],
             '诸神黄昏': ['拉格纳罗克']}
POP = re.compile(r"Loki[^.]*\bThor's brother|Thor's brother,? Loki|horned helmet", re.I)
NON_ASCII = re.compile(r"[^\x00-\x7f]")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    probs = []
    path = os.path.join(ROOT, "script.json")
    if not os.path.exists(path):
        print("FAIL script.json is missing"); sys.exit(1)
    s = json.load(open(path, encoding="utf-8"))
    ids = [sc["id"] for sc in s["scenes"]]
    if ids != SCENES:
        probs.append(f"scene ids {ids} != {SCENES}")
    words, refrains = 0, 0
    for sc in s["scenes"]:
        if sc["id"] not in ("opening", "end") and not sc.get("chapter"):
            probs.append(f"{sc['id']}: no chapter")
        for i, l in enumerate(sc["lines"]):
            where = f"{sc['id']}:{i}"
            if not l.get("en") or not l.get("zh"):
                probs.append(f"{where}: missing en or zh"); continue
            n = len(l["en"].split("|"))
            if len(l["zh"].split("|")) != n or len(l.get("say", l["en"]).split("|")) != n:
                probs.append(f"{where}: chunk counts differ")
            words += len(l["en"].replace("|", " ").split())
            if REFRAIN in l["en"]:
                refrains += 1
            for name in NAMES:
                if NON_ASCII.search(name) and re.search(r"(?<!\w)" + re.escape(name), l["en"]) and "say" not in l:
                    probs.append(f"{where}: '{name}' needs a spoken form in 'say'")
            for good, bad in ZH_BANNED.items():
                for b in bad:
                    if b in l["zh"].replace(good, ""):
                        probs.append(f"{where}: Chinese uses '{b}', the film writes '{good}'")
            if POP.search(l["en"]):
                probs.append(f"{where}: pop-culture slip: {POP.search(l['en']).group(0)}")
    end = [l["en"] for l in s["scenes"][-1]["lines"]] if s["scenes"] else []
    if end != CLOSING:
        probs.append(f"end scene must be exactly {CLOSING}, is {end}")
    if not 2700 <= words <= 3100:
        probs.append(f"{words} English words, want 2,700-3,100")
    if refrains > 4:
        probs.append(f"the refrain appears {refrains} times, at most 4")
    if probs:
        print("FAIL\n  " + "\n  ".join(probs)); sys.exit(1)
    print(f"script ok: {len(ids)} scenes, {words} words, refrain x{refrains}")


main()
