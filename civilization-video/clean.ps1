<#
.SYNOPSIS
  Removes the files the last build produced, so the next build starts fresh.

.EXAMPLE
  ./clean.ps1        # remove build outputs and the final film; keep the download and narration caches
  ./clean.ps1 -All   # remove the whole build/ folder too (pictures are downloaded and the voice re-synthesized next time)
#>
param([switch]$All)
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

function Remove-Path($p) { if (Test-Path $p) { Remove-Item -Recurse -Force -Confirm:$false $p; Write-Host "removed $p" } }

if ($All) {
  Remove-Path build
} elseif (Test-Path build) {
  # keep build/src (downloads) and build/tts (narration, cached by text) so a rebuild is quick and works offline
  Get-ChildItem build | Where-Object { $_.Name -notin @('src', 'tts') } | ForEach-Object { Remove-Path $_.FullName }
}
Remove-Path out/the_long_fire.mp4
Remove-Path out/cover.png
Remove-Path out/cover.jpg
Write-Host 'clean.'
