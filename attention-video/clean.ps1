<#
.SYNOPSIS
  Removes the files the last build produced, so the next build starts fresh.
  The subtitles in out/ and web/timeline.js are kept: they are committed to the repository.

.EXAMPLE
  ./clean.ps1        # remove build outputs, the final film and the cover; keep build/paper (the downloaded paper and its figures) and build/tts (narration, cached by text)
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
    # keep build/paper (the downloaded paper and its figures) and build/tts (narration, cached by text) so a rebuild is quick
    Get-ChildItem build | Where-Object { $_.Name -notin @('tts', 'paper') } | ForEach-Object { Remove-Path $_.FullName }
  }
  Remove-Path out/attention_is_all_you_need.mp4
  Remove-Path out/cover.png
  Remove-Path out/cover.jpg
  Write-Host 'clean.'
} finally { Pop-Location }
