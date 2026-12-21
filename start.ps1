param([string]$Python = "", [int]$Port = 8791)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$local = Join-Path $PSScriptRoot 'config.local.ps1'
if (Test-Path -LiteralPath $local) { . $local }
if (-not $Python) {
    $venv = Join-Path $PSScriptRoot '.venv/Scripts/python.exe'
    $Python = if (Test-Path -LiteralPath $venv) { $venv } else { 'python' }
}
& $Python -m uvicorn app.main:app --host 127.0.0.1 --port $Port --no-access-log
exit $LASTEXITCODE
