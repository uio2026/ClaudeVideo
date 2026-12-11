$ErrorActionPreference = 'Stop'
foreach ($item in @('build', 'out/why-the-sky-is-blue.mp4', 'cover.jpg', 'cover-vertical.jpg')) {
    $target = Join-Path $PSScriptRoot $item
    if (Test-Path -LiteralPath $target) {
        if ((Get-Item -LiteralPath $target).Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw "Unexpected link at $target"
        }
        Remove-Item -LiteralPath $target -Recurse -Force
    }
}
