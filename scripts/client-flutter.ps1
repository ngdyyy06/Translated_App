param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]] $FlutterArgs
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$sdkCommand = Join-Path $projectRoot '.local/toolchains/flutter/bin/flutter.bat'
if (-not (Test-Path -LiteralPath $sdkCommand)) {
    throw 'Flutter SDK is missing. See docs/CLIENT_DEVELOPMENT.md.'
}
$previousCache = $env:PUB_CACHE
$previousCi = $env:CI
try {
    $env:PUB_CACHE = Join-Path $projectRoot '.local/pub-cache'
    $env:CI = 'true'
    Push-Location (Join-Path $projectRoot 'apps/client')
    try {
        & $sdkCommand --no-version-check --suppress-analytics @FlutterArgs
        $flutterExitCode = $LASTEXITCODE
    }
    finally {
        Pop-Location
    }
}
finally {
    $env:PUB_CACHE = $previousCache
    $env:CI = $previousCi
}
exit $flutterExitCode
