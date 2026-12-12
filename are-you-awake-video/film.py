"""Render, proof, or encode the film and its two posters."""

import argparse
import math
import os
import subprocess
import time
from math import sin
from pathlib import Path

import moderngl as gl
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import shaders as sh
from world import S, Stage, hill, travel, unit, v

os.chdir(Path(__file__).resolve().parent)
Path("build").mkdir(exist_ok=True)
Path("out").mkdir(exist_ok=True)
FPS = 24
DURATION = 60


def camera(t):
    x = travel(t)[0]
    if t < 5.5:
        u = t / 5.5
        return v(x - 2 + u * 3, 3.9 - u * 2, 12 - 4 * u), v(x + 1.51, 2.24 - u * 0.86, -1.1), 43, 2
    if t < 10:
        u = (t - 5.5) / 4.5
        return v(x + 3.1 - u * 2, 1.23 + 0.18 * u, 4.16), v(x + 0.4, hill(x, 0) + 1.15, 0), 34, 5
    if t < 14:
        return v(-4.7 + 0.32 * (t - 10), 1.56, 5.8), v(3.3, 1.38, -2), 39, 1
    if t < 18.5:
        return v(2.3 - 0.17 * (t - 14), 1.35, 3.63), v(0.29, 1.012, 0), 35 - (t - 14) * 0.84, 5.8
    if t < 22.5:
        return v(-0.5 + 0.21 * (t - 18.5), 2.78, 10.8), v(4.1, 1.29, -1.65), 34, 1.6
    if t < 28:
        u = S(22.5, 26, t)
        return (
            v(0.97 - u * 1.28, 1.04, 3.49 + 1.26 * S(25.8, 26.65, t)),
            v(0.05, 0.926 + 0.31 * S(26, 27, t), 0),
            38,
            6,
        )
    if t < 34.5:
        u = S(28, 33, t)
        return (
            v(-2.94 - u * 1.3, 2.37 + u * 1.56, 9.84 + 2.74 * u),
            v(3.71, 2.04 + u * 2.19, -1.82),
            42,
            1,
        )
    if t < 38.5:
        return v(2.31, 1.83 + 0.34 * sin(t * 1.1), 3.14), v(0.14, 1.25, 0), 41, 6
    if t < 43:
        u = S(38.5, 43, t)
        return (
            v(-2.83 + u * 2, 3.23, 11.95 - u * 3),
            v(3.64 - 1.62 * u, 4.46 - 1.86 * u, -1.06),
            43 - u * 5,
            1,
        )
    if t < 47:
        return v(1.37 - 0.27 * (t - 43), 1.81, 4.38), v(0.51, 1.14, 0.0), 36, 6
    u = S(47, 58, t)
    return (
        v(-3.1 + u * 8.5, 3.63 + u * 6.1, 12.65 + u * 15),
        v(3.19 - u * 3, 3.94 + u * 5.01, -2.0 - u * 10),
        42 + u * 3,
        1.2,
    )


def title(w, h, poster):
    img = Image.new("L", (w, h))
    dr = ImageDraw.Draw(img)
    font = None
    for f in (
        "GARA.TTF",
        "Baskerville.ttc",
        "Georgia.ttf",
        "DejaVuSerif.ttf",
        "/System/Library/Fonts/Supplemental/Georgia.ttf",
    ):
        try:
            font = ImageFont.truetype(f, 100)
            break
        except OSError:
            pass
    if not font:
        raise RuntimeError("Install a serif font listed in film.py")
    lines = ["ARE YOU", "AWAKE?"] if h > w else ["ARE YOU AWAKE?"]
    for j, s in enumerate(lines):
        f = font.font_variant(size=int(w * (0.144 if h > w else 0.066 if poster else 0.062)))
        gap = f.size * 0.119
        length = sum(f.getlength(i) + gap for i in s) - gap
        x = (w - length) * 0.5
        y = h * (0.093 + j * 0.091 if h > w else 0.144 if poster else 0.47)
        for i in s:
            dr.text((x, y), i, font=f, anchor="lm", fill=255)
            x += f.getlength(i) + gap
    return img


class Film:
    def __init__(self, w, h, poster=False):
        self.w, self.h = w, h
        self.poster = poster
        ctx = self.ctx = gl.create_standalone_context(require=330)
        self.scene = ctx.program(vertex_shader=sh.vert, fragment_shader=sh.frag)
        self.sky = ctx.program(vertex_shader=sh.quad, fragment_shader=sh.sky)
        self.post = ctx.program(vertex_shader=sh.quad, fragment_shader=sh.post)
        self.points = ctx.program(vertex_shader=sh.pointvert, fragment_shader=sh.pointfrag)
        self.star = ctx.vertex_array(self.sky, [])
        self.finish = ctx.vertex_array(self.post, [])
        self.frame = ctx.texture((w, h), 4, dtype="f2")
        self.frame.repeat_x = self.frame.repeat_y = False
        self.depth = ctx.depth_texture((w, h))
        self.depth.compare_func = ""
        self.depth.repeat_x = self.depth.repeat_y = False
        self.fbo = ctx.framebuffer([self.frame], self.depth)
        self.display = ctx.simple_framebuffer((w, h), components=4)
        self.stage = Stage(ctx, self.scene)
        rng = np.random.default_rng(544)
        self.noise = ctx.texture((512, 512), 3, rng.integers(0, 256, (512, 512, 3), "u1"))
        self.card = ctx.texture(
            (w, h), 1, title(w, h, poster).transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes()
        )
        self.sprites = []
        for k, count in enumerate([2580, 620, 2040]):
            a = rng.random((count, 4)).astype("f")
            if k:
                a[:, :3] = a[:, :3] * 2 - 1
            else:
                a[:, :3] *= v(26, 17, 26)
            self.sprites.append(ctx.vertex_array(self.points, [(ctx.buffer(a), "4f", "data")]))

    def render(self, t):
        ctx = self.ctx
        w, h = self.w, self.h
        pos, target, fov, iris = camera(t)
        if self.poster:
            if w > h:
                pos, target, fov = v(-3.6, 3.1, 11.85), v(3.2, 5.18, -2), 49
            else:
                pos, target, fov = v(-4.23, 3.64, 16.8), v(3.32, 5.74, -2), 42
        focus = np.linalg.norm(target - pos)
        d = unit(target - pos)
        right = unit(np.cross(d, v(0, 1, 0)))
        up = np.cross(right, d)
        a = math.tan(fov * math.pi / 360)
        basis = v(right * a * w / h, up * a, d)
        near, far = 0.07, 155.0
        view = np.eye(4, dtype="f")
        view[:3, :3] = v(right, up, -d)
        view[:3, 3] = -view[:3, :3] @ pos
        vp = (
            v(
                [h / w / a, 0, 0, 0],
                [0, 1 / a, 0, 0],
                [0, 0, -(far + near) / (far - near), -2 * far * near / (far - near)],
                [0, 0, -1, 0],
            )
            @ view
        )
        self.noise.use(0)
        self.fbo.use()
        self.fbo.clear(depth=1.0)
        for prog in [self.sky, self.scene, self.points, self.post]:
            for k, val in [("T", t), ("cam", tuple(pos)), ("noiseTex", 0), ("focus", float(focus))]:
                if k in prog:
                    prog[k].value = val
            if "vp" in prog:
                prog["vp"].write(vp.T.tobytes())
        self.sky["basis"].write(basis.tobytes())
        ctx.enable_only(gl.DEPTH_TEST)
        self.star.render(vertices=3)
        self.stage.cast(t)
        ctx.enable(gl.PROGRAM_POINT_SIZE | gl.BLEND)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE
        self.fbo.depth_mask = False
        for k, sprite in enumerate(self.sprites):
            if k == 1 and not 44 < t < 50 or k == 2 and not 28 < t < 34:
                continue
            self.points["kind"].value = k
            self.points["H"].value = h
            self.points["source"].value = tuple(v(0.82, 1.83, 0) if k == 1 else v(6.5, 1.47, -3.8))
            sprite.render(mode=gl.POINTS)
        self.fbo.depth_mask = True
        ctx.enable_only(0)
        self.display.use()
        self.frame.build_mipmaps(max_level=8)
        self.frame.use(1)
        self.depth.use(2)
        self.card.use(3)
        lights = np.zeros((51, 3), "f")
        count = 0
        for q, r, strength in self.stage.lamps:
            p = vp @ v(*q, 1)
            if p[3] < 0.2 or strength < 0.01:
                continue
            u = p[:2] / p[3] * 0.5 + 0.5
            if max(abs(u - 0.5)) > 0.72:
                continue
            lights[count] = [*u, r / (2 * a * p[3]) * (0.99 + 1.25 * strength)]
            count += 1
        self.post["lights"].write(lights)
        for k, val in [
            ("count", count),
            ("size", (w, h)),
            ("frame", 1),
            ("depthTex", 2),
            ("lettering", 3),
            ("iris", iris),
            ("titles", 1 if self.poster else S(55.4, 56.65, t)),
            ("fade", 1 if self.poster else S(0, 1.33, t) * (1 - S(58.62, 59.91, t))),
        ]:
            self.post[k].value = val
        self.finish.render(vertices=3)
        return self.display.read(components=3)

    def still(self, t):
        return Image.frombytes("RGB", (self.w, self.h), self.render(t)).transpose(
            Image.Transpose.FLIP_TOP_BOTTOM
        )


def proof(times):
    film = Film(864, 486)
    sheet = Image.new("RGB", (1296, 365 * ((len(times) + 1) // 2)))
    for i, t in enumerate(times):
        img = film.still(t)
        img.save(f"build/frame{t:g}.jpg", quality=95)
        sheet.paste(img.resize((648, 365)), (648 * (i % 2), 365 * (i // 2)))
    sheet.save("build/proof.jpg", quality=95)


def covers():
    for w, h, suffix in [(1920, 1080, ""), (1080, 1920, "-vertical")]:
        f = Film(w, h, True)
        poster = f.still(40.18)
        poster.save("cover" + suffix + ".jpg", quality=95, subsampling=0)
        poster.resize((w // 2, h // 2)).save("build/card" + suffix + ".jpg", quality=93)


def picture(w, h):
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-video_size",
            f"{w}x{h}",
            "-pixel_format",
            "rgb24",
            "-framerate",
            str(FPS),
            "-i",
            "pipe:0",
            "-vf",
            "vflip,scale=out_color_matrix=bt709,format=yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "16",
            "-preset",
            "veryfast",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-colorspace",
            "bt709",
            "build/picture.mp4",
        ],
        stdin=subprocess.PIPE,
    )
    f = Film(w, h)
    start = time.time()
    with proc:
        for i in range(DURATION * FPS):
            proc.stdin.write(f.render(i / FPS))
            if i % 72 == 0:
                print(f"{i}/{FPS * DURATION} frames | {time.time() - start:.1f}s", flush=True)
    if proc.returncode:
        raise RuntimeError("Picture encode failed")


def mixdown(h):
    for output in [2160, 1080] if h == 2160 else [1080]:
        opts = (
            ["-c:v", "copy"]
            if h == output
            else [
                "-vf",
                "scale=1920:1080:flags=lanczos",
                "-c:v",
                "libx264",
                "-crf",
                "16",
                "-preset",
                "fast",
            ]
        )
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                "build/picture.mp4",
                "-i",
                "build/music.wav",
                *opts,
                "-c:a",
                "aac",
                "-b:a",
                "256k",
                "-metadata",
                "title=Are You Awake?",
                "-movflags",
                "+faststart",
                "out/are-you-awake-" + ("4K" if output == 2160 else "1080p") + ".mp4",
            ],
            check=True,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["proof", "covers", "picture", "mix", "all"])
    parser.add_argument("times", nargs="*", type=float)
    parser.add_argument("--hd", action="store_true")
    args = parser.parse_args()
    h = 1080 if args.hd else 2160
    if args.action == "proof":
        proof(args.times or [2.5, 7.2, 12, 15, 20, 24, 26.5, 30, 33, 36, 41, 44.4, 49, 54, 57, 58])
    if args.action in ("picture", "all"):
        picture(h * 16 // 9, h)
    if args.action in ("covers", "all"):
        covers()
    if args.action in ("mix", "all"):
        mixdown(h)
