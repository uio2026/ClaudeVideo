param([switch]$FullHD)
$ErrorActionPreference = "Stop"
$scriptPath = Join-Path $PSScriptRoot "film.py"
if ($FullHD) {
    & python $scriptPath
} else {
    & python $scriptPath "--4k"
}
exit $LASTEXITCODE
