$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    python tools/tts.py
    if ($LASTEXITCODE) { throw 'Narration failed' }
    python render.py
    if ($LASTEXITCODE) { throw 'Video export failed' }
    python render.py covers
    if ($LASTEXITCODE) { throw 'Cover export failed' }
} finally { Pop-Location }
