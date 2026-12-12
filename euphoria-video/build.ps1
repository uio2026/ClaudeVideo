$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    python pipeline.py @args
    if ($LASTEXITCODE -ne 0) { throw 'Euphoria build failed' }
} finally {
    Pop-Location
}
