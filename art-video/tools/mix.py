"""Mix narration and score, normalise loudness, and mux with the rendered picture.

    python tools/mix.py          -> build/mix.wav, build/preview_mix.m4a (for the live preview page)
    python tools/mix.py --mux    -> also out/forty_thousand_years_of_looking.mp4 (needs build/video.mp4)

The score is set 9 LU below the voice (it already ducks a further 5 dB while the narrator speaks),
gently shaped (less boom, a little air), then the mix is normalised in two passes to
-16 LUFS integrated and -1.5 dBTP.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, 'build', *p)
O = lambda *p: os.path.join(ROOT, 'out', *p)
TARGET = dict(I=-16.0, TP=-1.5, LRA=11.0)
MUSIC_UNDER_VOICE = 9.0
FPS = 30

with open(B('timeline.json'), encoding='utf-8') as f:
    tl = json.load(f)
DUR = round(tl['duration'] * FPS) / FPS


def run(args, capture=False):
    print('$', ' '.join(a if ' ' not in a else f'"{a}"' for a in args[:6]), '...')
    r = subprocess.run(args, capture_output=capture, text=True, encoding='utf-8', errors='replace')
    if r.returncode:
        print(r.stderr if capture else '')
        sys.exit(r.returncode)
    return r


def lufs(path, af=''):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', (af + ',' if af else '') + 'ebur128', '-f', 'null', '-'], capture=True)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1])


# voice: rumble cut, de-mud, presence, light glue compression, soft de-ess, centred
VOICE = ('highpass=f=75:poles=2,'
         'equalizer=f=230:t=q:w=1.1:g=-1.5,'
         'equalizer=f=3200:t=q:w=1.2:g=2.0,'
         'equalizer=f=11000:t=h:w=0.7:g=1.2,'
         'acompressor=threshold=-20dB:ratio=2.5:attack=6:release=140:makeup=2.5dB:knee=4,'
         'deesser=i=0.25')
MUSIC = 'equalizer=f=110:t=h:w=0.8:g=-3,equalizer=f=7500:t=h:w=0.7:g=2'

v_l = lufs(B('narration.wav'), VOICE)
m_l = lufs(B('music.wav'), MUSIC)
music_db = (v_l - MUSIC_UNDER_VOICE) - m_l
print(f'voice {v_l:.1f} LUFS, music {m_l:.1f} LUFS -> music gain {music_db:+.1f} dB')

FADE = f'afade=t=out:st={DUR - 2.6:.3f}:d=2.6'
PRE = (f'[0:a]{VOICE},pan=stereo|c0=c0|c1=c0,aformat=sample_fmts=fltp,apad,atrim=0:{DUR:.3f}[v];'
       f'[1:a]{MUSIC},volume={music_db:.2f}dB,aformat=sample_fmts=fltp,atrim=0:{DUR:.3f}[m];'
       f'[v][m]amix=inputs=2:normalize=0:duration=longest,{FADE}')

r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', B('narration.wav'), '-i', B('music.wav'),
         '-filter_complex', PRE + f",loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:print_format=json",
         '-f', 'null', '-'], capture=True)
m = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr)[-1])
print('measured:', {k: m[k] for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh')})
LN = (f"loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:"
      f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('narration.wav'), '-i', B('music.wav'),
     '-filter_complex', PRE + ',' + LN, '-c:a', 'pcm_s24le', '-ar', '48000', B('mix.wav')])
run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('mix.wav'), '-c:a', 'aac', '-b:a', '192k', B('preview_mix.m4a')])
r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', B('mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture=True)
summ = r.stderr[r.stderr.rfind('Summary'):]
print('final:', ' | '.join(re.sub(r'\s+', ' ', l).strip() for l in summ.splitlines() if re.search(r'I:|LRA:|Peak:', l)))

if '--mux' in sys.argv:
    os.makedirs(O(), exist_ok=True)
    out = O('forty_thousand_years_of_looking.mp4')
    run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', B('video.mp4'), '-i', B('mix.wav'),
         '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
         '-shortest', '-movflags', '+faststart',
         '-metadata', 'title=Forty Thousand Years of Looking · 四万年的凝视',
         '-metadata', 'comment=Created by Uio and Claude. Narration: neural TTS. Original score synthesized in code. Artworks: public domain / Wikimedia Commons (see CREDITS.md).',
         '-metadata:s:a:0', 'language=eng', out])
    print('->', out)
