"""Compose on the GPU, with a clean cut into each museum plate."""

import argparse
import json
import os
import subprocess
import time
from pathlib import Path

import moderngl as gl
import numpy as np

from art import Image, ImageDraw, S, chart, dim, font, gold, ivory, label

os.chdir(Path(__file__).resolve().parent)
FPS = 24
timeline = json.loads(Path("build/timeline.json").read_text(encoding="utf8"))
shots = timeline["scenes"]
N = round(FPS * timeline["duration"])
credits = {
    "0.0": "Juan Cruzado Cortés  ·  CC BY 4.0",
    "2.2": "Benoit Potin  ·  CC BY-SA 4.0",
    "5.4": "Scott Fay  ·  CC BY 2.5",
    "7.0": "Ryan Schwark  ·  CC0",
    "8.1": "Verisimilus  ·  CC BY 2.5",
    "11.5": "Richard G. Clegg / dave souza  ·  CC BY-SA 3.0",
    "13.2": "Gerhard Boeggemann  ·  CC BY-SA 2.5",
    "16.3": "Oleg Bor  ·  CC BY-SA 4.0",
    "20.0": "John Gould  ·  Public domain",
    "33.0": "C. Robiller / naturlichter.de  ·  CC BY-SA 3.0",
}
chapters = list(dict.fromkeys(s["chapter"] for s in shots))


def asset(k):
    if k in credits:
        return Image.open(next(Path("assets").glob(k + ".*"))).convert("RGB")
    i = int(k[1:])
    a = Image.open("assets/plate" + str(i // 4 + 1) + ".png").convert("RGB")
    half = a.width // 2
    x, y = (i % 2) * half, (i % 4 // 2) * half
    return a.crop((x + 3, y + 3, x + half - 3, y + half - 3))


def headings(idx, kind):
    s = shots[idx]
    key = s["id"]
    img = Image.new("RGBA", (1920, 1080))
    d = ImageDraw.Draw(img)
    age, title, sub = s["lines"][0]["tag"]
    x = 106
    num = chapters.index(s["chapter"]) + 1
    for y in [52, 74, 96]:
        d.line([(106, 89), (119, 89), (146, y), (168, y)], fill=dim, width=2)
        d.ellipse((165, y - 4, 173, y + 4), fill=gold)
    label(d, 203, 76, f"{num:02}    /    " + s["chapter"].upper(), 22, dim, 1, "lm", 705)
    label(
        d,
        1810,
        76,
        ("FIG.   " + str(idx + 1).zfill(2)) if kind != 3 else "ILLUSTRATION",
        22,
        ivory,
        1,
        "rm",
        270,
        1,
    )
    rows = [""]
    size = 92 if idx != 0 else 101
    for word in title.split():
        test = (rows[-1] + " " + word).strip()
        if font(size, 0).getlength(test) > 650 and rows[-1]:
            rows.append(word)
        else:
            rows[-1] = test
    y = 474 - ((len(rows) - 1) * 48)
    label(d, x, y - 105, age, 25, gold, 1, "lm", 660)
    for r in rows:
        label(d, x - 4, y, r, size, ivory, 0, "lm", 666)
        y += 97
    d.line((x, y - 11, x + 103, y - 11), fill=gold, width=3)
    label(d, x, y + 49, sub, 35, dim, 4, "lm", 670)
    if kind == 2:
        label(d, 1318, 858, credits[key], 20, dim, 2, "mm", 990)
    if idx == 0:
        label(d, x, y + 124, "鲸 鳍 里 的 手    ·    生 物 演 化 史", 27, ivory, 3, "lm", 642)
    if idx == len(shots) - 1:
        label(d, x, y + 136, "A FILM BY UIO AND CODEX", 21, gold, 1, "lm")
    return img


def subs(cue):
    im = Image.new("RGBA", (1920, 180))
    d = ImageDraw.Draw(im)
    if cue:
        label(d, 960, 59, cue["en"], 34, ivory, 1, "mm", 1630, 2)
        label(d, 960, 116, cue["zh"], 31, "#ffdb94", 3, "mm", 1630, 2)
    return im


ctx = gl.create_standalone_context(require=330)
prog = ctx.program(
    vertex_shader="""#version 330
out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}""",
    fragment_shader=Path("display.frag").read_text(encoding="utf-8-sig"),
)
target = ctx.simple_framebuffer((1920, 1080), components=4)
target.use()
quad = ctx.vertex_array(prog, [])
noise = ctx.texture((512, 512), 1, np.random.default_rng(512).integers(0, 256, (512, 512), "u1"))
noise.use(3)
for i, name in enumerate(["art", "caption", "words", "noiseTex"]):
    prog[name].value = i
ui = ctx.texture((1920, 1080), 4)
ui.repeat_x = False
ui.use(2)
cc = ctx.texture((1920, 180), 4)
cc.use(1)
current = None


def shot(idx):
    global current
    s = shots[idx]
    key = s["id"]
    kind = 2 if key in credits else 3 if key.startswith("a") and key[1:].isdigit() else 1
    prog["kind"].value = kind
    prog["hero"].value = 1.0 if key in ["a10", "a7", "a6", "a9"] else 0.0
    ui.write(headings(idx, kind).tobytes())
    if current:
        current.release()
    if kind == 1:
        current = ctx.texture((1050, 730), 4)
    else:
        a = asset(key)
        current = ctx.texture(a.size, 3, a.tobytes())
        current.build_mipmaps()
        scale = min(1045 / a.width, 647 / a.height) if kind == 2 else 1160 / a.width
        prog["extent"].value = (a.width * scale, a.height * scale)
    current.use(0)
    cues = [c for l in s["lines"] for c in l["chunks"]]
    last = -2
    lastart = -1

    def frame(n):
        nonlocal last, lastart
        t = n / FPS
        dt = t - s["start"]
        remaining = s["end"] - t
        u = dt / (s["end"] - s["start"])
        k = next((i for i, c in enumerate(cues) if c["s"] <= t < c["e"]), -1)
        if k != last:
            cc.write(subs(cues[k] if k >= 0 else None).tobytes())
            last = k
        if kind == 1 and n // 2 != lastart:
            img = chart(key, u, dt, idx > 34)
            current.write(img.tobytes())
            lastart = n // 2
        prog["time"].value = t
        prog["progress"].value = u
        prog["rail"].value = n / N
        prog["incoming"].value = S(0, 1.5 if idx == 0 else 0.51, dt)
        prog["outgoing"].value = S(0, 2.7 if idx == len(shots) - 1 else 0.47, remaining)
        prog["opacity"].value = (
            0 if k < 0 else min(S(0, 0.105, t - cues[k]["s"]), S(0, 0.095, cues[k]["e"] - t))
        )
        quad.render(vertices=3)
        return target.read(components=3)

    return frame


def check():
    for j in range(0, len(shots), 12):
        board = Image.new("RGB", (1488, 4 * 279))
        for idx in range(j, min(j + 12, len(shots))):
            s = shots[idx]
            c = max((c for l in s["lines"] for c in l["chunks"]), key=lambda c: len(c["en"]))
            frame = shot(idx)
            n = round((c["s"] + c["e"]) * FPS / 2)
            frame(n)
            output = Image.frombytes("RGB", (1920, 1080), frame(n))
            output.save(f"build/sample{idx:02}.jpg", quality=92)
            board.paste(output.resize((496, 279)), ((idx - j) % 3 * 496, (idx - j) // 3 * 279))
        board.save(f"build/contact{j}.jpg", quality=93)


def render(amf=False):
    encoder = (
        [
            "-c:v",
            "h264_amf",
            "-quality",
            "quality",
            "-rc",
            "cqp",
            "-qp_i",
            "16",
            "-qp_p",
            "18",
            "-qp_b",
            "19",
        ]
        if amf
        else ["-c:v", "libx264", "-crf", "17", "-preset", "veryfast"]
    )
    start = time.time()
    meta = [";FFMETADATA1"]
    for i, c in enumerate(chapters):
        sc = [s for s in shots if s["chapter"] == c]
        meta.extend(
            [
                "[CHAPTER]",
                "TIMEBASE=1/1000",
                "START=" + str(round(sc[0]["start"] * 1000)),
                "END=" + str(round(sc[-1]["end"] * 1000)),
                "title=" + c,
            ]
        )
    Path("build/chapters.txt").write_text("\n".join(meta), encoding="utf8")
    with subprocess.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            "1920x1080",
            "-r",
            "24",
            "-i",
            "pipe:0",
            "-vf",
            "scale=out_color_matrix=bt709,format=yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            *encoder,
            "-g",
            "96",
            "build/picture.mp4",
        ],
        stdin=subprocess.PIPE,
    ) as ff:
        for i, s in enumerate(shots):
            frame = shot(i)
            for n in range(round(s["start"] * FPS), round(s["end"] * FPS)):
                ff.stdin.write(frame(n))
            print(f"{i + 1}/{len(shots)}  {n + 1}/{N}   {time.time() - start:.1f}s", flush=True)
    if ff.returncode:
        raise RuntimeError("encoding failed")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--proof", action="store_true")
    p.add_argument("--amf", action="store_true")
    args = p.parse_args()
    if args.proof:
        check()
    else:
        render(args.amf)
