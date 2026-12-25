# Optional. Dot-source from the project root. Do not commit local values.
# Windows PowerShell 5.1-compatible masked prompt helper. It avoids the
# PowerShell 7-only hidden-input switch of Read-Host. When asked interactively,
# input is hidden and the SecureString is cleared after conversion; redirected
# stdin reads one line.
function Read-HeartQASecret([string]$Prompt) {
    if ([Console]::IsInputRedirected) {
        $line = [Console]::In.ReadLine()
        if ($null -eq $line) { throw 'No value was provided on standard input.' }
        return $line
    }
    $secure = Read-Host -Prompt $Prompt -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try { return [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
    finally { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

$env:ECG_DB = Join-Path $PSScriptRoot 'runtime/knowledge.sqlite3'
$env:ECG_GRAPH_SCOPE = 'heartqa-local'
# Optional: where question attachments are stored (default runtime/attachments).
# $env:ECG_ATTACHMENT_DIR = Join-Path $PSScriptRoot 'runtime/attachments'
# Optional: WeMM multimodal embeddings for uploaded attachments.
# Leave WEMM_API_KEY unset to keep local lexical attachment ranking.
# $env:WEMM_API_KEY = Read-HeartQASecret 'WeMM API key'
# $env:WEMM_BASE_URL = 'https://api.moark.com/v1'
# $env:WEMM_EMBEDDING_MODEL = 'WeMM-Embedding-9B'
# $env:WEMM_DIMENSIONS = '2048'
# Optional: SMTP delivery for registration and password-reset email codes.
# When SMTP_HOST is unset the API fails closed; set HEARTQA_EMAIL_LOCAL_PREVIEW=1
# only for local teaching/demo environments where the preview code is acceptable.
# $env:SMTP_HOST = 'smtp.example.com'
# $env:SMTP_PORT = '465'
# $env:SMTP_USER = 'noreply@example.com'
# $env:SMTP_PASSWORD = Read-Host -MaskInput 'SMTP password'
# $env:SMTP_FROM = 'noreply@example.com'
# $env:HEARTQA_EMAIL_LOCAL_PREVIEW = '1'
# Optional: JEV route selection for decision=jev. A text JEV model is needed
# for text questions; qwen-audio-3.1-jev requires an audios payload.
# JEV_API_KEY takes precedence over the legacy TYPESAFE_API_KEY.
# $env:JEV_API_KEY = Read-HeartQASecret 'JEV API key'
# $env:JEV_API_URL = 'https://api.moark.com/v1/systemone'
# $env:JEV_MODEL = 'AutoTrust-JEV-27B-v1.1'
# Legacy TypeSafe endpoint: set TYPESAFE_API_KEY instead of JEV_API_KEY.
# Uncomment these lines only after starting Neo4j (Windows PowerShell 5.1 or PowerShell 7+).
# $env:NEO4J_URI = 'bolt://127.0.0.1:7687'
# $env:NEO4J_DATABASE = 'neo4j'
# $env:NEO4J_USER = 'neo4j'
# $env:NEO4J_PASSWORD = Read-HeartQASecret 'Neo4j password'

# Optional Moark multimodal generation. A dedicated key can also be supplied.
# $env:LINGSHU_API_KEY = $env:JEV_API_KEY
# Moark text rerank, only reuse the key issued for api.moark.com.
# $env:QWEN_RERANK_API_KEY = $env:JEV_API_KEY

# Optional local Langfuse instrumentation (requirements-langfuse.txt).
# $env:LANGFUSE_BASE_URL = 'http://127.0.0.1:3000'
# $env:LANGFUSE_PUBLIC_KEY = ''
# $env:LANGFUSE_SECRET_KEY = ''
