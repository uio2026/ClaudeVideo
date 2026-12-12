$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    python pipeline.py --clean
    if ($LASTEXITCODE -ne 0) { throw 'Meridian cleanup failed' }
} finally {
    Pop-Location
}
