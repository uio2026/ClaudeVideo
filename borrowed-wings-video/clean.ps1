$ErrorActionPreference = "Stop"
foreach ($file in "build/encoding.mp4", "build/flight.wav", "out/On Borrowed Wings.mp4", "out/On Borrowed Wings - 4K.mp4", "cover.jpg", "cover-vertical.jpg") {
    $path = Join-Path $PSScriptRoot $file
    if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path }
}
