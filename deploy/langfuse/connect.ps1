# Only load local project keys when this user's local service is healthy.
$lfBase = 'http://127.0.0.1:3000'
try {
    $lfUri = [Uri]"$lfBase/api/public/health"
    $lfRequest = [System.Net.WebRequest]::Create($lfUri)
    $lfRequest.AllowAutoRedirect = $false
    $lfRequest.Proxy = $null
    $lfRequest.Timeout = 2500
    $lfResponse = $lfRequest.GetResponse()
    try {
        $lfReader = [IO.StreamReader]::new($lfResponse.GetResponseStream())
        $lfStatus = $lfReader.ReadToEnd() | ConvertFrom-Json
    } finally {
        $lfResponse.Close()
    }
    if ($lfStatus.status -ne 'OK') { throw 'health check failed' }
    $lfPairs = & {
        # Windows PowerShell treats WSL's localhost proxy warning as a terminating error.
        $ErrorActionPreference = 'Continue'
        & wsl.exe -d HeartQA-Langfuse -u root -- grep '^LANGFUSE_INIT_PROJECT_.*_KEY=' /opt/heartqa-lf/.env 2>$null
        if ($LASTEXITCODE -ne 0) { throw 'Could not read the project keys' }
    }
    $lfKeys = @{}
    foreach ($lfLine in $lfPairs) {
        if ($lfLine -match '^LANGFUSE_INIT_PROJECT_(PUBLIC|SECRET)_KEY=((pk|sk)-lf-[a-f0-9-]+)$') {
            $lfKeys[$Matches[1]] = $Matches[2]
        }
    }
    if ($lfKeys.Count -ne 2) { throw 'key lookup failed' }
    $env:LANGFUSE_BASE_URL = $lfBase
    $env:LANGFUSE_PUBLIC_KEY = $lfKeys.PUBLIC
    $env:LANGFUSE_SECRET_KEY = $lfKeys.SECRET
    $env:NO_PROXY = (@($env:NO_PROXY -split ',') + @('127.0.0.1','localhost') | Where-Object { $_ } | Select-Object -Unique) -join ','
} catch {
    Write-Warning 'Local Langfuse unavailable. HeartQA can run without tracing.'
} finally {
    $lfPairs = $lfLine = $lfKeys = $null
}
