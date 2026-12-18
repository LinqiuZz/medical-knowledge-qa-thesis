param([ValidateSet('start','stop','status','setup','password')][string]$Action = 'start')
$ErrorActionPreference = 'Stop'
$Distro = 'HeartQA-Langfuse'
$Base = 'http://127.0.0.1:3000'
$env:WSL_UTF8 = '1'
function Invoke-HeartQALinux([string]$Command) {
    $ErrorActionPreference = 'Continue'
    $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Command))
    & wsl.exe -d $Distro -u root -- bash -c "echo $encoded | base64 -d | bash -e"
    if ($LASTEXITCODE -ne 0) { throw 'The dedicated WSL command failed.' }
}
if ($Action -eq 'password') {
    $line = & {
        $ErrorActionPreference = 'Continue'
        & wsl.exe -d $Distro -u root -- grep '^LANGFUSE_INIT_USER_PASSWORD=' /opt/heartqa-lf/.env 2>$null
    }
    if (-not $line -or $line -notmatch '^LANGFUSE_INIT_USER_PASSWORD=(.+)$') { throw 'Initial password unavailable.' }
    Set-Clipboard -Value $Matches[1]
    Write-Host 'Initial password copied. Sign in as admin@heartqa.local and clear the clipboard after use.'
    return
}
if ($Action -eq 'setup') {
    Push-Location -LiteralPath $PSScriptRoot
    try {
        Invoke-HeartQALinux 'install -d -m 700 /opt/heartqa-lf
install -m 600 deploy/langfuse/compose.yaml /opt/heartqa-lf/compose.yaml
python3 deploy/langfuse/init.py
cd /opt/heartqa-lf
docker compose config --quiet
docker compose pull --policy missing'
    } finally { Pop-Location }
}
if ($Action -eq 'stop') {
    Invoke-HeartQALinux 'cd /opt/heartqa-lf && docker compose stop'
    & wsl.exe --terminate $Distro
    if ($LASTEXITCODE -ne 0) { throw 'WSL shutdown failed.' }
    return
}
if ($Action -eq 'status') {
    Invoke-HeartQALinux 'cd /opt/heartqa-lf && docker compose ps --format "table {{.Service}}\t{{.Status}}\t{{.Ports}}"'
    Invoke-RestMethod "$Base/api/public/health" -TimeoutSec 5
    return
}
# A foreground WSL process keeps this distro alive after the terminal closes.
$alive = & {
    $ErrorActionPreference = 'Continue'
    & wsl.exe -d $Distro -u root -- pgrep -fx 'sleep infinity' 2>$null
}
if (-not $alive) {
    Start-Process -FilePath wsl.exe -ArgumentList "-d $Distro -u root -- sleep infinity" -WindowStyle Hidden
}
Invoke-HeartQALinux 'cd /opt/heartqa-lf
systemctl start docker
docker compose up -d --pull never --wait --wait-timeout 180'
foreach ($tick in 1..90) {
    try {
        $health = Invoke-RestMethod "$Base/api/public/health" -TimeoutSec 4
        if ($health.status -eq 'OK') {
            Write-Host "Langfuse ready at $Base"
            return
        }
    } catch { }
    Start-Sleep -Seconds 2
}
throw 'Langfuse did not become healthy. Inspect the local Compose logs.'
