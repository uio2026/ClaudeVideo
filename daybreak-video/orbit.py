"""Rasterize Blender caches, paint the sky, cut the negative and print both posters."""

import functools
import math
import os
import subprocess as sp
import sys
import time
from math import cos, pi
from pathlib import Path as P

import moderngl as gl
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

from story import V, Y, Z, belt, camera, ease, move, scene, seed, unit

os.chdir(P(__file__).resolve().parent)
Image.MAX_IMAGE_PIXELS = 120000000
rng = np.random.default_rng(210)
ctx = gl.create_standalone_context(require=330)
ctx.depth_func = "<="


def read(f):
    return P(f).read_text(encoding="utf-8-sig")


def data(a):
    return np.asarray(a, dtype="f").tobytes()


def uniforms(prog, **kw):
    for k, v in kw.items():
        if k not in prog:
            continue
        if isinstance(v, np.ndarray):
            prog[k].write(data(v.T))
        else:
            prog[k].value = v


fsq = """#version 330
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,1.,1.);
}"""


def plane(f):
    p = ctx.program(vertex_shader=fsq, fragment_shader=read(f))
    return p, ctx.vertex_array(p, [])


sky, back = plane("sky.glsl")
grade, post = plane("grade.glsl")
vert = """#version 330
uniform mat4 vp;
in vec3 pos,normal;
in vec4 mat;
in mat4 model;
out vec3 wp,local,norm;
out vec4 alloy;
void main(){
 vec4 p=model*vec4(pos,1.);
 gl_Position=vp*p;
 wp=p.xyz;norm=mat3(model)*normal;local=pos;alloy=mat;
}"""
metal = ctx.program(vertex_shader=vert, fragment_shader=read("metal.glsl"))
depth = ctx.program(vertex_shader=vert, fragment_shader="#version 330\nvoid main(){}")
sparks = ctx.program(
    vertex_shader="""#version 330
uniform mat4 vp;
uniform float height;
in vec4 pos;
in vec3 rgb;
out vec3 light;
void main(){
 gl_Position=vp*vec4(pos.xyz,1.);
 gl_PointSize=clamp(height*pos.w/gl_Position.w,1.15,900.);
 light=rgb;
}""",
    fragment_shader="""#version 330
in vec3 light;out vec4 color;
void main(){
 vec2 q=gl_PointCoord-.5;
 float v=dot(q,q);
 color=vec4(light*(exp(-19.*v)*.29+exp(-94.*v)*.91+exp(-332.*v)*1.1),1.);
}""",
)
sprite = ctx.buffer(reserve=7 * 4 * 12000, dynamic=True)
particles = ctx.vertex_array(sparks, [(sprite, "4f 3f", "pos", "rgb")])
meshes = {}
with np.load("build/geometry.npz") as geo:
    for key, a in geo.items():
        buf = ctx.buffer(a.tobytes())
        inst = ctx.buffer(reserve=64 * 5000, dynamic=True)

        def batch(prog, fmt, *names):
            return ctx.vertex_array(prog, [(buf, fmt, *names), (inst, "16f /i", "model")])

        meshes[key] = (
            inst,
            batch(metal, "3f 3f 4f", "pos", "normal", "mat"),
            batch(depth, "3f 28x", "pos"),
        )
noise = ctx.texture3d((128,) * 3, 1, rng.integers(0, 256, 128**3, dtype=np.uint8).tobytes())


def globe(name):
    src = P("../meridian-video/assets") / name
    if not src.exists():
        import runpy

        runpy.run_path("../meridian-video/assets.py")["download"](name)
        os.chdir(P(__file__).resolve().parent)
    im = Image.open(src).convert("RGB" if name == "day.jpg" else "L")
    tx = ctx.texture(im.size, len(im.mode), im.tobytes())
    tx.build_mipmaps()
    return tx


earth = globe("day.jpg")
night = globe("night.jpg")
shadowmap = ctx.depth_texture((2048, 2048))
shadowmap.compare_func = "<="
shadowmap.repeat_x = shadowmap.repeat_y = False
shadowfbo = ctx.framebuffer(depth_attachment=shadowmap)
uniforms(sky, noiseMap=0, earth=1, night=2)
uniforms(metal, noiseMap=0, shade=3)
uniforms(grade, film=4, titles=5)
accum = ctx.program(
    vertex_shader=fsq,
    fragment_shader="""#version 330
uniform sampler2D sampleTex;
uniform float weight;
in vec2 uv;out vec4 col;
void main(){col=vec4(texture(sampleTex,uv).rgb*weight,1.);}
""",
)
add = ctx.vertex_array(accum, [])
accum["sampleTex"].value = 7


def target(w, h):
    global W, H, hdr, ldr, negative, developed, mask, ztex, summed
    W, H = w, h
    hdr = ctx.texture((W, H), 4, dtype="f2")
    hdr.repeat_x = hdr.repeat_y = False
    ldr = ctx.texture((W, H), 4)
    ztex = ctx.depth_texture((W, H))
    ztex.compare_func = ""
    ztex.repeat_x = ztex.repeat_y = False
    summed = ctx.framebuffer([ctx.texture((W, H), 4, dtype="f2")])
    negative = ctx.framebuffer([hdr], ztex)
    developed = ctx.framebuffer([ldr])
    mask = ctx.texture((W, H), 1)
    caption.cache_clear()


def font(n, thin=False):
    for f in (
        os.getenv("DAYBREAK_FONT", ""),
        "segoeuil.ttf" if thin else "segoeui.ttf",
        "DejaVuSans.ttf",
        "/System/Library/Fonts/Supplemental/Arial.ttf",
    ):
        if f:
            try:
                return ImageFont.truetype(f, n)
            except OSError:
                pass
    raise ValueError("Set DAYBREAK_FONT to a TrueType font")


def lettering(im, word, y, size, space, fill=255, thin=False):
    d = ImageDraw.Draw(im)
    f = font(size, thin)
    lengths = [f.getlength(c) for c in word]
    x = (im.width - sum(lengths) - space * (len(word) - 1)) / 2
    for c, a in zip(word, lengths):
        d.text((x, y), c, font=f, fill=fill, anchor="lm")
        x += a + space


@functools.lru_cache(1)
def caption(tag):
    im = Image.new("L", (W, H))
    if tag:
        if tag == 1:
            word, y, size, space = "THE SUN WENT DARK 117 YEARS AGO.", 0.76, 32, 9
        if tag == 2:
            word, y, size, space = "ONE SHIP CARRIES THE LAST SPARK.", 0.76, 32, 9
        if tag == 3:
            word, y, size, space = "DAYBREAK", 0.51, 118, 44
        if tag == 4:
            word, y, size, space = (
                "This video was created by Uio and Codex. Thanks for watching!",
                0.5,
                32,
                1,
            )
        lettering(im, word, int(y * H), round(size * W / 1920), space * W / 1920, thin=tag == 3)
    mask.write(ImageOps.flip(im).tobytes())


stones, sizes, ang = belt(rng)
dust = rng.uniform(-1, 1, (5100, 3)) * V(50, 133, 36)


def stage(t, obs, eye, front):
    batches = {}
    for k, m in obs.items():
        name = "Gate0" if k.startswith("Gate") else "Mirror00" if k.startswith("Mirror") else k
        batches.setdefault(name, []).append(m)
    if 20 <= t < 59:
        offset = stones - eye
        dist = np.linalg.norm(offset, axis=1)
        on = (offset @ front > dist * 0.52 - 1.43 * sizes) & (dist < sizes * 650 + 61) & (dist < 594)
        sel = np.flatnonzero(on)
        angles = ang[sel]
        a, b, c = (angles * 6.28 + t * (angles - 0.5) * 0.23).T
        mats = np.zeros((len(sel), 4, 4))
        mats[:, 3, 3] = 1
        mats[:, :3, 3] = stones[sel]
        sa, ca = np.sin(a), np.cos(a)
        sb, cb = np.sin(b), np.cos(b)
        mats[:, :3, :3] = (
            np.stack([ca, -sa * cb, sa * sb, sa, ca * cb, -ca * sb, a * 0, sb, cb], 1).reshape(-1, 3, 3)
            * sizes[sel, None, None]
        )
        for j in range(5):
            idx = np.where(sizes[sel] > 0.84, sel % 3, 3 + sel % 2) == j
            if idx.any():
                batches["Stone%d" % j] = mats[idx]
    for key, mats in batches.items():
        meshes[key][0].write(data(np.asarray(mats).transpose(0, 2, 1)))
    return batches


def draw(batches, shadow=False):
    for key, ms in batches.items():
        kind = (
            3
            if key.startswith("Stone")
            else 0
            if key == "Peregrine"
            else 1
            if key == "Ember"
            else 4
            if key == "Socket"
            else 2
        )
        if not shadow:
            metal["type"].value = kind
        meshes[key][2 if shadow else 1].render(instances=len(ms))


def points(t, obs, eye, vp, tan):
    groups = []
    if 20 <= t < 66:
        d = dust.copy()
        d[:, 1] = (d[:, 1] - eye[1] + 133) % 266 - 133 + eye[1]
        strength = np.clip(1 - np.linalg.norm(d - eye, axis=1) / 108, 0, 1) ** 2
        groups.append(
            np.column_stack([d, np.full(len(d), 0.128), strength[:, None] * V(0.55, 0.82, 1.0)])
        )
    pp = []
    if "Peregrine" in obs:
        m = obs["Peregrine"]
        for x in [-2.19, 0.0, 2.19]:
            for i in range(54):
                u = i / 53
                w = 1 - u
                pos = (m @ V(x, -4.42 - 5.6 * u, 0, 1))[:3]
                pp.append(
                    [
                        *pos,
                        (1.76 + 0.51 * w) * (0.93 + 0.04 * cos(t * 47 + x)),
                        *(V(0.013, 0.084, 0.231) * w**3 * (1.17 + 0.21 * cos(t * 39 + x))),
                    ]
                )
            pp.append([*(m @ V(x, -4.43, 0, 1))[:3], 4.6, 0.021, 0.13, 0.39])
    if "Ember" in obs:
        p = obs["Ember"][:3, 3]
        pp.append([*p, 3.6, 1.06, 0.17, 0.009])
        if t > 68:
            for j in range(164):
                u = j / 164
                point = seed(max(68, t - u * 2.6)) + dust[j] * 0.012 * u
                pp.append([*point, 0.071 + 0.093 * (1 - u), *(V(2.7, 0.72, 0.053) * (1 - u) ** 2)])
    if pp:
        groups.append(np.array(pp))
    if groups:
        a = np.vstack(groups)
        sprite.write(data(a))
        ctx.enable_only(gl.BLEND | gl.DEPTH_TEST | gl.PROGRAM_POINT_SIZE)
        ctx.blend_func = (gl.ONE, gl.ONE)
        negative.depth_mask = False
        uniforms(sparks, vp=vp, height=W * 0.5 / tan)
        particles.render(gl.POINTS, vertices=len(a))
        negative.depth_mask = True


def frame(t, poster=False, jitter=(0.0, 0.0), weight=0.0):
    (cm, angle), obs = scene(t)
    eye = cm[:3, 3]
    basis = cm[:3, :3]
    aspect = W / H
    if poster:
        for j in range(3):
            obs.pop("Gate%d" % j, None)
        if aspect < 1:
            cm, angle = camera(V(-28, -192, 28), V(0, -18, 1), 39, -0.2)
            obs["Peregrine"] = move((-24.45, -151, 9.0), 1.57) @ Z(0.08) @ Y(0.35)
            obs.pop("Ember", None)
        else:
            cm, angle = camera(V(-75, -163, 56), V(26, -18, 9), 76, -0.21)
            obs["Peregrine"] = move((cm @ V(15, -8, -47, 1))[:3], 2.91) @ Z(-0.08) @ Y(0.45)
            obs.pop("Ember", None)
        eye = cm[:3, 3]
        basis = cm[:3, :3]
    tan = math.tan(angle * pi / 360)
    proj = np.array([[1 / tan, 0, 0, 0], [0, aspect / tan, 0, 0], [0, 0, -1.00004, -0.12], [0, 0, -1, 0]])
    proj[:2, 2] = np.array(jitter) * 2.0 / [W, H]
    vp = proj @ np.linalg.inv(cm)
    ins = 11 <= t < 20
    radius = 26.0 * (1 - math.exp(-max(0.01, t - 84) * 0.65)) + 0.24
    intensity = 0.0
    src = V(0.5, 0.5)
    if ins:
        f = round((t - 11) * 24) + 1
        img = (
            Image.open("build/cycles/%04d.png" % f)
            .convert("RGBA")
            .resize((W, H), Image.Resampling.LANCZOS)
        )
        ldr.write(ImageOps.flip(img).tobytes())
        tex = ldr
    else:
        tex = hdr
        batches = stage(t, obs, eye, -basis[:, 2])
        lamp = unit(V(0.83, -0.56, 0.64) if t < 84 else V(0.31, 1, 0.52))
        center = obs["Peregrine"][:3, 3] if 20 <= t < 51 else V(0, 0, 0)
        span = 31 if 20 <= t < 51 else 81
        shadow = np.diag([1 / span, 1 / span, -1 / 120, 1]) @ np.linalg.inv(
            camera(center + lamp, center, 40, 0)[0]
        )
        ctx.enable_only(gl.DEPTH_TEST)
        if batches:
            shadowfbo.use()
            shadowfbo.clear()
            uniforms(depth, vp=shadow)
            draw(batches, True)
        negative.use()
        negative.clear()
        noise.use(0)
        earth.use(1)
        night.use(2)
        shadowmap.use(3)
        uniforms(sky, t=t, aspect=aspect, basis=basis, scale=tan, eye=eye, vp=vp, rad=radius)
        back.render(vertices=3)
        orb = obs["Ember"][:3, 3] if "Ember" in obs else V(0, 0, 0)
        uniforms(metal, vp=vp, eye=eye, lamp=lamp, shadow=shadow, t=t, orb=orb)
        draw(batches)
        points(t, obs, eye, vp, tan)
        point = orb
        if t >= 102:
            point = V(0.304, 1, 0.026 + 0.018 * (t - 102))
        if 66 < t < 81 or t >= 84:
            q = vp @ V(*point, 1)
            src = 0.5 + 0.5 * q[:2] / max(0.001, q[3])
            intensity = (
                (0.13 + 0.41 * ease((t - 76) / 4))
                if t < 81
                else 0.55
                if t < 102
                else 1.45 * ease((t - 102) / 3)
            )
    exposure = 0.69 if 20 <= t < 102 else 0.91
    if t < 2:
        exposure = ease(t / 2)
    if ins:
        exposure = 0.96
    if 80.72 < t < 84:
        exposure = 0.0001 + (1 - ease((t - 80.72) / 0.32))
    if t > 110:
        exposure = (1 - ease((t - 109.7) / 3.27)) ** 2
    tag, alpha = 0, 0.0
    for j, (a, b) in enumerate([(1.9, 6.1), (6.2, 10.85), (111.63, 115.78), (115.95, 120)]):
        if a < t < b:
            tag = j + 1
            alpha = ease((t - a) / 0.81) * ease((b - t) / 0.67)
    if poster:
        tag = 0
        exposure = 0.9
        intensity = 0.62
    caption(tag)
    tex.build_mipmaps(max_level=8)
    tex.use(4)
    mask.use(5)
    ztex.use(6)
    focus = 0.0
    if (20 <= t < 51 or 59 <= t < 71 or 102 <= t) and "Peregrine" in obs:
        focus = 1.0 / np.linalg.norm(obs["Peregrine"][:3, 3] - eye)
    if 68 <= t < 81:
        focus = 1.0 / np.linalg.norm(obs["Ember"][:3, 3] - eye)
    developed.use()
    ctx.enable_only(0)
    uniforms(
        grade,
        ztex=6,
        focus=focus,
        aspect=aspect,
        t=t,
        exposure=exposure,
        src=src,
        insert=int(ins),
        caption=alpha,
        streak=intensity,
    )
    post.render(vertices=3)
    if weight:
        summed.use()
        ctx.enable_only(gl.BLEND)
        ctx.blend_func = (gl.ONE, gl.ONE)
        ldr.use(7)
        accum["weight"].value = weight
        add.render(vertices=3)
        return
    return developed.read(components=3, alignment=1)


def shutter(frame_no, n, poster=False):
    t = frame_no / 24
    if 11 <= t < 20:
        return frame(t)
    summed.clear()
    for j in range(n):
        phase = (j + 0.5) / n
        offset = 0 if poster else phase * 0.49 / 24
        frame(t + offset, poster, (phase - 0.5, ((j * 0.618 + 0.09) % 1) - 0.5), 1.0 / n)
    return summed.read(components=3, alignment=1)


def still(t, poster=False):
    return ImageOps.flip(Image.frombytes("RGB", (W, H), frame(t, poster)))


def proof(times, n=3):
    target(960, 408)
    sheet = Image.new("RGB", (480 * n, 220 * math.ceil(len(times) / n)))
    for j, t in enumerate(times):
        im = still(t)
        im.save("build/shot%05.2f.jpg" % t, quality=94)
        x = j % n * 480
        y = j // n * 220
        sheet.paste(im.resize((480, 204)), (x, y))
        ImageDraw.Draw(sheet).text((x + 5, y + 203), str(t), font=font(12))
    sheet.save("build/proof.jpg", quality=93)


if __name__ == "__main__" and "proof" in sys.argv:
    proof(list(map(float, sys.argv[2:])))


def covers():
    for w, h, f in [(1920, 1080, "cover.jpg"), (1080, 1920, "cover-vertical.jpg")]:
        target(w, h)
        im = ImageOps.flip(Image.frombytes("RGB", (w, h), shutter(95 * 24, 12, True)))
        vertical = w < h
        a = np.linspace(0, 1, h)
        grad = 0.47 + 0.53 * np.clip(a / (0.33 if vertical else 0.34), 0, 1)
        im = Image.fromarray((np.asarray(im) * grad[:, None, None]).astype("uint8"))
        lettering(
            im,
            "DAYBREAK",
            245 if vertical else 125,
            136 if vertical else 138,
            31 if vertical else 52,
            (255, 241, 210),
            True,
        )
        lettering(
            im,
            "A FILM BY UIO AND CODEX",
            378 if vertical else 255,
            27 if vertical else 25,
            9,
            (246, 213, 154),
        )
        im.save(f, quality=96, subsampling=0)
        im.resize((w // 2, h // 2)).save("build/c%d.jpg" % w, quality=95)


if __name__ == "__main__" and "covers" in sys.argv:
    covers()

reels = {"winter": (0, 11), "spark": (11, 20), "flight": (20, 120)}


def print_reel(reel):
    target(1920, 816)
    a, b = reels[reel]
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "1920x816",
        "-r",
        "24",
        "-i",
        "pipe:0",
        "-vf",
        "vflip,pad=1920:1080:0:132,scale=out_color_matrix=bt709,format=yuv420p",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "15",
        "-g",
        "72",
        "-threads",
        "8",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "build/" + reel + ".mp4",
    ]
    start = time.perf_counter()
    with sp.Popen(cmd, stdin=sp.PIPE) as encoder:
        for k in range(a * 24, b * 24):
            samples = 9 if 20 * 24 <= k < 51 * 24 else 5
            encoder.stdin.write(shutter(k, samples))
            if k % 48 == 0:
                P("build/" + reel + ".log").write_text(
                    "%d/%d   %.1f seconds" % (k, b * 24, time.perf_counter() - start)
                )
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("Failed while encoding " + reel)
    print("Completed", reel, round(time.perf_counter() - start, 2), flush=True)


def compact(reel):
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-y",
            "-i",
            "build/" + reel + ".mp4",
            "-c:v",
            "libx264",
            "-crf",
            "21",
            "-preset",
            "veryfast",
            "-threads",
            "7",
            "-g",
            "72",
            "build/" + reel + "-small.mp4",
        ],
        check=True,
    )


def assemble(small=False):
    suffix = "-small" if small else ""
    output = "out/Daybreak-compact.mp4" if small else "out/Daybreak.mp4"
    P("build/reels.txt").write_text(
        "".join("file '%s.mp4'\n" % (r + suffix) for r in reels), encoding="ascii"
    )
    sp.run(
        "ffmpeg -loglevel error -y -f concat -safe 1 -i build/reels.txt -i out/Daybreak.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart".split()
        + [output],
        check=True,
    )


if __name__ == "__main__":
    for key in reels:
        if key in sys.argv:
            print_reel(key)
    if "compact" in sys.argv:
        for name in reels:
            compact(name)
    if "assemble" in sys.argv:
        assemble()
        assemble(True)
