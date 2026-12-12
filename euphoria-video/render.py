"""Render Euphoria at 1080p60. Timing is read directly from the piano performance."""

import argparse
import json
import os
import subprocess
import time
from math import exp
from pathlib import Path

import moderngl as gl
import numpy as np
from PIL import Image, ImageDraw

from piano import Geometry, camera, inlay, smooth, tracked

os.chdir(Path(__file__).resolve().parent)
Image.MAX_IMAGE_PIXELS = 110000000
music = json.loads(Path("build/performance.json").read_text())
FPS = 60
duration = music["duration"]
frames = round(duration * FPS)
times = [s[0] for s in music["sections"]] + [duration]
sets = ["hall", "islands", "lagoon", "sun"]


def wings(ctx, program, n):
    # A pair of ruled, tessellated membranes per wing, plus body and feelers.
    verts = []
    indices = []
    for side in [-1, 1]:
        for part in range(4):
            cols, rows = (n, 2 * n) if part < 2 else (1, 16)
            for j in range(rows + 1):
                for i in range(cols + 1):
                    a = len(verts)
                    verts.append((i / cols, j / rows, side, part))
                    if i < cols and j < rows:
                        b = a + cols + 1
                        indices.extend([a, a + 1, b, b, a + 1, b + 1])
    return ctx.vertex_array(
        program, [(ctx.buffer(np.array(verts, "f")), "4f", "vertex")], ctx.buffer(np.array(indices, "i"))
    )


def source(f):
    return Path(f).read_text(encoding="utf-8-sig")


vertex = """#version 330
out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,.9999,1.);}"""
post = """#version 330
in vec2 uv;
uniform sampler2D renderTex,letters,grain;
uniform float fade,word,stop;
out vec4 col;
void main(){
    vec3 c=textureLod(renderTex,uv,0.).rgb;
    for(int i=0;i<5;i++){
        vec3 g=textureLod(renderTex,uv,float(i)+2.).rgb;
        c+=max(g-vec3(.81),0.)*.133;
    }
    c=pow(max(c,vec3(.0)),vec3(.974));
    c*=1.-.24*pow(length(uv-.5)*1.41,3.);
    vec2 tx=vec2(uv.x,1.-uv.y);
    float mask=texture(letters,tx).r;
    c*=1.-stop;
    c=mix(c,vec3(1.,.893,.679),mask*word);
    c+=(textureLod(grain,gl_FragCoord.xy/512.,0.).r-.5)*.013;
    col=vec4(c*fade,1.);
}"""


def lettering(w, h, name):
    im = Image.new("L", (w, h))
    d = ImageDraw.Draw(im)

    def write(s, y, z, space, ital=False):
        tracked(d, s, int(y * h), int(h * z), space * h, w, 255, ital)

    if name == "title":
        write("EUPHORIA", 0.25, 0.092, 0.020)
        write("a waltz for piano", 0.338, 0.037, 0.004, True)
    if name == "end":
        write("E U P H O R I A", 0.405, 0.061, 0.01)
        write("This video was created by Uio and Codex.", 0.523, 0.041, 0.001)
        write("Thanks for watching!", 0.596, 0.032, 0.002, True)
        write("Salamander Grand Piano V3   /   Alexander Holm   ·   CC BY 3.0", 0.821, 0.022, 0.0006)
        write("Original composition   /   Codex", 0.86, 0.022, 0.0006)
    if name == "poster":
        write("EUPHORIA", 0.087, 0.098, 0.024)
        write("An original piano solo by Codex", 0.158, 0.031, 0.002, True)
    return im


class Renderer:
    def __init__(self, w, h):
        self.w, self.h = w, h
        ctx = self.ctx = gl.create_standalone_context(require=330)
        self.back = ctx.program(vertex_shader=vertex, fragment_shader=source("world.frag"))
        self.backquad = ctx.vertex_array(self.back, [])
        self.final = ctx.program(vertex_shader=vertex, fragment_shader=post)
        self.finish = ctx.vertex_array(self.final, [])
        self.piano = ctx.program(
            vertex_shader=source("keyboard.vert"), fragment_shader=source("keyboard.frag")
        )
        geometry = Geometry()
        v, i = geometry.populate()
        self.mesh = ctx.vertex_array(
            self.piano, [(ctx.buffer(v), "3f 3f f f", "ip", "inn", "id", "material")], ctx.buffer(i)
        )
        self.xs = geometry.xs
        self.keys = np.zeros((88, 4), "f")
        self.keys[:, 0] = geometry.xs
        self.keys[:, 3] = [(k + 21) % 12 in [1, 3, 6, 8, 10] for k in range(88)]
        self.wing = ctx.program(vertex_shader=source("wings.vert"), fragment_shader=source("wings.frag"))
        self.hero = wings(ctx, self.wing, 35)
        self.swarm = wings(ctx, self.wing, 5)
        self.sparks = ctx.program(
            vertex_shader=source("sparks.vert"), fragment_shader=source("sparks.frag")
        )
        rng = np.random.default_rng(831)

        def points(d):
            return ctx.vertex_array(self.sparks, [(ctx.buffer(np.array(d, "f")), "4f", "seed")])

        self.light = points(
            [
                [a + rng.uniform(0, 0.089), self.xs[p - 21], p - 21, rng.random()]
                for a, b, p, v, hand in music["notes"]
                for _ in range(18)
            ]
        )
        self.dust = points(rng.random((18000, 4)))
        self.sunburst = points(
            [
                [music["bars"][bar], x, y, rng.random()]
                for bar, x, y in [
                    (16, -0.46, 0.54),
                    (20, 0.41, 0.49),
                    (24, 0.12, 0.42),
                    (28, -0.37, 0.55),
                    (32, 0.51, 0.39),
                    (60, 0.14, 0.56),
                    (64, -0.48, 0.2),
                    (66, 0.44, 0.43),
                    (68, -0.47, 0.41),
                    (68, 0.52, 0.45),
                    (72, 0.12, 0.57),
                    (76, -0.57, 0.59),
                    (77, 0.4, 0.42),
                    (80, 0.6, 0.5),
                    (82, -0.44, 0.56),
                    (84, 0.12, 0.38),
                    (85, -0.46, 0.53),
                    (86, 0.51, 0.48),
                    (88, -0.33, 0.38),
                    (88, 0.45, 0.39),
                    (91, 0, 0.46),
                ]
                for _ in range(2600)
            ]
        )

        def tex(img):
            img = img.convert("RGB") if img.mode != "L" else img
            a = ctx.texture(img.size, len(img.getbands()), img.tobytes())
            a.repeat_y = a.repeat_x = False
            a.build_mipmaps()
            return a

        self.noise = ctx.texture((512, 512), 3, rng.integers(0, 256, (512, 512, 3), "u1"))
        self.noise.use(0)
        self.photos = {k: tex(Image.open("assets/" + k + ".png")) for k in set(sets)}
        self.mark = tex(inlay())
        self.mark.use(5)
        self.type = {k: tex(lettering(w, h, k)) for k in ["title", "end", "poster"]}
        self.env = ctx.texture((w, h), 4, dtype="f2")
        self.env.repeat_x = False
        self.env.repeat_y = False
        self.bg = ctx.framebuffer([self.env])
        self.scene = ctx.texture((w, h), 4, dtype="f2")
        self.scene.repeat_x = False
        self.scene.repeat_y = False
        self.screen = ctx.framebuffer([self.scene], ctx.depth_renderbuffer((w, h)))
        self.present = ctx.simple_framebuffer((w, h), components=4)
        for shader, values in [
            (self.back, dict(grain=0, plateA=3, plateB=4)),
            (self.piano, dict(world=6, goldMark=5, res=(w, h))),
            (self.sparks, dict(resolution=(w, h))),
            (self.final, dict(grain=0, renderTex=7, letters=8)),
        ]:
            for k, x in values.items():
                shader[k].value = x

    def frame(self, t, cover=False):
        ctx = self.ctx
        v = min(7, max(0, np.searchsorted(times, t, side="right") - 1))
        z = (t - times[v]) / (times[v + 1] - times[v])
        beat = np.interp(t, music["bars"], np.arange(len(music["bars"])))
        eye, vp = camera(t, beat, v, z, cover)
        self.keys[:, 1:3] = 0
        kick = 0.0
        for a, b, k, vel, hand in music["notes"]:
            if a > t + 0.08:
                break
            if b < t - 1.0:
                continue
            age = t - a
            self.keys[k - 21, 1] = max(
                self.keys[k - 21, 1], smooth(-0.055, 0.0, age) * (1.0 - smooth(0.0, 0.076, t - b))
            )
            glow = (
                smooth(-0.022, 0.014, age)
                * (0.78 + 0.22 * vel / 92)
                * (0.51 * exp(-max(age, 0.0) * 4.2) + 0.66 * exp(-max(t - b, 0.0) * 5.2))
            )
            self.keys[k - 21, 2] = max(self.keys[k - 21, 2], glow)
            if age >= 0:
                kick = max(kick, vel / 100 * exp(-age * 5.3))
        self.piano["keys"].write(self.keys)
        self.piano["eye"].value = tuple(eye)
        self.piano["vp"].write(vp.T.tobytes())
        self.sparks["vp"].write(vp.T.tobytes())
        # Each change of the world centres on the arrival of a phrase.
        cuts = [times[2], times[3], times[6]]
        i = sum(t > at + 1.71 for at in cuts)
        j = min(i + 1, 3)
        change = smooth(cuts[i] - 1.7, cuts[i] + 1.7, t) if i < 3 else 0.0
        self.photos[sets[i]].use(3)
        self.photos[sets[j]].use(4)
        power = float(
            np.interp(
                beat,
                [0, 4, 8, 14, 22, 26, 38, 41, 48, 52, 58, 62, 67, 68, 87, 89, 91, 92],
                [
                    0,
                    0,
                    0.27,
                    0.48,
                    0.66,
                    0.92,
                    0.61,
                    0.18,
                    0.07,
                    0,
                    0,
                    0.25,
                    0.77,
                    1.0,
                    1.0,
                    0.11,
                    0.6,
                    0,
                ],
            )
        )
        single = float(
            np.interp(
                beat,
                [0, 3.6, 6, 11, 19, 24, 46, 51, 58, 63, 85, 89, 92],
                [0, 0, 0.62, 1.0, 1.0, 0.0, 0.0, 1.0, 1.0, 0.0, 0.0, 0.88, 0.31],
            )
        )
        if cover:
            single = 0.845
        for shader, values in [
            (
                self.back,
                dict(poster=float(cover), t=t, beat=beat, kick=kick, blend=change, placeA=i, placeB=j),
            ),
            (self.wing, dict(poster=float(cover), t=t, power=power, hero=single, kick=kick, beat=beat)),
            (self.sparks, dict(t=t, beat=beat, power=power)),
        ]:
            for k, x in values.items():
                shader[k].value = x
        self.bg.use()
        ctx.enable_only(0)
        self.backquad.render(vertices=3)
        ctx.enable_only(gl.PROGRAM_POINT_SIZE | gl.BLEND)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE
        for mode, array, count in [(1, self.dust, 1260), (2, self.dust, 18000), (3, self.sunburst, -1)]:
            if mode == 2 and power < 0.02:
                continue
            self.sparks["mode"].value = mode
            array.render(mode=gl.POINTS, vertices=count)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA
        if power > 0.001:
            self.wing["solo"].value = 0
            self.swarm.render(instances=126)
        if single > 0.001:
            self.wing["solo"].value = 1
            self.hero.render()
        self.env.build_mipmaps(max_level=6)
        self.env.use(6)
        self.screen.use()
        self.screen.clear(depth=1.0)
        ctx.copy_framebuffer(self.screen, self.bg)
        ctx.enable_only(gl.DEPTH_TEST)
        self.mesh.render()
        ctx.enable_only(gl.PROGRAM_POINT_SIZE | gl.BLEND)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE
        self.sparks["mode"].value = 0
        self.light.render(mode=gl.POINTS)
        ctx.enable_only(0)
        self.present.use()
        self.scene.build_mipmaps(max_level=7)
        self.scene.use(7)
        name = "poster" if cover else ("title" if t < 15 else "end")
        self.type[name].use(8)
        word = (
            1
            if cover
            else smooth(1.15, 2.8, t) * (1 - smooth(6.0, 8.1, t))
            + smooth(duration - 5.76, duration - 4.69, t)
        )
        for k, x in dict(
            fade=smooth(0.0, 1.5, t) * (1 - smooth(duration - 1.13, duration - 0.12, t)),
            word=word,
            stop=smooth(duration - 7.01, duration - 5.51, t),
        ).items():
            self.final[k].value = x
        self.finish.render(vertices=3)
        return self.present.read(components=3)

    def still(self, t, cover=False):
        return Image.frombytes("RGB", (self.w, self.h), self.frame(t, cover)).transpose(
            Image.Transpose.FLIP_TOP_BOTTOM
        )


def proof():
    r = Renderer(960, 540)
    ts = [4, 12, 17, 23, 29, 36, 40, 49, 62, 77, 84, 94, 102, 117, 128, 135]
    sheet = Image.new("RGB", (1280, 360 * 8))
    for i, t in enumerate(ts):
        img = r.still(t)
        img.save(f"build/shot{t}.jpg", quality=95)
        sheet.paste(img.resize((640, 360)), (i % 2 * 640, i // 2 * 360))
    sheet.save("build/test.jpg", quality=94)


def movie(amf):
    r = Renderer(1920, 1080)
    encoder = (
        "-c:v h264_amf -quality quality -rc cqp -qp_i 18 -qp_p 20 -qp_b 21"
        if amf
        else "-c:v libx264 -preset veryfast -crf 16"
    )
    args = (
        "ffmpeg -v error -y -f rawvideo -s 1920x1080 -pix_fmt rgb24 "
        f"-r {FPS} -i pipe:0 -i out/Euphoria.wav "
        "-vf vflip,scale=out_color_matrix=bt709,format=yuv420p "
        f"-colorspace bt709 -color_trc bt709 -color_primaries bt709 {encoder} -g 120 "
        "-af volume=-1.1dB -c:a aac -b:a 320k -metadata title=Euphoria -metadata artist=Codex "
        "-movflags +faststart out/Euphoria.mp4"
    )
    start = time.perf_counter()
    with subprocess.Popen(args.split(), stdin=subprocess.PIPE) as ff:
        for n in range(frames):
            ff.stdin.write(r.frame(n / FPS))
            if n % 100 == 0 or n + 1 == frames:
                line = f"{n + 1}/{frames} frames in {time.perf_counter() - start:.2f} s"
                print(line, flush=True)
                Path("build/progress.log").write_text(line)
    if ff.returncode:
        raise subprocess.CalledProcessError(ff.returncode, args)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--amf", action="store_true", help="Use AMD AMF to encode the master")
    parser.add_argument("--proof", action="store_true", help="Only make preview frames")
    args = parser.parse_args()
    if args.proof:
        proof()
    else:
        movie(args.amf)
