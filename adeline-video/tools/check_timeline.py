"""Check web/timeline.js (or another file) against the film's rules.

    python tools/check_timeline.py [timeline.js]

Prints 'timeline ok: <bpm> BPM, <n> paintings, <duration>' or lists problems and exits 1.
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT = os.path.join(ROOT, 'web', 'timeline.js')


def load_js(path):
    with open(path, encoding='utf-8') as f:
        text = f.read()
    start = text.index('{')
    end = text.rindex('}')
    return json.loads(text[start:end + 1])


def probe_duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def problems_of(path):
    try:
        tl = load_js(path)
    except (OSError, ValueError) as e:
        return [f'cannot read {path}: {e}'], None
    return problems(tl, os.path.abspath(path) == os.path.abspath(DEFAULT)), tl


def problems(tl, committed=False):
    """The film's rules for one timeline (a dict).  committed: it is web/timeline.js, so it must name audio.json's file.
    analyze.py calls this on its result before writing it."""
    probs = []
    with open(os.path.join(ROOT, 'art', 'catalog.json'), encoding='utf-8') as f:
        order = [w['id'] for w in json.load(f)['works']]
    with open(os.path.join(ROOT, 'audio.json'), encoding='utf-8') as f:
        audio_json = json.load(f)

    # the recording this timeline was built from
    a = tl.get('audio') or {}
    af = a.get('file')
    if not af:
        probs.append('timeline has no audio.file')
    else:
        full = os.path.join(ROOT, af)
        if not os.path.isfile(full):
            probs.append(f'audio file missing: {full}')
        else:
            try:
                d = probe_duration(full)
                if abs(d - a.get('duration', -1)) > 0.05:
                    probs.append(f'audio duration {d:.2f} s differs from timeline audio.duration {a.get("duration")}')
            except (ValueError, OSError) as e:
                probs.append(f'cannot probe {full}: {e}')
        if committed and af != audio_json['file']:
            probs.append(f'audio.file {af!r} differs from audio.json file {audio_json["file"]!r}')

    bpm = tl.get('bpm', 0)
    if not 50 <= bpm <= 90:
        probs.append(f'bpm {bpm} outside 50-90')
    beats = tl.get('beats', [])
    slots = tl.get('slots', [])
    end_note = tl.get('end_note', 0)
    if [s['id'] for s in slots] != order:
        probs.append('slots do not follow the catalog order')
    prev = 0.0
    for i, s in enumerate(slots):
        L = s['t1'] - s['t0']
        if not 6 <= L <= 20:
            probs.append(f'slot {s["id"]} lasts {L:.2f} s (need 6-20)')
        if abs(s['t0'] - prev) > 1e-6:
            probs.append(f'slot {s["id"]} starts at {s["t0"]} but the previous ends at {prev}')
        prev = s['t1']
        if i > 0 and beats and min(abs(b - s['t0']) for b in beats) > 0.1:
            probs.append(f'slot {s["id"]} starts {s["t0"]} not on a beat')
    if slots:
        if abs(slots[0]['t0']) > 1e-6:
            probs.append('first slot does not start at 0')
        if abs(slots[-1]['t1'] - end_note) > 1e-6:
            probs.append(f'last slot ends at {slots[-1]["t1"]}, not end_note {end_note}')
    gap = tl.get('duration', 0) - end_note
    if abs(gap - 6.0) > 0.5:
        probs.append(f'duration - end_note = {gap:.2f} (need 6.0 +- 0.5)')
    return probs


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    probs, tl = problems_of(path)
    if probs:
        print('timeline problems:')
        for p in probs:
            print(' -', p)
        sys.exit(1)
    print(f'timeline ok: {tl["bpm"]} BPM, {len(tl["slots"])} paintings, {tl["duration"]}')


if __name__ == '__main__':
    main()
