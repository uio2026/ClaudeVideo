<#
.SYNOPSIS
  Builds "The Long Fire" from source: pictures and data, narration, score, mix, picture, final film.

.EXAMPLE
  ./build.ps1                      # everything, in order  -> out/the_long_fire.mp4
  ./build.ps1 -Step music          # one step only (assets, tts, music, mix, render, mux, cover)
  ./build.ps1 -From music          # this step and every step after it
  ./build.ps1 -Workers 4           # fewer render workers on a smaller machine
#>
param(
  [ValidateSet('assets', 'tts', 'music', 'mix', 'render', 'mux', 'cover')] [string]$Step,
  [ValidateSet('assets', 'tts', 'music', 'mix', 'render', 'mux', 'cover')] [string]$From,
  [int]$Workers = 6
)
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

$steps = [ordered]@{
  assets = { python tools/fetch_assets.py }                         # pictures, map, CO2 data -> build/img, build/*.js, CREDITS.md
  tts    = { python tools/tts.py }                                  # narration, timeline, subtitles -> build/narration.wav, web/timeline.js, out/*.srt
  music  = { python tools/music.py }                                # the score -> build/music.wav
  mix    = { python tools/mix.py }                                  # voice + score -> build/mix.wav, build/preview_mix.m4a
  render = { node tools/render.mjs video --workers $Workers }       # every frame through headless Chrome -> build/video.mp4
  mux    = { python tools/mix.py --mux }                            # picture + sound -> out/the_long_fire.mp4
  cover  = { node tools/render.mjs cover }                          # one frame + the title from web/cover.html -> out/cover.png, out/cover.jpg
}

foreach ($tool in 'python', 'node', 'ffmpeg') {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is not on the PATH (see README.md, 'Requirements')" }
}
# Packages are shared by all videos in ..\node_modules; npm install here fills that shared folder.
if (-not (Test-Path ..\node_modules)) { Write-Host '== npm install' -ForegroundColor Cyan; npm install; if ($LASTEXITCODE) { throw 'npm install failed' } }

$names = @($steps.Keys)
if ($Step) { $run = @($Step) }
elseif ($From) { $run = $names[($names.IndexOf($From))..($names.Count - 1)] }
else { $run = $names }

$t0 = Get-Date
foreach ($name in $run) {
  Write-Host "== $name" -ForegroundColor Cyan
  $s = Get-Date
  & $steps[$name]
  if ($LASTEXITCODE) { throw "step '$name' failed (exit code $LASTEXITCODE)" }
  Write-Host ("   {0} done in {1:n1} min" -f $name, ((Get-Date) - $s).TotalMinutes)
}
Write-Host ("== finished in {0:n1} min" -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green
if (Test-Path out/the_long_fire.mp4) { Write-Host "-> $(Resolve-Path out/the_long_fire.mp4)" }
