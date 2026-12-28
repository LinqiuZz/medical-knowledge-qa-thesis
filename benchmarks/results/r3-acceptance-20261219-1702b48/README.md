# #25 R3 最终集成候选验收（1702b48，公开离线）

2026-12-19 19:42 UTC（2026-12-20 03:42 +08:00），在干净 Windows 检出上执行公开离线验收。
基线为 [`80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901)，
受测提交为 [`1702b48`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/1702b484d8a30d16b1d9c91d70f9e09f023a9091)。
环境为 Windows 11、Python 3.12.7、SQLite 3.45.3；完整依赖版本与开关记录见 `freeze`。

**368/368 项检查通过，失败 0 项（`result=PASS`，`failed_checks=[]`）。**
本目录是 `--skip-history` 的公开离线回执；含私有历史的 404/404 回执单列在
[`r3-acceptance-20261219-1702b48-private-history`](../r3-acceptance-20261219-1702b48-private-history/README.md)，
旧 [`398f4a5` 回执](../r3-acceptance-20261219-398f4a5/README.md) 与
[#21 历史回执](../r3-acceptance-20261218/summary.json) 保留。

## 受测提交与回执提交

- 回执中 `freeze.execution_head=candidate_sha=1702b484d8a30d16b1d9c91d70f9e09f023a9091`，
  `baseline_sha=80c3faf…`，`worktree_clean=true`，`post_candidate_files=[]`，
  `post_candidate_acceptance_only=true`，`diff_check_exit=0`，`branch=r3-fix-51`。
- 一个提交无法在自身内容中记录自己的 SHA。本回执由受测提交 `1702b48` 之后的回执/证据提交入库，
  该提交只新增验收证据与同步文档，不改产品代码；复跑受测状态应检出 `1702b48` 的干净树，
  不要用回执提交的 HEAD 覆盖 `execution_head`。
- 运行命令（仓库根目录，受测提交的干净检出）：

```powershell
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
python -m benchmarks.r3_acceptance --skip-history --out runtime/r3-acceptance-1702b48-public.json
```

## 结果要点

- 公开配对：5 条公开固定案例在 baseline、candidate off、candidate on 三阶段经 `/api/qa`、
  `/api/qa/stream` 与 workflow 直调；formal 输出一致，on 只新增 shadow trace 与计时，
  三臂外部请求 attempts 均为 0（`paired.attempts={baseline:0,candidate_off:0,candidate_on:0}`）。
- compare（`/api/qa/compare` 与 `?expanded=true`，三阶段 HTTP 状态；每格顺序为 baseline / candidate_off / candidate_on）：

| case | default | expanded |
| --- | --- | --- |
| single-answer | 503 / 503 / 503 | 503 / 503 / 503 |
| comparison-qualification-skipped | 503 / 503 / 503 | 503 / 503 / 503 |
| safety-urgent | 200 / 200 / 200 | 200 / 200 / 200 |
| safety-clinical | 200 / 200 / 200 | 200 / 200 / 200 |

  可答题 503 是未配置 Neo4j 的边界（`{"detail":"Neo4j 未配置"}`）；急症/临床 200 核对 `revisions`、
  默认/展开分路集合、零 claims/citations、候选 contract 与 off/on 一致。**真实 Neo4j 回答 200 路径未在本机验证**
  （健康检查 `neo4j=unavailable`，属环境阻塞），503 与 mock 不记作真实图谱业务验收。
- 预算探针：40/40 通过；使用 `httpx.MockTransport` / mocked `httpx.stream` 模拟传输，**不是真实外呼**。
- 初始健康检查：`baseline_health` 为 `status=ok, rag=ready, neo4j=unavailable, workflow=langgraph, published_sources=5`，
  `inventory={entities:12, passages:9, relations:10}`；clean archive 移除 `benchmarks/` 后 259 个文件，
  zip SHA-256 `4193ead29f8354ed941b8792daf5edf0e69b35343c317a2a998a9fe1b9e9696c`。
- 同树全量测试：`python -m pytest -q -rs --tb=short` → **1163 passed, 25 skipped**（111.48s，退出 0）；25 skipped 为 21 项 `requires Neo4j`、1 项缺本地 E2.1-R2 参数、2 项缺 frozen v3/runtime `knowledge.sqlite3`、1 项缺 `onnx`；跳过项不计通过，全量计数不是验收检查数。
- 私有历史：本次 `--skip-history` 未运行，`summary.json` 不含 `history` 键；见单列目录。

## 归档

- [机器可读回执](summary.json)，LF 归一化 SHA-256 `196fe186467a81ac33acc784992d04f211cfa482f4e0d19d9c9e5096d31d61ce`
  （归档时已移除临时 `workdir` 字段；Windows 工作区原始字节可能因 `core.autocrlf` 为 CRLF 而哈希不同，以 Git blob 的 LF 字节为准）。
- [公开冻结夹具](../../fixtures/r3-acceptance-20261218.json)、[验收脚本](../../r3_acceptance.py)、[预算探针](../../r3_budget_probe.py)。
- [含私有历史回执](../r3-acceptance-20261219-1702b48-private-history/README.md)；[旧 398f4a5 回执](../r3-acceptance-20261219-398f4a5/README.md)；[#21 历史回执](../r3-acceptance-20261218/summary.json)。
- 口径与限制见 [R3 验收文档](../../../docs/R3-ACCEPTANCE-20261218.md) 与 [架构文档](../../../docs/ARCHITECTURE.md)。
