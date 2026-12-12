"""Render Meridian in 4K or HD. Timing is read directly from the piano performance."""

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
FPS = 30
duration = music["duration"]
frames = round(duration * FPS)
times = [s[0] for s in music["sections"]] + [duration]
sets = ["fjord", "fjord", "sands", "spring", "tempest", "caldera", "city", "fjord"]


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
        c+=max(g-vec3(.69),0.)*.163;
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
        write("MERIDIAN", 0.225, 0.098, 0.028)
        write("a solo for piano", 0.313, 0.037, 0.004, True)
    if name == "end":
        write("M E R I D I A N", 0.405, 0.061, 0.01)
        write("This video was created by Uio and Codex.", 0.523, 0.041, 0.001)
        write("Thanks for watching!", 0.596, 0.032, 0.002, True)
        write("Salamander Grand Piano V3   /   Alexander Holm   ·   CC BY 3.0", 0.821, 0.022, 0.0006)
        write("Earth imagery   /   NASA Earth Observatory", 0.86, 0.022, 0.0006)
    if name == "poster":
        write("MERIDIAN", 0.153, 0.108, 0.026)
        write("An original piano solo by Codex", 0.245, 0.034, 0.002, True)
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
        self.birds = ctx.program(
            vertex_shader=source("flight.vert"),
            fragment_shader="#version 330\nin vec4 tint;out vec4 frag;void main(){frag=tint;}",
        )
        self.flock = ctx.vertex_array(self.birds, [])
        self.sparks = ctx.program(
            vertex_shader=source("particles.vert"), fragment_shader=source("particles.frag")
        )
        rng = np.random.default_rng(8264)
        points = []
        for a, b, p, v, hand in music["notes"]:
            for k in range(9):
                points.append(
                    [
                        a + rng.uniform(0, 0.074),
                        self.xs[p - 21] + rng.normal(0, 0.095),
                        v / 91,
                        rng.random(),
                    ]
                )
        self.light = ctx.vertex_array(self.sparks, [(ctx.buffer(np.array(points, "f")), "4f", "data")])
        self.weather = ctx.vertex_array(
            self.sparks, [(ctx.buffer(rng.random((16200, 4)).astype("f")), "4f", "data")]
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
        self.day = tex(Image.open("assets/day.jpg"))
        self.night = tex(Image.open("assets/night.jpg"))
        self.night.repeat_x = self.day.repeat_x = True
        self.day.use(1)
        self.night.use(2)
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
            (self.back, dict(dayMap=1, nightMap=2, grain=0, plateA=3, plateB=4)),
            (self.piano, dict(world=6, goldMark=5, res=(w, h))),
            (self.sparks, dict(resolution=(w, h))),
            (self.final, dict(grain=0, renderTex=7, letters=8)),
        ]:
            for k, x in values.items():
                shader[k].value = x

    def frame(self, t, cover=False):
        ctx = self.ctx
        v = min(8, max(0, np.searchsorted(times, t, side="right") - 1))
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
                self.keys[k - 21, 1], smooth(-0.055, 0.0, age) * (1.0 - smooth(0.0, 0.092, t - b))
            )
            glow = (
                smooth(-0.022, 0.014, age)
                * (0.78 + 0.22 * vel / 92)
                * (0.70 * exp(-max(age, 0.0) * 4.1) + 0.46 * exp(-max(t - b, 0.0) * 6.4))
            )
            self.keys[k - 21, 2] = max(self.keys[k - 21, 2], glow)
            if age >= 0:
                kick = max(kick, vel / 100 * exp(-age * 5.3))
        self.piano["keys"].write(self.keys)
        self.piano["eye"].value = tuple(eye)
        self.piano["vp"].write(vp.T.tobytes())
        self.sparks["vp"].write(vp.T.tobytes())
        # Blend scenes across downbeats, keeping the piano in one uninterrupted take.
        i = max(0, min(7, np.searchsorted(times, t - 1.24, side="right") - 1))
        j = min(7, i + 1)
        blend = smooth(times[j] - 1.24, times[j] + 1.24, t) if j != i else 0.0

        def pct(n):
            return (t - times[n]) / (times[9 if n == 7 else n + 1] - times[n])

        self.photos[sets[i]].use(3)
        self.photos[sets[j]].use(4)
        flashes = [(music["bars"][k], x) for k, x in [(33, 0.71), (35, 1.58), (38, 1.32), (39, 0.91)]]
        storm, anchor = max(
            [(exp(-max(0, t - at) * 6.4) * (1.0 if t >= at else 0.0), x) for at, x in flashes]
        )
        for key, value in dict(
            clockT=t,
            scene=int(i),
            nextScene=int(j),
            dissolve=blend,
            phase=pct(i),
            nextPhase=pct(j),
            kick=kick,
            thunder=storm,
            strike=anchor,
        ).items():
            self.back[key].value = value
        self.bg.use()
        ctx.enable_only(0)
        self.backquad.render(vertices=3)
        self.env.build_mipmaps(max_level=6)
        self.env.use(6)
        self.screen.use()
        self.screen.clear(depth=1.0)
        ctx.copy_framebuffer(self.screen, self.bg)
        ctx.enable_only(gl.PROGRAM_POINT_SIZE | gl.BLEND)
        self.sparks["T"].value = t
        for k, amt in [(i, 1 - blend), (j, blend)]:
            if k in [0, 7] or amt < 0.001:
                continue
            ctx.blend_func = (gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA if k == 3 else gl.ONE)
            self.sparks["mode"].value = int(k)
            self.sparks["alpha"].value = amt
            self.sparks["T"].value = t - times[k] if k == 6 else t
            self.weather.render(mode=gl.POINTS, vertices=[0, 534, 967, 430, 3200, 2765, 16200][k])
            if k == 3:
                self.birds["age"].value = t - times[3]
                self.birds["opacity"].value = amt
                self.flock.render(vertices=36, instances=25)
        ctx.enable_only(gl.DEPTH_TEST)
        self.mesh.render()
        ctx.enable_only(gl.PROGRAM_POINT_SIZE | gl.BLEND)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE
        self.sparks["mode"].value = 0
        self.sparks["T"].value = t
        self.sparks["alpha"].value = 1.0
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
            + smooth(duration - 6.52, duration - 5.04, t)
        )
        for k, x in dict(
            fade=smooth(0.0, 1.5, t) * (1 - smooth(duration - 1.42, duration - 0.12, t)),
            word=word,
            stop=smooth(duration - 8.65, duration - 6.0, t),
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
    ts = [4, 16, 25, 35, 44, 51, 66, 73, 81, 95, 109, 120, 130, 140, 148, 151]
    sheet = Image.new("RGB", (1280, 360 * 8))
    for i, t in enumerate(ts):
        img = r.still(t)
        img.save(f"build/shot{t}.jpg", quality=95)
        sheet.paste(img.resize((640, 360)), (i % 2 * 640, i // 2 * 360))
    sheet.save("build/test.jpg", quality=94)


def movie(amf):
    r = Renderer(3840, 2160)
    encoder = (
        "-c:v h264_amf -quality quality -rc cqp -qp_i 16 -qp_p 18 -qp_b 19"
        if amf
        else "-c:v libx264 -preset veryfast -crf 16"
    )
    args = (
        "ffmpeg -v error -y -f rawvideo -s 3840x2160 -pix_fmt rgb24 "
        f"-r {FPS} -i pipe:0 -i out/Meridian.wav "
        "-vf vflip,scale=out_color_matrix=bt709,format=yuv420p "
        f"-colorspace bt709 -color_trc bt709 -color_primaries bt709 {encoder} -g 90 "
        "-af volume=-0.5dB -c:a aac -b:a 320k -metadata title=Meridian -metadata artist=Codex "
        "-movflags +faststart out/Meridian-4K.mp4"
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
    compact()


def compact():
    print("Encoding 1080p", flush=True)
    subprocess.run(
        (
            "ffmpeg -y -v error -i out/Meridian-4K.mp4 -vf scale=1920:1080:flags=lanczos "
            "-c:v libx264 -crf 16 -preset veryfast -c:a copy -movflags +faststart "
            "out/Meridian-1080p.mp4"
        ).split(),
        check=True,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--amf", action="store_true", help="Use AMD AMF to encode the master")
    parser.add_argument("--proof", action="store_true", help="Only make preview frames")
    args = parser.parse_args()
    if args.proof:
        proof()
    else:
        movie(args.amf)
