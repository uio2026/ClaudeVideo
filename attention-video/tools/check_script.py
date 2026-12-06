"""Check script.json before it is narrated (tools/tts.py runs this first and stops if it fails).

    python tools/check_script.py [path]   -> 'script ok: N words, M lines', or exit 1 listing every problem

Checks the narrator (pinned to a male voice for this film), the scene order and chapters, bilingual
chunks, length, the closing sentences, spoken forms for symbols, that every number in the narration is a
checked fact (tools/facts.json), and a few wrong renderings and claims.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Uio asked for a male narrator for this film and that it never change on a rebuild: an exception to
# the house default (a female voice) for this film only.
VOICE = "en-US-AndrewMultilingualNeural"
SCENES = ["opening", "problem", "tokens", "attention", "heads", "layer", "order", "decoder", "training", "why", "results", "after", "end"]
CLOSING = ["This video was created by Uio and Claude.", "If you enjoyed it, please consider subscribing."]
WORDS = (3100, 3500)
SYMBOL = re.compile(r"[ᵀ√×αβεϵπ∞≈·^_⁰-ₜᴬ-ᵪ]")
NUMBER = re.compile(r"(?<![\w.])\d[\d,]*(?:\.\d+)?")
ZH_BANNED = ["变压器", "变换器", "转换器", "自我注意", "令牌", "遮罩", "层标准化", "集束搜索", "热身"]
EN_BANNED = re.compile(r"invent\w* (the )?attention|41\.0", re.I)


def allowed_numbers():
    f = json.load(open(os.path.join(ROOT, "tools", "facts.json"), encoding="utf-8"))
    vals = [x["value"] for k in ("paper", "computed", "outside") for x in f[k]] + f["free"]
    return {v.replace(",", "") for v in vals if v}


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "script.json")
    if not os.path.exists(path):
        print(f"FAIL {path} is missing"); sys.exit(1)
    s = json.load(open(path, encoding="utf-8"))
    probs = []
    if s.get("voice") != VOICE:
        probs.append(f"voice is {s.get('voice')!r}: the narrator is pinned to Andrew (male), {VOICE}, at Uio's request; do not change it")
    ids = [sc["id"] for sc in s["scenes"]]
    if ids != SCENES:
        probs.append(f"scene ids {ids} != {SCENES}")
    nums = allowed_numbers()
    words, lines = 0, 0
    for sc in s["scenes"]:
        has_ch = bool(sc.get("chapter"))
        if has_ch != (sc["id"] not in ("opening", "end")):
            probs.append(f"{sc['id']}: chapter {'missing' if not has_ch else 'not expected'}")
        for i, l in enumerate(sc["lines"]):
            where = f"{sc['id']}:{i}"
            lines += 1
            if not l.get("en") or not l.get("zh"):
                probs.append(f"{where}: missing en or zh"); continue
            n = len(l["en"].split("|"))
            if len(l["zh"].split("|")) != n or len(l.get("say", l["en"]).split("|")) != n:
                probs.append(f"{where}: chunk counts differ")
            words += len(l["en"].replace("|", " ").split())
            if SYMBOL.search(l["en"]) and "say" not in l:
                probs.append(f"{where}: '{SYMBOL.search(l['en']).group(0)}' needs a spoken form in 'say'")
            for m in NUMBER.findall(l["en"]):
                v = m.rstrip(",").replace(",", "")
                if v not in nums:
                    probs.append(f"{where}: the number {m.rstrip(',')} is not a checked fact (tools/facts.json)")
            for b in ZH_BANNED:
                if b in l["zh"]:
                    probs.append(f"{where}: Chinese uses '{b}'")
            for m in EN_BANNED.finditer(l["en"]):
                why = "the English-French BLEU is 41.8 (Table 2 and the abstract)" if "41" in m.group(0) else "attention predates this paper (Bahdanau et al., 2014)"
                probs.append(f"{where}: '{m.group(0)}': {why}")
    end = [l["en"] for l in s["scenes"][-1]["lines"]] if s["scenes"] else []
    if end != CLOSING:
        probs.append(f"end scene must be exactly {CLOSING}, is {end}")
    if not WORDS[0] <= words <= WORDS[1]:
        probs.append(f"{words} English words, want {WORDS[0]:,}-{WORDS[1]:,}")
    if probs:
        print("FAIL\n  " + "\n  ".join(probs)); sys.exit(1)
    print(f"script ok: {words} words, {lines} lines")


if __name__ == "__main__":
    main()
