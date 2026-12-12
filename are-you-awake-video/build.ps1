$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    python score.py
    if ($LASTEXITCODE -ne 0) { throw "Score synthesis failed." }
    python film.py all @args
    if ($LASTEXITCODE -ne 0) { throw "Render failed." }
} finally {
    Pop-Location
}
