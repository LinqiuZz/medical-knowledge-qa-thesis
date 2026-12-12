# Optional. Dot-source from the project root. Do not commit local values.
$env:ECG_DB = Join-Path $PSScriptRoot 'runtime/knowledge.sqlite3'
$env:ECG_GRAPH_SCOPE = 'heartqa-local'
# Uncomment these lines only after starting Neo4j. Use PowerShell 7.
# $env:NEO4J_URI = 'bolt://127.0.0.1:7687'
# $env:NEO4J_DATABASE = 'neo4j'
# $env:NEO4J_USER = 'neo4j'
# $env:NEO4J_PASSWORD = Read-Host -MaskInput 'Neo4j password'
