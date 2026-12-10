"""GPU renderer for Wolf-Age.

Every shot is a fragment shader (shaders/shots/<name>.glsl) on top of a shared library.
A frame is the average of several sub-frames, each with its own pixel jitter and shutter
time, which gives anti-aliasing and motion blur. Then come light shafts, depth of field
(3D shots only), bloom, the grade, captions and film grain.
"""
import os
import subprocess
from pathlib import Path

import moderngl
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SHADERS = HERE / 'shaders'
LIBRARY = ['common.glsl', 'shapes.glsl', 'sky.glsl', 'land.glsl', 'water.glsl', 'fx.glsl']

FULLSCREEN = '''#version 410
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1., 0., 1.); }'''

SCENE_HEAD = '''#version 410
layout(location=0) out vec4 o_col;
layout(location=1) out vec4 o_aux;
uniform vec2 u_res;
uniform vec2 u_jitter;
uniform float u_weight;
uniform float u_time;
uniform float u_px;
uniform sampler2D u_noise;
uniform sampler2D u_text;
uniform sampler2D u_seg;
uniform sampler2D u_part;
uniform ivec2 u_grange[16];
uniform vec4 u_gbox[16];
uniform sampler2D u_tpt;
uniform sampler2D u_tube;
uniform ivec2 u_trange[8];
uniform vec4 u_tbox[8];
'''

SCENE_MAIN = '''
void main(){
    vec2 frag = gl_FragCoord.xy + u_jitter;
    vec2 p = (2.*frag - u_res)/u_res.y;
    vec3 col = vec3(0.);
    vec4 aux = vec4(0.);
    scene(p, col, aux);
    col = clamp(col, 0., 4096.);
    o_col = vec4(col*u_weight, u_weight);
    o_aux = aux*u_weight;
}
'''

SEG_W = 1024


def read(name):
    return (SHADERS / name).read_text(encoding='utf-8')


def halton(i, b):
    f, r = 1.0, 0.0
    while i > 0:
        f /= b
        r += f * (i % b)
        i //= b
    return r


class Engine:
    """Owns the GL context, the per-shot programs and the post-processing chain."""

    def __init__(self, width, height):
        self.w, self.h = width, height
        # OpenGL 4.1 is enough (and is the most macOS offers). On a headless Linux server set
        # MODERNGL_BACKEND=egl to render without a display.
        backend = os.environ.get('MODERNGL_BACKEND')
        kw = dict(backend=backend) if backend else {}
        ctx = self.ctx = moderngl.create_standalone_context(require=410, **kw)
        self.renderer = ctx.info['GL_RENDERER']
        self.programs = {}
        self.post = {}
        for name in ['rays', 'down', 'up', 'dof', 'mix', 'final']:
            self.post[name] = ctx.program(vertex_shader=FULLSCREEN, fragment_shader=read(f'post/{name}.glsl'))
        self.vao = {k: ctx.vertex_array(p, []) for k, p in self.post.items()}

        def tex(w, h, comps=4, dtype='f4', linear=True):
            t = ctx.texture((w, h), comps, dtype=dtype)
            t.repeat_x = t.repeat_y = False
            if linear:
                t.filter = (moderngl.LINEAR, moderngl.LINEAR)
            else:
                t.filter = (moderngl.NEAREST, moderngl.NEAREST)
            return t
        self.tex = tex
        # two accumulation targets so that dissolves can blend two shots
        self.acc = []
        for _ in range(2):
            col, aux = tex(width, height), tex(width, height)
            self.acc.append((ctx.framebuffer([col, aux]), col, aux))
        self.mixed = tex(width, height)
        self.mixed_aux = tex(width, height)
        self.mix_fbo = ctx.framebuffer([self.mixed, self.mixed_aux])
        self.dofed = tex(width, height)
        self.dof_fbo = ctx.framebuffer([self.dofed])
        self.rays = tex(width // 2, height // 2)
        self.rays_fbo = ctx.framebuffer([self.rays])
        self.levels = []
        w, h = width // 2, height // 2
        for _ in range(7):
            t = tex(max(w, 1), max(h, 1))
            self.levels.append((ctx.framebuffer([t]), t))
            w, h = w // 2, h // 2
        self.ups = [(ctx.framebuffer([t2]), t2) for t2 in [tex(t.width, t.height) for _, t in self.levels[:-1]]]
        self.out = tex(width, height, 4, 'f1', linear=False)
        self.out_fbo = ctx.framebuffer([self.out])
        # value noise lattice and shape tables
        rng = np.random.default_rng(1220)
        r = rng.random((256, 256)).astype('f4')
        g = np.roll(r, (-17, -37), axis=(0, 1))  # g(x,y) = r(x+37, y+17): the next z slice
        b = rng.random((256, 256)).astype('f4')
        a = rng.random((256, 256)).astype('f4')
        noise = np.dstack([r, g, b, a])
        self.noise = ctx.texture((256, 256), 4, noise.tobytes(), dtype='f4')
        self.noise.filter = (moderngl.LINEAR, moderngl.LINEAR)
        self.seg = tex(SEG_W, 128, linear=False)
        self.part = tex(512, 3, linear=False)
        self.tpt = tex(SEG_W, 64, linear=False)
        self.tube = tex(512, 2, linear=False)
        self.text = None
        self.text_key = None
        self.caption_tex = {}

    # ----------------------------------------------------------------- programs
    def program(self, shot):
        if shot not in self.programs:
            src = SCENE_HEAD + ''.join(read(n) + '\n' for n in LIBRARY) + read(f'shots/{shot}.glsl') + SCENE_MAIN
            try:
                prog = self.ctx.program(vertex_shader=FULLSCREEN, fragment_shader=src)
            except Exception as e:
                Path(HERE / 'build').mkdir(exist_ok=True)
                (HERE / 'build' / f'failed_{shot}.glsl').write_text(src, encoding='utf-8')
                raise RuntimeError(f'shader {shot} failed to compile:\n{e}') from None
            self.programs[shot] = (prog, self.ctx.vertex_array(prog, []))
        return self.programs[shot]

    @staticmethod
    def set(prog, name, value):
        if name not in prog:
            return
        u = prog[name]
        if isinstance(value, np.ndarray):
            if u.array_length > 1:
                # pad short arrays with zeros up to the declared length
                flat = value.reshape(-1)
                full = np.zeros(u.array_length * u.dimension, dtype=flat.dtype)
                full[:min(len(flat), len(full))] = flat[:len(full)]
                value = full
            u.write(value.tobytes())
        elif isinstance(value, (list, tuple)):
            if len(value) and isinstance(value[0], (list, tuple, np.ndarray)):
                flat = np.array(value, dtype='i4' if 'ivec' in str(u.fmt) or u.fmt.endswith('i') else 'f4')
                u.write(flat.tobytes())
            else:
                u.value = tuple(float(v) for v in value)
        elif isinstance(value, bool):
            u.value = int(value)
        else:
            u.value = value

    # ------------------------------------------------------------------- shapes
    def upload_shapes(self, prog, state):
        polys = state.get('polys', {})
        segs, parts, grange, gbox = [], [], np.zeros((16, 2), 'i4'), np.zeros((16, 4), 'f4')
        gbox[:] = (1e9, 1e9, -1e9, -1e9)
        nseg = 0
        for g in sorted(polys):
            first = len(parts)
            lo = np.array([1e9, 1e9])
            hi = -lo
            for item in polys[g]:
                poly, k, mat = (item + (0.0, 0.0))[:3] if isinstance(item, tuple) else (item, 0.0, 0.0)
                poly = np.asarray(poly, 'f4')
                a, b = poly, np.roll(poly, -1, axis=0)
                segs.append(np.hstack([a, b]))
                pl, ph = poly.min(0), poly.max(0)
                parts.append((nseg, len(poly), k, mat, *pl, *ph))
                nseg += len(poly)
                lo, hi = np.minimum(lo, pl), np.maximum(hi, ph)
            grange[g] = (first, len(parts) - first)
            gbox[g] = (*lo, *hi)
        if segs:
            data = np.vstack(segs).astype('f4')
            rows = (len(data) + SEG_W - 1) // SEG_W
            pad = np.zeros((rows * SEG_W, 4), 'f4')
            pad[:len(data)] = data
            self.seg.write(pad.tobytes(), viewport=(0, 0, SEG_W, rows))
            ptab = np.zeros((3, 512, 4), 'f4')
            for j, (s, c, k, mat, x0, y0, x1, y1) in enumerate(parts):
                ptab[0, j] = (s, c, k, mat)
                ptab[1, j] = (x0, y0, x1, y1)
            self.part.write(ptab.tobytes())
        self.set(prog, 'u_grange', grange)
        self.set(prog, 'u_gbox', gbox)
        tubes = state.get('tubes', {})
        trange, tbox = np.zeros((8, 2), 'i4'), np.zeros((8, 4), 'f4')
        tbox[:] = (1e9, 1e9, -1e9, -1e9)
        pts, ttab, npt = [], [], 0
        for g in sorted(tubes):
            first = len(ttab)
            lo = np.array([1e9, 1e9])
            hi = -lo
            for item in tubes[g]:
                arr, k = item if isinstance(item, tuple) else (item, 0.0)
                arr = np.asarray(arr, 'f4')
                pts.append(arr)
                r = arr[:, 2].max()
                pl, ph = arr[:, :2].min(0) - r, arr[:, :2].max(0) + r
                ttab.append((npt, len(arr), k, 0.0, *pl, *ph))
                npt += len(arr)
                lo, hi = np.minimum(lo, pl), np.maximum(hi, ph)
            trange[g] = (first, len(ttab) - first)
            tbox[g] = (*lo, *hi)
        if pts:
            data = np.vstack(pts).astype('f4')
            rows = (len(data) + SEG_W - 1) // SEG_W
            pad = np.zeros((rows * SEG_W, 4), 'f4')
            pad[:len(data)] = data
            self.tpt.write(pad.tobytes(), viewport=(0, 0, SEG_W, rows))
            tt = np.zeros((2, 512, 4), 'f4')
            for j, (s, c, k, _, x0, y0, x1, y1) in enumerate(ttab):
                tt[0, j] = (s, c, k, 0)
                tt[1, j] = (x0, y0, x1, y1)
            self.tube.write(tt.tobytes())
        self.set(prog, 'u_trange', trange)
        self.set(prog, 'u_tbox', tbox)

    def use_text(self, key, maker):
        """Bind a full-frame single-channel text mask made by maker(w, h) -> PIL L image."""
        if key != self.text_key:
            im = maker(self.w, self.h).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
            if self.text is not None:
                self.text.release()
            self.text = self.ctx.texture((self.w, self.h), 1, im.tobytes())
            self.text.filter = (moderngl.LINEAR, moderngl.LINEAR)
            self.text_key = key
        return self.text

    # ------------------------------------------------------------------- frames
    def accumulate(self, target, shot, states, tiles=1):
        """Average the sub-frames in `states` (each a dict) into accumulation target 0 or 1."""
        fbo, col, aux = self.acc[target]
        prog, vao = self.program(shot.shader)
        ctx = self.ctx
        fbo.use()
        fbo.clear(0, 0, 0, 0)
        ctx.enable(moderngl.BLEND)
        ctx.blend_func = moderngl.ONE, moderngl.ONE
        ctx.blend_equation = moderngl.FUNC_ADD
        n = len(states)
        self.noise.use(0)
        self.seg.use(1)
        self.part.use(2)
        self.tpt.use(3)
        self.tube.use(4)
        for name, unit in [('u_noise', 0), ('u_seg', 1), ('u_part', 2), ('u_tpt', 3), ('u_tube', 4), ('u_text', 5)]:
            self.set(prog, name, unit)
        for i, (st, jitter) in enumerate(states):
            if 'text' in st:
                self.use_text(*st['text']).use(5)
            self.upload_shapes(prog, st)
            self.set(prog, 'u_res', (self.w, self.h))
            self.set(prog, 'u_px', 2.0 / self.h)
            self.set(prog, 'u_jitter', jitter)
            self.set(prog, 'u_weight', 1.0 / n)
            self.set(prog, 'u_time', st['t'])
            for k, v in st.get('u', {}).items():
                self.set(prog, k, v)
            if tiles <= 1:
                vao.render(vertices=3)
            else:
                band = (self.h + tiles - 1) // tiles
                for j in range(tiles):
                    fbo.scissor = (0, j * band, self.w, band)
                    vao.render(vertices=3)
                    ctx.finish()
                fbo.scissor = None
        ctx.disable(moderngl.BLEND)

    def run(self, name, fbo, **uniforms):
        prog = self.post[name]
        fbo.use()
        for k, v in uniforms.items():
            self.set(prog, k, v)
        self.vao[name].render(vertices=3)

    def finish(self, look, mix=None, caption=None):
        """Post-process the accumulated image into 8-bit RGB. `mix` blends target 1 over 0."""
        ctx = self.ctx
        ctx.disable(moderngl.BLEND)
        _, col0, aux0 = self.acc[0]
        _, col1, aux1 = self.acc[1]
        col0.use(0)
        aux0.use(1)
        col1.use(2)
        aux1.use(3)
        self.run('mix', self.mix_fbo, u_a=0, u_aa=1, u_b=2, u_ba=3, u_w=float(mix or 0.0), u_mode=int(look.get('mix_mode', 0)))
        src = self.mixed
        if look.get('dof', 0) > 0:
            self.mixed.use(0)
            self.mixed_aux.use(1)
            self.run('dof', self.dof_fbo, u_col=0, u_aux=1, u_res=(self.w, self.h), u_max=float(look['dof']) * self.h / 1080.0)
            src = self.dofed
        # light shafts from the luminance in aux.r toward a light position
        rays = look.get('rays', 0.0)
        self.mixed_aux.use(0)
        self.run('rays', self.rays_fbo, u_aux=0, u_light=look.get('light', (0.5, 0.5)), u_decay=look.get('decay', 0.965),
                 u_len=look.get('ray_len', 0.6), u_on=float(rays > 0))
        # bloom pyramid
        src.use(0)
        prev = src
        for i, (fbo, t) in enumerate(self.levels):
            prev.use(0)
            self.run('down', fbo, u_src=0, u_texel=(1.0 / prev.width, 1.0 / prev.height), u_first=int(i == 0),
                     u_thresh=look.get('thresh', 1.0))
            prev = t
        for i in range(len(self.levels) - 2, -1, -1):
            fbo, t = self.ups[i]
            prev.use(0)
            self.levels[i][1].use(1)
            self.run('up', fbo, u_src=0, u_base=1, u_texel=(1.0 / prev.width, 1.0 / prev.height))
            prev = t
        src.use(0)
        prev.use(1)
        self.rays.use(2)
        cap_on = 0.0
        if caption is not None:
            tex, rect, alpha = caption
            tex.use(3)
            cap_on = alpha
            self.set(self.post['final'], 'u_caprect', rect)
        self.set(self.post['final'], 'u_cap', 3)
        g = dict(u_src=0, u_bloom=1, u_rays=2, u_capa=float(cap_on), u_res=(self.w, self.h))
        g['u_exposure'] = look.get('exposure', 1.0)
        g['u_bloomk'] = look.get('bloom', 0.06)
        g['u_raysk'] = float(rays)
        g['u_raycol'] = look.get('ray_color', (1.0, 0.9, 0.75))
        g['u_tint'] = look.get('tint', (1.0, 1.0, 1.0))
        g['u_lift'] = look.get('lift', (0.0, 0.0, 0.0))
        g['u_sat'] = look.get('sat', 1.0)
        g['u_contrast'] = look.get('contrast', 1.0)
        g['u_vignette'] = look.get('vignette', 0.35)
        g['u_grain'] = look.get('grain', 0.035)
        g['u_fade'] = look.get('fade', 0.0)
        g['u_flash'] = look.get('flash', 0.0)
        g['u_flashcol'] = look.get('flash_color', (1.0, 1.0, 1.0))
        g['u_seed'] = float(look.get('seed', 0.0))
        g['u_ca'] = look.get('ca', 0.6)
        self.run('final', self.out_fbo, **g)
        return self.out_fbo.read(components=3, alignment=1)

    def caption_texture(self, key, maker):
        """maker(w, h) -> (premultiplied RGBA strip, strip height as a fraction of the frame)."""
        if key not in self.caption_tex:
            im, frac = maker(self.w, self.h)
            im = im.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
            t = self.ctx.texture(im.size, 4, im.tobytes())
            t.filter = (moderngl.LINEAR, moderngl.LINEAR)
            self.caption_tex[key] = (t, (0.0, 0.0, 1.0, frac))
        return self.caption_tex[key]


def jitters(n, frame):
    """Sub-pixel offsets (Halton 2,3) and shutter offsets in [-0.25, 0.25] of a frame."""
    out = []
    for i in range(n):
        k = i + 1 + (frame * 7) % 5 * 0
        jx, jy = halton(k, 2) - 0.5, halton(k, 3) - 0.5
        shutter = ((i + 0.5) / n - 0.5) * 0.5
        out.append(((jx, jy), shutter))
    return out


class Encoder:
    """Pipes RGB frames to FFmpeg, writing a 4K master and optionally a 1080p copy."""

    def __init__(self, path4k, path1080, w, h, fps, crf=16):
        vf = 'vflip'
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-video_size', f'{w}x{h}',
               '-framerate', str(fps), '-i', 'pipe:0']
        color = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
        enc = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'film', '-pix_fmt', 'yuv420p']
        conv = 'in_range=full:out_range=tv:out_color_matrix=bt709'
        if path1080 and h > 1080:
            cmd += ['-filter_complex', f'[0:v]{vf},split=2[a][b];[a]scale={w}:{h}:{conv}[m];'
                                       f'[b]scale=1920:1080:flags=lanczos:{conv}[s]',
                    '-map', '[m]', *enc, '-crf', str(crf), *color, str(path4k),
                    '-map', '[s]', *enc, '-crf', str(crf + 1), *color, str(path1080)]
        else:
            cmd += ['-vf', f'{vf},scale={w}:{h}:{conv}', *enc, '-crf', str(crf), *color, str(path4k)]
        self.proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    def write(self, data):
        self.proc.stdin.write(data)

    def close(self):
        self.proc.stdin.close()
        if self.proc.wait():
            raise RuntimeError('ffmpeg failed')
