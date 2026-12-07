"""Join the rendered picture with the levelled recording.

    python tools/mux.py    -> out/ballade_pour_adeline.mp4 (needs build/video.mp4 and build/audio.wav)

The audio is padded with silence (or trimmed) to the film's duration from web/timeline.js,
encoded as AAC 256 kbps; the H.264 picture is copied, not re-encoded.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, 'build', *p)
O = lambda *p: os.path.join(ROOT, 'out', *p)

with open(os.path.join(ROOT, 'web', 'timeline.js'), encoding='utf-8') as f:
    DUR = float(re.search(r'"duration"\s*:\s*([\d.]+)', f.read()).group(1))

for need in (B('video.mp4'), B('audio.wav')):
    if not os.path.exists(need):
        sys.exit(f'missing {need}')

os.makedirs(O(), exist_ok=True)
out = O('ballade_pour_adeline.mp4')
args = ['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('video.mp4'), '-i', B('audio.wav'),
        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
        '-af', 'apad', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
        '-t', f'{DUR:.3f}', '-movflags', '+faststart',
        '-metadata', 'title=Ballade pour Adeline · 水边的阿狄丽娜',
        '-metadata', 'comment=Julie Manet grows up through Berthe Morisot\'s paintings. Visuals generated in code.',
        '-metadata:s:a:0', 'language=eng', out]
r = subprocess.run(args, capture_output=True, text=True, encoding='utf-8', errors='replace')
if r.returncode:
    sys.stdout.reconfigure(encoding='utf-8'); print(r.stderr); sys.exit(r.returncode)
print('->', out)
