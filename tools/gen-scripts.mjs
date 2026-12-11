// Writes build.ps1 / build.sh / clean.ps1 / clean.sh for each video from its entry in VIDEOS below.
// Scripts stay ASCII-only so Windows PowerShell 5.1 reads them correctly without a BOM.
// Usage (from the repository root): node tools/gen-scripts.mjs . [video ...]   (no video names = every video)
// A new film: add its entry to VIDEOS (title, film file, steps, what clean keeps), then run this for it.
import fs from 'node:fs';
import path from 'node:path';

const repo = process.argv[2];
const PY_PS = "$py = if ($env:OS -eq 'Windows_NT' -or -not (Get-Command python3 -ErrorAction SilentlyContinue)) { 'python' } else { 'python3' }";

const VIDEOS = {
  'ielts-video': {
    title: 'IELTS, Explained', what: 'narration, score, mix, picture, final film, covers', film: 'ielts_explained.mp4', workers: 6, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    covers: ['cover.jpg', 'cover-vertical.jpg'],
    steps: [
      ['tts', 'py', 'tools/tts.py', 'narration, word timings, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the original score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score at -16 LUFS -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/ielts_explained.mp4'],
      ['cover', 'node', 'tools/cover.mjs', 'web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'li-sao-video': {
    title: 'Li Sao', what: 'checked text and script, pictures, narration, score, mix, picture, final film, covers', film: 'li_sao.mp4', workers: 8, keep: ['tts', 'art_src', 'src'],
    keepNote: 'build/art_src (downloads), build/src (the source text) and build/tts (narration, cached by text)',
    kept: 'The subtitles in out/, script.md, web/timeline.js, web/art.js and CREDITS.md are kept: they are committed.',
    keptSh: '(the committed subtitles, script.md and web/*.js are kept)',
    covers: ['cover.jpg', 'cover-vertical.jpg'],
    steps: [
      ['check', 'py', ['tools/verify_text.py', 'tools/check_script.py', 'tools/script_md.py'], 'the poem matches the Chuci buzhu text, every glyph is in the fonts -> script.md'],
      ['fetch', 'py', 'tools/fetch_art.py', 'pictures from Wikimedia Commons, licences checked -> build/art, web/art.js, CREDITS.md'],
      ['tts', 'py', 'tools/tts.py', 'narration, the time of every character, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/li_sao.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'the two covers -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'ren-an-video': {
    title: 'Letter to Ren An (Bao Ren An Shu)', what: 'checked script, pictures, narration, score, mix, picture, final film, covers', film: 'ren_an_letter.mp4', workers: 6, keep: ['tts', 'art_src'],
    keepNote: 'build/art_src (downloads) and build/tts (narration, cached by text)',
    kept: 'The subtitles in out/, translation.md, web/timeline.js, web/art.js and CREDITS.md are kept: they are committed.',
    keptSh: '(the committed subtitles, translation.md and web/*.js are kept)',
    covers: ['cover.jpg', 'cover-vertical.jpg'],
    steps: [
      ['check', 'py', ['tools/check_script.py', 'tools/translation.py'], 'the letter matches its source text, every glyph is in the fonts -> translation.md'],
      ['fetch', 'py', 'tools/fetch_art.py', 'pictures from Wikimedia Commons, licences checked -> build/art, web/art.js, CREDITS.md'],
      ['tts', 'py', 'tools/tts.py', 'narration, the time of every character, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/ren_an_letter.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'the two covers -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'norse-video': {
    title: 'Twilight of the Gods', what: 'checked pictures, narration, score, mix, picture, final film', film: 'twilight_of_the_gods.mp4', workers: 6, keep: ['tts', 'art_src'],
    keepNote: 'build/art_src (downloads) and build/tts (narration, cached by text)',
    steps: [
      ['fetch', 'py', 'tools/fetch_art.py', 'pictures from Wikimedia Commons, checked -> build/art, web/art.js, CREDITS.md'],
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/twilight_of_the_gods.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'attention-video': {
    title: 'Attention Is All You Need, Explained', what: 'the paper, checked numbers, narration, score, mix, picture, final film', film: 'attention_is_all_you_need.mp4', workers: 6, keep: ['tts', 'paper'],
    keepNote: 'build/paper (the downloaded paper and its figures) and build/tts (narration, cached by text)',
    steps: [
      ['fetch', 'py', 'tools/fetch_paper.py', 'the paper from arXiv (or ../papers), checked, its figures and tables -> build/paper, web/paper.js'],
      ['verify', 'py', 'tools/verify.py', 'every number the film shows, checked against the paper or recomputed (stops the build on a failure)'],
      ['tts', 'py', 'tools/tts.py', 'script check (male narrator pinned), narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/attention_is_all_you_need.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'adeline-video': {
    title: 'Ballade pour Adeline', what: 'checked pictures, beats and phrases from the recording, picture, final film', film: 'ballade_pour_adeline.mp4', workers: 6, keep: ['art_src'],
    keepNote: 'build/art_src (the downloaded pictures)', example: 'analyze', kept: 'web/timeline.js is kept: it is committed to the repository.', keptSh: '(the committed web/timeline.js is kept)',
    steps: [
      ['fetch', 'py', 'tools/fetch_art.py', 'pictures from Wikimedia Commons, checked -> build/art, web/art.js, CREDITS.md'],
      ['analyze', 'py', ['tools/analyze.py', 'tools/check_timeline.py'], 'beats, phrases and a slot per painting from the recording, checked; the levelled audio -> web/timeline.js, build/audio.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mux.py', 'picture + the recording -> out/ballade_pour_adeline.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'galois-video': {
    title: 'Why There Is No Quintic Formula', what: 'checked mathematics, narration, score, mix, picture, final film', film: 'why_no_quintic_formula.mp4', workers: 6, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    covers: ['cover.jpg', 'cover-vertical.jpg'],
    steps: [
      ['verify', 'py', 'tools/verify.py', 'every computed claim the film shows, checked (stops the build on a failure)'],
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/why_no_quintic_formula.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'puzzle-video': {
    title: 'Rubik\'s Cube Solving Tutorial', what: 'checked example solves, narration, score, mix, picture, final film', film: 'rubiks_cube_solving_tutorial.mp4', workers: 6, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    steps: [
      ['solve', 'node', 'tools/solve.mjs', 'the three example solves, checked stage by stage -> web/solves.js'],
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, following the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/rubiks_cube_solving_tutorial.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'civilization-video': {
    title: 'The Long Fire', what: 'pictures and data, narration, score, mix, picture, final film', film: 'the_long_fire.mp4', workers: 6, keep: ['src', 'tts'],
    keepNote: 'build/src (downloads) and build/tts (narration, cached by text)',
    steps: [
      ['assets', 'py', 'tools/fetch_assets.py', 'pictures, map, CO2 data -> build/img, build/*.js, CREDITS.md'],
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/the_long_fire.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'algebra-video': {
    title: 'The Beauty of Abstract Algebra', what: 'narration, data, score, picture, final film', film: 'the_beauty_of_abstract_algebra.mp4', workers: 6, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    steps: [
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['data', 'py', 'tools/data.py', 'precomputed picture data -> web/data.js'],
      ['music', 'py', 'tools/music.py', 'the score, synced to the timeline -> build/music.wav'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'voice + score, then picture + sound -> out/the_beauty_of_abstract_algebra.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'art-video': {
    title: 'Forty Thousand Years of Looking', what: 'artworks, narration, score, mix, picture, final film', film: 'forty_thousand_years_of_looking.mp4', workers: 5, keep: ['tts', 'art_src'],
    keepNote: 'build/art_src (downloads) and build/tts (narration, cached by text)',
    steps: [
      ['assets', 'py', 'tools/fetch_art.py', 'artworks from Wikimedia Commons -> build/art, web/art.js, CREDITS.md'],
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, synced to the timeline -> build/music.wav'],
      ['mix', 'py', 'tools/mix.py', 'voice + score -> build/mix.wav, build/preview_mix.m4a'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'picture + sound -> out/forty_thousand_years_of_looking.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'math-video': {
    title: 'The Beauty of Mathematics', what: 'narration, score, picture, final film', film: 'math_beauty_promo.mp4', workers: 5, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    steps: [
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score -> build/music.wav'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'voice + score, then picture + sound -> out/math_beauty_promo.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
  'stardust-video': {
    title: 'From Stardust to Thought', what: 'narration, score, picture, final film', film: 'from_stardust_to_thought.mp4', workers: 6, keep: ['tts'],
    keepNote: 'build/tts (narration, cached by text)',
    steps: [
      ['tts', 'py', 'tools/tts.py', 'narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt'],
      ['music', 'py', 'tools/music.py', 'the score, synced to the timeline -> build/music.wav'],
      ['render', 'node', 'tools/render.mjs video --workers $W', 'every frame through headless Chrome -> build/video.mp4'],
      ['mux', 'py', 'tools/mix.py --mux', 'voice + score, then picture + sound -> out/from_stardust_to_thought.mp4'],
      ['cover', 'node', 'tools/render.mjs cover', 'one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)'],
    ],
  },
};

const pad = (s, n) => s + ' '.repeat(Math.max(1, n - s.length));

function buildPs1(c) {
  const names = c.steps.map(s => s[0]);
  const set = names.map(n => `'${n}'`).join(', ');
  const body = c.steps.map(([n, kind, cmd, note]) => {
    const one = c1 => kind === 'py' ? `& $py ${c1}` : `node ${c1.replace('$W', '$Workers')}`;
    const call = [].concat(cmd).map(one).join('; if ($LASTEXITCODE) { return }; ');
    return `  ${pad(n, 7)}= ${pad(`{ ${call} }`, 56)}# ${note}`;
  }).join('\n');
  return `<#
.SYNOPSIS
  Builds "${c.title}" from source: ${c.what}.
  Runs in Windows PowerShell 5.1 and in PowerShell 7 (pwsh) on Windows, macOS and Linux.

.EXAMPLE
  ./build.ps1                      # everything, in order  -> out/${c.film}
  ./build.ps1 -Step ${pad(c.example || 'music', 15)}# one step only (${names.join(', ')})
  ./build.ps1 -From ${pad(c.example || 'music', 15)}# this step and every step after it
  ./build.ps1 -Workers 4           # fewer render workers on a smaller machine
#>
param(
  [ValidateSet(${set})] [string]$Step,
  [ValidateSet(${set})] [string]$From,
  [int]$Workers = ${c.workers}
)
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot
# Windows installs Python as 'python'; macOS and most Linux systems only have 'python3'.
${PY_PS}

$steps = [ordered]@{
${body}
}

foreach ($tool in $py, 'node', 'ffmpeg') {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is not on the PATH (see README.md, 'Requirements')" }
}
# Packages are shared by all videos in ../node_modules; npm install here fills that shared folder.
if (-not (Test-Path ../node_modules)) { Write-Host '== npm install' -ForegroundColor Cyan; npm install; if ($LASTEXITCODE) { throw 'npm install failed' } }

$names = @($steps.Keys)
if ($Step) { $run = @($Step) }
elseif ($From) { $run = $names[($names.IndexOf($From))..($names.Count - 1)] }
else { $run = $names }

$t0 = Get-Date
foreach ($name in $run) {
  Write-Host "== $name" -ForegroundColor Cyan
  $s = Get-Date
  # A step fails on its exit code only. Windows PowerShell 5.1 would otherwise stop on any line a tool
  # writes to stderr (a progress note or warning) whenever the output is redirected.
  $ErrorActionPreference = 'Continue'
  & $steps[$name]
  $code = $LASTEXITCODE
  $ErrorActionPreference = 'Stop'
  if ($code) { throw "step '$name' failed (exit code $code)" }
  Write-Host ("   {0} done in {1:n1} min" -f $name, ((Get-Date) - $s).TotalMinutes)
}
Write-Host ("== finished in {0:n1} min" -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green
if (Test-Path out/${c.film}) { Write-Host "-> $(Resolve-Path out/${c.film})" }
`;
}

function buildSh(c) {
  const names = c.steps.map(s => s[0]);
  const cases = c.steps.map(([n, kind, cmd]) => {
    const one = c1 => kind === 'py' ? `"$PY" ${c1}` : `node ${c1.replace('$W', '"$WORKERS"')}`;
    const call = [].concat(cmd).map(one).join(' && ');
    return `    ${pad(n + ')', 8)}${call} ;;`;
  }).join('\n');
  return `#!/usr/bin/env sh
# Builds "${c.title}" from source (Linux, macOS, or Git Bash on Windows).
#   ./build.sh                 everything, in order  -> out/${c.film}
#   ./build.sh ${pad(c.example || 'music', 16)}one step only (${names.join(', ')})
#   ./build.sh --from ${pad(c.example || 'music', 9)}this step and every step after it
#   WORKERS=4 ./build.sh       fewer render workers on a smaller machine
set -e
cd "$(dirname "$0")"
WORKERS="\${WORKERS:-${c.workers}}"
STEPS="${names.join(' ')}"
# Use the first Python that really runs: macOS and most Linux systems have python3, Windows has python
# (where python3 may be only the Microsoft Store placeholder).
PY=""
for c in python3 python; do "$c" -c "import sys" >/dev/null 2>&1 && { PY="$c"; break; }; done

run_step() {
  echo "== $1"
  case "$1" in
${cases}
    *) echo "unknown step: $1 (use one of: $STEPS)"; exit 1 ;;
  esac
}

[ -n "$PY" ] || { echo "python3 is not on the PATH (see README.md)"; exit 1; }
for tool in node ffmpeg; do command -v "$tool" >/dev/null 2>&1 || { echo "$tool is not on the PATH (see README.md)"; exit 1; }; done
# Packages are shared by all videos in ../node_modules; npm install here fills that shared folder.
[ -d ../node_modules ] || npm install

if [ "$1" = "--from" ]; then
  on=0
  for s in $STEPS; do [ "$s" = "$2" ] && on=1; [ $on = 1 ] && run_step "$s"; done
  [ $on = 1 ] || { echo "unknown step: $2"; exit 1; }
elif [ -n "$1" ]; then
  run_step "$1"
else
  for s in $STEPS; do run_step "$s"; done
fi
[ -f out/${c.film} ] && echo "-> out/${c.film}"
`;
}

function cleanPs1(c) {
  return `<#
.SYNOPSIS
  Removes the files the last build produced, so the next build starts fresh.
  ${c.kept || 'The subtitles in out/ and web/timeline.js are kept: they are committed to the repository.'}

.EXAMPLE
  ./clean.ps1        # remove build outputs, the final film and the covers; keep ${c.keepNote}
  ./clean.ps1 -All   # remove the whole build/ folder too
#>
param([switch]$All)
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

function Remove-Path($p) { if (Test-Path $p) { Remove-Item -Recurse -Force -Confirm:$false $p; Write-Host "removed $p" } }

if ($All) {
  Remove-Path build
} elseif (Test-Path build) {
  # keep ${c.keepNote} so a rebuild is quick
  Get-ChildItem build | Where-Object { $_.Name -notin @(${c.keep.map(k => `'${k}'`).join(', ')}) } | ForEach-Object { Remove-Path $_.FullName }
}
Remove-Path out/${c.film}
${(c.covers || ['cover.jpg', 'cover-vertical.jpg']).map(f => `Remove-Path ${f}`).join('\n')}
Write-Host 'clean.'
`;
}

function cleanSh(c) {
  return `#!/usr/bin/env sh
# Removes the files the last build produced ${c.keptSh || '(the committed subtitles in out/ are kept)'}.
#   ./clean.sh         remove build outputs, the final film and the covers; keep ${c.keepNote}
#   ./clean.sh --all   remove the whole build/ folder too
set -e
cd "$(dirname "$0")"
if [ "$1" = "--all" ]; then
  rm -rf build && echo "removed build"
elif [ -d build ]; then
  for p in build/*; do
    [ -e "$p" ] || continue
    case "$p" in ${c.keep.map(k => `build/${k}`).join('|')}) ;; *) rm -rf "$p" && echo "removed $p" ;; esac
  done
fi
rm -f out/${c.film} ${(c.covers || ['cover.jpg', 'cover-vertical.jpg']).join(' ')}
echo "clean."
`;
}


// Work in the script's folder, then return to the caller's folder even when a step fails.
function wrapPs(text) {
  const marker = 'Set-Location -Path $PSScriptRoot\n';
  const i = text.indexOf(marker); if (i < 0) throw new Error('no Set-Location');
  const head = text.slice(0, i), body = text.slice(i + marker.length).replace(/^\n+/, '').replace(/\n$/, '');
  const indented = body.split('\n').map(l => (l ? '  ' + l : l)).join('\n');
  return head + "# Work in this script's folder, and return to the caller's folder afterwards.\n"
    + 'Push-Location -Path $PSScriptRoot\ntry {\n' + indented + '\n} finally { Pop-Location }\n';
}

const only = process.argv.slice(3);
for (const [v, c] of Object.entries(VIDEOS)) {
  if (only.length && !only.includes(v)) continue;
  const dir = path.join(repo, v);
  for (const [f, text] of [['build.ps1', wrapPs(buildPs1(c))], ['build.sh', buildSh(c)], ['clean.ps1', wrapPs(cleanPs1(c))], ['clean.sh', cleanSh(c)]]) {
    if (/[^\x00-\x7f]/.test(text)) throw new Error(`${v}/${f} has non-ASCII text`);
    fs.writeFileSync(path.join(dir, f), text);
  }
  console.log('wrote', v);
}
