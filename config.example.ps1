# Optional. Dot-source from the project root. Do not commit local values.
$env:ECG_DB = Join-Path $PSScriptRoot 'runtime/knowledge.sqlite3'
$env:ECG_GRAPH_SCOPE = 'heartqa-local'
# Optional: where question attachments are stored (default runtime/attachments)
# and resource governance caps (issue #34).
# $env:ECG_ATTACHMENT_DIR = Join-Path $PSScriptRoot 'runtime/attachments'
# $env:HEARTQA_ATTACHMENT_MAX_BYTES = '52428800'          # 50 MB per file
# $env:HEARTQA_ATTACHMENT_MAX_TOTAL_BYTES = '1073741824'  # 1 GB service-wide
# $env:HEARTQA_ATTACHMENT_MAX_USER_BYTES = '209715200'    # 200 MB per user
# $env:HEARTQA_ATTACHMENT_MAX_GUEST_BYTES = '104857600'   # 100 MB guest pool
# $env:HEARTQA_ATTACHMENT_MAX_USER_FILES = '40'
# $env:HEARTQA_ATTACHMENT_MAX_GUEST_FILES = '20'
# $env:HEARTQA_ATTACHMENT_USER_PER_MINUTE = '30'
# $env:HEARTQA_ATTACHMENT_GUEST_PER_MINUTE = '15'
# $env:HEARTQA_ATTACHMENT_TTL_SECONDS = '86400'           # 24 h retention
# $env:HEARTQA_ATTACHMENT_PARSE_CONCURRENCY = '4'
# $env:HEARTQA_ATTACHMENT_PARSE_TIMEOUT = '15'
# Optional: WeMM multimodal embeddings for uploaded attachments.
# Leave WEMM_API_KEY unset to keep local lexical attachment ranking.
# $env:WEMM_API_KEY = Read-Host -MaskInput 'WeMM API key'
# $env:WEMM_BASE_URL = 'https://api.moark.com/v1'
# $env:WEMM_EMBEDDING_MODEL = 'WeMM-Embedding-9B'
# $env:WEMM_DIMENSIONS = '2048'
# Optional: JEV route selection for decision=jev. A text JEV model is needed
# for text questions; qwen-audio-3.1-jev requires an audios payload.
# JEV_API_KEY takes precedence over the legacy TYPESAFE_API_KEY.
# $env:JEV_API_KEY = Read-Host -MaskInput 'JEV API key'
# $env:JEV_API_URL = 'https://api.moark.com/v1/systemone'
# $env:JEV_MODEL = 'AutoTrust-JEV-27B-v1.1'
# Legacy TypeSafe endpoint: set TYPESAFE_API_KEY instead of JEV_API_KEY.
# Uncomment these lines only after starting Neo4j. Use PowerShell 7.
# $env:NEO4J_URI = 'bolt://127.0.0.1:7687'
# $env:NEO4J_DATABASE = 'neo4j'
# $env:NEO4J_USER = 'neo4j'
# $env:NEO4J_PASSWORD = Read-Host -MaskInput 'Neo4j password'

# Optional Moark multimodal generation. A dedicated key can also be supplied.
# $env:LINGSHU_API_KEY = $env:JEV_API_KEY
# Moark text rerank, only reuse the key issued for api.moark.com.
# $env:QWEN_RERANK_API_KEY = $env:JEV_API_KEY

# Optional local Langfuse instrumentation (requirements-langfuse.txt).
# $env:LANGFUSE_BASE_URL = 'http://127.0.0.1:3000'
# $env:LANGFUSE_PUBLIC_KEY = ''
# $env:LANGFUSE_SECRET_KEY = ''
