"""Tests for analyze.py on a synthetic recording.  python tools/test_analyze.py"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
PY = [sys.executable, '-I']
SR = 22050
BPM, START, DUR = 72.0, 0.5, 120.0


def pluck(freq, n):
    t = np.arange(n) / SR
    y = sum(np.exp(-t * (3 + 2 * h)) * np.sin(2 * np.pi * freq * h * t) / h for h in (1, 2, 3, 4))
    y[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    return y


def synth(path):
    y = np.zeros(int(DUR * SR) + SR)
    period = 60 / BPM
    notes = [220, 262, 330, 392]
    k = 0
    while START + k * period < DUR - 1:
        t = START + k * period
        for off, g in ((0, 1.0), (period / 2, 0.3)):
            n = int((t + off) * SR)
            seg = pluck(notes[k % 4] * (1 if off == 0 else 2), SR)
            y[n:n + SR] += g * seg[:len(y) - n]
        k += 1
    y = y[:int(DUR * SR)]
    t = np.arange(len(y)) / SR
    gain = np.where(t < 6, 0.1, 1.0)                                  # quiet start, about -20 dB
    gain = gain * np.where(t > DUR - 10, 10 ** (-30 * (t - (DUR - 10)) / 10 / 20), 1.0)  # fade, -30 dB
    y = 0.3 * y * gain / np.abs(y).max()
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype('<i2').tobytes())


def run(*args):
    return subprocess.run(PY + [os.path.join(HERE, *args[0].split('/'))] + list(args[1:]), capture_output=True, text=True,
                          encoding='utf-8', errors='replace')


def load(path):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


fails = []


def check(name, ok, detail=''):
    print(('ok   ' if ok else 'FAIL ') + name + (f'  {detail}' if detail and not ok else ''))
    if not ok:
        fails.append(name)


with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, 'tmp.wav')
    out = os.path.join(tmp, 'out')
    synth(wav)
    r = run('analyze.py', '--audio', wav, '--out', out)
    check('analyze runs on the synthetic recording', r.returncode == 0, r.stdout + r.stderr)
    tj = os.path.join(out, 'timeline.js')
    if r.returncode == 0 and os.path.isfile(tj):
        tl = load(tj)
        check('bpm within 1 of 72', abs(tl['bpm'] - BPM) <= 1, tl['bpm'])
        true = START + np.arange(0, 200) * 60 / BPM
        worst = max(float(np.min(np.abs(true - b))) for b in tl['beats'])
        check('every beat within 0.03 s of a true beat', worst <= 0.03, f'worst {worst:.3f}')
        check('audio.wav and preview_mix.m4a written',
              all(os.path.isfile(os.path.join(out, f)) for f in ('audio.wav', 'preview_mix.m4a', 'analysis.json')))
        c = run('check_timeline.py', tj)
        check('check_timeline accepts the timeline', c.returncode == 0, c.stdout + c.stderr)
    else:
        check('timeline written', False)

    miss = os.path.join(tmp, 'nowhere', 'missing.mp3')
    out2 = os.path.join(tmp, 'out2')
    r = run('analyze.py', '--audio', miss, '--out', out2)
    msg = r.stdout + r.stderr
    check('missing audio exits 1 naming file and music/', r.returncode == 1 and 'missing.mp3' in msg and 'music/' in msg, msg)
    check('missing audio writes nothing', not os.path.exists(out2))

print('FAILED: ' + ', '.join(fails) if fails else 'all ok')
sys.exit(1 if fails else 0)
