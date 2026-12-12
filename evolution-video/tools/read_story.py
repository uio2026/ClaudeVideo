from pathlib import Path


def read():
    root = Path(__file__).resolve().parents[1]
    scenes = []
    for row in (root / "story.txt").read_text(encoding="utf-8-sig").splitlines():
        if not row.strip():
            continue
        if row.startswith("# "):
            title = row[2:]
        elif row.startswith("@"):
            shot, age, heading, legend = row[1:].split("|")
            scene = dict(id=shot, chapter=title, pre=2.1 if not scenes else 0.80, post=0.84, lines=[])
            scenes.append(scene)
        else:
            en, zh = row.split("~")
            assert len(en.split("|")) == len(zh.split("|")), en
            scene["lines"].append(dict(en=en, zh=zh, shot=shot, tag=[age, heading, legend]))
    scenes[-1]["post"] = 3.6
    return dict(voice="en-US-AvaNeural", rate="-5%", gap=0.54, scenes=scenes)
