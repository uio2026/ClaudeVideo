Push-Location -Path $PSScriptRoot
try {
  foreach ($p in @('build', 'out')) {
    if (Test-Path $p) { Remove-Item -LiteralPath $p -Recurse -Force }
  }
  foreach ($p in @('cover.jpg', 'cover-vertical.jpg')) {
    if (Test-Path $p) { Remove-Item -LiteralPath $p -Force }
  }
  New-Item -ItemType Directory -Force build, out | Out-Null
  Write-Host 'Cleaned previous video build output.'
} finally { Pop-Location }
