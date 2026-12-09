param([int]$Workers = 6)
$ErrorActionPreference = 'Stop'
Push-Location -Path $PSScriptRoot
try {
  $py = if ($env:OS -eq 'Windows_NT') { 'python' } else { 'python3' }
  foreach ($tool in @($py, 'node', 'ffmpeg')) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is not on PATH. See README.md." }
  }
  $steps = @(
    @{ Name = 'narration and subtitles'; Command = { & $py tools/tts.py } },
    @{ Name = 'original music'; Command = { & $py tools/music.py } },
    @{ Name = 'audio mix'; Command = { & $py tools/mix.py } },
    @{ Name = 'video render'; Command = { node tools/render.mjs video --workers $Workers } },
    @{ Name = 'final MP4'; Command = { & $py tools/mix.py --mux } },
    @{ Name = 'covers'; Command = { node tools/cover.mjs } }
  )
  foreach ($step in $steps) {
    Write-Host "== $($step.Name)" -ForegroundColor Cyan
    & $step.Command
    if ($LASTEXITCODE) { throw "$($step.Name) failed with exit code $LASTEXITCODE" }
  }
  Write-Host "Finished: $(Resolve-Path out/history_of_artificial_intelligence.mp4)" -ForegroundColor Green
} finally { Pop-Location }
