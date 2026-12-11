<#
.SYNOPSIS
  Builds "Wolf-Age" from source: the score and effects, the two covers, every shot (native 4K
  with a 1080p copy) and the finished films.
  Runs in Windows PowerShell 5.1 and in PowerShell 7 (pwsh) on Windows, macOS and Linux.

.EXAMPLE
  ./build.ps1                     # everything -> "out/Wolf-Age - 4K.mp4" and out/Wolf-Age.mp4
  ./build.ps1 -FullHD             # render at 1920 x 1080 only -> out/Wolf-Age.mp4
  ./build.ps1 -Step sound         # one step only (sound, cover, render, assemble)
  ./build.ps1 -From render        # this step and every step after it
  ./build.ps1 -Step render -Shots fenrir,horn    # re-render some shots; then ./build.ps1 -Step assemble
#>
param(
  [ValidateSet('sound', 'cover', 'render', 'assemble')] [string]$Step,
  [ValidateSet('sound', 'cover', 'render', 'assemble')] [string]$From,
  [switch]$FullHD,
  [string[]]$Shots
)
$ErrorActionPreference = 'Stop'
# Work in this script's folder, and return to the caller's folder afterwards.
Push-Location -Path $PSScriptRoot
try {
  # Windows installs Python as 'python'; macOS and most Linux systems only have 'python3'.
  $py = if ($env:OS -eq 'Windows_NT' -or -not (Get-Command python3 -ErrorAction SilentlyContinue)) { 'python' } else { 'python3' }
  foreach ($tool in $py, 'ffmpeg') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is not on the PATH (see README.md, 'Build')" }
  }
  $uhd = @()
  if (-not $FullHD) { $uhd = @('--uhd') }
  $only = @()
  if ($Shots) { $only = @('--shots') + $Shots }

  $steps = [ordered]@{
    sound    = { & $py sound.py }                     # score and effects -> build/audio.wav
    cover    = { & $py cover.py }                     # cover.jpg and cover-vertical.jpg
    render   = { & $py film.py render @uhd @only }    # every shot -> build/seg4k/ and build/seg/
    assemble = { & $py film.py assemble @uhd }        # shots joined, with sound -> out/
  }

  $names = @($steps.Keys)
  if ($Step) { $run = @($Step) }
  elseif ($From) { $run = $names[($names.IndexOf($From))..($names.Count - 1)] }
  else { $run = $names }

  $t0 = Get-Date
  foreach ($name in $run) {
    Write-Host "== $name" -ForegroundColor Cyan
    $s = Get-Date
    # A step fails on its exit code only: Windows PowerShell 5.1 would otherwise stop on any
    # progress line a tool writes to stderr.
    $ErrorActionPreference = 'Continue'
    & $steps[$name]
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($code) { throw "step '$name' failed (exit code $code)" }
    Write-Host ("   {0} done in {1:n1} min" -f $name, ((Get-Date) - $s).TotalMinutes)
  }
  Write-Host ("== finished in {0:n1} min" -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green
} finally { Pop-Location }
