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
# Optional: where question attachments are stored (default runtime/attachments)
# and resource governance caps (issue #34).
# $env:ECG_ATTACHMENT_DIR = Join-Path $PSScriptRoot 'runtime/attachments'
# $env:HEARTQA_ATTACHMENT_MAX_BYTES = '52428800'          # 50 MB per file
# $env:HEARTQA_ATTACHMENT_MAX_TEXT_READ_BYTES = '2097152' # 2 MB text read window
# $env:HEARTQA_ATTACHMENT_MAX_PDF_PAGES = '200'           # max indexed PDF pages
# $env:HEARTQA_ATTACHMENT_MAX_DOCX_XML = '16777216'       # 16 MB decompressed DOCX XML
# $env:HEARTQA_ATTACHMENT_MAX_DOCX_ELEMENTS = '200000'    # max XML elements in DOCX
# $env:HEARTQA_ATTACHMENT_MAX_IMAGE_PIXELS = '25000000'   # max total image pixels
# $env:HEARTQA_ATTACHMENT_MAX_IMAGE_EDGE = '12000'        # max image width/height px
# $env:HEARTQA_ATTACHMENT_MAX_TOTAL_BYTES = '1073741824'  # 1 GB service-wide
# $env:HEARTQA_ATTACHMENT_MAX_TOTAL_FILES = '500'         # service-wide file count
# $env:HEARTQA_ATTACHMENT_MAX_USER_BYTES = '209715200'    # 200 MB per user
# $env:HEARTQA_ATTACHMENT_MAX_GUEST_BYTES = '104857600'   # 100 MB guest pool
# $env:HEARTQA_ATTACHMENT_MAX_USER_FILES = '40'
# $env:HEARTQA_ATTACHMENT_MAX_GUEST_FILES = '20'
# $env:HEARTQA_ATTACHMENT_USER_PER_MINUTE = '30'
# $env:HEARTQA_ATTACHMENT_GUEST_PER_MINUTE = '15'
# $env:HEARTQA_ATTACHMENT_TOTAL_PER_MINUTE = '120'        # service-wide upload rate
# $env:HEARTQA_ATTACHMENT_TTL_SECONDS = '86400'           # 24 h authenticated retention
# $env:HEARTQA_ATTACHMENT_GUEST_TTL_SECONDS = '7200'      # 2 h guest retention
# $env:HEARTQA_ATTACHMENT_ORPHAN_GRACE_SECONDS = '3600'   # 1 h abandoned partial dir grace
# $env:HEARTQA_ATTACHMENT_CLEANUP_INTERVAL = '30'         # background cleanup interval (s)
# $env:HEARTQA_ATTACHMENT_CLEANUP_BATCH = '32'            # max dirs scanned per cleanup batch
# $env:HEARTQA_ATTACHMENT_FULL_CLEANUP_COOLDOWN = '2'     # min seconds between quota-triggered full cleanups
# $env:HEARTQA_ATTACHMENT_PARSE_CONCURRENCY = '4'
# $env:HEARTQA_ATTACHMENT_PARSE_TIMEOUT = '15'
# $env:HEARTQA_ATTACHMENT_PARSE_WAIT = '5'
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
# $env:SMTP_PASSWORD = Read-HeartQASecret 'SMTP password'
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
