<#
.SYNOPSIS
  Builds "Attention Is All You Need, Explained" from source: the paper, checked numbers, narration, score, mix, picture, final film.
  Runs in Windows PowerShell 5.1 and in PowerShell 7 (pwsh) on Windows, macOS and Linux.

.EXAMPLE
  ./build.ps1                      # everything, in order  -> out/attention_is_all_you_need.mp4
  ./build.ps1 -Step music          # one step only (fetch, verify, tts, music, mix, render, mux, cover)
  ./build.ps1 -From music          # this step and every step after it
  ./build.ps1 -Workers 4           # fewer render workers on a smaller machine
#>
param(
  [ValidateSet('fetch', 'verify', 'tts', 'music', 'mix', 'render', 'mux', 'cover')] [string]$Step,
  [ValidateSet('fetch', 'verify', 'tts', 'music', 'mix', 'render', 'mux', 'cover')] [string]$From,
  [int]$Workers = 6
)
$ErrorActionPreference = 'Stop'
# Work in this script's folder, and return to the caller's folder afterwards.
Push-Location -Path $PSScriptRoot
try {
  # Windows installs Python as 'python'; macOS and most Linux systems only have 'python3'.
  $py = if ($env:OS -eq 'Windows_NT' -or -not (Get-Command python3 -ErrorAction SilentlyContinue)) { 'python' } else { 'python3' }

  $steps = [ordered]@{
    fetch  = { & $py tools/fetch_paper.py }                          # the paper from arXiv (or ../papers), checked, its figures and tables -> build/paper, web/paper.js
    verify = { & $py tools/verify.py }                               # every number the film shows, checked against the paper or recomputed (stops the build on a failure)
    tts    = { & $py tools/tts.py }                                  # script check (male narrator pinned), narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt
    music  = { & $py tools/music.py }                                # the score, following the timeline -> build/music.wav
    mix    = { & $py tools/mix.py }                                  # voice + score -> build/mix.wav, build/preview_mix.m4a
    render = { node tools/render.mjs video --workers $Workers }      # every frame through headless Chrome -> build/video.mp4
    mux    = { & $py tools/mix.py --mux }                            # picture + sound -> out/attention_is_all_you_need.mp4
    cover  = { node tools/render.mjs cover }                         # one frame + the titles from web/cover.html -> cover.jpg (1920x1080), cover-vertical.jpg (1080x1920)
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
  if (Test-Path out/attention_is_all_you_need.mp4) { Write-Host "-> $(Resolve-Path out/attention_is_all_you_need.mp4)" }
} finally { Pop-Location }
