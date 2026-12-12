$ErrorActionPreference = 'Stop'
python (Join-Path $PSScriptRoot 'make.py') @args
if ($LASTEXITCODE -ne 0) { throw 'Documentary build failed.' }
