# #40 补充计量：分阶段账与强制业务重试（2026-12-20）

本报告只补充 Round 2 Spec P2 要求的证据，不改写 2026-12-18/19 的 32 格主矩阵，也不重算其主判据。预注册定义见 [RETRIEVAL-SNAPSHOT.md §3.7](../../../docs/RETRIEVAL-SNAPSHOT.md)。两个新手臂：`stages` 96 条样本/臂，`retry` 30 条样本/臂；均使用临时 SQLite、`ECG_SEED_PROFILE=full`、seed 30703、同一 payload 与题集。

## 1. 结论

- **修复前确实缺账**：旧 `retrieval-snapshot-20261219-json-timing` 的 baseline/after JSON 各 768 条样本，阶段记录只有 `elapsed_ms` 与计数器，**0 条含阶段峰值字段**，**0 条含阶段 observed_epochs**，**0 条出现 retry 阶段**；旧报告第 15 行也自述“未专门触发业务重试”。
- **分阶段账补齐**（warm + serial；除 qualification 取 shadow on 外均为 shadow off）：`qualification` 从读库 `conn 3.75 → 0`、`statements 7.5 → 0`、`peak 3780 → 1955 B`，且不再探测 epoch（`observed_epochs=[]`，但请求级 epoch 仍为 53）；`plan/prepare/retrieve/assemble` 的读库连接、快照读取与 active 校验分别归因到具体阶段，峰值中位数从 `18032/15288.5/24370/10249 B` 降至 `10672.5/3977/22630.5/3300 B`。`recall` 连接 `3.75 → 0`、active 校验 `3.75 → 0`，`peak 15020 → 10690.5 B`。
- **强制业务重试已真实触发**：基线、优化后各 30 条样本（6 场景×5 轮），**60/60 条**都记录到 `attempts = [rag, sag]`（单问 `where=top`，复合问 `where=subanswer[4]`；状态 `insufficient → unavailable`）。旧结果 `retry` 阶段样本数为 0 的缺口已补上。
- **重试阶段的重复工作**（warm、串行、shadow off）：单问 `retry` 子树 `conn 2 → 0`、`snapshot_reads 1 → 0`、`active_checks 1 → 0`、`vm_steps 800 → 0`、`statements 6 → 6`、`epoch_probes 0 → 2`；复合串行相同。整体看，单问连接 `6 → 1`、快照读 `4 → 0`；复合串行连接 `19 → 1`、快照读 `10 → 0`、active 校验 `9 → 0`。
- **跨子问增量**（`compound_serial − single_serial`）：连接 `13 → 0`、快照读 `6 → 0`、active 校验 `7 → 0`、epoch 探测 `0 → 13`、`statements 424 → 415`、`vm_steps 9200 → 5400`；`retry` 阶段增量为 0（重试只发生在第 4 个子问）。
- **边界**：离线环境没有 Neo4j，`sag` 重试的状态为 `unavailable`；本手臂证明的是真实业务重试编排及其读库行为，**不是** SAG 模型质量/时延。阶段 `elapsed_ms` 含 tracemalloc 与计量钩子开销，**不与 §3.4 的冻结延迟混比**。

## 2. 修复前反例（旧结果审计）

对 `benchmarks/results/retrieval-snapshot-20261219-json-timing/{baseline,after}.json` 逐条样本审计：

| 检查 | 旧 baseline.json | 旧 after.json |
|---|---:|---:|
| 样本数 | 768 | 768 |
| 阶段字段 | 仅 `elapsed_ms` + 计数器（12 键） | 仅 `elapsed_ms` + 计数器（14 键） |
| 含阶段峰值字段（`peak*`）的样本 | 0 | 0 |
| 含阶段 `observed_epochs` 的样本 | 0 | 0 |
| 含 `retry` 阶段记录的样本 | 0 | 0 |
| 报告自述“未专门触发业务重试” | 是 | 是 |

旧 `6196ee4` 检出中的脚本没有 `run_stages`/`run_retry`，`db_trace.collect` 也不接受 `peaks`/`hierarchy`；把本次新增的 4 个回归测试放到该旧检出运行得到 `4 failed`（`AttributeError: ... has no attribute 'run_stages'` 等）。修复后同一文件 `23 passed`。

本次代码修复在 commit `5e880e8789bb45fb8c43fd7f5b035becef3e7a96`（下称 `5e880e8`）：`app/db_trace.py` 增加 opt-in 的层级阶段事件、阶段峰值与 epoch 观测；`app/store.py` 在 `_publication_version` 把确认到的 epoch 记给当前阶段；`benchmarks/retrieval_snapshot.py` 新增 `stages`/`retry`/`compare-stages`/`compare-retry`；`tests/test_retrieval_snapshot.py` 与 `docs/RETRIEVAL-SNAPSHOT.md §3.7` 同步更新。冻结的 `summary()["stages"]` 语义、旧 `run`/`compare` 矩阵未改。

## 3. 双臂、版本与 manifest

- 基线臂：commit `3d7018073fdaf7deaaad359adc12b4ca27105707` 的导出 checkout，叠加 [instrumentation-only.patch](instrumentation-only.patch)。补丁只改 `app/db_trace.py` 与 `benchmarks/retrieval_snapshot.py`；SHA-256 `7b0c4d613a0c1ef70154db9124173819d54322ea793e86b68c8752cd88983799`（LF 字节；可对 `3d701807` clean checkout `git apply --check` 通过）。基线臂 `manifest.git_status_porcelain` 只有这两个文件的 `M` 行，`git_commit=3d701807…`。
- 优化臂：commit `5e880e8789bb45fb8c43fd7f5b035becef3e7a96`，测量时 `git_status_porcelain` 为空，`git_commit=5e880e8…`。
- 两臂 `manifest.script_sha256` 相同：`6681146e7ad6f0576735c6175ba7107e941447c5ef5458660d20dbfb8053424e`。
- `manifest.protocol_sha256`：基线 `972ae92d…`（`3d701807` 旧文档在 Windows 导出树的 CRLF 字节，与 12-19 基线一致），优化后 `3b110bfd…`（测量时 §3.7 已写、§6 链接尚未后补）。本报告生成前，在 `docs/RETRIEVAL-SNAPSHOT.md §6` 追加本报告指针，故当前文档字节哈希不再等于 manifest 的 `protocol_sha256`；这是该文档既有的“§6 后补记”约定，§1–§5 的冻结条款未变。
- 基线 manifest 的 `request_snapshot_env=0`，`epoch=null`（旧库无 `publication_epoch` 表），仅能比 `digest`；优化后 `request_snapshot_env=1`、`state_before.epoch=state_after.epoch=53`。两臂各自的 `state_before == state_after` 均成立；临时 SQLite 的 revision 随机名导致两臂 digest 不同，属既有设计，不在本报告比较质量。
- 环境：Python 3.12.7，Windows-11-10.0.26200-SP0，AMD64，32 logical CPUs；fastapi 0.138.0、langgraph 1.2.10、pydantic 2.13.4、httpx 0.28.1、numpy 2.4.4、pytest 9.2.0、starlette 1.10.0。
- 采样：stages 每臂 2 个 pass（top/nested）× 16 单元 × rounds 3 = 96 条，另有 2 条全局预热与每 warm 单元 1 条预热；retry 每臂 6 场景 ×（warmup 2 + rounds 5）= 30 条。所有进程、临时数据库在测量结束后清理；`state_before == state_after`。
- 为避免未跟踪结果目录进入 `git_status_porcelain`，结果先写到 worktree 外的临时目录，再复制到本目录；本目录文件的 `sha256` 汇总见 `SHA256SUMS.txt`。

## 4. 分阶段账（warm + serial，n=12/格）

下表为 `stages-comparison.json` 的 warm、serial 切片；`plan/prepare/retrieve/collect/assemble` 取 top pass，`recall`/`qualification` 取 nested pass。`qualification` 取 **shadow on**（shadow off 时该阶段不发生）；其余取 **shadow off**。箭头为 `基线 → 优化后`，计数为逐请求均值，`conn=connection_opens`。完整切片（cold、shadow on 的顶层阶段等）和 p95/max 在 [stages-comparison.json](stages-comparison.json)。

### 4.1 读库、版本确认与扫描量

| 阶段（pass/slice） | 出现/请求 | conn | snapshot_reads | active_checks | epoch_probes | statements | vm_steps |
|---|---:|---:|---:|---:|---:|---:|---:|
| plan (top / shadow off) | 1 | 1 → 1 | 1 → 0 | 0 → 0 | 0 → 1 | 3 → 3 | 400 → 200 |
| prepare (top / shadow off) | 3.75 | 3.75 → 0 | 3.75 → 0 | 0 → 0 | 0 → 3.75 | 11.25 → 11.25 | 1500 → 0 |
| retrieve (top / shadow off) | 3.75 | 7.5 → 0 | 3.75 → 0 | 3.75 → 0 | 0 → 7.5 | 22.5 → 22.5 | 3000 → 0 |
| collect (top / shadow off) | 3.75 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| assemble (top / shadow off) | 1 | 1 → 0 | 0 → 0 | 1 → 0 | 0 → 1 | 3 → 3 | 400 → 0 |
| recall (nested / shadow off) | 3.75 | 3.75 → 0 | 0 → 0 | 3.75 → 0 | 0 → 3.75 | 564.5 → 556.25 | 7800 → 7600 |
| qualification (nested / shadow on) | 3.75 | 3.75 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 7.5 → 0 | 0 → 0 |

- `observed_epochs`：优化后 `plan`/`prepare`/`retrieve`/`assemble`/`recall` 均为 `[53]`，`collect` 为 `[]`；`qualification` 为 `[]`（skipped 时不读库、不探测 epoch），但样本的请求级 `publication_epoch=53`、`request_epochs=[53]`。基线 `observed_epochs` 与 `request_epochs` 全为 `[]`。
- `plan` 的 `connection_opens` 仍为 1（请求视图的共享连接在这里建立，`view_reloads=1`）；后续阶段新建连接为 0，但仍通过 `epoch_probes` 确认版本。`plan` 的 `snapshot_reads` 由 1 降为 0（旧的 `store.snapshot` 读取改为复用请求视图）。
- `vm_steps` 是 SQLite progress handler 每 100 VM 步的回调计数；优化后连接复用，短查询可能不足一次回调而记 0（如 prepare/retrieve/assemble），**不能把阶段 `vm_steps=0` 读成零扫描**。扫描量主看 `statements`/`select_statements`；优化后 `recall` 的 `select_statements` 由 11.25 降至 8.5（`statements` 564.5→556.25，`vm_steps` 7800→7600）。

### 4.2 阶段耗时与峰值（tracemalloc，字节）

| 阶段（pass） | n | elapsed_ms 均值 | peak_delta_bytes 中位数 |
|---|---:|---:|---:|
| plan (top) | 12 | 14.6 → 1.866 | 18032 → 10672.5 |
| prepare (top) | 12 | 6.498 → 2.87 | 15288.5 → 3977 |
| retrieve (top) | 12 | 43.229 → 11.732 | 24370 → 22630.5 |
| collect (top) | 12 | 0.117 → 0.098 | 1824 → 1760 |
| assemble (top) | 12 | 1.133 → 0.398 | 10249 → 3300 |
| recall (nested) | 12 | 8.248 → 5.731 | 15020 → 10690.5 |
| qualification (nested) | 12 | 1.312 → 0.061 | 3780 → 1955 |

- `peak_delta_bytes = max(0, peak_bytes − stage 进入时的 tracemalloc current)`。`top` pass 只在顶层阶段 reset 峰值，`nested` pass 只在子阶段 reset；故顶层峰值只取 top pass，`recall`/`qualification` 峰值只取 nested pass（未测的 pass 为 `null`）。每样本取该阶段各次出现的最大峰值，再对 12 条 warm 样本取中位数。
- 顶层 `retrieve` 阶段的 own 计数器不含 `recall` 子阶段；`retrieve` 的 elapsed/peak 则包含其嵌套子阶段（阶段可嵌套、耗时/峰值不可相加）。
- 整请求峰值（`whole_request_peak_delta_bytes`，从 `client.post()` 前 reset）：warm serial shadow off 中位数 `304062 → 271910 B`（−10.6%），shadow on `538585 → 446678 B`（−17.0%）；cold shadow off `1031898 → 986770 B`。这些是补充的 Python 堆峰值，不进入主判据。
- 阶段耗时含 tracemalloc（尤其 nested pass）与计量钩子开销，只用于归因，**不可与 §3.4 的冻结延迟混比**。`screen`、`batch` 等其余阶段及每格 p95/max 在 [stages-comparison.json](stages-comparison.json) / 原始 JSON 中。

## 5. 强制业务重试（mode=auto，真实 rag→sag）

**触发证据**：两臂各 30 条样本、合计 60 条，全部 `attempts[0].modes == ["rag", "sag"]`，状态 `["insufficient", "unavailable"]`；`single_*` 的 `where=top`、顶层 `status=insufficient`；`compound_*` 的 `where=subanswer[4]`、顶层 `status=partial`。该断言写在 `_retry_attempt_evidence` 中，不满足即 `RuntimeError`。无 Neo4j，故第二次 `sag` 为 `unavailable`——重试确实发生，但 SAG 检索不可用。

### 5.1 场景整体（每场景 5 条 warm 样本，箭头为 基线 → 优化后）

| 场景 | connection_opens | snapshot_reads | active_checks | epoch_probes | statements | vm_steps |
|---|---:|---:|---:|---:|---:|---:|
| single_serial | 6 → 1 | 4 → 0 | 2 → 0 | 0 → 6 | 181 → 181 | 4600 → 2400 |
| single_serial_shadow | 8 → 1 | 5 → 0 | 3 → 0 | 0 → 7 | 187 → 184 | 5200 → 2400 |
| compound_serial | 19 → 1 | 10 → 0 | 9 → 0 | 0 → 19 | 605 → 596 | 13800 → 7800 |
| compound_serial_shadow | 24 → 1 | 11 → 0 | 10 → 0 | 0 → 20 | 617 → 599 | 14400 → 8000 |
| compound_parallel | 19 → 1 | 10 → 0 | 9 → 0 | 0 → 19 | 605 → 596 | 13800 → 7800 |
| compound_parallel_shadow | 24 → 1 | 11 → 0 | 10 → 0 | 0 → 20 | 617 → 599 | 14400 → 8000 |

优化后 `view_reloads=1`（基线 0）、`snapshot_cache_hits` 为 1（单问）/1（复合）且 `database_blocks` 单问 `6→2`、复合 `19→5`。完整字段见 [retry-comparison.json](retry-comparison.json)。

### 5.2 `retry` 阶段子树（含 nested recall/qualification；warm、串行）

`retry` 阶段只在串行路径作为顶层阶段出现（4 个串行场景×5×2 臂=40 条样本）；并行路径的 stage 树是 `batch → recall`，没有单独的 `retry` 阶段，但有同样的 `attempts` 证据，整体计数与串行一致（上表）。

| 场景 | elapsed_ms 均值 | conn | snapshot_reads | active_checks | epoch_probes | statements | vm_steps |
|---|---:|---:|---:|---:|---:|---:|---:|
| single_serial | 2.043 → 0.581 | 2 → 0 | 1 → 0 | 1 → 0 | 0 → 2 | 6 → 6 | 800 → 0 |
| single_serial_shadow | 2.173 → 0.542 | 2 → 0 | 1 → 0 | 1 → 0 | 0 → 2 | 6 → 6 | 800 → 0 |
| compound_serial | 1.872 → 0.478 | 2 → 0 | 1 → 0 | 1 → 0 | 0 → 2 | 6 → 6 | 800 → 0 |
| compound_serial_shadow | 1.726 → 0.459 | 2 → 0 | 1 → 0 | 1 → 0 | 0 → 2 | 6 → 6 | 800 → 0 |

即：基线每次业务重试在 `retry` 阶段内新建 2 个连接、做 1 次快照读和 1 次 active 校验；优化后为 0，仍做 2 次 epoch 探测与 6 条 statements（校验语句仍在，只是不重读快照/不新建连接）。`retry` 阶段 `observed_epochs` 优化后为 `[53]`。

### 5.3 跨子问重复工作（`compound_serial − single_serial`，warm，shadow off）

| 增量指标 | 基线增量 | 优化后增量 |
|---|---:|---:|
| connection_opens | 13 | 0 |
| snapshot_reads | 6 | 0 |
| active_checks | 7 | 0 |
| epoch_probes | 0 | 13 |
| statements | 424 | 415 |
| select_statements | 19 | 16 |
| vm_steps | 9200 | 5400 |
| fts_queries | 3 | 3 |
| retry 阶段子树 conn | 0 | 0 |
| `retrieve` 子树 conn / snapshot / active | 9 / 3 / 6 | 0 / 0 / 0 |
| `retrieve` 子树 statements / vm_steps | 412 / 7600 | 403 / 5400 |

增量只来自额外 3 个子问：旧路径每子问重复建立连接、读快照、做 active 校验；优化后增量为 0 个新连接/快照读/active 校验，仅增加 13 次 epoch 探测（`plan` 1 次 + `prepare` 3 次 + `retrieve` 9 次，`assemble` 1 次不计入增量）。

### 5.4 辅助耗时（非主判据）

`ms` 仍为 `client.post()` 前到 `response.json()` 返回后，但本手臂仅作补充观察（预热、进程状态与 32 格矩阵不同，不能与 §3.4 数值混比）：

| 场景 | mean B→A (ms) | p50 B→A (ms) |
|---|---:|---:|
| single_serial | 11.116 → 7.149 | 11.44 → 7.025 |
| single_serial_shadow | 13.387 → 7.718 | 12.522 → 7.824 |
| compound_serial | 27.508 → 13.319 | 27.373 → 13.311 |
| compound_serial_shadow | 32.055 → 14.48 | 31.861 → 14.515 |
| compound_parallel | 37.264 → 12.024 | 37.579 → 11.684 |
| compound_parallel_shadow | 32.925 → 13.542 | 35.274 → 13.797 |

## 6. 限制与风险

- **无 Neo4j**：`sag` 重试为 `unavailable`；本结果只覆盖 rag→insufficient→sag 的真实业务分支与读库/连接行为，不覆盖 SAG 图谱检索的质量或耗时。
- **tracemalloc 是 Python 堆观测**：阶段峰值是相对阶段入口的 `peak_delta`（两 pass 分开 reset，未测深度为 `null`），不等同 RSS；计时含仪器化开销，只用于阶段归因。
- **阶段嵌套**：`retrieve`/`retry` 的 elapsed 与 `subtree` 包含子阶段，不能与 own 相加；`recall`/`qualification` 的峰值只来自 nested pass。
- **vm_steps 的 100 步粒度**：复用连接后的短查询可能显示 0；扫描量请以 `statements`/`select_statements` 为主。
- **并行路径无 `retry` 顶层阶段**：其业务重试证据在 `attempts`（`subanswer[4]`），重复工作以整体 counters 验证；不能从并行 stage 树读取 `retry` 子树。
- **统计强度**：阶段 warm 每格 12 条、retry 每场景 5 条；报告中位数/均值，p95/max 见 JSON；单 seed 30703，未做多种子重复。
- **未重跑旧矩阵**：12-18/19 的 32 格主矩阵与其 JSON/报告完全未改；本补充结果独立目录，不参与原主判据。
- **PR 描述未改**：由 lead 汇总时同步；本修复只提交代码、测试、文档与结果。

## 7. 复现命令

```powershell
# 1) 基线臂：3d701807 的独立 checkout + 仅计量补丁（本次在 runtime/tmp-r3 下）
git clone --no-checkout --shared E:\毕设 E:\毕设\runtime\tmp-r3\pr-57\base-repo
git -C E:\毕设\runtime\tmp-r3\pr-57\base-repo checkout --detach 3d7018073fdaf7deaaad359adc12b4ca27105707
git -C E:\毕设\runtime\tmp-r3\pr-57\base-repo apply <此目录>\instrumentation-only.patch

# 2) 基线臂（cwd=base-repo；结果先写仓库外 <raw>，本次为 runtime/tmp-r3/pr-57/raw）
python -m benchmarks.retrieval_snapshot stages --rounds 3 --warmup 1 --seed 30703 --request-snapshot 0 --output <raw>\baseline-stages.json
python -m benchmarks.retrieval_snapshot retry --rounds 5 --warmup 2 --seed 30703 --request-snapshot 0 --output <raw>\baseline-retry.json

# 3) 优化臂（cwd=wt-r2/pr-57，commit 5e880e8，clean）
python -m benchmarks.retrieval_snapshot stages --rounds 3 --warmup 1 --seed 30703 --request-snapshot 1 --output <raw>\after-stages.json
python -m benchmarks.retrieval_snapshot retry --rounds 5 --warmup 2 --seed 30703 --request-snapshot 1 --output <raw>\after-retry.json

# 4) 对照文件与结果目录
python -m benchmarks.retrieval_snapshot compare-stages --before <raw>\baseline-stages.json --after <raw>\after-stages.json --output <raw>\stages-comparison.json
python -m benchmarks.retrieval_snapshot compare-retry --before <raw>\baseline-retry.json --after <raw>\after-retry.json --output <raw>\retry-comparison.json
# 复制四个原始 JSON、两个对照 JSON、补丁与本报告到本目录；manifest 的 git_status 在复制前记录

# 5) 测试
python -m pytest -q tests/test_retrieval_snapshot.py
```

原始结果：[baseline-stages.json](baseline-stages.json) · [after-stages.json](after-stages.json) · [baseline-retry.json](baseline-retry.json) · [after-retry.json](after-retry.json)；对照：[stages-comparison.json](stages-comparison.json) · [retry-comparison.json](retry-comparison.json)；基线覆盖：[instrumentation-only.patch](instrumentation-only.patch)。
