$ErrorActionPreference = 'Stop'
python (Join-Path $PSScriptRoot 'clean.py')
if ($LASTEXITCODE -ne 0) { throw 'Cleanup failed.' }
