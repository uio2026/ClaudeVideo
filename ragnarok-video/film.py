"""Render Wolf-Age: stills for checking, shot segments, and the assembled film.

    python film.py stills --shot skywolf --at 2 6 9          # local times in a shot
    python film.py stills --t 30 75                          # global times
    python film.py render [--uhd] [--shots name ...]         # shot segments into build/
    python film.py assemble [--uhd]                          # join segments, add sound
"""
import argparse
import subprocess
import time
from pathlib import Path

from PIL import Image

import captions
import shots  # noqa: F401  (registers the shots)
from render import Engine, Encoder, jitters
from timeline import FPS, SHOTS, find, starts, total_frames

HERE = Path(__file__).resolve().parent
BUILD = HERE / 'build'
OUT = HERE / 'out'
TITLE = 'Wolf-Age'


def frame_image(engine, idx, lf, samples=None, with_caption=True):
    """Render local frame lf of shot idx; returns RGB bytes (bottom-up)."""
    sh = SHOTS[idx]
    n = samples or sh.samples
    t_center = lf / FPS
    js = jitters(n, lf)
    states = [(sh.state(t_center + so / FPS), j) for j, so in js]
    look = dict(sh.state(t_center).get('look', {}))
    mix = None
    if sh.dissolve > 0 and t_center < sh.dissolve and idx > 0:
        prev = SHOTS[idx - 1]
        pt = prev.dur + t_center
        pstates = [(prev.state(pt + so / FPS), j) for j, so in js]
        engine.accumulate(0, prev, pstates, prev.tiles)
        engine.accumulate(1, sh, states, sh.tiles)
        mix = t_center / sh.dissolve
        plook = prev.state(pt).get('look', {})
        look = blend_look(plook, look, mix)
        look['mix_mode'] = sh.mix_mode
    else:
        engine.accumulate(0, sh, states, sh.tiles)
    look['seed'] = lf + idx * 1000
    cap = None
    if with_caption:
        gt = (starts()[idx] + lf) / FPS
        c = captions.active(gt, starts())
        if c:
            key, maker, alpha = c
            tex, rect = engine.caption_texture(key, maker)
            cap = (tex, rect, alpha)
    return engine.finish(look, mix, cap)


def blend_look(a, b, w):
    out = dict(b)
    for k in set(a) | set(b):
        if k in ('light', 'dof'):
            out[k] = b.get(k, a.get(k)) if w > 0.5 else a.get(k, b.get(k))
            continue
        va, vb = a.get(k), b.get(k)
        if va is None or vb is None:
            continue
        if isinstance(va, tuple):
            out[k] = tuple(x + (y - x) * w for x, y in zip(va, vb))
        elif isinstance(va, (int, float)):
            out[k] = va + (vb - va) * w
    return out


def save(engine, data, path):
    im = Image.frombytes('RGB', (engine.w, engine.h), data).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    im.save(path, quality=92)


def cmd_stills(opt):
    BUILD.mkdir(exist_ok=True)
    w = opt.width
    h = w * 9 // 16
    eng = Engine(w, h)
    st = starts()
    jobs = []
    if opt.shot:
        idx = find(opt.shot)
        for t in opt.at:
            jobs.append((idx, min(int(round(t * FPS)), SHOTS[idx].frames - 1), f'{opt.shot}_{t:05.2f}'))
    for t in opt.t or []:
        f = int(round(t * FPS))
        for i, s in enumerate(SHOTS):
            if st[i] <= f < st[i] + s.frames:
                jobs.append((i, f - st[i], f'g{t:06.2f}_{s.name}'))
    for idx, lf, tag in jobs:
        t0 = time.perf_counter()
        data = frame_image(eng, idx, lf, opt.samples)
        path = BUILD / f'still_{tag}.jpg'
        save(eng, data, path)
        print(f'{path.name}  {time.perf_counter() - t0:.2f}s', flush=True)


def seg_paths(idx, uhd):
    sh = SHOTS[idx]
    d = BUILD / ('seg4k' if uhd else 'seg')
    d.mkdir(parents=True, exist_ok=True)
    stem = f'{idx:02d}_{sh.name}'
    return d / f'{stem}.mp4', (BUILD / 'seg' / f'{stem}.mp4') if uhd else None


def cmd_render(opt):
    w, h = (3840, 2160) if opt.uhd else (1920, 1080)
    eng = Engine(w, h)
    print(eng.renderer, w, h, flush=True)
    names = opt.shots or [s.name for s in SHOTS]
    for name in names:
        idx = find(name)
        sh = SHOTS[idx]
        main, small = seg_paths(idx, opt.uhd)
        if small:
            small.parent.mkdir(parents=True, exist_ok=True)
        if opt.skip and main.exists():
            continue
        enc = Encoder(main, small, w, h, FPS, crf=17 if opt.uhd else 16)
        t0 = time.perf_counter()
        try:
            for lf in range(sh.frames):
                enc.write(frame_image(eng, idx, lf))
                if lf % 48 == 47:
                    el = time.perf_counter() - t0
                    print(f'{sh.name}: {lf + 1}/{sh.frames}  {(lf + 1) / el:.2f} fps', flush=True)
        finally:
            enc.close()
        print(f'{sh.name} done in {time.perf_counter() - t0:.0f}s', flush=True)


def cmd_preview(opt):
    """The whole film (or a slice) at low resolution, with captions, for checking pace and continuity."""
    w = opt.width
    h = w * 9 // 16
    eng = Engine(w, h)
    BUILD.mkdir(exist_ok=True)
    path = BUILD / 'preview.mp4'
    cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-video_size', f'{w}x{h}',
           '-framerate', str(FPS), '-i', 'pipe:0']
    audio = BUILD / 'audio.wav'
    if audio.exists() and opt.start == 0:
        cmd += ['-i', str(audio), '-c:a', 'aac', '-b:a', '192k', '-shortest']
    cmd += ['-vf', 'vflip', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', str(path)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    st = starts()
    f0 = int(opt.start * FPS)
    f1 = total_frames() if opt.end is None else int(opt.end * FPS)
    t0 = time.perf_counter()
    for f in range(f0, f1):
        idx = max(i for i in range(len(SHOTS)) if st[i] <= f)
        proc.stdin.write(frame_image(eng, idx, f - st[idx], opt.samples))
        if f % 240 == 239:
            print(f'{f + 1}/{f1}  {(f + 1 - f0) / (time.perf_counter() - t0):.1f} fps', flush=True)
    proc.stdin.close()
    proc.wait()
    print('wrote', path)


def cmd_assemble(opt):
    OUT.mkdir(exist_ok=True)
    audio = BUILD / 'audio.wav'
    for uhd in ([True, False] if opt.uhd else [False]):
        segs = [seg_paths(i, uhd)[0] if uhd else (BUILD / 'seg' / f'{i:02d}_{s.name}.mp4') for i, s in enumerate(SHOTS)]
        missing = [str(p) for p in segs if not p.exists()]
        if missing:
            raise SystemExit('missing segments: ' + ', '.join(missing))
        lst = BUILD / ('concat4k.txt' if uhd else 'concat.txt')
        lst.write_text(''.join(f"file '{p.as_posix()}'\n" for p in segs), encoding='utf-8')
        name = f'{TITLE} - 4K.mp4' if uhd else f'{TITLE}.mp4'
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst)]
        if audio.exists():
            cmd += ['-i', str(audio), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '320k', '-shortest']
        cmd += ['-c:v', 'copy', '-movflags', '+faststart', str(OUT / name)]
        subprocess.run(cmd, check=True)
        print('wrote', OUT / name, flush=True)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('stills')
    a.add_argument('--shot')
    a.add_argument('--at', nargs='*', type=float, default=[])
    a.add_argument('--t', nargs='*', type=float)
    a.add_argument('--width', type=int, default=1280)
    a.add_argument('--samples', type=int, default=None)
    r = sub.add_parser('render')
    r.add_argument('--uhd', action='store_true')
    r.add_argument('--shots', nargs='*')
    r.add_argument('--skip', action='store_true', help='keep segments that already exist')
    v = sub.add_parser('preview')
    v.add_argument('--width', type=int, default=960)
    v.add_argument('--samples', type=int, default=2)
    v.add_argument('--start', type=float, default=0.0)
    v.add_argument('--end', type=float, default=None)
    s = sub.add_parser('assemble')
    s.add_argument('--uhd', action='store_true')
    sub.add_parser('info')
    opt = ap.parse_args()
    if opt.cmd == 'stills':
        cmd_stills(opt)
    elif opt.cmd == 'render':
        cmd_render(opt)
    elif opt.cmd == 'assemble':
        cmd_assemble(opt)
    elif opt.cmd == 'preview':
        cmd_preview(opt)
    else:
        st = starts()
        for i, s in enumerate(SHOTS):
            print(f'{i:2d} {s.name:10s} {st[i] / FPS:7.2f}  {s.dur:6.2f}s  samples {s.samples}')
        print(f'total {total_frames() / FPS:.2f}s')


if __name__ == '__main__':
    main()
