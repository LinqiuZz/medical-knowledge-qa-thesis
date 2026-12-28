# Retrieval Snapshot Reuse — Issue #40

状态：预注册（测量前写入）；结果见 `benchmarks/results/retrieval-snapshot-20261218/report.md`。

本文件在第一轮正式基线测量之前写定。指标、分母、分位数算法和成功阈值都不在看到结果之后修改。

## 1. 目标与代码范围

问题 #40 要求：在同一请求内对不可变发布快照做请求级复用，并把重复读库的成本量化出来。
本仓库的 QA 热路径原先在每个子问题、每次重试和每个 shadow 观察器里重新
`store.database()` + `store.snapshot(db)`，并多次重新做 `active_ids` 校验。

本次改动：

- `app/db_trace.py`：opt-in 的 ContextVar 计量器（默认无收集器，近似零开销）。
- `app/store.py`：`publication_epoch` 表 + 触发器、请求级 `_RequestSnapshot`（一个请求共享一个视图，
  复用发布快照 payload、active_ids、withdrawn ids，并共享一个 SQLite 连接）。
- `app/workflow.py`、`app/retrieval.py`、`app/recall.py`、`app/qa.py`、`app/semantic.py`、
  `app/semantic_planning.py`、`app/qualification_adapter.py`：改为读请求快照视图；
  shadow 路径复用 withdrawn ids，不再各自开连接。
- 默认开启，关闭开关为 `HEARTQA_REQUEST_SNAPSHOT=0`（`false/off/no` 同）。
  关闭后逐次 `database()`/`snapshot()`/`active_ids()` 的旧路径保持原语义。

不改变：候选预算 `candidate_limit=16`、引用预算 `limit=8`（质量对照用 `limit=4`）、
资格筛选、评分、排序、输出结构、数据库写入路径。没有新依赖。

## 2. 版本契约（与 #36 共用）

- `source_contract.publication_digest(connection)` 是跨模块的发布版本指纹。每个测量样本记录
  `publication_digest`，并在测量段前后断言 `digest`、`published` 数量、`epoch` 一致。
- `publication_epoch(epoch)` 是 #40 自己的本地变更号：`revision` 上非 draft 的 INSERT、
  `state` 变化的 UPDATE、非 draft 的 DELETE 都把 epoch +1（含 store.publish/retire/reinstate
  以及直接 SQL 改 state 的路径）。请求视图每次读当前 epoch；变化即丢弃旧 payload 重建，
  不允许同一请求混用两个版本。
- epoch 只做失效判断，不代替 digest，也不改变文档/来源契约。发布/撤回 (#36) 成功后，
  下一次读数就会得到新 epoch 并重新校验引用。

## 3. 冻结的计量口径

### 3.1 运行环境与固定输入

- 同一台机器、同一个进程内用 FastAPI `TestClient` 顺序发请求；不联网、不调用模型。
  `decision=local`、`generator=extract`、`semantic=false`、`rerank=false`、`reviewer=none`，
  `mode=rag`，`candidate_limit=16`，`limit=8`，`save_history=false`，不传 `context_entity`。
- 临时 SQLite 文件：`tempfile.NamedTemporaryFile(...)`，`ECG_SEED_PROFILE=full`
  （53 条 published revision），不走生产 DB 或 `runtime/knowledge.sqlite3`。
- 每个 arm 运行前清掉已知 provider 凭据变量并清空 NEO4J_URI；运行后恢复原环境。
- 子问题池（固定、顺序见下），取前 N 个用空串拼接成 `question`：
  1. P波是什么？ 2. QRS波群是什么？ 3. 窦性心律是什么？ 4. Holter是什么检查？
  5. 心电图记录什么信号？ 6. 导联是什么？ 7. PR间期是什么？ 8. T波是什么？
  拼接后的 `Compound.split_question` 分别得到 N 个子问题（脚本对 N>1 断言 `len(subanswers)==N`）。
- `seed=30703`：每轮用 `random.Random(30703)` 做 Fisher–Yates 打乱冷/暖两组单元顺序。

### 3.2 条件矩阵与样本数

N ∈ {1, 2, 4, 8} × 温度 {cold, warm} × 调度 {serial, parallel} × shadow {off, on}
= 32 个单元；**每个单元 24 轮 = 768 条已记录样本/arm**，另加每个 warm 单元 3 条未计时预热、
2 条全局预热和内存探针。

- **cold**：每个样本前 `store._last_snapshot=None` 并 `cache_clear()` 清空
  `app.sag2`、`app.vector_index`、`app.textbooks` 中全部 `lru_cache`（实测名称写进 manifest 的
  `cold_clears`），然后 `gc.collect()`。
- **warm**：每个 warm 单元先 3 次不计时请求；之后不清理进程级缓存，按打乱顺序测量。
- **serial**：`ECG_PARALLEL_SUBQUESTIONS=""`；**parallel**：`ECG_PARALLEL_SUBQUESTIONS="1"`。
- **shadow off**：三个 env 置空；**shadow on**：`HEARTQA_EVIDENCE_QUALIFY=shadow`、
  `HEARTQA_PLAN_CONTRACT=shadow`、`HEARTQA_SUBQUESTION_REVIEW=shadow`。
- 为排除暖态被冷态清除的干扰：先完成全部 cold 样本，再预热并完成全部 warm 样本。

### 3.3 响应时间与计数器

- `ms`：从 `client.post(...)` 前到 `response.json()` 返回到的墙钟毫秒（含 JSON 解码）。
- 每个样本在 `app.db_trace.collect()` 上下文内运行；收集器挂在 SQLite connection 的
  `set_trace_callback`（每条 SQL 记 1 statement / 1 select）和 `set_progress_handler`
  （每 200 VM steps 记一次 `vm_steps`）。
- 计数定义：
  - `connection_opens`：SQLite connection 打开次数（`store.database()` 或请求视图连接）；
  - `database_blocks`：进入 `store.database()` 块的次数；`epoch_probes`：读 epoch 表的 SELECT 数；
  - `snapshot_reads`：调用 `store.snapshot(...)` 的次数；`snapshot_loads`：重建快照 payload 的次数；
    `snapshot_cache_hits`：命中进程级快照缓存的次数；`view_reloads`：请求视图重建 payload 次数；
  - `active_checks`：调用旧 `store.active_ids` 的次数；
  - `statements` / `select_statements` / `vm_steps`：扫描量代理（SQLite 语句数与 VM 步数）；
  - `fts_queries`：BM25 查询次数；`withdrawn_scans`：撤回候选扫描次数；
  - `alias_index_builds`：重建 alias 索引次数；`vector_digest_hashes`：向量摘要哈希的卡数。
- 阶段：`db_trace.stage(<graph node>)` 记录 screen/plan/prepare/retrieve/retry/collect/assemble 等
  （节点包裹顶层 `_traced` 运行时），另有 recall、qualification 子阶段。阶段可嵌套，
  阶段 elapsed 有重叠，不做相加；每阶段计数只统计该阶段内发生的量。
- 快照版本：每样本记 `publication_digest`/`publication_epoch`；manifest 记 `state_before`、
  `state_after` 并要求完全相同。
- 峰值内存（辅助探针，不参与计时比较）：`tracemalloc` 包住一次 warm+serial+shadow-off 请求，
  N=1 与 N=8 各 5 条，记录 peak bytes。

### 3.4 分位数与主判据（先定）

分位数用线性插值（与 numpy 默认 `percentile` 一致）。分母始终是该层全部样本，不剔除离群值。

- **主延迟判据**：`warm + serial + shadow off`，把 N=1/2/4/8 的 4×24=96 条样本合池，
  `reduction = 1 − P95(after)/P95(before)`。目标 ≥ 30%。
- **主重复读取判据**：同一合池切片的平均 `connection_opens`（每请求读库连接次数），
  `reduction = 1 − mean(after)/mean(before)`。目标 ≥ 70%。
  另报告 `snapshot_reads+active_checks`（旧全量快照/active_ids 校验读取）、statements、vm_steps
  作为辅助口径。
- **主 shadow 额外耗时判据**：`warm + serial` 下把 N=1/2/4/8 的 shadow-on 与 shadow-off 各自合池，
  `overhead = P95(on)/P95(off) − 1`，目标 ≤ 20%。同时报告全部 16 对逐格 overhead。
- 三个目标若任一未达，报告写未达，不调口径、不改分母。
- 另报告 32 个单元各自 P50/P95、计数均值，以及 before/after 的全量对比 JSON。

### 3.5 质量等价性对照

从 `benchmarks/compound-v2.json` 与 `benchmarks/workflow-v3.json` 去重取全部问题（38 条），
用同一 payload 对每个 arm 跑一次（`limit=4`，`mode=rag`，`decision=local`，`generator=extract`，
`semantic=false`，`rerank=false`，`candidate_limit=16`，shadow off），把响应规范化后比对：

- 候选 id 是 revision 派生随机名，按证据卡内容（source/url/section/summary/excerpt 的 sha256
  前 16 hex）重命名后再比；
- 去掉 `revision` 字段和所有 `*_ms` 计时字段（`elapsed_ms`、`retrieval_ms`、`decision_ms`、
  `started_ms` 等）；其余 JSON 全量逐字段比对。
- 同时按 facet 输出摘要：status（顶层/子问题）、plan（planner/roles/target_entities/steps 等）、
  candidate_ownership（retrieved_by/final_candidates/recall_ledger/filter/paths 等）、
  answers（answer/claims）、citations（citations/sub citation_ids）、
  usage（retrieval_api_calls/recall budget/candidate budget）。
- 要求 before/after 38/38 digest 相等且各 facet 相等；不等即失败并列出问题。

### 3.6 其他评估项（按基线再决定是否采用）

- **别名索引**：基线中 `PublishedCatalogue.alias_index` 是按快照对象缓存的 cached_property，
  看 `alias_index_builds` 计数和构建耗时；若已每次快照只建一次，不新增优化。
- **向量摘要增量校验**：基线 `vector_index.search` 每次调用都对全部卡片算 sha256 摘要
  （`vector_digest_hashes`），`_matrix` 的 lru_cache 命中仍先算摘要。若测量显示占可感比例，
  才考虑按快照版本缓存摘要并为之保留独立关闭；否则如实记为未采用。
- **FTS 去重**：`Recall.lexical` 已有请求内 per-question key 的查询缓存（`fts_queries` 与
  命中数可见）。按基线确认其是否已去重；不重复实现。

### 3.7 补充计量：分阶段账与强制业务重试（2026-12-20 追加，独立于 32 格主矩阵）

32 格主矩阵与既有结果不改；以下补充计量用于量化 plan/prepare/召回/资格/组装各阶段的读库、版本、扫描量与峰值，并在真实业务重试下统计跨子问、跨重试的重复工作。新结果单列于 `benchmarks/results/retrieval-snapshot-20261220-stages-retry/`，不重算、不替代 §3.4 的主判据。

**分阶段手臂（`stages` 子命令）**

- 固定输入同 §3.1：临时 SQLite、`ECG_SEED_PROFILE=full`、同一 payload、N∈{1,2,4,8}、seed=30703、rounds=3、warmup=1、serial-only、shadow∈{off,on}、temperature∈{cold,warm}；cold 清理与 warm 规则同 §3.2。每个 pass 有 16 单元×3 轮=48 条样本，`top` 与 `nested` 两个 pass 合计 96 条/arm；另有 2 条全局预热与每 warm 单元 1 条预热。
- 每个样本在 `db_trace.collect(peaks=<pass>, hierarchy=True)` 中运行，`tracemalloc` 在两条全局预热之后启动。`stage_events` 按发生顺序记录每次阶段出现的 `stage`、`depth`、`elapsed_ms`、`own`、`subtree`、`observed_epochs` 与峰值。
- `own` 是该阶段直接发生的量（与既有 `stages` 的“只统计该阶段内发生”口径一致）；`subtree` 额外包含嵌套子阶段的量（如 `retry`/`retrieve` 下的 `recall`、`qualification`）。计数定义沿用 §3.3。
- 版本：`observed_epochs` 是该阶段内 `store._publication_version` 实际读到/确认的 epoch（按最内层阶段归属）；阶段整体使用的版本由样本的 `publication_epoch` 记录。优化后 qualification `skipped` 时不读库、不探测 epoch，其 `observed_epochs` 为空，但 `request_epochs` 仍记请求视图的同一 epoch。基线没有 `publication_epoch` 表，epoch 记 `null`，仅比较 digest。
- 峰值：以阶段进入时的 `tracemalloc` 当前值为基线，记 `peak_delta_bytes = max(0, peak_bytes − current_at_entry)` 与 `peak_bytes`。因 tracemalloc 的峰值是全局的，分两个独立 pass 采集：`top` 只在 depth=0 的阶段进入时 reset，报告顶层阶段峰值（嵌套阶段峰值为 `null`）；`nested` 只在 depth>0 的子阶段进入时 reset，报告 `recall`/`qualification` 的峰值（顶层阶段峰值为 `null`）。每样本阶段峰值取该阶段各次出现的最大值；切片报告 `median/p95/max`。样本另记 `whole_request_peak_delta_bytes`（在 `client.post()` 前 reset）。
- 阶段耗时含 tracemalloc 与计量钩子开销，**只用于分阶段归因，不与 §3.4 的冻结延迟数字混比**。报告选取 warm+serial+shadow off 的顶层阶段与 warm+serial+shadow on 的 qualification；cold 与全部切片在 JSON 中。汇总行按 `(pass, temperature, shadow, stage)` 给出 n、出现次数均值、耗时均值/中位、峰值中位/p95/max、逐样本计数均值（own/subtree）、观测 epoch 与请求 epoch。

**强制业务重试手臂（`retry` 子命令）**

- 使用真实业务路径而非 monkeypatch：`mode=auto`、`decision=local`、`generator=extract`、其余 payload 同 §3.1。单问固定为 `心肌梗死的表现是什么？`（首轮 rag 判为 insufficient，业务重试 sag）；复合问为 `P波是什么？QRS波群是什么？窦性心律是什么？心肌梗死的表现是什么？`。每个样本断言响应 `trace.attempts`/对应子问 `trace.attempts` 的 mode 恰为 `["rag", "sag"]`，否则中止；不注入故障、不改判定。离线环境没有 Neo4j，sag 重试的状态为 `unavailable`（不代表重试未发生）。
- 场景：`single_serial`、`single_serial_shadow`、`compound_serial`、`compound_serial_shadow`、`compound_parallel`、`compound_parallel_shadow`；shadow 与调度设置同 §3.2，warm 缓存。每场景 2 条预热 + 5 轮计时；每轮用 seed 打乱场景顺序；合计 30 条样本/arm。`ms` 仍为 `client.post()` 前到 `response.json()` 返回后的墙钟毫秒（同 §3.3），但本手臂是补充观察，不进入主矩阵延迟判据。
- 每样本记录 `attempts`（位置、mode、status）、整体 `counters`、各阶段 `own`/`subtree`、`stage_events` 与版本。跨重试重复工作看 `retry` 阶段 `subtree`（含嵌套 recall/qualification 的建连、快照/active 校验、语句、VM 步等）；跨子问重复工作看 `compound_serial − single_serial` 的整体计数与阶段增量。`compare-retry` 给出 before/after 值与下降率。
- 对照基线臂使用 `3d701807` 导出树，仅叠加计量补丁（新 `app/db_trace.py` 与 `benchmarks/retrieval_snapshot.py`，存补丁与 SHA-256）；其读库语义与 `3d701807` 相同，仅多出 dormant 的计量钩子。优化后臂用本分支 clean worktree。

## 4. 复现命令

```powershell
# from the worktree with the project venv
python -m benchmarks.retrieval_snapshot run --rounds 24 --warmup 3 --seed 30703 \
  --request-snapshot <0-on-baseline-commit / 1-on-optimized-commit> \
  --output benchmarks/results/retrieval-snapshot-20261218/baseline.json
python -m benchmarks.retrieval_snapshot compare --before .../baseline.json \
  --after .../after.json --output .../comparison.json
python -m pytest -q
```

补充计量（2026-12-20 追加；独立输出，不覆盖历史结果）：

```powershell
# 在 3d701807 导出树叠加 instrumentation-only.patch 后运行基线臂；优化臂在本分支运行
python -m benchmarks.retrieval_snapshot stages --rounds 3 --warmup 1 --seed 30703 \
  --request-snapshot <0 / 1> --output benchmarks/results/retrieval-snapshot-20261220-stages-retry/<baseline|after>-stages.json
python -m benchmarks.retrieval_snapshot retry --rounds 5 --warmup 2 --seed 30703 \
  --request-snapshot <0 / 1> --output benchmarks/results/retrieval-snapshot-20261220-stages-retry/<baseline|after>-retry.json
python -m benchmarks.retrieval_snapshot compare-stages --before .../baseline-stages.json \
  --after .../after-stages.json --output .../stages-comparison.json
python -m benchmarks.retrieval_snapshot compare-retry --before .../baseline-retry.json \
  --after .../after-retry.json --output .../retry-comparison.json
```

测量记录见 §6；结果、逐格数据和限制见
`benchmarks/results/retrieval-snapshot-20261218/report.md`。

## 5. 风险与回滚

- 请求级共享连接：请求作用域内用 ContextVar 传递；`check_same_thread=False` 并用 RLock 串行化
  transaction 借用；退出作用域 `close()`。并行子问题线程通过 `copy_context()` 继承同一个视图。
- 不跨请求复用：视图在 `workflow._answer` 入口创建、退出即归还/关闭，不写回全局缓存。
  全局 `_last_snapshot` 仍按 `(path, epoch)` 缓存不可变 payload（旧行为语义）。
- epoch 触发器对直接 SQL 改 `revision.state` 也生效；若 schema 里没有 epoch 表（第三方测试
  自建 3 列 revision 表），`publication_epoch()` 返回 None，回退旧 `(id,state)` key 路径。
- 关闭开关：`HEARTQA_REQUEST_SNAPSHOT=0` 立即退回逐次连接/快照/active_ids 的旧路径；
  其它行为不变。
- 超出范围：不做跨请求缓存，不缓存模型输出，不改引用有效性判定。

## 6. 测量记录（测量后补记，不参与 §3 的 protocol_sha256）

2026-12-19 [计时边界修正后双臂复测](../benchmarks/results/retrieval-snapshot-20261219-json-timing/report.md) 依据 §3 计入响应 JSON 解码。下方首测及 shadow 优化复测实际均在客户端 JSON 解码前停表，数据按当时口径保留。

- 预注册版本：§1–§5。两个 arm 的 manifest `protocol_sha256` 指向本文件当时的字节内容：
  after worktree（LF）`bb81ef9c…`，基线 worktree（Windows 检出把 158 个换行变成 CRLF）
  `972ae92d…`；`git diff e6feef0..5791638 -- docs/RETRIEVAL-SNAPSHOT.md` 为空。
  本节和 §4 末尾的指针是测量后补记，因此当前文件字节哈希与 manifest 不同。
- 优化前基线代码：`e6feef0`（计量+协议）；正式基线在该提交上仅加 benchmark 的
  id-key 归一化修复，得 `3d7018073fdaf7deaaad359adc12b4ca27105707`。
  此 commit 已推送为分支 `codex/40-retrieval-snapshot-baseline`，测量时工作树 clean。
- 优化后测量代码：`5791638b3e0e8009afcee3fc3ff7d7f66c6ba51e`，测量时工作树 clean。
- 环境：Python 3.12.7，Windows-11-10.0.26200-SP0，AMD64，32 logical CPUs；
  fastapi 0.138.0、langgraph 1.2.10、pydantic 2.13.4、httpx 0.28.1、numpy 2.4.4、
  pytest 9.2.0、starlette 1.10.0。未调用模型；`ECG_SEED_PROFILE=full`，临时 SQLite，
  53 published；seed 30703，rounds 24，warmup 3；语料 sha256 `7807c8cf…cb11`、
  题集 sha256 `5d559734…1f43`。
- 主判据（首测 `5791638`，2026-12-18，warm+serial+shadow off，n=96/arm）：P95 84.310→31.759 ms（−62.33%，达标），
  每请求读库连接 16.75→1.00（−94.03%，达标），shadow 额外 P95 +12.80%→+22.36%
  （≤20% 目标**未达标**）。质量 38/38 digest、六个 facet 全部相等。
- 修复后复测（`32b67d18317ab73c1187aa5a2f1609b1ccbc6829`，2026-12-19，工作树 clean，同脚本/同语料/同种子/同口径，不覆盖首测）：
  主延迟 P95 84.310→32.301 ms（−61.69%，达标；P50 35.973→15.125 ms），每请求读库连接 16.75→1.00（−94.03%，达标），
  shadow 额外 P95 降至 **+7.21%**（32.301→34.630 ms，≤20% 目标**达标**，16 对细分单元 0 对超 20%），
  质量 38/38 digest、六个 facet 全部相等。详见 `benchmarks/results/retrieval-snapshot-20261219/report.md`。
- 失败项历史与限制（黑盒范围、未做的 FTS/别名/向量评估及与 PR #44 冲突核查）见首测与复测报告。

- 2026-12-20 补充计量（独立手臂，不重算主矩阵）：[分阶段账与强制业务重试报告](../benchmarks/results/retrieval-snapshot-20261220-stages-retry/report.md)。每臂 96 条 `stages` 样本（2 pass×16 单元×3 轮）给出 plan/prepare/retrieve/recall/qualification/assemble 的读库、epoch、扫描量与 tracemalloc 峰值；warm serial shadow off 下 `qualification` 读库连接 3.75→0、statements 7.5→0、峰值 3780→1955 B，`plan/prepare/retrieve/assemble` 峰值 18032/15288.5/24370/10249→10672.5/3977/22630.5/3300 B。每臂 30 条真实 `mode=auto` rag→sag 重试样本（6 场景×5 轮，60/60 条 attempts 断言通过）给出 `retry` 子树与跨子问增量：单问 retry 子树连接 2→0、快照读 1→0、active 校验 1→0；复合串行连接 19→1、快照读 10→0；跨子问增量连接 13→0。离线无 Neo4j，sag 状态为 unavailable（重试仍真实发生）；阶段耗时不与冻结延迟混比。本次测量时 §3.7 已生效，优化后 manifest `protocol_sha256` 为 `3b110bfd…`（基线 `972ae92d…`）；本指针为测量后补记，当前文档哈希不再相同。
