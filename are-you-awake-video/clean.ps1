$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    python clean.py
    if ($LASTEXITCODE -ne 0) { throw "Cleanup failed." }
} finally {
    Pop-Location
}
