<#
.SYNOPSIS
  Removes the files the last build produced, so the next build starts fresh.
  The subtitles in out/, script.md, web/timeline.js, web/art.js and CREDITS.md are kept: they are committed.

.EXAMPLE
  ./clean.ps1        # remove build outputs, the final film and the covers; keep build/art_src (downloads), build/src (the source text) and build/tts (narration, cached by text)
  ./clean.ps1 -All   # remove the whole build/ folder too
#>
param([switch]$All)
$ErrorActionPreference = 'Stop'
# Work in this script's folder, and return to the caller's folder afterwards.
Push-Location -Path $PSScriptRoot
try {
  function Remove-Path($p) { if (Test-Path $p) { Remove-Item -Recurse -Force -Confirm:$false $p; Write-Host "removed $p" } }

  if ($All) {
    Remove-Path build
  } elseif (Test-Path build) {
    # keep build/art_src (downloads), build/src (the source text) and build/tts (narration, cached by text) so a rebuild is quick
    Get-ChildItem build | Where-Object { $_.Name -notin @('tts', 'art_src', 'src') } | ForEach-Object { Remove-Path $_.FullName }
  }
  Remove-Path out/li_sao.mp4
  Remove-Path cover.jpg
  Remove-Path cover-vertical.jpg
  Write-Host 'clean.'
} finally { Pop-Location }
