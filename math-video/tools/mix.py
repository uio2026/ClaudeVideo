"""Mix narration + background score, loudness-normalise, and mux with the rendered video.

    python tools/mix.py                 -> build/mix.wav, build/preview_mix.m4a
    python tools/mix.py --mux           -> also out/math_beauty_promo.mp4 (needs build/video.mp4)
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, 'build', *p)
O = lambda *p: os.path.join(ROOT, 'out', *p)

MUSIC_DB = -8.5           # upbeat score: sits ~12 dB under the voice while she speaks (it is already ducked)
TARGET = dict(I=-16.0, TP=-1.5, LRA=11.0)

with open(B('timeline.json'), encoding='utf-8') as f:
    DUR = json.load(f)['duration']
FPS = 30
DUR = round(DUR * FPS) / FPS   # match the rendered frame count


def run(args, capture=False):
    print('$', ' '.join(a if ' ' not in a else f'"{a}"' for a in args[:6]), '...')
    r = subprocess.run(args, capture_output=capture, text=True, encoding='utf-8', errors='replace')
    if r.returncode:
        print(r.stderr if capture else '')
        sys.exit(r.returncode)
    return r


# voice chain: rumble cut, de-mud, presence, gentle glue compression, soft de-ess, centred stereo
VOICE = ('highpass=f=75:poles=2,'
         'equalizer=f=220:t=q:w=1.1:g=-1.5,'
         'equalizer=f=3200:t=q:w=1.2:g=2.0,'
         'equalizer=f=11000:t=h:w=0.7:g=1.2,'
         'acompressor=threshold=-20dB:ratio=2.5:attack=6:release=140:makeup=2.5dB:knee=4,'
         'deesser=i=0.25,'
         'pan=stereo|c0=c0|c1=c0,aformat=sample_fmts=fltp')
FADE = f'afade=t=out:st={DUR - 2.4:.3f}:d=2.4'
PRE = (f'[0:a]{VOICE},apad,atrim=0:{DUR:.3f}[v];'
       f'[1:a]volume={MUSIC_DB}dB,atrim=0:{DUR:.3f}[m];'
       f'[v][m]amix=inputs=2:normalize=0:duration=longest,{FADE}')

# pass 1: measure
r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', B('narration.wav'), '-i', B('music.wav'),
         '-filter_complex', PRE + f",loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:print_format=json",
         '-f', 'null', '-'], capture=True)
m = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr)[-1])
print('measured:', {k: m[k] for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh')})

# pass 2: apply (linear gain, so dynamics and the duck are preserved)
LN = (f"loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:"
      f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
      'aresample=48000')
run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('narration.wav'), '-i', B('music.wav'),
     '-filter_complex', PRE + ',' + LN, '-c:a', 'pcm_s24le', '-ar', '48000', B('mix.wav')])
run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('mix.wav'), '-c:a', 'aac', '-b:a', '192k', B('preview_mix.m4a')])

r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', B('mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture=True)
summ = r.stderr[r.stderr.rfind('Summary'):]
print('final:', ' | '.join(re.sub(r'\s+', ' ', l).strip() for l in summ.splitlines() if re.search(r'I:|LRA:|Peak:', l)))

if '--mux' in sys.argv:
    os.makedirs(O(), exist_ok=True)
    out = O('math_beauty_promo.mp4')
    run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('video.mp4'), '-i', B('mix.wav'),
         '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
         '-shortest', '-movflags', '+faststart',
         '-metadata', 'title=The Beauty of Mathematics · 数学之美',
         '-metadata:s:a:0', 'language=eng', out])
    print('->', out)
