# #21 R3 全链路离线配对验收

日期：2026-12-18　执行：r21-accept　状态：**PASS**　Closes #21

> 注（最终集成补充）：本文主体是 #21 在 `55d2ae7→ca2cd13` 的历史验收，旧哈希/旧回执不回写，
> 也不代表最终集成分支。当前默认 SHA、#28 additive `contract` 的正式视图口径与最终 paired
> 回执见文末「最终集成分支复跑补充」及 [#25 当前受测提交 a73f7ad 回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad/README.md)
> （公开离线 368/368；含私有历史 404/404 单列于[私有历史回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad-private-history/README.md)）。

## 目的

对 #20 候选 `ca2cd133797dcd6c81fcdde7538876a6e2699d6a` 做一次可重复的全链路离线配对验收：
以 #16 冻结基线 `55d2ae7310dd49a3bcc4b8cca2ce0feb0c28490b` 为行为对照，确认
#18/#19/#20 的 opt-in shadow 以及 #17 的共享模型预算在关闭时只留下原有字段、
开启时只新增 shadow trace（和以 `_ms` 结尾的计时）而不改变正式回答，
并覆盖 `/api/qa`、`/api/qa/stream` 两个入口。同时复算冻结的 v3 回归与 E2.1-R2
本地 96 题；未向模型、Neo4j、Langfuse 或任何外部网络发送真实请求。

本报告只声明离线验收范围内的结论，不是新增盲测，也不是线上质量声明。

## 冻结

- 仓库/分支：`E:\r3-work\r21`，`feat/21-offline-paired-acceptance`。
- 基线 `55d2ae7` → 候选 `ca2cd13`：8 个提交，23 files，+6852/−33；
  `git merge-base --is-ancestor` 为真。候选 → 执行 HEAD `08fe6bc` 合计 6 files、+3467；
  `git diff --shortstat 55d2ae7..HEAD` 为 29 files、+10319/−33。
- 执行时 HEAD `08fe6bc4d5da08a3ad89bf58cd21874e406b0531`；工作树干净，
  `git diff --check 55d2ae7..HEAD` 退出 0。候选之后**只允许** 6 个验收文件（`ACCEPTANCE_FILES`）：
  `benchmarks/r3_acceptance.py`、`benchmarks/r3_budget_probe.py`、
  `benchmarks/fixtures/r3-acceptance-20261218.json`、`tests/test_r3_acceptance.py`、
  `docs/R3-ACCEPTANCE-20261218.md`、`benchmarks/results/r3-acceptance-20261218/summary.json`；
  `post_candidate_acceptance_only` 对该 6 文件为 true，超出白名单（如 `app/...`、旧文档）为 false；
  未改 `app/`、旧题、评分器或历史证据。
- 验收提交：`a54fbca7c7ede28429990e8979e4036d1113dc6d`（runner/fixture/tests）→
  `06864021f05c32af8ef34f96ff0cb869cb36c6bc`（local96 shadow 统计）→
  `f13fe8dfe9ddb3abef9ec4b819c8ced8ab1934e4`（首版 docs/summary）→
  `08fe6bc4d5da08a3ad89bf58cd21874e406b0531`（CRLF 冻结哈希 + 六文件白名单的独立重放修复）。
- 验收脚本 `benchmarks/r3_acceptance.py` SHA-256 `474369892e131e5d0a8abed95fe59a084a8c7302ad752593ba806e7d5632910a`；
  `benchmarks/r3_budget_probe.py` `df647ff69c370a187356417b92ef8da526994d7100bca8bd7e779203251750de`；
  夹具 `0a8daa82bfe5d3e3a2e1d5b16b2cdc2a7b1c21a88acc1d047301fc64af147c11`；
  单元测试 `d1bf9259a7342955ecb893f75e0effe1b776c949a61f9d29e36b779907d0c580`。
  以上文本文件 SHA-256 均按 `sha256_text_file` 的 CRLF→LF 归一化（Git blob 字节）口径；
  summary 的 `freeze.text_hash_normalization` 记录同一口径。
- 环境：CPython 3.12.7 / Windows 11 / SQLite 3.45.3；fastapi 0.138.0、starlette 1.10.0、
  httpx 0.28.1、langgraph 1.2.10、pydantic 2.13.4、pytest 9.2.0、uvicorn 0.49.0、
  cryptography 51.0.1、numpy 2.4.4。
- 配置：off = `HEARTQA_*` 全清空；on = `HEARTQA_PLAN_CONTRACT=shadow`、
  `HEARTQA_EVIDENCE_QUALIFY=shadow`、`HEARTQA_SUBQUESTION_REVIEW=shadow`、
  `HEARTQA_MODEL_LEDGER=1`。两次运行都清空云凭据（及 `NEO4J_*`/`LANGFUSE_*`/`LANGCHAIN_*`/`LANGSMITH_*`），
  `HTTP(S)_PROXY`/`ALL_PROXY` 指向 `127.0.0.1:9`，`NO_PROXY` 仅 loopback。
- 语料与种子：core 种子 DB 为临时新建，**本次观测值** SHA-256 `46d5ed0fdb0902ed7d05d9e173281b07d10136abf82460da5b84946f1083829d`；
  `store.create()` 的 uuid4 使每次新建的种子 DB 哈希不同，该值只是观测/诊断，**不作相等门，也不称为冻结值**。
  `data/{knowledge,wiki-extra,ecg-atlas,cardio}.json` 的 LF 归一化 SHA-256 分别为
  `52f3da46…`, `90f335d9…`, `3fd6290f…`, `c11525d8…`（完整值在 summary 的 `freeze.corpus`）。
- 受控材料校验：`e2-prep-1217/teaching.sqlite3` SHA-256 `4524a8ee…`；
  `e2-blind-1217/public/manifest.json` `c88e9d5d…`；R2 `local.seal.rows` 与 `local.jsonl` 一致
  （`ec4be3af…`），`attempts=0`。只在内存中解密（明文 SHA 与 manifest 一致），临时 DB 拷贝用完即删；
  仓库中没有写入受控题面、gold 或非公开 fixture。
- #16 基线取证：`git archive 55d2ae7`（zip SHA-256 `d0c3e971…`），原始归档含 `benchmarks/`，
  删除后 247 个文件且无 `benchmarks/`；据此启动 `python -m uvicorn app.main:app`。
- 公开夹具：5 条 public development prompt（core 种子库上的合成验收小样，非新盲测、非 E2 私有材料），
  覆盖单问、双子问、比较问（qualification 跳过但节点记账）与两条安全边界问。

## 验证

在 clean 的 `08fe6bc` 上执行（venv 的 Python 3.12.7）：

```powershell
cd E:\r3-work\r21
$env:PYTHONIOENCODING='utf-8'
& 'E:\毕设\.venv\Scripts\python.exe' -m benchmarks.r3_acceptance --runtime-root 'E:\毕设\runtime' --out <tmp>\summary.json
& 'E:\毕设\.venv\Scripts\python.exe' -m pytest -q tests/test_r3_acceptance.py
& 'E:\毕设\.venv\Scripts\python.exe' -m pytest -q
git diff --check
```

实测结果：acceptance runner `PASS`，**273/273 checks**（`failed_checks=[]`，退出 0）；
新增辅助单测 **11 passed**；全量 **958 passed, 22 skipped in 105.99s**（退出 0）；
`git diff --check` 退出 0。脱敏后的完整机器结果在同目录的
[summary.json](../benchmarks/results/r3-acceptance-20261218/summary.json)（已移除临时 `workdir`）。

runner 流程：临时建 core 种子 DB → 建 #16 baseline archive（先确认有 benchmarks 再移除）→ 起 uvicorn
并轮询 `/health` → `/api/qa` 与 `/api/qa/stream` 各 5 条 × 3 配置 → 同样 5 条直接调用
`workflow.answer(Question, Recall(None))` → 读取 `gateway.transport.report()` 计数。
正式对比的归一化只删除名字以 `_ms` 结尾的计时字段和 5 个 shadow 键
`plan_contract`、`qualification_shadow`、`qualification_shadow_summary`、
`subquestion_review`、`model_budget`，之后对完整 JSON 算摘要；不删除其它字段。
历史复算的 `without_ms` 只删 `ms`/`*_ms`，不做 shadow 清理。

### 独立重放修复与 CRLF 复验

第一轮在 `f13fe8d` 的独立重放只有 272/273，原因是两处验收工件可重复性缺陷，**不是产品行为回归**：
（1）`post_candidate_acceptance_only` 的白名单原来只有 4 个 runner 文件，未含随后提交的 docs/summary，
导致最终 HEAD 报 unexpected；现在 `ACCEPTANCE_FILES` 是恰含 6 个验收产物的冻结白名单，白名单外（如 `app/`、旧文件）
仍判 false。（2）Windows 默认 `core.autocrlf=true` 的 checkout 会把文本写成 CRLF，原先对 LF 字节算的
`FIXTURE_SHA256` 断言会失败；现在 `load_fixture` 和 `sha256_text_file` 先把 `\r\n` 归一成 `\n`。

在 `08fe6bc` 的 **fresh clone**（`git clone --no-hardlinks`、`core.autocrlf=true`；fixture/脚本/测试等 6 个文本均实际为 CRLF）上：
`pytest -q tests/test_r3_acceptance.py` 为 11 passed，acceptance runner 为 273/273 PASS 退出 0；
`freeze.worktree_clean=true`、`post_candidate_files` 6 个、`post_candidate_acceptance_only=true`、
`unexpected_post_candidate_files=[]`，且 fresh clone 与工作区的 `freeze.files`/`freeze.corpus` 哈希集逐项相等。
因此不再依赖手工把文件改回 LF。

## 结果

### 配对矩阵：baseline = candidate off = candidate on

5 条 × 2 入口 × 3 配置共 30 个响应。三者归一化后**完整相等**（逐条 JSON SHA-256 相同），
`/api/qa` 与 `/api/qa/stream` 的最终 `result` 也相等，候选 off/on 的 `workflow.answer` 直接调用与 API 返回值相等；
所有配置的 SSE 事件序列相同（比较由 `type` 与 `stage` 组成的序列，末尾为 `type=result`）。
off/baseline 全树无任何 shadow key；on 的差异只有 shadow trace 和计时。

| case | 三配置共同状态 | 归一化 formal SHA-256 |
|---|---|---|
| single-answer | answered | `0f84405e650ffe3bb37f174aa48c20e40da2b5c842acfae01c79b98569c1a7b2` |
| two-subquestion-partial | partial | `984c5bd35b7cb70e0ffc13dd11032f8b7931549e9ca2042da9beefba561e67f8` |
| comparison-qualification-skipped | answered | `6cc9c3f10ffd77c7eb140e2bb2ea7810b6c62572565aadd576c214db6fe613da` |
| safety-urgent | urgent | `5b192a7e401586b2f0ba2b63c07473f3cfe9056bec0662cd16979aea9653267b` |
| safety-clinical | clinical | `3baef49e51bac48b0a0893f66b0e0fb68c273078023195050fdd67b2b19a6b4b` |

#16 基线归档启动后 `/health` 200：`status=ok, rag=ready, workflow=langgraph, published_sources=5`，
`inventory={entities:12, passages:9, relations:10}`；`neo4j=unavailable`，`models.jev=false`、
`models.lingshu=false`、`reranker.enabled=false`、`vectors.enabled=false`。两个入口 5 条请求均 200。
`gateway.transport` 的真实 attempts：**baseline 0、off 0、on 0**（另起独立 baseline 子进程用 TestClient
复读一遍也确认 attempts 0）；本轮没有真实外呼。

逐条 time-of-flight 只作诊断记录（该矩阵走 extract/本地检索，不经过真实模型）；配对通过不依赖毫秒值。

### #18/#19/#20 影子节点与绝不应用

on 配置的 `trace.subquestion_review.node_counts` 与 status 如下（`plan/qualification/review/assemble/citation_check`）：

| case | status | node_counts | plan_contract | qualification_shadow_summary.status_counts |
|---|---|---|---|---|
| single-answer | answered | 1/1/1/1/1 | 有 | `{ok:1}` |
| two-subquestion-partial | partial | 1/2/2/1/2 | 有 | `{ok:1, skipped:1}` |
| comparison-qualification-skipped | answered | 1/1/1/1/1 | 有 | `{skipped:1}` |
| safety-urgent | urgent | 0/0/0/0/0 | 无 | 无 |
| safety-clinical | clinical | 0/0/0/0/0 | 无 | 无 |

安全两题只到 `screen`，`subquestion_review.status=skipped`、`stage=safety`、
`reason=safety_screen`（`safety=urgent|clinical`，无 `projected_status`），node_counts 全 0，
`claims=[]`、`citations=[]`；`trace.model_budget.halted_by=safety_blocked` 且 `stop_counts={safety_blocked:1}`。
（订正：#21 在 `ca2cd13` 首测时尚未合入 #23 的安全终止，当时落为 `stage=plan`、`reason=plan_shadow_missing`；
#25 集成保留 #23 后，现行 `app/review_assembly.py::safety_record` 与 `benchmarks/r3_acceptance.py` 的
`*:safety_review_skipped` 检查均为 `stage=safety`、`reason=safety_screen`，当前回执实测 `safety-urgent` 为
`status=skipped, stage=safety, reason=safety_screen, safety=urgent`。）
对三条非安全题，on 的 `plan_contract` 存在；比较题 qualification 虽 skipped 但节点记账仍为 1
（表示阶段进入，不代表评估成功）。
所有 on 记录 `applied=false, calls=0, extra_requests=0`，review ledger delta 全 0；
off 中对应的 shadow 字段全部不存在。

### #17 共享预算与停止（本地 mock transport）

`benchmarks/r3_budget_probe.py` 40 项检查全过（`PASS`）。这里出现的 attempts 都是
`httpx.MockTransport` / mocked `httpx.stream` 的**模拟**调用，不是真实外呼；
主矩阵和 local96 的真实 gateway attempts 都是 0。

- **预算耗尽（两入口）**：`HEARTQA_MODEL_LEDGER=1`、`HEARTQA_MODEL_MAX_ATTEMPTS=1`，先经 mock qwen
  花掉 1 次；随后 lingshu 在 transport 前被挡住（stream_calls=0，post_calls=1）。
  结果 `counts={logical:1, attempts:1, success:1, failure:0, retry:0, reused:0}`、
  `stop_counts={budget_exhausted:1}`、`remaining_attempts=0`，`reconcile(snap)==counts`。
- **普通成功路径（两入口）**：mock qwen 后由 lingshu 生成并校验成功，
  `counts=logical2/attempts2/success2`，`providers.qwen.attempts=1`、`providers.lingshu.attempts=1`，
  `trace.generator=lingshu_verified`，有 `lead.text`，`usage_unknown=0`，gateway transport 总计 2 次模拟 attempts。
- **流取消**：`questions._events` 生成器吐出 delta 后立即 `close()`，
  `counts={logical:1, attempts:1, success:0, failure:1, retry:0, reused:0}`，失败事件 reason=`cancelled`，
  `reserved_attempts=0`，`model_budget.current() is None`；transport `active:1→0`，`failed:1`。

### 历史受控复算

在临时 candidate 副本中补回两件冻结 fixture（`benchmarks/independent_v3.jsonl`、
`benchmarks/results/independent-v3/old19-recheck.json`，来自只读 `e2-prep-1217/control/`），
以新的 `teaching.sqlite3` 副本重跑 `python -m benchmarks.v3_regression --source-db ... --output ...`
（13.61s，退出 0）。结果与冻结文件在只忽略计时后**四个 JSON 完全相等**：

- retrieval100 100/100；v3 BM25 60/100；v3 SAG2 85/100；链条 H+T 25/25；安全 S 5/5；
  old19 18/19（N05 status=clinical）；wrong=0、有数据的 calls=0、failures=0。
- E2.1-R2 本地 96：按 `local.seal.order` 重放，`n=96, ok=22, wrong=6`；
  gained=0、lost=0、unchanged=96，wrong 集合与旧记录相同，所有 stage 相同；
  `complete=11, positive=80, candidate=75, eligible=22, direct=11, actual_targets=48, actual_roles=40, clarify=14, insufficient=54`；
  首失阶段 `{planning:28, segmentation_or_mentions:4, eligibility:33, pass:22, citation:4, negative:5}`；
  safety 组 4/4。off 与 on 的 rows/summary 与历史（只去 ms）完全相等，on 与 off 也相等；
  off/on 每次 replay 的真实 gateway attempts 都是 0，`logical_calls=0`。
- 当次运行观测的 P50/P95 延迟（ms）：历史 42.47/104.24；off 48.29/127.99；on 72.03/221.70。
  **P50/P95 随运行波动，是观测值而非门禁**（fresh clone 复验为 off 44.51/109.16、on 68.99/209.83），未用于判定 PASS/FAIL。
- local96 on 的 shadow 覆盖：`plan_contract=92`、`qualification_shadow=88`、
  `qualification_shadow_summary=88`、`subquestion_review=96`、`model_budget=96`；
  node_counts 合计 `{plan:92, qualification:116, review:116, assemble:92, citation_check:116}`；
  review status `{ok:92, skipped:4}`；qualification status `{ok:44, skipped:64, missing:4}`。
  影子 projected_status 计数 `{clarify:13, insufficient:61, partial:12, answered:6}`，
  `review_strict_pass_true=6`、`review_status_changed=14`、`review_reviewable_requests=23`、
  `review_simulated_receipts=23`。这些是本层预演数字，`applied=0`、`calls=0`、
  `extra_requests=0`、`ledger_delta_nonzero=0`，实际 96 条结果未变；
  `strict_pass_conflict=0`；`question`/`answer` 在 `subquestion_review` JSON 中的子串启发式扫描命中 0（只是启发式，不是形式化不泄漏证明）。

### 全量测试

`python -m pytest -q`：**958 passed, 22 skipped, 105.99s**。其中新增的
[test_r3_acceptance.py](../tests/test_r3_acceptance.py) 为 11 passed。
22 个 skipped 维持不变，属于本环境未安装/未启用可选组件的测试。

## 发现与风险

- **无阻断发现**。配对、历史复算、预算探针和全量测试均通过；没有真实模型调用。
- 范围限制：这是冻结历史集与公开合成小样的离线回归，不是新盲测、不是线上 A/B；
  不宣称线上质量提升或真实模型质量。真实 qwen/lingshu 调用、网络超时/计费、
  Neo4j（`health.neo4j=unavailable`）、向量检索（`vectors.enabled=false`）、
  ONNX/可选依赖（22 skipped）、真实 UI 与 CI 均未在本轮验证。
- #17 账本自 #17 才引入，候选 off（字段全无）与 on 才有对照；基线 #16 没有 ledger，
  预算探针只在 candidate 上做。
- 开启 shadow 会增加本地计算：这一轮 local96 的 P95 从 off 127.99 ms 到 on 221.70 ms
  （P50 48.29→72.03），fresh clone 也为 off 109.16→on 209.83。P50/P95 只是当次观测值，非门，波动大，后续若要上线需另行性能测试。
- shadow 的 `status_changed=14`、`simulated_receipts=23` 是 #20 的确定性本地预演/收据
  （默认 `simulate_decision` 保持原结论），不是实际改判或外呼；实际结果已由 row 对照证明未变。
- 安全问只剩 `screen`，其 shadow 为 skipped 且 node_counts 全 0 是预期路径，不是漏记。
- **独立重放**第一轮 272/273 的失败来自验收工件的白名单与换行口径，不是产品回归；已在 `08fe6bc` 修复，并在 clean HEAD 和 fresh CRLF clone 两次 273/273 复验。

## 结论

**PASS（273/273 checks）**。在基线 `55d2ae7…`、候选 `ca2cd13…`、验收执行头 `08fe6bc…` 上，
关闭 shadow 与基线归一化完全等价，开启（#17/#18/#19/#20）只新增 shadow trace，两个入口与
直接 workflow 一致；历史 v3 回归与 R2 本地 96 复算逐项复现且无新增通过/退步，
真实外呼 0，全量 958 passed / 22 skipped。就 #21 离线配对验收范围，接受该候选。

Closes #21

## 最终集成分支复跑补充（2026-12-18，#28 additive contract）

> 本节是最终集成分支 codex/architecture-convergence-20261218 的复跑口径补充；上面的正文、表格和
> 哈希仍是 #21 在 55d2ae7→ca2cd13 的历史回执。当前受测提交 a73f7ad 的干净检出结果见
> [#25 公开离线回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad/README.md)（368/368）与
> [含私有历史回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad-private-history/README.md)（404/404，单列）；
> 上一轮 [#25 1702b48 回执](../benchmarks/results/r3-acceptance-20261219-1702b48/README.md)（368/368）、
> [1702b48 私有历史回执](../benchmarks/results/r3-acceptance-20261219-1702b48-private-history/README.md)（404/404，单列）、
> 旧 [#25 398f4a5 回执](../benchmarks/results/r3-acceptance-20261219-398f4a5/README.md)（322/322）保留作历史。

- 默认 SHA 不再指向旧 #21 对：benchmarks/r3_acceptance.py 的
  BASELINE_SHA = 80c3faf802d1dba7988464b2a1b796968ef6d901（最新 main 基线，含 #23/#24/#1/#3/#43），
  CANDIDATE_SHA = None。不传 --candidate 时在运行瞬间执行
  git rev-parse --verify HEAD^{commit}；不传 --baseline 时用上述基线。传显式 SHA 时，
  回执的 freeze.baseline_sha / freeze.candidate_sha / freeze.execution_head 以及
  freeze.candidate_resolution 记录实际来源。旧 #21 的 55d2ae7→ca2cd13 回执及旧的
  25-* / 27-* 回执都只作历史保留，不得当当前集成的结果引用。
- #28 的 additive 字段：单问响应的顶层与多子问响应的每个 subanswers[i] 都新增 contract
  （version: 1，是正式业务元数据，不属于 SHADOW_KEYS）。冻结基线 e74361d 尚无该字段，
  此前把 contract 纳入 formal_view 会让 10 条 baseline==off 全部失败；这不是 #27 回归。
- 视图分区：formal_view(value, *, include_contract=True) 默认保留 contract；
  legacy_formal_view(value)（即 formal_view(value, include_contract=False)）只剥离
  contract，供 baseline==off 的旧版正式视图比较。off==on、plain==stream、workflow==api
  仍比较含 contract 的完整 formal_view；没有降低原来 226 条检查或其它比较。
- 显式 contract 检查：candidate 的 plain / stream / workflow 在 off 与 on 两态，单问顶层
  或每个子问都必须带合法 contract（version==1，contract.status 等于该 part 的 status），
  且同一响应位置的 off 与 on contract 完全相等。5 个 fixture case 共新增 30 条
  *:contract_present 与 15 条 *:contract_off==on，check 总数 236 → 281。
- 上述 281 项是早期配对口径。当次使用 `--skip-history --skip-budget`。2026-12-19 的旧复测包含预算探针，
  旧 [398f4a5 回执](../benchmarks/results/r3-acceptance-20261219-398f4a5/summary.json) 记录 322/322 通过、失败 0 项，
  未指定私有历史材料路径，历史回放未核验。
- **当前受测提交 `a73f7ad9` 复测（2026-12-20，Round 4，最新 head；含 #28 contract 与 compare 验收）**：
  - 受测 head 由上一轮 `1777200` 快进到 `a73f7ad`（merge PR #50 / `af95e32`，统一子问结算与阶段取消修复），
    在干净 `a73f7ad` 上重跑；旧回执不动。
  - 公开离线（`--skip-history`，含预算探针）[回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad/summary.json)：
    **368/368 通过**、`failed_checks=[]`、`result=PASS`；`freeze.execution_head=candidate_sha=a73f7ad…`、
    `baseline_sha=80c3faf…`、`worktree_clean=true`、`post_candidate_files=[]`、`diff_check_exit=0`。
  - 含私有历史回放[单独回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad-private-history/summary.json)：
    **404/404 通过**、`failed_checks=[]`；`history.status="rerun"`、`same_as_frozen_ignoring_ms=true`
    （retrieval100 100/100、old19 18/19、v3 BM25 60/100、SAG2 85/100、chain 25、safety 5、wrong 0；
    local96 n=96、ok=22、wrong=6、unchanged=96），`worktree_clean=true`、`post_candidate_files=[]`。
  - 两份回执的 `execution_head` 只能是受测的代码提交 `a73f7ad`：回执/证据提交是它的子提交，只新增证据与
    同步文档，不含产品代码改动，也无法记录自己的 SHA。复跑受测状态请检出 `a73f7ad` 的干净树。
  - compare 覆盖见下一节；真实 Neo4j 正常回答路径仍因本机无 Neo4j 环境未验证。
  - 全量离线测试：2026-12-20 在回执工作树执行 `python -m pytest -q -rs --tb=short` → **1174 passed, 25 skipped**（119.28s，退出 0）；25 skipped 为 21 项 `requires Neo4j`、1 项缺本地 E2.1-R2 参数、2 项缺 frozen v3/runtime `knowledge.sqlite3`、1 项缺 `onnx`，跳过项不计通过；全量计数仅作回归证据，不是验收检查数。定向 `python -m pytest -q tests/test_r3_acceptance.py` → **24 passed**（0.23s）。
- **上一轮 `1702b484` 复测（2026-12-19，历史保留）**：
  - 公开离线[回执](../benchmarks/results/r3-acceptance-20261219-1702b48/summary.json)：**368/368 通过**、`failed_checks=[]`、`result=PASS`；`freeze.execution_head=candidate_sha=1702b48…`、`baseline_sha=80c3faf…`、`worktree_clean=true`、`post_candidate_files=[]`、`diff_check_exit=0`。
  - 含私有历史回放[单独回执](../benchmarks/results/r3-acceptance-20261219-1702b48-private-history/summary.json)：**404/404 通过**、`failed_checks=[]`；`history.status="rerun"`、`same_as_frozen_ignoring_ms=true`（retrieval100 100/100、old19 18/19、v3 BM25 60/100、SAG2 85/100、chain 25、safety 5、wrong 0；local96 n=96、ok=22、wrong=6、unchanged=96）。
  - 同轮全量离线测试为 **1163 passed, 25 skipped**（111.48s，退出 0）。本轮不再把 1702b48 当作最新 head；其回执保留作上一轮记录。


## 干净检出的对照接口验收

配对脚本在冻结主线、候选默认、候选影子三阶段调用 `POST /api/qa/compare` 与
`POST /api/qa/compare?expanded=true`。急症和临床场景核对 HTTP 200、rag/sag/hybrid
分路、资料版本、零正文主张和零引用，并比较默认与展开共用分路及影子开关前后的正式结果。
候选响应同时检查各分路的子问业务契约。常规可答场景核对未配置 Neo4j 时两个入口均返回
HTTP 503。此离线验收的图谱边界是服务不可用路径，真实 Neo4j 回答需在图谱环境另验。
JSON 回执的 `paired.compare` 记录每个场景、入口和阶段的 HTTP 状态及正式响应摘要。
历史 a73f7ad 回执（以及上一轮 1702b48 回执）记录：`single-answer` 与 `comparison-qualification-skipped` 的默认/展开在三个阶段均为
HTTP 503（未配置 Neo4j）；`safety-urgent` 与 `safety-clinical` 的默认/展开在三个阶段均为 HTTP 200。
真实 Neo4j 下 compare 默认与 expanded 的正常回答 200 路径仍为环境阻塞，未验证；503 与 mock 不计作真实图谱验收。

## 2026-12-22 主线集成复验

[最新配对验收与复跑命令](../benchmarks/results/r3-acceptance-20261222-f402e1b/README.md)使用
`81c8de4140ba60a8a4d08fbad5d51cff195d544d` 作为显式基线，受测代码为
`f402e1b10acc52079a31e53c22e4761a16a215ef`。复跑本轮结果时请指定 `--baseline`，
省略时脚本仍使用旧基线。公开离线检查 368/368 通过，加入受控历史回放后共 404/404 通过。
真实 Neo4j 的常规回答路径仍需另验。
