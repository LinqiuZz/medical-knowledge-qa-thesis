# #39 链式关系跨度与显式步数：修复后正式复测（2026-12-20）

> **关系说明：首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。** 本目录是 2026-12-20 修复校验脚本（commit `9bf5f20`）之后，在干净 `9bf5f20` 上对 [#39](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/39) 链式规划审计的独立正式复测。2026-12-18 的首次正式结果 [multihop-plan-39-20261218](../multihop-plan-39-20261218/report.md) 及其 [audit.json](../multihop-plan-39-20261218/audit.json) 原样保留，未被覆盖或修改；首次 §9.2 的「未知/未记录」项保持未知，不由本复测回填，也不以本复测替代首次结果。
>
> 运行时间为 2026-12-20 14:39:18–14:39:31 +08:00；本报告、[provenance.json](provenance.json) 与 [pip-freeze.txt](pip-freeze.txt) 于 2026-12-21 +08:00 落盘（会话恢复后继续提交，未重跑审计）。

## 1. 摘要

- **校验脚本修复（fix commit A `9bf5f20`）**：`benchmarks/verify_audit_artifact_checksums.py` 在 LF 检出不比较实际工作树字节、也不比较 LF→CRLF 换算的字节数，导致「LF 截断 20 字节」「LF 下报告 CRLF 字节 +1」误通过。现对 LF 与 CRLF 检出对称校验：CRLF 行必须等于 blob 的 LF→CRLF 换算（字节数与 SHA-256），工作树必须逐字节等于 blob 或换算结果，混用行尾、截断、改字节均拒绝。新增 17 个负向/正向测试（文件共 22 个）。
- **干净 commit A 上重跑**：97 题全部执行（36 v1 + 36 v2 + 25 v3），**跳过 0、缺失 0**；新计划命中预期步骤 **97 / 97**；规划语义变化 **0**；span 变化 **34**（v1 16、v2 18、v3 0，全部为显式步数重复 span 合并）；固定 RAG 臂检索签名变化 **0**；旧/新状态均为 14 answered / 83 insufficient；引用数 44（旧=新）。
- **与首次结果的关系**：汇总计数与首次 [report.md](../multihop-plan-39-20261218/report.md) 完全一致；去除每轮随机的引用 passage 编号后，新旧 `audit.json` JSON 完全相同；仅 12 道公开题（v1 4、v2 8）的 `old_citations` / `new_citations` 编号不同。**本复测不替代首次，首次数据与未知项未改。**
- **§9.2**：本次复测逐项记录 execution_head、干净工作树与 diffcheck、Python 精确版本、79 包 `pip freeze`、模型=不适用、语料/snapshot/schema 指纹、11 项配置、随机种子=不适用、精确命令、起止时间与耗时、执行人；机器可读字段见 [provenance.json](provenance.json)。

## 2. 背景与本次复测定位

Round 4 独立复核 #53 的两条 P2：

1. **LF 环境校验漏检**：原 `verify()` 在 LF 检出时只校验提交 blob，并用 `claimed.crlf.bytes > claimed.blob.bytes` 代替换算字节数比对；实际工作树字节从未被比较。
2. **首次审计 §9.2 元数据缺失**：2026-12-18 首次审计未保存精确执行提交、工作树状态、Python/依赖精确版本、schema 版本、起止时间与执行人。这些历史证据不可伪造，**不能**通过后续提交回填。

因此本轮**先修复 verifier 并加负向测试**（commit A），再在干净 commit A 上重新运行审计并**新建**本目录完整记录 §9.2；首次目录保持不动。首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。

## 3. 校验脚本修复与反例（commit A `9bf5f20`）

修复文件：`benchmarks/verify_audit_artifact_checksums.py`、`tests/test_multihop_plan_audit_artifact.py`（均相对仓库根，见 [verifier](../../../benchmarks/verify_audit_artifact_checksums.py) 与 [测试](../../../tests/test_multihop_plan_audit_artifact.py)）。

独立反例探针（同一份首次 report 文本 + 构造的工作树字节，修复前后各执行一次）：

| 场景 | 修复前（`2ab1c7c`） | 修复后（`9bf5f20`） |
|---|---|---|
| LF 工作树（等于 blob，合法） | PASS | PASS |
| CRLF 工作树（等于 LF→CRLF 换算，合法） | PASS | PASS |
| **LF 工作树截掉 20 字节** | **PASS（漏检）** | REJECT：工作树既不等于 blob 也不等于换算 |
| **LF 工作树多一个尾随 `\n`** | **PASS（漏检）** | REJECT：工作树既不等于 blob 也不等于换算 |
| **LF 环境下报告 CRLF 字节数写 +1（205,284）** | **PASS（漏检）** | REJECT：`CRLF bytes: 报告 205284 != LF→CRLF 换算 205283` |
| LF 环境下报告 CRLF 摘要写错 | REJECT | REJECT：`CRLF sha256: 报告 … != LF→CRLF 换算 …` |
| CRLF 工作树截掉 20 字节 | REJECT | REJECT：工作树不等于 blob 或换算 |
| CRLF 工作树同长度改 1 字节 | REJECT | REJECT：工作树不等于 blob 或换算 |
| CRLF 工作树 + 报告 CRLF 字节 +1 | REJECT | REJECT：`CRLF bytes` |
| 混合行尾工作树（部分 CRLF、部分裸 LF） | REJECT（按 CRLF 比较时字节/SHA 不符） | REJECT：明确报「行尾混用 8597 CRLF、1 裸 LF」 |
| 混用行尾且长度凑成 CRLF 字节数 | 未覆盖 | REJECT：行尾混用 |
| 把报告改成与截断的 CRLF 工作树「自洽」 | 未覆盖 | REJECT：CRLF 行仍须等于 blob 的规范换算 |

- 修复前探针结果：`unexpected outcomes: 3`（上述 3 个 BUG）；修复后 `unexpected outcomes: 0`。
- 修复后 `verify()` 始终计算 `converted = blob.replace(\r\n→\n).replace(\n→\r\n)`，用 `converted` 的字节数与 SHA-256 校验 CRLF 行；工作树字节须精确等于 `blob`（LF 检出）或 `converted`（CRLF 检出），否则报错；返回值新增 `measured.crlf`、`measured.worktree.line_endings`（`lf` / `crlf` / `mixed` / `unexpected`）。
- 新增测试覆盖：LF 截断 20/1 字节、LF 改字节/多尾换行、CRLF 截断 20/1 字节、CRLF 改字节/多尾换行、LF 下 CRLF 字节 +1/+2/−1、LF 下 CRLF 摘要错、CRLF 下报告字节错、混合行尾（含长度凑齐 CRLF 口径）、截断工作树+改写报告等。

### commit A 干净树上的测试（2026-12-20）

```powershell
$env:PYTHONUTF8 = '1'; $env:PYTHONDONTWRITEBYTECODE = '1'
E:/毕设/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider --tb=short tests/test_multihop_plan_audit_artifact.py
# 22 passed in 0.77s

E:/毕设/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider --tb=short `
  tests/test_chain_plan_parsing.py tests/test_chain_v2.py tests/test_multihop_ablation.py tests/test_multihop_plan_audit_artifact.py
# 252 passed, 2 skipped in 4.27s

E:/毕设/.venv/Scripts/python.exe -m benchmarks.verify_audit_artifact_checksums
# blob        196685 43d046a95cf18f43abb275aaece83a00096e25205e4580626652cb2abda250a0  crlf=0 bare_lf=8598
# crlf        205283 aa1f3b02c267a480ee093cb141dc9bba0d27040245e15006340d626ba8a10b12  crlf=8598 bare_lf=0
# worktree    205283 aa1f3b02c267a480ee093cb141dc9bba0d27040245e15006340d626ba8a10b12  crlf=8598 bare_lf=0
# worktree line endings: crlf
# OK: report.md 的字节数与 SHA-256 与实测一致
```

## 4. 执行元数据（§9.2 逐项）

| §9.2 要求 | 本次复测取值 | 证据 / 说明 |
|---|---|---|
| 代码提交 SHA（execution_head） | `9bf5f20b0fe94c17a71122612d59ad79eefd42cc`（fix commit A：`fix(audit): 对称校验 audit.json 工作树与 LF→CRLF 换算`；分支 `r3-fix-53`；merge-base `80c3faf802d1dba7988464b2a1b796968ef6d901`） | `git rev-parse HEAD`；`provenance.execution.execution_head` |
| 工作树是否干净 / diffcheck | **运行前干净**：`git status --porcelain --untracked-files=all` 为空，`git diff --check` 无输出（exit 0）。运行后仅新增本复测目录（untracked `audit.json`），无 tracked 改动；`git diff --check` 仍无输出。 | `provenance.execution.worktree_clean_before / git_status_porcelain_before / git_diff_check_before / tracked_changes_after_run` |
| Python 精确版本 | CPython **3.12.7**（`3.12.7 (tags/v3.12.7:0b05ead, Oct 1 2024, 03:06:41) [MSC v.1941 64 bit (AMD64)]`）；`E:/毕设/.venv/Scripts/python.exe`；Windows-11-10.0.26200-SP0；SQLite 3.45.3；pip 24.2；git 2.53.0.windows.1 | `provenance.python` |
| 依赖版本与文件哈希 | [pip-freeze.txt](pip-freeze.txt)：**79 包 / 1,574 字节 / SHA-256 `b0e141aca20b59845b94791582539264c09658eb5aff41a4b65695868ab91abe`**。关键版本：pytest 9.2.0、fastapi 0.138.0、pydantic 2.13.4、numpy 2.4.4、httpx 0.28.1、starlette 1.10.0、uvicorn 0.49.0、langgraph 1.2.10、langfuse 5.3.0、neo4j 6.4.1、onnxruntime 1.27.0、pypdf 7.4.0、requests 2.34.2。`requirements.txt` 227 字节 `336956fd…`、`requirements-dsh.txt` 30 字节 `b9b4ded2…`、`requirements-langfuse.txt` 16 字节 `4483aa04…`（均为 execution_head 的 LF blob）；12 个执行相关源文件 blob 摘要见 `provenance.source_files`。 | `provenance.dependencies` / `provenance.source_files` |
| 模型名称与版本 | **不适用**：未调用模型（`generator=extract`、`decision=local`、`semantic=false`、`rerank=false`、`reviewer=none`）；运行期间移除全部 `*_API_KEY`，不调用向量服务、Neo4j 或外部服务。 | `audit.json.answer_config` / `network`；`provenance.model` |
| 语料 / 索引 / schema 版本 | 逻辑快照 `profile=textbooks`：**2073 来源 / 2207 已发布段落 / 2421 目录实体**，`snapshot_sha256 = 4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f`。v3 源库 23,212,032 字节 `ff172f7c…`。schema 指纹（对 `sqlite_master` 规范化 JSON 取 SHA-256，排除 `sqlite_*` 与 FTS5 shadow 表；SQLite 3.45.3，`user_version=0`）：textbook seed 库 `3e7c5eeb78be39e16d3c13a3e4a318619ef38212ed869be735b0bf69cae20f50`（18 个应用对象）；v3 快照库 `a2269ff48cc0226fae58e47c37361708abeed12f05611b2304c88b7d507b1859`（15 个对象，缺 `source_contract`、`source_review_log` 两表及 `source_contract_by_source` 索引）。两库指纹分别记录，不归一化。 | `audit.json.snapshot`；`provenance.corpus.schema` |
| 题集 manifest | 公开冻结 v1 `benchmarks/independent-20261216.json`（36 题，31,829 字节 `287383c9…`）、v2 `benchmarks/independent-v2-20261216.json`（36 题，31,176 字节 `609329a2…`，均为 LF blob）；本机 v3 `E:/毕设/benchmarks/independent_v3.jsonl`（70,961 字节 `4f10f074…`）、manifest `E:/毕设/benchmarks/independent_v3.manifest.json`（1,648 字节 `90a96171…`）、`snapshot_sha256=4a060d2b…`。v3 输入不在公开仓库，产物只保留题号/计划/统计，不含原题面。 | `audit.json.public_frozen_suites` / `local_v3_snapshot`；`provenance.corpus` |
| 配置（11 项） | `mode=rag`、`decision=local`、`semantic=false`、`rerank=false`、`generator=extract`、`reviewer=none`、`candidate_limit=16`、`limit=4`、`endpoint_lookup=true`、`relation_lookup=true`、`save_history=false`（与 `audit.json.answer_config` 逐项一致）。 | `audit.json.answer_config`；`provenance.config.answer_config` |
| 环境变量 | shell：`PYTHONUTF8=1`、`PYTHONDONTWRITEBYTECODE=1`；脚本设置 `ECG_SEED_PROFILE=textbooks`、每次运行的临时 `ECG_DB`（v3 用源库的临时备份），按调用切换 `ECG_CHAIN_PLAN=legacy/new`；启动时移除全部 `*_API_KEY`。其他 shell 变量未逐项留档（脚本只读取上述变量与本地文件，不参与模型/网络路径）。 | `provenance.config.environment_variables` |
| 随机种子 | **不适用**：审计脚本不使用随机源，也无 seed 参数；固定配置与固定快照决定计划/统计。需说明：v1/v2 每次在新建的 textbook seed 库上运行，`app/store.py:108` 用 `uuid4` 生成 revision id，因此引用 passage 编号每次不同（仅影响 citation 编号）；v3 用快照库字节备份，编号稳定。 | `provenance.config.random_seed` / `random_seed_note` |
| 执行命令 | 见 §5；精确命令记录在 `provenance.execution.command`，含显式 `--output` 指向本复测目录。 | `provenance.execution` |
| 执行时间与耗时 | **2026-12-20T14:39:18.864+08:00 → 2026-12-20T14:39:31.839+08:00 +08:00，12.971 秒**（单次墙钟耗时，Stopwatch；不含测试/文档/提交时间，无重试、无多次择优）。 | `provenance.execution.started_at / finished_at / duration_seconds` |
| 执行人 | `fix-53-r4`（Round 4 修复代理，local DeepSeek Harness coding agent；供 lead 复核）。 | `provenance.execution.executor` |
| 产物链接 | [audit.json](audit.json) · [provenance.json](provenance.json) · [pip-freeze.txt](pip-freeze.txt) · 本报告由 [README.md](../../../README.md)、[benchmarks/README.md](../../README.md)、[docs/HANDOFF.md](../../../docs/HANDOFF.md) 与原 [report.md](../multihop-plan-39-20261218/report.md) 的验证记录链接。 | 仓库内相对链接 |

## 5. 精确命令与执行过程

在干净 commit A（`9bf5f20b0fe94c17a71122612d59ad79eefd42cc`）的工作树根 `E:/毕设/runtime/wt-r2/pr-53` 执行（**显式 `--output` 指向新目录**；脚本默认 `--output` 指向首次目录，若省略会覆盖首次 `audit.json`，因此本次必须显式给出）：

```powershell
$env:PYTHONUTF8 = '1'; $env:PYTHONDONTWRITEBYTECODE = '1'
E:/毕设/.venv/Scripts/python.exe -m benchmarks.multihop_plan_audit `
  --v3-suite E:/毕设/benchmarks/independent_v3.jsonl `
  --v3-manifest E:/毕设/benchmarks/independent_v3.manifest.json `
  --v3-db E:/毕设/runtime/knowledge.sqlite3 `
  --output benchmarks/results/multihop-plan-39-20261220-rerun/audit.json
```

- 执行前：`HEAD=9bf5f20…`、`git status --porcelain --untracked-files=all` 为空、`git diff --check` 无输出。
- 退出码 0；标准输出汇总与 `audit.json` 汇总一致（`snapshot` 2073/2207/2421、v1 36/36/0/16/0、v2 36/36/0/18/0、v3 25/25/0/0/0）。
- 执行后：`git status` 仅显示新增 `?? benchmarks/results/multihop-plan-39-20261220-rerun/audit.json`；`git diff --name-only` 为空；`git diff --check` 无输出。首次 `benchmarks/results/multihop-plan-39-20261218/audit.json` 未被写入：`git diff 2ab1c7c..HEAD -- benchmarks/results/multihop-plan-39-20261218/audit.json` 为空，blob SHA-256 仍为 `43d046a9…`。
- 仅执行这一次正式复测；没有重试或从多次结果中挑选。

## 6. 方法、数据与分母

- **方法**：对同一逻辑快照，分别以 `ECG_CHAIN_PLAN=legacy`（旧）与统一候选解析（新）调用 `chain.inspect_plan`，比较步骤谓词/方向/顺序/`detail` 与 spans；按题集期望步骤统计新计划命中数；并用固定配置 `workflow.answer` 运行旧/新计划，比较由状态、答案、引用编号、claims、selected/fallback/entities/steps/chain/evidence_filter/candidates 组成的检索签名。
- **数据**：公开冻结题集 v1（36 题）、v2（36 题）使用仓库内文件；本机 v3 链题子集（25 题）使用本机冻结 jsonl + manifest + 快照数据库（SHA-256 已在 §4 登记）。三者在同一逻辑快照 `snapshot_sha256=4a060d2b…` 上复跑。
- **分母**：**97 题**（36 + 36 + 25）。**实际执行 97；跳过 0；缺失 0**。本审计不设通过/不通过门限；若以「新计划命中预期步骤」作一致性判据，则 97/97 命中。`questions_included`：v1/v2 为 true，v3 为 false（不写入原题面）。
- **产物**：[audit.json](audit.json) 含逐题旧/新计划、span、状态、链摘要与引用编号；[provenance.json](provenance.json) 为机器可读执行元数据；[pip-freeze.txt](pip-freeze.txt) 为完整依赖快照。

## 7. 实际结果

| 题集 | 题数 | 新计划命中预期步骤 | 规划语义变化 | span 变化 | 检索签名变化 | 旧/新状态 | 引用数（旧=新） |
|---|---:|---:|---:|---:|---:|---|---:|
| 公开冻结 v1 | 36 | 36 / 36 | 0 | 16 | 0 | 4 answered / 32 insufficient（不变） | 12 |
| 公开冻结 v2 | 36 | 36 / 36 | 0 | 18 | 0 | 8 answered / 28 insufficient（不变） | 25 |
| 本机 v3 链题子集 | 25 | 25 / 25 | 0 | 0 | 0 | 2 answered / 23 insufficient（不变） | 7 |
| **合计** | **97** | **97 / 97** | **0** | **34** | **0** | **14 answered / 83 insufficient（旧=新）** | **44** |

- **规划语义**：步骤谓词、方向、顺序与 `detail` 在 97 题上均无变化，预期步骤 97/97 命中。
- **span 变化**：仅出现在显式步数题：v1 16 题（8 题旧 span 数 2、8 题旧 span 数 3，新均为 1）、v2 18 题（12 题旧 span 数 2、6 题旧 span 数 3，新均为 1）；全部是把同一显式关系短语重复展开的 span 合并为一个候选 span；v3 25 题 span 无变化。逐题 ID 见 `provenance.results.suites[*].span_changed_ids`。
- **检索变化**：0 题。逐题签名比较状态、答案文本、引用顺序、claims 及其引用、`selected`、`fallback`、`entities`、`steps`、`chain`、`evidence_filter`、`candidates`，在固定配置与同一快照下旧/新完全一致。该结果只说明这批题在固定 RAG 基线下 span 去重未改变检索输出，不代表其他检索臂、重排或真实模型下也无影响。
- **状态与引用**：v1 4/32、v2 8/28、v3 2/23（answered/insufficient，旧=新）；引用总数 12/25/7，旧=新。
- **与首次复测的逐字段对比**：本次 `audit.json` 与首次 `audit.json` 的**汇总计数、计划、span、状态、检索签名完全一致**；解析后的 JSON 不完全相等，差异仅在 **12 道公开题** 的 `old_citations` / `new_citations` 编号：v1 的 N16、N17、N23、N24（4 题），v2 的 V01、V02、V04、V12、V17、V21、V23、V36（8 题）；v3 无差异。去除 `old_citations` / `new_citations` 两个字段后，两份 JSON 对象完全相同；引用条数不变（v1 12、v2 25、v3 7）。原因是 v1/v2 每次在新建 textbook seed 库上运行，`app/store.py:108` 用 `uuid4` 生成 revision id；首次与本次的引用编号因此不同，不是内容或统计变化。

## 8. 产物字节数与校验和

`audit.json` 有 LF（提交 blob）与 CRLF（Windows 工作树）两种口径，两者是同一份实验数据的两种行尾表示；本次由 Python `write_text` 在 Windows 写出 CRLF 工作树文件，`git add` 规范化后的 blob 为 LF：

| 口径 | 字节数 | SHA-256 | 说明 |
|---|---:|---|---|
| 仓库 blob（LF，权威） | 196,685 | `b8a0ea69afd213278c0a8671e647a393fdab246d8aa14dc8ee87a670f2923092` | `git show <入库提交>:benchmarks/results/multihop-plan-39-20261220-rerun/audit.json` 原始字节；8,598 个 LF、0 个 CRLF |
| Windows 检出副本（CRLF） | 205,283 | `67a0129ba106aed369794d81af72f7f11c4b004a8a76d98e828879040aade234` | 本次运行工作树文件（Python `write_text`）；8,598 个 CRLF、0 个裸 LF；把 LF blob 的 `\n` 换成 `\r\n` 可逐字节还原 |

- 差异来源：每行多一个 `\r`，8,598 行共 +8,598 字节（196,685 → 205,283）。
- **与首次的区别**：本次 LF blob 与首次 LF blob 大小同为 196,685 字节，但 SHA-256 不同（首次 `43d046a9…`，本次 `b8a0ea69…`）；差异仅为上述 12 道公开题随机 citation 编号，去除 citation 字段后 JSON 完全相同（见 §7）。首次 blob 仍原样保留。
- **可重复校验**：首次报告的校验脚本 `python -m benchmarks.verify_audit_artifact_checksums` 只面向首次报告/产物；本复测表的 LF/CRLF 字节数与 SHA-256 由 `tests/test_multihop_plan_audit_rerun.py` 从 `audit.json` 实际字节复算并与 `provenance.json` 对照。请在干净副本中运行该测试复算，不要运行会默认覆盖首次目录的审计命令。
- 其他产物：`pip-freeze.txt` 1,574 字节 / SHA-256 `b0e141aca20b59845b94791582539264c09658eb5aff41a4b65695868ab91abe`（LF）；`provenance.json` 记录 `report.md` 的字节数与 SHA-256（本报告写入后回填），自身摘要不内嵌。

## 9. 验证与测试记录

### 9.1 commit A（`9bf5f20`）干净树

见 §3：`tests/test_multihop_plan_audit_artifact.py` **22 passed**（0.77s）；相关 4 个专项文件 **252 passed, 2 skipped**（4.27s）；`benchmarks.verify_audit_artifact_checksums` exit 0，校验首次 report 的 blob/CRLF 表通过（输出见 §3）。2 条 skip 为本机私有 v3 材料不在公开检出的既有条件项。

### 9.2 最终 docs/data 提交内容树（commit A + 本目录 + 文档/测试改动）

- 新增约束测试：`E:/毕设/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider --tb=short tests/test_multihop_plan_audit_rerun.py` → **7 passed**（0.05s）：约束 `provenance.json` 的 §9.2 必需字段、`audit.json` LF/CRLF 摘要与计数、首次 `audit.json` 未改/首次未知项保留、v3 不含题面、报告与文档链接。
- 全量：`E:/毕设/.venv/Scripts/python.exe -m pytest -q -rs -p no:cacheprovider` → **1132 passed, 25 skipped in 92.53s（0:01:32）**，exit 0（2026-12-21 10:22–10:24 +08:00，运行于最终 docs/data 提交的同一内容树）。跳过构成与 Round 3 相同：Neo4j 21、本机 E2.1-R2 1、本机私有 v3 2、未安装 `onnx` 1。
- 首次产物校验：`E:/毕设/.venv/Scripts/python.exe -m benchmarks.verify_audit_artifact_checksums` exit 0（blob 196,685 / `43d046a9…`；CRLF 205,283 / `aa1f3b02…`），首次 `report.md` 的校验表未被破坏。
- 首次 `audit.json` 未改：`git diff 2ab1c7c..HEAD -- benchmarks/results/multihop-plan-39-20261218/audit.json` 为空；最终 docs/data 提交后 `git status --porcelain` 为空、`git diff --check` 无输出。

### 9.3 已有 Windows 工作树的升级注意（`324a465`）

`324a465` 只为 `pip-freeze.txt` 新增 `.gitattributes` 的 `text eol=lf`。Git 从没有该规则的旧提交直接快进到新提交时，不会主动重写内容未变的已有文件；旧的 Windows 工作树即使 `git status` 干净，也可能仍保留旧的 CRLF 字节（1,653 字节 / 79 个 CRLF）。此时 `tests/test_multihop_plan_audit_rerun.py` 的 1,574 字节断言失败；全新克隆或全新检出是 LF，不受影响，当前复测工作树也是 1,574 字节 LF。

只对受影响的已有 Windows 工作树做一次性刷新：先删除该工作树文件，再从 HEAD 重新检出（不要 `git rm`）。仅执行 `git restore` 或 `git checkout` 不会重写它，因为索引已认为内容匹配。

```powershell
Remove-Item benchmarks/results/multihop-plan-39-20261220-rerun/pip-freeze.txt
git restore --source=HEAD --worktree -- benchmarks/results/multihop-plan-39-20261220-rerun/pip-freeze.txt
git ls-files --eol -- benchmarks/results/multihop-plan-39-20261220-rerun/pip-freeze.txt
# 期望：i/lf w/lf attr/text eol=lf
python -m pytest -q tests/test_multihop_plan_audit_rerun.py
# 7 passed
```

在隔离仓库复现：旧 Windows 检出直接快进仍为 1,653 字节 / 79 个 CRLF（1 failed）；删除后重新检出为 1,574 字节 / 0 个 CRLF（7 passed）。本次只补操作说明，不降低上述严格字节校验。

## 10. 限制

- v1/v2 在教材种子快照的固定 RAG 臂下分别只有 4/36、8/36 answered，v3 链题 2/25 answered，其余为 insufficient；本审计验证的是「同一快照、同一配置下旧/新计划与检索签名是否变化」，**不是完整率提升评测**，也不能用于宣称新问法的泛化能力。
- 本机 v3 题集、manifest 与源数据库不在公开仓库；v3 部分不能从干净公开克隆独立复算，复跑命令需要本机原文件（SHA-256 已登记）。公开 v1/v2 部分使用仓库内冻结题集与临时 textbook seed 库，可复跑。
- 未调用真实模型、向量检索、Neo4j 或外部服务；结果不代表这些路径的表现。
- 公开 v1/v2 的引用 passage 编号每次运行不同（随机 revision id），因此两次 `audit.json` 不是逐字节相同；差异仅为 citation 编号，不影响状态、计划、span、检索签名或计数。
- v3 快照库的 schema 比当前新建 textbook seed 库旧（缺 2 表 1 索引），本次按实际使用分别记录指纹，未改写或升级任何数据库。
- 单次运行、无重复测量或方差分析；12.971 秒是单机墙钟值，不是性能结论。其他 shell 环境变量未逐项留档（仅影响面为零的本地路径）。
- 首次 2026-12-18 审计的历史未知项保持未知；本复测不替首次补记录、不改变首次结论。**首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。**
- 未 push、未改 PR/Issue；CI 结果由 lead 推送后查看，本报告不含 CI 结果。

## 11. 相关记录

- 首次正式审计（2026-12-18，数据未改，§9.2 历史未知项保留）：[multihop-plan-39-20261218/report.md](../multihop-plan-39-20261218/report.md)。
- 历史验证：[verification-ae13d0ab.md](../multihop-plan-39-20261218/verification-ae13d0ab.md)（修复前基线）、[verification-defdcf2.md](../multihop-plan-39-20261218/verification-defdcf2.md)（Round 3 修复后）、[verification-bb30035.md](../multihop-plan-39-20261218/verification-bb30035.md)（历史实现提交）。它们均不覆盖首次审计。
- 本次新增测试：[tests/test_multihop_plan_audit_rerun.py](../../../tests/test_multihop_plan_audit_rerun.py) 约束复测 `provenance.json` 的 §9.2 必需字段、`audit.json` LF/CRLF 摘要与结果计数、首次产物与未知项保留、文档链接。
