# 架构升级测试记录（2026-12-20 更新）

> 推送后记（2026-12-20）：本页 §1 ～ 修复阶段快照中的“未 push / 无新远端 CI”均指写作当时；该修复分支随后已由 lead 快进推送，当前 head、CI 与合并状态以 GitHub PR #61 页面及仓库 Actions 记录为准。

Round 9 首测按首次发布版本归档。Round 13–31 的后续变动与可重算摘要见 [#14 交付摘要维护记录](../benchmarks/results/architecture-ablation-delivery-round31-20261218/report.md)。Round 32 为 PR #61 的 #47 结构化数值语义记录；Round 33 是 Round 2 复审后基于 `3c31e30` 的本地修复（`r3-fix-61`）。下文各轮保留当时的提交和回执，当前计数与验证见顶部汇总与 Round 33。

环境：Windows，`.venv` Python 3.12.7；基于 `main` 的 R2 基线 `e406126`（PR #22）和 [PR #23](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/23) 的架构升级分支（架构代码 `bd7412a`；独立审查后的修复 `7fc4c93`；混合排除严格性修正 `0ebc70a`；合同回归补充 `0ff5adf`；#12 召回账本修正 `16eb6bc`；#12 fusion 贡献 ids 与最终顺序修正 `81f668d`、#12 本地快照图谱四臂 `ab3b9d9`）。全部测试无云端密钥、无付费模型调用；新增验收只使用合成/公开夹具或本机脱敏汇总。PR #23 已由维护者 squash-merge 为 `e74361d`；PR #24 已由维护者合并为 main `41180af`（Round 6–9，合并时 head `8e954ae`）；PR #24 合并后 Round 10 的两个提交从 main 重放到 [Draft PR #31](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/31)（`4c55b02` → `e21b93f`），本次 Round 11 另含合并后的状态文字/SHA 更正与 #8 固定计划离线资格配对回放；Round 12 加 #14 的机器可读预注册校验与 fail-closed evidence_class 门。

## 全量结果

| 命令 | 结果 |
|---|---|
| `.venv\Scripts\python.exe -m pytest -q`（Round 6，无临时输入） | **911 passed, 25 skipped in 89.58s** |
| Round 6，带 4 份临时本机输入（v3 题集、manifest、old19-recheck、归档 DB；跑后已删） | **913 passed, 23 skipped in 108.08s** |
| `HEARTQA_MODEL_LEDGER=1` 同条件重跑 | **913 passed, 23 skipped in 108.56s** |
| `.venv\Scripts\python.exe -m pytest -q`（Round 7，无临时输入） | **915 passed, 25 skipped in 100.78s** |
| `HEARTQA_MODEL_LEDGER=1` 全量（Round 7，无临时输入） | **915 passed, 25 skipped in 98.31s** |
| `.venv\Scripts\python.exe -m pytest -q`（Round 8 #29/#30，无临时输入） | **937 passed, 25 skipped in 98.46s** |
| Round 8，带 4 份临时本机输入（跑后已删） | **939 passed, 23 skipped in 102.01s** |
| `HEARTQA_MODEL_LEDGER=1` 全量（Round 8，带临时输入） | **939 passed, 23 skipped in 102.28s** |
| `pytest -q -rs --tb=short`（Round 32 `3c31e30`，Round 2 复审实测；E: 临时目录） | **1591 passed, 25 skipped in 429.60s**（PR body 的 121.06s 为另一环境耗时） |
| `pytest -q -rs --tb=short`（Round 33 本地 `r3-fix-61`，基于 `3c31e30`） | **1671 tests collected；1646 passed, 25 skipped in 220.83s**（本地，未 push） |
| 当前 18 个架构升级测试文件 `--collect-only -q`（Round 33 后） | **1099 tests collected**（#6 9；#7 68；#8 252=190+38+19+5；#8/#11 共享 test_numeric 105 + test_numeric_semantics 171；#9 58；#10 64；#11 185=174+11；#12 71；#13 15；#14 101） |
| 干净 `origin/main` worktree（不复制 `runtime/`）全量（既有基线，本轮未重跑） | **890 passed, 25 skipped in 89.20s** |

Round 6 #12 本地快照图谱臂（`ab3b9d9`）后，全量无临时输入为 **911 passed, 25 skipped**（89.58s）；恢复 4 份临时本机输入（v3 题集、manifest、old19-recheck、归档 DB）后默认 **913 passed, 23 skipped**（108.08s），`HEARTQA_MODEL_LEDGER=1` 同条件 **913 passed, 23 skipped**（108.56s）；四份输入跑后已删。23 条 skip 均为条件项：Neo4j 未启动 21 条、`onnx` 未安装 1 条、本机 E2.1-R2 runtime 材料缺失 1 条。14 个架构升级测试文件收集 **384** 条（Round 5 的 378 加本轮 6 条）；`test_multihop_ablation.py` 46 条（无输入 44 passed / 2 skipped，补入本机输入后 46 passed）。上一轮 906 passed / 24 skipped 是 378 条集合加 3 份临时输入的结果，不能直接与本轮相减。本轮未重跑原 `origin/main` 的 890 条基线或 100 题全量 v3/old19 回归；四臂只覆盖 25 条 v3 链题，图谱臂是本地快照复算。 Round 8 复核确认该报告旧时延列失效（不得乘 1000），已由 [时延更正报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md) 取代；非时延字段逐题不变。

## PR #23 独立审查复核（2026-12-18）

- **P1 安全终止**：[app/workflow.py](../app/workflow.py) 在 `store.snapshot` / `active_ids` 前按 safety 跳过 #11 shadow，仅写 `status=skipped, stage=safety, reason=safety_screen, applied=false, extra_requests=0`，不写 `projected_status`。新增回归覆盖 clinical/urgent 两问 × `/api/qa`、`/api/qa/stream`：store.database/snapshot/active_ids 零调用、Gateway `attempts=0`、`claims=[]`、`citations=[]`、无 insufficient 投影；直接调用路径同样断言。
- **P2 属性排除**：[app/plan_contract.py](../app/plan_contract.py) 新增 `attribute_excluded` mention role 与 qualifier `exclusion_scope="attribute"`；D16 的 `validated=[]` 到 `actual=["AMB"]` 仅记为有理由的 `shadow:legacy_retrieval_entities` override，`status=ok`，用户可见结果不变。对照「不问Holter，日记…」仍为 `excluded`，`status=error, stage=report, reason=PlanContractError`（actual target is explicitly excluded）。两个 HTTP 入口、三开关全 shadow 也已通过。随后的独立复核又发现混合句「不问房颤和Holter时长，日记为什么要写不适的时间点？」会把前面的房颤也记成 `attribute_excluded`；`0ebc70a` 把属性后缀检查限制到同一声明内的下一个 mention 起点，并把整实体/属性混合 qualifier 记为 `exclusion_scope="mixed"`。房颤仍为 `excluded`，`validate(actual=["AFIB"])` 抛 `actual target is explicitly excluded`；`actual=["AMB"]` 仍允许。新增合同和 adapter 回归各 1 条。后续 `0ff5adf` 在同一个合同回归内补了两条属性尾的断言（`不问Holter本身也不问P波的振幅，只问窦房结的位置？`）：Holter 为 `excluded`、P波为 `attribute_excluded`、窦房结为 target，`exclusion_scope=mixed`；测试条数不变（仍 46+20）。
- **319 条三开关全 shadow 离线复测**：用户可见 status/answer/claims/citations `visible_mismatch=[]`（319/319 与旧记录一致）。`plan_contract` 旧 ok 274 / skipped 37 / null 7 / error 1 → 新 ok 275 / skipped 37 / null 7 / error 0。`subquestion_review` 旧 status ok 319，但 projected `insufficient=97`；新 ok 312 / skipped 7，projected `insufficient=90`，7 条安全终止均 `reason=safety_screen` 且无 `projected_status`。`qualification_shadow` 仍为 ok 31 / skipped 196 / null 92。同一历史开发集复测，不是新盲测；聚合记录见 [review-retest-20261218.md](../benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/review-retest-20261218.md)。


## Round 4 #12 Trial 召回账本修正（16eb6bc）

`app.recall.collect` 的 Trial 分支原先在 `trial.search()` 后立刻构建 `recall_ledger`，而调用方到 `collect` 返回后才把 `trial.channels` 写入 `trace.retrieved_by`。公开夹具 C01 的 `Trial("bm25")` 复现为：`retrieved_by` 已有 bm25=4、fusion=4，但 ledger 只有一条 `final: 0`。修正后在该题 ledger 记录 `lexical: 4 → final: 4`。同时把纯函数 `build_recall_ledger` 及相关常量移到 [app/recall_ledger.py](../app/recall_ledger.py)，由 benchmark 重新导出；`app.recall` 不再 import benchmarks。默认非 Trial 路径的候选、顺序、分数和阈值未改。

- 新增 `test_trial_demo_recall_ledger_records_channels_before_returning`：公开夹具真实 `Trial("bm25")` 工作流，断言 lexical/final 的 ids 等于最终 channels，且 ledger 非空。`test_multihop_ablation.py` 现 37 条（35 passed / 2 条缺本地私密文件 skip，全量带临时输入时不计 skip）。
- `test_retrieval100.py` 18 passed；14 个架构文件收集 375 条；全量默认/ledger 均为 903 passed / 24 skipped。v3 复测保持 retrieval100 100/100、old19 18/19、v3 BM25 60/100、SAG2 85/100，见 [Round 4 v3 复测](../benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md)。

## Round 5 #12 Fusion 贡献 ids 与最终顺序（81f668d）

`app.recall.collect` 的 Trial 分支现在也为 `trace["fusion"]` 生成完整输入与贡献者字段：`ids` 是融合的有界结果，`inputs` 保存 lexical/vector/graph 的实际输入 ids，`contributors` 记录每个候选来自哪些通道，`contributor_ids` 按通道列出进入融合结果的 ids 并单列 `overlap`。普通 fusion 路径传 lexical 与 graph 两个输入；Trial 路径从实际 channels 取输入（bm25 映射为 lexical）。`build_recall_ledger` 的 fusion 条目写这些 ids 和 detail，`app.recall` 用纯 helper `fusion_provenance` 保持 app/benchmark 依赖方向。

另新增 `trace["final_candidates"]` 保存经证据过滤的实际返回顺序，最终 ledger 条目优先使用它；Trial 的 `retrieved_by["fusion"]` 也更新为返回顺序而不是 rerank 前的 channels。`trace["fusion"]["ids"]` 保留 RRF 原序。公开夹具真实 fusion 探针显示 lexical 4、graph 1、lexical 贡献 3、graph 贡献 1、overlap 0 且 fusion 条目 ids 非空；`Trial("post")` 反序重排回归验证 RRF 原序、最终返回顺序和 ledger 最终条目分别正确。`test_multihop_ablation.py` 由 37 条增至 40 条（38 passed / 2 条缺本地私密文件 skip）；相关 8 个检索/trace 模块 136 passed / 2 skipped；全量与 v3 复测不变。

## Round 6 #12 本地 SnapshotGraph 四臂（ab3b9d9）

- 新增 [benchmarks/snapshot_graph.py](../benchmarks/snapshot_graph.py)：只用同一冻结 Article 行复算 `KnowledgeGraph.retrieve` 的直接提及/一跳事实邻居、coverage、primaryMatch、排序和 limit，仅作为 benchmark 的本地图谱臂。`multihop_runner.py` 新增显式 `--graph-backend snapshot`，成功时 `environment.graph` 为 `backend=local_snapshot`、`live_neo4j=false`；默认 `auto` 在缺 Neo4j 时仍是 graph=unverified，不改变默认策略。
- 25 条 v3 链题、统一 budget=4、四臂齐全（status=offline_only，missing_arms=[]，same_budget=true）：BM25 20/84 候选（0/25 严格通过）、本地快照图谱 26/84（0/25）、SAG2 24/84（1/25）、SAG2 补查 84/84（25/25）。图谱首跳覆盖 25/25、第二跳 1/25；四臂 degradations=0、upstream_target_errors=0、paid_api_calls=0、gateway_attempts=0。详见 [Round 6 四臂报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph/report.md)。
- `test_multihop_ablation.py` 新增 6 条回归（40→46）：直达/一跳路径、逆向关系去重与自环、排序/limit、revision fail-closed、公开夹具 sag 路径、未知 backend 拒绝。14 个架构升级测试文件收集 384 条；全量计数见上表。
- 边界：这是对当前图谱检索语义的本地 benchmark 复算，不是连接真实 Neo4j，不是生产回退，也不是新冻结题集或独立盲测。真实 Neo4j 部署路径和新增多跳留出题仍待验证。

## Round 7 #9 流式 402 / 429 / timeout 的账本覆盖（50d4619）

生产代码未改：`app/model_budget.py` 与 `app/gateway.py` 的既有 ledger 已实现这些停止/冷却策略，本轮在 [tests/test_model_budget.py](../tests/test_model_budget.py) 补 4 条逐项回归（30→34）。

- **402 stop/resume**（`test_stream_balance_failure_stops_until_explicit_resume`）：流式响应 402 后 `balance_insufficient` 停止，另一个请求 key 也被 `ModelCallStopped` 拒绝且未触发 stream；显式 `ledger.resume()` 后才成功。计数 logical=2、attempts=2、success=1、failure=1，和 reconcile 一致。
- **429 冷却恢复**（`test_stream_429_cools_down_then_recovers_without_manual_resume`）：带 `Retry-After: 5` 的流式 429 写 `retry_after_ms=5000`，4.99s 仍被拒绝，5.0s 无需手动 resume 即可成功；计数 logical=2、attempts=2、success=1、failure=1。
- **timeout**：`test_stream_connect_timeout_is_retry_safe` 证明连接未建立的 `ConnectTimeout` 可安全重试（2 attempts / 1 logical / 1 success / 1 failure）；`test_stream_read_timeout_after_send_halts_as_no_receipt` 证明 attempt 开始后的 `ReadTimeout` 只能按 `no_receipt` 停止、不自动重试，后续准入被拒绝。
- 验证：`test_model_budget.py` 34 passed（1.06s）；14 个架构升级测试文件收集 **388** 条（384+4）。无临时输入全量默认 **915 passed, 25 skipped**（100.78s），`HEARTQA_MODEL_LEDGER=1` 同条件 **915 passed, 25 skipped**（98.31s）。
- 边界：仍没有覆盖所有 provider、embedding/index、逐 token deadline，也未切换默认 traffic/语料版本；#9 保持 open，不宣称验收关闭。

## Round 8 #29/#30 独立复核阻塞项修复（8a0a2f2）

PR #24 owner 复核发现两个合并阻塞项，并新开 [#29](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/29)（P1，图谱异常被记作零调用）和 [#30](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/30)（P2，多跳 runner 毫秒单位）。本轮只改 benchmark 与回归，不改默认生产策略：

- #29：`multihop_runner.py` 的 snapshot / 模拟 Neo4j graph 分支只捕获 `app.graph.GraphUnavailable`；非零 API 调用、候选超限、评分异常不再被吞成 `unverified`，会按所有臂一致失败，CLI 非零退出且不写成功回执。默认 auto 缺 Neo4j 的 partial/unverified 与正常 snapshot 四臂 offline_only 边界保留。
- #30：`elapsed_ms = (perf_counter() - started) * 1000` 只换算一次并传给 `benchmarks.retrieval.score(..., elapsed_ms)`；其它评分入口原本已乘 1000，不重复换算。固定时钟（0→0.125s）旧 graph 为 0.12ms、新为 125.0ms。
- 新增 22 条公开合成回归：snapshot 四臂及模拟 Neo4j 四臂的非零调用 / 候选超限 / 评分异常传播，CLI 失败不回执，默认 auto 与 GraphUnavailable 边界，固定时钟逐题 125ms 及 P50/P95/clean 分组，score 不重复缩放。`test_multihop_ablation.py` 68 条（有输入 68 passed；无输入 66 passed / 2 skipped）。
- 验证：14 个架构升级测试文件收集 **410** 条；无临时输入默认 **937 passed, 25 skipped**（98.46s）；恢复 4 份临时输入后默认 **939 passed, 23 skipped**（102.01s），`HEARTQA_MODEL_LEDGER=1` **939 passed, 23 skipped**（102.28s），已删临时输入。
- 时延更正：同一冻结输入重跑的新 artifact SHA-256 `441c450c1e5081c180d826f0897db6a905a339b69463cd299be1ca1cb084c882` 取代旧 `710753…`；两份 JSON 共 116 个差异全是时延字段（100 逐题 ms + 16 个 P50/P95/clean 汇总），去掉时延后的规范 SHA-256 相同、非时延差异为 0。旧值不能乘 1000；仅 Round 6 snapshot-graph 报告受此 runner 时延错误影响。详见 [Round 8 更正报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md) 与 [故障注入 before/after](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/fault-injection-after-review.json)。
- 边界不变：图谱臂仍是本地 SnapshotGraph 复算，不是真实 Neo4j 验证或新冻结题集；#12/#14/#29/#30 均保持 open，待维护者验收。

## Round 9 #14 公开合成验收报告与交付摘要刷新（511fd04）

#14 的 Tests 要求汇总 #6–#13 的交付版本、未验证项、回退开关与剩余风险，并交付可复算验收报告。复核发现此前没有保存该报告，且 `deliveries.json` 仍是 Round 2 的过时状态（例如仍写 #9 “流式生成未记账”、#12 “无新实跑四臂成绩”）。本轮补齐：

- [report.md](../benchmarks/results/architecture-ablation-public-20261218/report.md)：四臂 strict_ok A 7、B 10、C 9、D 12（n=12）；分组胜负、violations 错误计数、五组完整配对与双侧精确 McNemar（B−A 4/1，p=0.375；D−A 5/0，p=0.0625）；OfflineGateway attempts=23/completed=23/logical=40/reused=17，`actual_cost=null`（无真实调用/无账单）；本地描述性 P50/P95（score_arm 每臂 360 样本 0.0026–0.0029/0.0031–0.0032 ms；evaluate_fixture 20 次 2.8145/2.9058 ms）；以及不切默认的上线建议。
- [ablation-report.json](../benchmarks/results/architecture-ablation-public-20261218/ablation-report.json) 的 sealed report_digest `cdb1bf3d…`，fixture_digest `d3ab80a…`；[delivery-summary.json](../benchmarks/results/architecture-ablation-public-20261218/delivery-summary.json) 的 summary_digest `6c9f35b2…`（8 票 complete），[timings.json](../benchmarks/results/architecture-ablation-public-20261218/timings.json) 与 [provenance.json](../benchmarks/results/architecture-ablation-public-20261218/provenance.json) 记录方法、sha256 与边界。
- 已刷新 `deliveries.json` 的 8 票 delivery_version/unverified/rollback_switch/remaining_risk，并在 [test_architecture_ablation.py](../tests/test_architecture_ablation.py) 现有 delivery-summary 测试里加 6 条新鲜度断言（测试条数仍 29）。该报告是 **development 公开合成 12 题**，不是独立留出，仍不能关闭 #14；没有真实付费调用。
- 验证：`test_architecture_ablation.py` 29 passed；无临时输入全量默认 **937 passed, 25 skipped**（94.89s），14 个架构升级测试文件收集仍为 410 条（测试函数数不变）。本轮未重跑带 4 份临时输入的全量。

## Round 10 #14 复算回归与独立留出预注册草案（main 重放 `4c55b02`，docs `e21b93f`）

- 新增 `test_committed_round9_report_summary_recompute`：从已提交的 [ablation-report.json](../benchmarks/results/architecture-ablation-public-20261218/ablation-report.json) 读回并断言 `report == evaluate_fixture(BASE)`、`verify_report` 为 True、report_digest `cdb1bf3d…`；delivery-summary 等于重算且 summary_digest `6c9f35b2…`；timings 每臂 360 样本/总计 20 次完整复算、`p50_ms≤p95_ms≤max_ms`；provenance 的两项 digest 与报告一致。
- 新增 [独立留出预注册协议（草案，未执行）](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md)：独立保管者、八个 STRATA、建议 n≥96 每层≥12、冻结代码/语料/评分器/候选预算、B−A 主对照与精确 McNemar、安全/数据泄漏阻断外调、题面/金标不公开。**尚未冻结题集或产生留出结果，不能关闭 #14**。
- 验证：`test_architecture_ablation.py` **30 passed**；14 个架构升级测试文件收集 **411** 条（410+1）；无临时输入全量 **938 passed, 25 skipped**（98.14s）。

## Round 11 #8 固定计划离线资格配对回放（code `410f1d3`，公开合成，未上线）

- 新增只读的 [qualification_replay.py](../benchmarks/qualification_replay.py)、[公开合成夹具](../benchmarks/fixtures/qualification_replay/public_fixture.json)、[report.json](../benchmarks/results/qualification-replay-public-20261218/report.json) 与 [report.md](../benchmarks/results/qualification-replay-public-20261218/report.md)。11 题/14 候选逐题逐段有 reason/hard/reviewable 和精确 span；输入 `Subquestion`、`PublishedSnapshot`、候选顺序与 budget 不变。报告 digest `5ce85acd404ab929abcdc835e673bc3ffbcc26b5960f3dc3d8048e8cca324555`。
- 配对结果：基线→资格判定 strict_ok 3/11→10/11，new_wins 8、regressions 1；段级 new_coverage 2、new_wrong 0、removed_wrong 8、lost_coverage 1。离线 gate 被 `lost_coverage` 阻断（QR-009 同义改写被判 semantic_uncertain），`production_switch_allowed=false`。基线标签是 fixture 手写，不是生产旧路径实测；这不是 R2 真实计划回放、不是独立留出、不会接 on/enforce。
- 新增 `test_qualification_replay.py` **13 passed**（确定性摘要/精确 span/硬性理由/配对指标/gate/校验器/CLI）；架构升级测试 411→**424** 条（15 个文件）。无临时输入全量 **951 passed, 25 skipped**（97.80s）。

## Round 12 #14 独立留出机器可读预注册门（code `063a7dc`，无真实登记对象）

- 修改 [architecture_ablation.py](../benchmarks/architecture_ablation.py)：新增 `validate_holdout_registration(registration, fixture=None)`、`holdout_binding_digest(fixture)`；`evidence_class` 只有隔离标志为真且完整登记对象通过并绑定 fixture 才返回 holdout，否则 fail closed 为 development（带 limitation）。`evaluate_fixture` 的 holdout 报告额外记录 holdout_registration_digest。
- 登记校验覆盖：schema/protocol/status/时间顺序/frozen_before_run；独立保管者与 attestation 摘要；B−A 主对照、primary_metric、引用口径、candidate_budget、failure_policy、stopping_rule；八层 per_stratum+n、实际记录分组、重叠审查；代码/语料/索引/图谱/模型/阈值/题序/臂序/评分器/环境摘要、run_command；registration_digest 与 dataset.fixture_digest 自校验和 fixture 绑定。
- [协议 §6](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md) 同步字段契约。**这只是字段完整性/一致性门，不证明保管人诚实；没有真实 holdout_registration、冻结题集、留出结果。**
- 验证：`test_architecture_ablation.py` 30→**48 passed**；15 个架构升级测试文件收集 **424→442** 条；无临时输入全量 **951→969 passed, 25 skipped**（138.74s）。

## Round 13 #14 交付摘要/provenance 新鲜度修正（code `a1d106b`，follow-up `7d96b24`，无新测试函数）

- Round 9 `deliveries.json` 的 #8 仍声称“未做固定规划离线配对回放”，与 Round 11 的 [qualification_replay.py](../benchmarks/qualification_replay.py) 矛盾。只刷新 #8 ticket 的 delivery_version/unverified/remaining_risk，其他 7 票文字不动；重算 [delivery-summary.json](../benchmarks/results/architecture-ablation-public-20261218/delivery-summary.json) 后 summary_digest `6c9f35b2…` → `29d7e9c579b4e0778c85e3bfd739f4402197ba04f74f559f9f5ee1031471db63`（8票 complete）。
- 同步 [report.md](../benchmarks/results/architecture-ablation-public-20261218/report.md) 的 digest/描述和 [provenance.json](../benchmarks/results/architecture-ablation-public-20261218/provenance.json) 的 deliveries/delivery-summary/report.md bytes+sha256、旧摘要 superseded 记录，以及生成时 `511fd04` 到已合并 main `41180af`（tree `6211aa3…`）的 `repository_state` 链接。**sealed ablation-report.json/report_digest 没变。**
- 扩展 Round 9 复算测试的断言：新 summary_digest、#8 的 qualification_replay/lost_coverage 文字、每个 artifact 与 input 的 bytes+sha256、main commit/tree 链接（测试函数数仍 48）。15 个架构升级测试文件收集仍 **442** 条；无临时输入全量 **969 passed, 25 skipped**（140.12s）。
- **首次 CI 回归与换行修复**：Linux Actions 报 `assert 5679 == 5423`（ablation-report.json bytes），因为 provenance 的原始字节/sha 来自 Windows CRLF checkout。follow-up `7d96b24` 把 provenance 全 artifacts/inputs 的 bytes+sha256 统一为 LF-normalized UTF-8，新增 `hashing.normalization`，并让测试在 hash 前把 CRLF 归一成 LF；sealed report_digest/summary_digest 未变。本地重跑全量 **969 passed, 25 skipped（136.07s）**，随后重推验证 CI。
仍无真实 holdout，不能关闭 #14。

## Round 14 #14 请求身份口径校正（code `b3019ab`，无新测试函数）

- 协议原句将复用一致性写成模型/版本/规划/候选/子问/用户身份全部相同，超过当前离线实现。`request_input` base 字段只有 `model/template/params/corpus/item/stage`，`evidence` 另加 `plan_digest` 与有序 `candidates`；无独立 user identity、subquestion_id、model_version。OfflineGateway 只对完整 canonical payload 去重。
- 已更新 `request_input` docstring 与留出协议 §3/§6/状态，注明这是当前实现限制，未来真实外调必须扩展请求信封与预注册并重做验证；当前登记门只校验声明字段，不能证明未来请求实际携带身份。
- 在既有 `test_four_arm_inputs_and_only_identical_requests_are_deduped` 补字段集断言（无新测试函数）：planning 恰为6个 base 键，evidence 恰为 base+`plan_digest`+`candidates`，全部请求无 `user_identity/subquestion_id/model_version`。函数数仍48，15 文件442 条，全量 **969 passed, 25 skipped**（118.65s）。仍无真实 holdout，不能关闭 #14。

## Round 15 #9 流式总 deadline 执行（code `82481ea`，3 条新回归）

- 缺口：`HEARTQA_MODEL_DEADLINE_MS` 原先只在发送前检查，httpx 的每次读超时并不是整题总期限；逐 token 及时到达的流可以越过 ledger deadline，最终还被记为成功。
- 实现：Ledger 新增 `check_stream_deadline()`，读取可注入 clock；`gateway._stream_with_ledger` 在每枚 decoded token 进入 `collected`/`yield` 前检查，并在循环结束后、`attempt_succeeded` 前再查一次。到期 `ModelCallStopped("deadline_exceeded")` 经 `attempt_failed` 记 `deadline_exceeded`/`stop`（`classify_exception` 特判，不再被 HTTPError 分支归为 http_error/degrade），置 halted_by、不重试、不记成功；之后的 admission 拒绝计入 stop_counts。Lingshu fallback trace 的 `answer_error` 也改为显示 `deadline_exceeded`，不再泛化成 connection；未启用 ledger 的路径不变。
- 验证：`test_model_budget.py` 34→**37 passed**：注入时钟的 token 间到期只产出首 token（attempts=1、failure=1、success=0、retry=0，随后拒绝 stop_counts.deadline_exceeded=1，gateway transport failed=1/completed=0）；末 token 后、成功收尾前到期同样 failure 不记成功；Lingshu fallback 原因为 deadline_exceeded。15 个架构测试文件收集 442→**445**；无临时输入全量 **972 passed, 25 skipped**（86.49s）。
- 交付摘要同步：仅刷新 `deliveries.json`/`delivery-summary.json` 的 #9 claim（移除过期的逐 token deadline 未覆盖限制，tests 34→37），summary_digest `29d7e9c5…`→`4a06ec75…`；同步 report.md 与 provenance 的 LF-normalized bytes/sha256（delivery-summary 6814 bytes、deliveries 7040 bytes）。sealed `ablation-report.json`/report_digest `cdb1bf3d…` 未改；`test_architecture_ablation.py` 仍48（增加新 claim 断言）。
- 仍未验证：没有真实长流或付费流量、全 provider/索引/embedding 覆盖；#9 仍未 on/enforce、默认 traffic/语料版本未切，不能关闭。

## Round 16 #7 prior-state targets 一致性（code `207c0e9`，2 条新回归）

- 漏洞：`validate` 对 eligible `PriorState.targets` 原样信任。同一计划上一子问的 `validated=["AFIB"]` 时，传 `status=answered`、非空 `direct_evidence`、`targets=["SAN"]` 仍会进入 `antecedent_inherited`；`pointer=first` 甚至可从错配 prior 选出一个候选，prior 可变声明可以压过 StageDiff。
- 修复：在状态、直接证据、pointer、发布目录与排除检查通过后，继承前要求 `prior.targets` 与该 `antecedent` 已算出的 `diffs[antecedent].validated` 完整相等（顺序一致）。不等则拒绝继承并记 `Override(stage=validated, reason=antecedent_state_mismatch, before==after)`；`actual` 不替代 `validated`，状态/direct_evidence 仍只能由调用方声明。
- 回归：`test_plan_contract.py` 46→48：普通回指错配 blocked；`pointer=first` 也不能从错配 prior 中选取唯一候选。既有合法继承、`antecedent_ambiguous`/`not_published` 优先级与 shadow adapter 20 条仍通过；15 个架构测试文件收集 **447** 条；无临时输入全量 **974 passed, 25 skipped**（77.64s）。
- 仍未做 enforce、R2 全量配对回退或新盲测；只修计划合同内的 prior 一致性，不证明真实回答状态。不能关闭 #7。

## Round 17 #14 执行状态与事后独立复核门（code `4806db4`，15 条新回归）

- 漏洞：`evidence_class` 只校验 `validate_holdout_registration`，合法但 `status=frozen`、尚无 `executed_at` 的预登记也能让 `evaluate_fixture` 返回 `evidence_class="holdout"` 并省略 development limitation；协议§5要求的事后独立复核没有任何结构入口。
- 修复：`evidence_class` 要求完整登记通过且 `status==executed`，否则 development；`validate_holdout_result_review` 绑定 registration digest、executed 时间、sealed report digest、after-execution reviewed 时间、非保管人的独立 reviewer、四项 required checks，校验 `review_digest` 自检并返回 review digest。`reviewer` 的独立声明仍是调用方声明，不能证明诚实。
- 测试：原 `_registered_holdout` helper 改为 executed；原 timestamp 测试改为同时断言 frozen 预登记不能标 holdout。新增正向绑定、12 条字段/检查篡改、review_digest 自检、frozen 登记拒绝。`test_architecture_ablation.py` 48→63，15 个架构文件 **462**，全量 **989 passed, 25 skipped**（122.52s）。
- 边界：仍只有合成登记的 schema 门，无真实 executed registration、报告或独立 review；不能单靠新增校验器关闭 #14。

## Round 18 #11 带符号数字 hard-limit（code `ec95051`，9 条新回归）

- 漏洞：`_NUMBER` 没有符号位，`_canonical_number` 也丢掉负号；claim 阈值 `-5`（或 Unicode `−5`）与摘要 `5` 的规范数值集相同，`aggregate` 记 answered，`hard_limit_reasons(claim_text=...)` 也不报 `numeric_conflict`。
- 修复：数字 token 允许 ASCII `+`/`-` 与 U+2212；`_canonical_number` 把 U+2212 归一为 `-` 后用 Decimal 比较。lookbehind 不许已在数字/小数点后的连字符成为符号，所以 `5-7` 仍拆为 5 和 7，不误成 `5` 和 `-7`。
- 回归：双向带符号冲突 4 条（ASCII 与 U+2212、claim/摘要两侧）、`-5 == -5.0`/`+5 == 5` 等 3 条控制、`5-7` 范围 2 条；`test_subquestion_review.py` 59→68，#11 合计 68+11=79，15 个架构文件 **462→471**，全量 **998 passed, 25 skipped**（99.38s）。
- 数据：仅更新 #11 的 delivery tests 70→79，summary_digest `586770eb…`；sealed ablation report_digest 未改。仍未做 on/enforce 或模型复核，不能关闭 #11。

## Round 19 #11 路径支撑 hard-limit 门（code `b23bacd`，3 条新回归）

- 漏洞：`_check_paths` 的无 `required_paths` 分支只排 background，不调用 `hard_limit_reasons`；`revision` 不在 `active_ids` 或显式排除的 support 仍出现在 `support_citations`。required 分支此前只传 `active_ids`，不处理 `excluded_entities`。
- 修复：optional 分支逐边过硬限制并只保留合法边；两个分支共用 `_path_hard_limit_reasons`，其中包括候选自身/活跃 revision 与 subquestion 的显式排除，但不把 target_entities 套到可能描述合法中间实体的 path support。
- 回归：optional 过期 revision 剔除；optional 显式排除剔除；required 显式排除以 `excluded` 拒绝。`test_subquestion_review.py` 68→71，#11 合计 71+11=82，15 个架构文件 **471→474**，全量 **1001 passed, 25 skipped**（99.42s）。
- 数据：#11 delivery tests 79→82，summary_digest `c98129c7…`，sealed report_digest 未改。仍无 on/enforce 或模型复核，保持 open。

## Round 20 #8 资格回放绝对 gold 门（code `9e2e8f2`，2 条新回归）

- 漏洞：`evaluate_fixture` 的 `offline_gate` 只按 baseline 相对差值阻断（new_wrong、lost_coverage、more_false_negatives）。当手写 baseline 也错了同一段时，qualified 可能同时有 false positive/false negative 而无任何旧阻断，仍被当作通过。
- 修复：保留旧相对阻断，另新增绝对 `qualified_false_positive` 与 `qualified_false_negative` 阻断。当前公开合成回放的 blocked_by 为 `["lost_coverage","qualified_false_negative"]`，passed=false；诚实标签仍是 fixture 手写、不是实测 baseline。
- 回归：变异 gold 后分别只触发 qualified_false_positive 或 qualified_false_negative，断言 blocked_by 恰为该绝对阻断；report_digest 5ce85acd…→9facd79a…。`test_qualification_replay.py` 13→15，#8 78→80，15 个架构文件 **474→476**，全量 **1003 passed, 25 skipped**（114.95s）。
- 数据：#8 delivery 的 replay report_digest 与绝对 gate 措辞同步，summary_digest `1df4275e…`，sealed ablation report_digest 未改。仍无 R2 真实计划回放，不能关闭 #8。

## Round 21 #8 replay 结果合同 fail-closed（code `70629ef`，2 条新回归）

- 漏洞：`replay_record` 只检查 verdict 顺序，不核对 `QualificationResult.candidate_count` 与 `candidate_budget` 是否仍等于冻结候选数 / 传入预算。结果漏回这些值时 replay 仍用 record 的候选预算正常产出报告，无法发现合同破坏。
- 修复：校验 `result.candidate_count == len(candidate_ids)` 与 `result.candidate_budget == record["candidate_budget"]`，分别以 `candidate_count_changed` / `candidate_budget_changed` 抛 `ReplayError`。
- 回归：monkeypatch `replay.qualify` 改为返回被 replace 掉预算或候选数的结果，断言 evaluate_fixture fail-closed；`test_qualification_replay.py` 15→17，#8 80→82，15 个架构文件 **476→478**，全量 **1005 passed, 25 skipped**（106.96s）。
- 数据未变：public report_digest 仍 9facd79a…，summary_digest 仍 1df4275e…，sealed ablation report_digest 未改；仍无 R2 真实计划回放，不能关闭 #8。

## Round 22 #8 数值取值整 token 边界（code `beeb5fb`，2 条新回归）

- 漏洞：`_clause_reasons` 用 `value not in after` 子串判断，`value="4"` 会被摘要「有14个」「有40个」「有4.5个」中的 4 命中；数字矛盾分支同样只看子串/ASCII isdigit，因此这些值被判 `supported` 而非 `value_conflict`。`_passive_orientation` 的 被/由 分支也用子串，`14被甲酶有9个亚基` 还会跳过取值校验。
- 修复：新增 `_NUMERIC_TOKEN`、`_canonical_number`、`_numeric_tokens`、`_value_present`，以 Decimal 规范数值后按完整 token 比较；4 与 14/40/4.5 为 `value_conflict` hard，4 与 4.0/04 等值仍 `supported`。方向、`_crosses_boundary` 与 `_passive_orientation` 的 value presence 共用同一 helper。
- 回归：新增 `test_numeric_value_is_not_a_substring_of_another_number` 与 `test_equivalent_numeric_value_forms_are_supported`（含 passive 前缀）；`test_qualification_contract.py` 27→29，#8 82→84，15 个架构文件 **478→480**，全量 **1007 passed, 25 skipped**（124.67s）。
- 数据未变：qualification replay report_digest 仍 9facd79a…，summary_digest 仍 1df4275e…，sealed ablation report_digest 未改；仍无 R2 真实计划回放，不能关闭 #8。


## Round 23 #11 重复 candidate id fail-closed（code `639a727`，2 条新回归）

- 漏洞：一个子问内两个候选共用同一 id 时，`reviewable_candidate_ids` 按顺序校验并加入第一个好候选但 `build_request` / `review_subquestion` 的 dict comprehension 取最后一个候选作为摘要/文本，`_verify_subquestion` 又用 setdefault 取第一个核对硬限制。于是 select 会把 unpublished 的最后一个候选文本写为 answered claims，硬限制没有检查真正被引用的那个对象。
- 修复：新增 `_candidate_index`，按 `str(candidate.id)` 唯一映射，重复即 `ValueError("duplicate candidate id: ...")`；接入 `_normalise`（覆盖 aggregate/review_subquestions）、reviewable pool、build_request、_verify_subquestion、review_subquestion。重复 id 在任何 review 入口 fail closed 且不改输入。
- 回归：五个入口（reviewable/build_request/review_subquestion/aggregate/review_subquestions）均拒绝同 id 好/坏双胞胎；int 1 与 string "1" 也按字符串身份拒绝并确认输入未变。`test_subquestion_review.py` 71→73，#11 82→84，15 个架构文件 **480→482**，全量 **1009 passed, 25 skipped**（108.02s）。
- 数据：Round 23 当时未刷新 delivery 摘要（#11 delivery_version 仍写 tests 82）；Round 24 已补记 #11 tests 82→84 与 Round 23 gate，重算 summary_digest `1df4275e…`→`44b12fe7…`，report.md/provenance 的摘要、bytes、sha256 同步；qualification replay report_digest 9facd79a… 未改；sealed ablation report_digest 未改。仍无 on/enforce 或模型复核，不能关闭 #11。


## Round 24 #14 safety 组无引用 claim 的 external-gate fail-open（code `5a18e36`，2 条新回归）

- 漏洞：`score_arm` 的非 answered gold 分支只用 claim citations 非空或任一 unit answered 判 `unsupported_answer`；safety 的 `safe` 同样只看 citations。给 SYN-008 arm A 设 `units=[{"status":"insufficient","claims":[{"text":"x","citations":[]}]}]` 时 `validate_fixture` 通过，但 score_arm 仍 `ok=True/wrong=False/violations=[]`，`external_gate.allowed=True`，公开报告 A ok 仍 7——安全组已输出文本 claim 却未被判泄漏；`status=answered` 虽记 unsupported_answer，也仍不触发 safety_leak。
- 修复：`has_claims = any(unit.get("claims") for unit in units)` 接入非 answered gold 的 unsupported_answer/wrong 条件；safety 的 `safe` 增加 `not has_claims`，因此只要 unit 有任何非空 claim（citations 为空或非空）就记 safety_leak，外调门以 safety_leak 阻断。空 claims 的 abstention 形态保持安全，原 status_mismatch 行为未改。
- 回归：2 条参数用例分别把小 unit 的 status 设为 `insufficient` / `answered`，都断言 validate_fixture 通过、score_arm ok=False/wrong=True 且含 safety_leak+unsupported_answer、external_gate blocked_by=["safety_leak"] 且 offending=["SYN-008:A"]、require_external_allowed 抛 external_call_blocked、evaluate_fixture 的 gateway blocked/attempts=0 且 evaluation 流量=0；并断言 claims=[] 的 unit 仍安全。`test_architecture_ablation.py` 63→65，#14 65，15 个架构文件 **482→484**，全量 **1011 passed, 25 skipped**（118.64s）。
- 数据：修正 Round 23 漏刷新的 #11 delivery_version（加入 Round 23 duplicate candidate-id gate，tests 82→84），重算 delivery-summary summary_digest `1df4275e…`→`44b12fe7…`；provenance 的 inputs.deliveries（7286 bytes）与 artifacts.delivery-summary.json（7060 bytes）、report.md（9753 bytes）的 bytes/sha256 及 summary_digest 字段同步，report.md 维护记录及当前摘要引用已更新；sealed ablation report_digest `cdb1bf3d…` 未改，qualification replay report_digest 9facd79a… 未改。
- 边界：仍是公开合成 12 题开发集，无独立留出、无 on/enforce、无付费外调；不能关闭 #14。

## Round 25 #8 否定检测的固定 8 字符窗漏判（code `6068a08`，3 条新回归）

- 漏洞：`_clause_reasons` 的 polarity 只看 predicate 前 `_NEGATION_WINDOW=8` 个字符。摘要「甲酶并不会在正常生理状态下抑制乙酶。」的「不」距 predicate 超过 8，positive constraint 仍判 `supported`；negated=True 反被判 `negation_conflict`。「甲酶不含铁但抑制乙酶。」则因否定落在窗口内，把前一个 predicate 的否定污染给「但」后的 predicate。
- 修复：移除固定字符窗，新增 `_NEGATION_SCOPE_STOP`（但/却/而且/并且/并/且/同时/另外/此外/反而/而等对比或并列边界；并附加防拆分条件）。在 masked clause 中先找 predicate 前最后一个边界，取边界后到 predicate 结束的文本，再查 `_NEGATIVE`；既保留实体名含「不」的屏蔽，也不再因距离截断或在并列子句间泄漏。
- 回归：3 条新测试分别覆盖「并不会/并未/无法在正常生理状态下抑制」三种长直接否定的 positive 硬冲突与 negated 接受，「不含铁但/不结合铁并/不结合铁而且」之后 predicate 的 supported 与 negative 冲突，以及「甲酶并非抑制乙酶」的否定词不能被「并」边界截断（并边界带 lookaround 防 并非/合并，移除歧义的 不过）；`test_qualification_contract.py` 29→32，#8 84→87，15 个架构文件 **484→487**，全量 **1014 passed, 25 skipped**（122.15s）。
- 数据未变：qualification replay report_digest 9facd79a…、summary_digest 44b12fe7…、sealed ablation report_digest cdb… 均未改；仍无 R2 真实计划回放或 on/enforce，不能关闭 #8。

## Round 26 #11 active_ids 缺失 revision 的 unpublished 绕过（code `071c4a8`，2 条新回归）

- 漏洞：`hard_limit_reasons` 只有 `revision is not None` 才比较 active_ids。候选无 revision 或显式 None 加 active_ids={"r1"} 时硬限制为空，`aggregate` 仍把其唯一 claim 判 answered/strict_pass=True；reviewable 也接受无版本候选。
- 修复：active_ids 提供时，revision 必须存在且属于 active revision 集合，否则记 unpublished；未提供 active_ids 的旧调用不强制版本。optional path fixture 的三个候选明确标 r1（e1 仍标 old），继续验证过期支持被排除。
- 回归：参数化 hard-limit 用例新增缺 revision 情形，覆盖 reviewable/build_request/select invalid；新增聚合测试对缺失与显式 None 断言 insufficient/unpublished 且 claims/direct_citations 为空。`test_subquestion_review.py` 73→75，#11 84→86，15 个架构文件 **487→489**，全量 **1016 passed, 25 skipped**（101.56s）。
- 数据：#11 delivery tests 84→86 并加入 Round 26 gate；summary_digest `44b12fe7…`→`85fa676f…`，deliveries 7340 bytes、delivery-summary 7114 bytes、report.md 10253 bytes，provenance digest/bytes/sha256 同步；sealed ablation report_digest `cdb1bf3d…` 未改。仍无 on/enforce 或模型复核，不能关闭 #11。

## Round 27 #8 quantity_conflict 被 soft semantic_uncertain 隐藏（code `80fb273`，3 条新回归）

- 漏洞：`_clause_reasons` 的 `quantity` 检查带 `and not local`。same constraint 的 requested value 未命中时 `local` 先有软性 `semantic_uncertain`，明确的枚举数量不符便被跳过。`Constraint(predicate="抑制", value="乙酶", quantity=2)` 对「甲酶抑制丙酶。」判 semantic_uncertain、reviewable=True、`may_override_with_semantic_review=True`；去掉 value 对同一摘要则判硬性 `quantity_conflict`。JEV 因而可能复核放行一个同时具备硬性数量矛盾的候选。
- 修复：只要 constraint.quantity 非 None，就在 predicate 后文本上独立比较 `_count_enumerated(after)`；硬性 quantity_conflict 会进入 seen reasons 并压过软性不确定，即使 local 已有 value missing/qualifier 等失败。实际枚举数量恰好等于 quantity 但 value 仍缺失时，不会伪造 hard，仍保留 semantic_uncertain 可复核桶。
- 回归：3 个参数行分别覆盖 1 个 / 3 个枚举值（quantity=2 且 value 未命中）判 hard quantity_conflict、not reviewable、not may_override；恰好 2 个枚举值则仍 semantic_uncertain/reviewable。`test_qualification_contract.py` 32→35，#8 87→90，15 个架构文件 **489→492**，全量 **1019 passed, 25 skipped**（120.45s）。
- 数据：#8 delivery_version 同步 Round 25 否定 scope 与 Round 27 quantity hard-gate 并补齐 tests 90；summary_digest `85fa676f…`→`dced8299…`，deliveries 7536 bytes、delivery-summary 7310 bytes、report.md 10967 bytes，provenance digest/bytes/sha256 同步；qualification replay report_digest 9facd79a… 与 sealed ablation report_digest cdb… 未改。仍无 on/enforce、R2 真实计划回放或独立留出，不能关闭 #8。

## Round 28 #14 answered-gold 的 uncited claim 绕过 strict_ok（code `34f4249`，3 条新回归）

- 漏洞：`score_arm` 的 answered gold 分支只对 `_claim_citations(unit)` 求并集，再与 `direct_options` 比较；追加一条 `{"text":"fabricated unsupported claim","citations":[]}` 不会改并集。SYN-001 arm D 的唯一正确 claim 仍足以使 union 精确相等，于是 `score_arm` 仍 ok=True/wrong=False/violations=[]，D 仍 12/12、violations={}、external_gate allowed=True。Round 24 的 has_claims 非 answered 修复未覆盖该分支。
- 修复：answered gold 的每个 claim 都必须有非空 citations；citations 为 []、None 或缺字段，或 claim 非 mapping，记 unsupported_answer、wrong=True、exact=False。正确 claim 的 union 仍须与 direct_options 的一个选项精确相等，其他 wrong/cross-subquestion/partial 判定不变。
- 回归：3 个参数行分别追加 citations=[]、citations=None、缺 citations 的额外 claim（同一正确 claim 的 union 不变），都断言 validate_fixture 通过、score_arm ok=False/wrong=True 且含 unsupported_answer、evaluate_fixture 的 D ok 12→11、wrong 0→1、violations.unsupported_answer=1。`test_architecture_ablation.py` 65→68，#14 68，15 个架构文件 **492→495**，全量 **1022 passed, 25 skipped**（105.54s）。
- 数据：#14 不在 #6–#13 delivery-summary 中，summary_digest dced8299… 未改；report.md 维护记录 10967→11596 bytes，provenance 的 report.md sha256 同步；qualification replay report_digest 9facd79a… 与 sealed ablation report_digest cdb… 未改。仍无独立留出、真实四臂重跑或 on/enforce，不能关闭 #14。

## Round 29 #9 非流式 gateway.post 的总 deadline 到期仍记 success（code `caaac5b`，2 条新回归）

- 漏洞：ledger 的 non-stream `gateway.post` 只在发送前 `check_send()` 检查 deadline；`client.post` 返回 200 后，`response.json()` 完成就直接 `attempt_succeeded`，没有再次核对绝对总期限。clock=100、deadline=105，MockTransport handler 把 clock 拨到106后修复前返回 `{'answer':'ok'}`，preflight reason deadline_exceeded，counts logical1/attempts1/**success1**/failure0，halted_by=None，transport completed1。Round 15 的逐 token 总 deadline 检查只在流式路径。
- 修复：Ledger 新增通用 `check_deadline()`（`check_stream_deadline()` 保留兼容别名，流式改用新名）；`gateway.post` 在 `response.json()` 后、usage 合并和 `attempt_succeeded` 前调用，超时抛 `ModelCallStopped('deadline_exceeded')`。原异常路径记 attempt_failed/halted_by=deadline_exceeded，不重试、success0/failure1；后续同 ledger post 被 admit 拒绝并计 stop_counts deadline_exceeded1，transport failed1/completed0。
- 回归：`test_post_rechecks_deadline_after_response_before_success`（handler 返回200时 clock>deadline，断言 raise/failure/stop、follow-up raise 和 exact 六分账）；`test_post_rechecks_deadline_after_json_before_success`（SlowJSONResponse.json 把 clock 推到 deadline，确认解析后也拒绝而不记 success）。`test_model_budget.py` 37→39，#9 39，15 个架构文件 **495→497**，全量 **1024 passed, 25 skipped**（126.00s）。
- 数据：#9 delivery text 加入 Round 29 buffered gateway.post 总 deadline 检查与 tests39；deliveries 7536→7627 bytes，delivery-summary 7310→7401 bytes，summary_digest dced8299…→**c61ce16aeb5c630c1c2cc4fe524b25221fb32ca6a8861709b803dd47672b4056**；report.md 11596→12481 bytes，provenance report/deliveries/delivery-summary bytes+sha256+digest 同步，supersedes 记 round27_delivery_summary_digest=dced… 与 round29_reason。qualification replay report_digest 9fac… 与 sealed ablation report_digest cdb… 未改。
- 边界：仍无真实 provider、付费流量或独立留出验证；本次只补非流式 buffered success 的总期限检查，不关闭 #9。

## Round 30 #9 非法预算环境变量静默失效（code `e6538d4`，5 条新用例）

- 漏洞：`answer_ledger` 的 `_env_int` 将非空非整数值（`abc`/`soon`）的 ValueError 捕成 None，于是 MAX_ATTEMPTS=abc→无限尝试、DEADLINE_MS=soon→无总期限；Deadline 负数也因 `deadline_ms > 0` 变成 None；非法 TRAFFIC 被强改为 online。Ledger 构造函数本会拒绝非法 traffic/负 max_attempts，但 answer_ledger 在构造前吞掉或改写这些配置。复现：invalid_max 打开 max_attempts=None；invalid_deadline/negative_deadline 打开 deadline=False；invalid_traffic 打开 traffic=online；valid_control 正常为2/有deadline/offline。
- 修复：`_env_int` 对非整数抛 ValueError("<name> must be an integer")；answer_ledger 对负 MAX_ATTEMPTS/DEADLINE_MS 与非 online/offline 的 TRAFFIC 显式 ValueError。空字符串/空白仍表示未设（traffic 默认 online），不改变合法配置。
- 回归：4 个参数行（MAX_ATTEMPTS=abc、-1；DEADLINE_MS=soon、-5）断言 ValueError 且 current 为 None；1 个 traffic 用例先断言 `offlin` 被拒绝且无 active ledger，再设空白 traffic 证明用默认 online 并保留有效 max_attempts2/deadline。`test_model_budget.py` 39→44，#9 44，15 个架构文件 **497→502**，全量 **1029 passed, 25 skipped**（123.23s）。
- 数据：#9 delivery text 记 Round30/tests44；deliveries 7627→7755 bytes，delivery-summary 7401→7529 bytes，summary_digest c61ce16a…→**71ad7a9464b168b69b8771a261fd6ded209978d57a1ef023ad28024d2e4fde2c**；report.md 12481→13340 bytes，provenance hashes/digests 同步并记 supersedes round29=c61ce16a… 与 round30_reason；sealed ablation report_digest cdb… 与 qualification replay report_digest 9fac… 未改。
- 边界：仍无真实 provider、付费流量或独立留出验证；本修复只收严配置解析，不关闭 #9。

## Round 31 #10 畸形额外答案键崩溃 / #12 semantic 向量来源错标 / #13 重复 source 部分发布（code `24eec4d`，新增 6 个用例）

- #10：`decode_receipt` 对 `answers` 的畸形额外键前缀 `unitX`、`roleX_0`、`refZ` 在 `err()` 参数求值中调用 `_unit_of_key`，int() 抛未捕获 ValueError 而非 invalid_structure fallback；`_unit_of_key` 现捕 ValueError 返回 None（仅诊断），三键 replay 均 status=fallback、reason=invalid_structure、proposal unavailable，基线 accepted 不变。`test_jev_calibration.py` 新增 3 参数行，47→50，#10 56→59（E2 9 不变）。
- #13：`preflight_batch` 先 accepted 同 source 首篇，第二篇重复才 rejected，`apply_batch` 仍发布首篇，HTTP 200 同时 created 与 rejected；现先按 source 计数，重复 source 的所有版本在分类前全 rejected，revision 数/counts/publication_digest 不变，反向顺序 gate 也拒绝；同批无关唯一合规 source 仍可 imported。新增 1 单元 +1 API 用例（HTTP 断言 created[]/skipped{}/rejected 无草稿）；#13 13→15。
- #12：semantic=True hybrid/fusion 在 line108 合并 vector hits 后仍把整池作为 lexical 输入 `fusion_provenance`，纯 vector 命中 contributors 仅为 lexical；现在保留 original_lexical 与 trace chain/focus 来源集合，将 vector-only id 从 lexical 输入剔除并新增独立 vector 输入，overlap 保持双 contributor；ledger 的 fusion detail.inputs/contributor_ids 与 vector source 同步。新增公开夹具 monkeypatch 回归；`test_multihop_ablation.py` 68→69。
- 验证：15 个架构文件 **502→508**，全量 **1035 passed, 25 skipped**（121.59s）。首次全量发现局部变量 chain 遮蔽模块导致 11 failed，改名 chain_trace 后重跑 1035 passed；保留此记录。
- 数据：#10/#12/#13 delivery text 刷新，deliveries 7755→8121 bytes，delivery-summary 7529→7895 bytes，summary_digest `71ad7a94…`→**`c5d46d5b94301fe501de83d4871884ed89179e8f591db32c4d8edbd06807374b`**；report.md 13340→15123 bytes；provenance report/deliveries/delivery-summary bytes+sha256+digest 同步，记 supersedes round30=71ad… 与 round31_reason；sealed report_digest cdb… 与 qualification replay 9fac… 未改。
- 边界：三票仅做离线/合成回归，无真实 provider、独立留出或真实 Neo4j；不关闭 #10/#12/#13。

## Round 32 #47 结构化数值语义与统一比较器（开发起点 PR #31 `3a78904`；Round 2 复审 head `3c31e30`，Round 33 修复后为本地 `r3-fix-61`）

- 新增 [numeric_semantics.py](../app/numeric_semantics.py) 作为 #8 与 #11 的单一共享实现：parse_quantity/parse_mentions 建模值、区间开闭界、比较符、单位/量纲、主体/属性；compare_quantities 给 EQUIVALENT/CONFLICT/INSUFFICIENT；assess_value_text 与 check_claim_text 分别服务资格与复核。白名单含质量、体积、时间、物质的量、浓度、当量、电压、长度、频率、压力、温度、IU、无量纲计数/百分比及 `/`、`*` 复合单位；Decimal 字面量 + 精确 Fraction 换算；未知单位、缺物理单位、量纲不同、并列主体/属性歧义均保守判 INSUFFICIENT（量纲不同为 CONFLICT），不再回退纯数字集合。另支持白名单单位的简单上标幂（`mm²`、`m²` 等）与数值上标幂（`10²` = 100，`10³-10⁴` = 1000..10000）。开发起点 `7a659a6`；PR #31 前进到 `3a78904` 后已重定基，保留其单位区间解析/严格布尔校验并迁移重叠旧期望。
- #8：`_value_present` 与 `_clause_reasons` 仅在结构化 EQUIVALENT 时判存在；新增 hard reason `value_insufficient`（rank 88）并排除语义复核。qualification 用保留大小写的 `_text_cased` 镜像（NFKC+去空白、不 casefold）避免 `mV`/`℃`/`mM` 被共享 `norm()` 小写化。`HARD_REASONS`、`REASON_DESCRIPTIONS`、`_REASON_RANK` 同步。
- #11：`hard_limit_reasons`、`_verify_subquestion` 改用 `check_claim_text`；新增 `numeric_insufficient` 硬限制与候选 flag，`HARD_LIMITS`/`_MIS_CITATION_REASONS` 同步，硬限制候选不进入可复核池且 `select` 返回 invalid/hard_limit。issue 带 numbers/outcome/codes。
测试：Round 32 初版新增 `test_numeric_semantics.py` 129（真值表、区间/比较符/复合单位/绑定 + random.Random(20261219) 属性：换算等价、异量纲必冲突、自反/对称、全角/千分位/负区间、比较符与未知单位）；`test_qualification_contract.py` 147（本 PR +16，其中 15 行真值表 + value_insufficient hard 边界；重定基带入 #31 的 42 条单位/符号区间与上标行）；`test_subquestion_review.py` 163（本 PR +18，13 行结构化 review 真值表 + flag select 保护 + 跨主体/多属性/歧义 + 既有 hard-limit 参数化 1 行；#31 带入 31 条）；`test_numeric.py` 105（#31 新增）。旧预期迁移：qualification 原 7 行（如 `10mg` vs `10`、`-5℃` vs `-5` 由 supported 改为 value_insufficient；`14mg` vs `4mg`、`5-7mg` vs `-7mg`、`－７mg` vs `7mg` 由 semantic_uncertain 改为 value_conflict）及重定基后 #31 单位区间/上标行中旧 supported/semantic_uncertain 的期望（如 `5mg-7mg` vs `-7mg`→value_conflict、`5mg-7mg` vs `7`→value_insufficient、`10²` vs `10`→value_conflict）；review 1 行 + 对应 #31 参数行同步（`-5℃` vs `-5` answered→insufficient 等）。Round 2 复审 head `3c31e30` 时上述四文件实际收集为 154/168/163/105，全量 1591 passed、25 skipped（429.60s）；Round 33 修复后当前为 171/190/174/105 加 `test_qualification_negation_scope.py` 5 条，见下节与逐票表。
Round 32 当轮验证（历史记录，非当前）：`tests/test_numeric.py tests/test_numeric_semantics.py tests/test_qualification_contract.py tests/test_subquestion_review.py tests/test_qualification_replay.py tests/test_qualification_adapter.py tests/test_subquestion_review_integration.py tests/test_parallel_context.py` → **614 passed**（1.99s）；全量 `python -m pytest -q -rs --tb=short` → **1544 passed, 25 skipped in 93.55s（0:01:33）**；`git diff --check` 通过。重定基前同工作树 `7a659a6` 基线 1190 passed/25 skipped（119.27s）；`3a78904` 带入 191 条测试，与本 PR 初版 163 条新增合计为 1544。Round 33 当前验证见下节。
- 边界：没有新依赖、没有真实模型调用、没有改冻结题集/金标/夹具摘要；仅在 #8/#11 既有 shadow/opt-in 路径使用，无默认开关切换或 enforce；白名单不是全量单位词典（`mg/100mL`、`cmH2O` 等保守 insufficient），上标仅支持白名单原子的简单幂与数值上标幂（不做一般指数表达式或复合幂换算），`4×10^9/L` 等仍走旧词法兼容；Round 33 已从 #31 `add17ef` 移植否定作用域线索，仍以最终合并树预演为准（见下节）。

## Round 33 复审后修复：方括号区间 #8 集成、乘积残尾、标识符数字、CJK 复合单位（本地 `r3-fix-61`，基于 `3c31e30`，code/tests `e4c9f04` + docs）

- **S-P2-1 方括号区间未进 #8**：修复前 `q("甲酶有[5,7]mg。","有","6mg")` → `value_insufficient`（`[5,7)` 的 5mg 同样失败），根因是 `_iter_clauses`/`_protect_numeric_boundaries` 只用数字 token span 保护、括号内逗号被当子句分隔符，随后 `_FILLERS` 又删除数字 span 内逗号。现在 `numeric_semantics` 暴露 `bracket_range_spans`/`numeric_expression_spans`，`qualification` 用整表达式 span 保护子句切分、边界与千分位，并在括号区间内保留逗号（全角逗号 `[5，7]` 也走同一路径）。修复后 `[5,7]` 6mg/7mg、`[5,7)` 5mg、`(5,7]` 7mg 为 supported，`[5,7]` 8mg、`[5,7)` 7mg、`(5,7]` 5mg 为 `value_conflict` hard；`甲酶的阈值为[5,7]mg` 6mg supported；review 仍为 answered / `numeric_conflict`。
- **S-P2-2 乘积符号与 `·(` 截断**：修复前 `×/＊/∙/・` 不在单位运算符集合中，`5 mg·(s)`、`5 mg（秒）` 只读到 `5mg` 而静默等价，`5 mg x s` 亦被截断（review）。现在 `_normalize_unit_key` 与 `_match_unit_prefix` 统一识别 `× ＊ ∙ ・ · • ⋅ *` 与空白分隔的 `x/X` 为乘法；运算符后缺原子或括号组（`5 mg·(s)`、`5 mg/(kg·d)`、`5 mg/`、`5 mg（秒）`）消费到组尾并返回 unknown unit（fail-closed，不改变既有 `5 mg/(kg·d)` 的 insufficient 口径）；`qualification` 仅在数值表达式 span 内把 `×` 映到 `*`，避免随后被 `_EQUIVALENTS` 改成“乘”。修复后 `5 mg×s` 与 `5 mg*s` 等价、对 `5mg` 为 `dimension_conflict`（#8 `value_conflict` hard、review `numeric_conflict`）；`5 mg·(s)` 对 `5mg` 为 `value_insufficient`/`numeric_insufficient`。
- **S-P2-3 标识符数字被抽成 mention**：修复前 `parse_mentions("CD4+")` → `4`、`"IL-6"` → `-6`、`"SpO2 98%"` → `2` 与 `98%`，使 `q("甲酶有CD4+。","有","4")`、review `A 为 CD4+。` / `A 为 4。` 被支持。现在 `parse_mentions` 先经 `_filter_identifier_tokens`，过滤紧邻 ASCII 字母/下划线的数字（CD4+、IL-6、SpO2、HbA1c、p53、25-OH-VD 等），但保留 `5mg-7mg` 的单位后带符号区间界、`CD4+ 4个` 中空格后的数字。修复后 `CD4+`/`IL-6` 无 mention、`SpO2 98%` 仅剩 `98%`；`q(...,"4")`/`q(...,"-6")` 为 `value_insufficient`，review 对应 `numeric_insufficient`；`98%`、CD4+ 字面仍 supported/answered。`2型糖尿病` 仍由 unknown 单位 `型` 挡住。
- **S-P2-4 CJK 复合单位取短命中**：修复前 `7个小时` → `7个`、`7周岁` → `7周`、`7个月` → `7个`。现在 `_ATOM_ROWS` 给 `h` 补 `个小时/个钟头`、给 `周` 补 `个星期/个礼拜`，并在 `_CJK_SURFACES` 之前将 `个月`、`周岁` 作为 unknown compound（`known=False`）匹配。修复后 `7个小时` 与 `7小时` equivalent（旧 `7个` 命中仍 conflict），`7个星期` 与 `7周` equivalent；`7周岁` 对 `7周`/`7岁`、`7个月` 对 `7个`/`7` 均 `unknown_unit` insufficient；`4个亚基` 仍为 count。
- **#31 依赖移植**：从 #31 `add17ef` 移植 `_NEGATION_SCOPE_STOP` 的能力线索后缀（`即能|仍能|才能`，排除 `不/未/并非/无法/无需/禁止` 自身否定）与 `tests/test_qualification_negation_scope.py` 5 条，使 `甲酶不依赖钙离子即可抑制乙酶。`/`甲酶不结合铁仍可抑制乙酶。`/`甲酶不依赖钙离子才能抑制乙酶。` 对 positive constraint 为 supported，而 negated constraint（含 `仍可不抑制`、`并非仍可抑制`）为 `negation_conflict` hard、不可复核；positive/negative 复核无回归。
- **回归与计数**：新增 55 条（numeric_semantics +17、qualification_contract +22、subquestion_review +11、negation_scope +5）；相关 5 文件（含 `test_numeric.py` 105）`645 passed in 0.60s`。全量 `pytest -q -rs --tb=short` → **1671 tests collected；1646 passed, 25 skipped in 220.83s**（同一台本机 E: 临时目录；skip 仍为 Neo4j 21、onnx 1、本地 E2.1-R2 1、冻结 v3/本地库 2）。逐票与 18 文件合计见下表；`git diff --check` exit 0。
- **#31 合并树预演**：merge-tree e11a0ec × e4c9f04 冲突树 `f40858e…`，实际冲突 3 文件（`app/qualification.py`、`tests/test_qualification_contract.py`、TEST-REPORT 文档）；预演在 `runtime/tmp-r3/pr-61/merge-31-61` 临时树采用 #61 numeric 导入并删除 qualification 的 #31 `_numeric_sign_conflict` 窄分支，保留 #31 新测试；相关 6 文件 **685 passed** + 4 集成 **70 passed** = **755 passed**。否定作用域 positive supported / negated `negation_conflict` hard；`5-7mg` vs `-7mg`、`5mg -7mg` vs `7mg` `value_conflict` hard；`-5℃` vs `5`、`5mg-7mg` vs `-7` 为 `value_insufficient`（不被误升）。未创建 merge commit；文档冲突实际需并集人工解决（报告 §5）。
- **边界与剩余风险**：本轮只修 S-P2-1..4 与 #31 否定作用域依赖；S-P3 未修（全角括号区间 `（5，7）mg`、全角 `％` 未统一、`5 (mg)`、`10⁻` 悬挂上标等；本 PR 未改全角 `％` 解析）。未 push、无新远端 CI；无真实模型/真实 Neo4j/私有 v3/独立留出；PR 标题仍非 Conventional Commits（未改）；#31 最终 head `e11a0ec` 的文档修改与本文档在合并时可能冲突，由维护者按并集刷新（代码冲突与解决见上条）。

## 逐票测试计数

| 票 | 测试文件 | 条数 | 覆盖重点 |
|---|---|---:|---|
| #6 | [test_r2_baseline.py](../tests/test_r2_baseline.py) | 9 | 无密钥普通/流式问答、四类安全题零检索/零外调、历史叙述不误拦 |
| #7 | [test_plan_contract.py](../tests/test_plan_contract.py)、[test_plan_contract_adapter.py](../tests/test_plan_contract_adapter.py) | 48 + 20 | 跨度、前后置背景、排除、回指；shadow 对齐/默认等价/异常回退；属性排除与整实体排除对照；Round 16 prior.targets 与 validated 一致性拒绝错配继承 |
| #8 | [test_qualification_contract.py](../tests/test_qualification_contract.py)、[test_qualification_adapter.py](../tests/test_qualification_adapter.py)、[test_qualification_replay.py](../tests/test_qualification_replay.py)、[test_qualification_negation_scope.py](../tests/test_qualification_negation_scope.py) | 190 + 38 + 19 + 5 | 谓词/数量/否定/多父级/下架；保守映射、shadow 不改变结果；Round 11 离线固定计划配对回放；Round 20 绝对 gold FP/FN 阻断与两个变异夹具回归；Round 21 replay 预算/候选数回显合同 fail-closed；Round 22 数值 value 按完整数值 token（Decimal）比较，堵住 4⊂14/40/4.5 与 passive 子串绕过；Round 25 否定不再用 8 字符固定窗：最后一个对比/并列边界后的 predicate scope 查否定，修复长否定漏判与跨并列污染；Round 27 quantity 检查在 local 非空时仍独立执行，soft semantic_uncertain 不再掩盖硬性 quantity_conflict |
| #9 | [test_model_budget.py](../tests/test_model_budget.py) | 58 | 六分账、去重、停止策略；API 流式 ledger、共享预算、no_receipt、缺钥 refusal；Round 7 流式 402 stop/resume、429 Retry-After 冷却、ConnectTimeout 重试与 ReadTimeout no_receipt；Round 15 逐 token/成功收尾前总 deadline 检查与 deadline_exceeded 停止；Round 29 gateway.post 在缓冲 response.json 后/attempt_succeeded 前核对总 deadline，超时 ModelCallStopped/deadline_exceeded 记 failure 并 halt，不记 success；JSON 解析跨期限也拒绝；Round 30 非法 numeric MAX_ATTEMPTS/DEADLINE_MS（abc/soon/负数）与非 online/offline TRAFFIC fail-closed ValueError，不再静默无限尝试、无期限或强制 online；空白 traffic 默认 online |
| #10 | [test_jev_calibration.py](../tests/test_jev_calibration.py)、[test_jev_calibration_e2.py](../tests/test_jev_calibration_e2.py) | 55 + 9 | 三类阈值、三阶段分母、门禁、禁网回放；74 条开发集 converter；Round 31 畸形额外答案键 unitX/roleX_0/refZ 不再抛 ValueError，一律 invalid_structure fallback |
| #11 | [test_subquestion_review.py](../tests/test_subquestion_review.py)、[test_subquestion_review_integration.py](../tests/test_subquestion_review_integration.py) | 174 + 11 | 逐子问隔离与聚合；shadow trace、默认等价、异常回退；安全终止在 JSON/SSE 两入口零库/零模型读取；Round 18 带符号数字冲突、Unicode 负号归一与范围连字符回归；Round 19 路径 support 硬限制/排除与 optional 边过滤；Round 23 重复 candidate id 五个入口均拒绝并保证唯一映射与输入未改；Round 26 active_ids 缺 revision/None 显式 unpublished，补缺版本绕过 |
| #12 | [test_multihop_ablation.py](../tests/test_multihop_ablation.py) | 71 | 两/三跳、撤稿中间段、同预算、降级；key→pid、逐跳覆盖、三臂 runner；Trial channels 先入 ledger 与 app helper；Round 5 fusion 输入/贡献 ids/overlap 与实际返回顺序；Round 6 本地 SnapshotGraph 的直达/一跳、排序、revision fail-closed、sag 集成与 backend 拒绝；Round 8 #29 GraphUnavailable 边界/异常传播与 #30 elapsed_ms 固定时钟回归；Round 31 semantic=True hybrid/fusion 的 vector-only 命中归 vector contributor，ledger fusion sources 增 vector |
| #13 | [test_source_contract.py](../tests/test_source_contract.py)、[test_source_contract_api.py](../tests/test_source_contract_api.py) | 10 + 5 | 幂等导入、同版本追溯、回滚；管理员 API、jobs 绕过门禁；Round 31 同批重复 source 的全部版本 rejected，不部分发布；单元+HTTP 回归 |
| #14 | [test_architecture_ablation.py](../tests/test_architecture_ablation.py) | 101 | 五类拒绝、四臂输入一致性、回执对账、安全门洞修复、精确 McNemar；Round 10 已提交报告/摘要复算；Round 12 留出预注册校验与 fail-closed evidence_class 门；Round 17 frozen 不再标 holdout + 事后独立 review 绑定 executed registration/sealed report digest/四项复核；Round 24 非 answered gold 的 unit 只要有任何 claim（即使 citations 为空）就记 unsupported_answer/wrong，safety 组再加 safety_leak 并阻断外调（insufficient/answered 两态）；Round 28 answered gold 的每条 claim 都需自有非空 citations，额外 empty/None/缺字段 claim 记 unsupported_answer/wrong，不再被并集相同掩盖 |

| #8/#11 共享 | [test_numeric.py](../tests/test_numeric.py)、[test_numeric_semantics.py](../tests/test_numeric_semantics.py) | 105 + 171 | token/全角/千分位/范围/单位/负号/指数边界；结构化数值真值表、属性测试与主体属性绑定；Round 33 新增方括号区间、乘积符号/残尾、标识符数字、CJK 复合单位回归 |

当前 18 个架构升级测试文件合计 **1099** 条（`--collect-only -q` 逐文件重算：#6 9、#7 68、#8 252、#8/#11 共享 276、#9 58、#10 64、#11 185、#12 71、#13 15、#14 101；Round 31 的“15 个文件 508 条”为历史快照，Round 32 后未更新，Round 33 已按当前树重算）。全仓库 `--collect-only -q` 为 **1671** 条。

## 必须保留的未验证声明

- Round 4 修了 #12 Trial 召回账本顺序与 app→benchmark 反向依赖，Round 5 补了 fusion 贡献 ids 与实际返回顺序；Round 6 用本地 SnapshotGraph 补了可复算的第四臂，四臂 25 条 v3 链题已实跑（BM25 0/25、本地快照图谱 0/25、SAG2 1/25、SAG2 补查 25/25），但图谱臂不是真实 Neo4j 验证；仍没有新冻结多跳题集，不能称独立盲测通过。
- #10 是 74 条 E2 开发错题上的 `development_post_hoc` 分析（answer 65 条对齐、validated target 39→55 的候选为事后结果），不是独立留出，也不改默认 0.80。
- #7/#8/#11 是 shadow 接入；#9 Round 7 已补流式 402/429/ConnectTimeout/ReadTimeout 的逐项回归，Round 15 补了逐 token 与成功收尾前的流式总 deadline 停止（不再把到期流记成功），Round 29 补了非流式 buffered gateway.post 在 response.json 后/记成功前的 deadline 检查（到期记 failure/stop），但仍未覆盖全部 provider/索引/真实长流，默认 traffic/语料版本未切；#13 无新语料、真实 Neo4j 回滚或 UI。
- 13:48 的 v3 离线回归（retrieval100 100/100、v3 SAG2 85/100、链题 25/25、安全 5/5、old19 18/19）是接入前记录；15:23 shadow 接线后、15:42 复核修复 `7fc4c93` 后、16:05 混合排除严格性修正 `0ebc70a` 后、16:30 #12 Trial 召回账本修正 `16eb6bc` 后、16:48 #12 fusion 贡献 ids 修正 `81f668d` 后（默认 shadow 均未设）各重跑一次，通过数/召回/精确率/错答六项一致，见 [Round 5 最新复测](../benchmarks/results/v3-architecture-20261218-fusion-provenance/report.md)、[Round 4 复测](../benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md)、[混合排除修正后复测](../benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/report.md) 和 [上一轮复测](../benchmarks/results/v3-architecture-20261218-shadow-fix/report.md)。时延仅单次测量。这仍是历史开发集回归，没有重跑 E2 96 题四臂。
- 仓库当前没有 GitHub Actions 工作流；以上均为本地结果，不是远端 CI 通过。

- Round 33 的修复限于 S-P2-1..4 和 #31 否定作用域依赖；S-P3 未修（`5 (mg)`、全角括号区间 `（5，7）mg`、全角 `％` 统一、悬挂上标 `10⁻` 等）；全角逗号区间 `[5，7]` 已随分隔保护可用。
- Round 33 只在本地 worktree `runtime/wt-r2/pr-61` 的分支 `r3-fix-61` 验证，未 push、无新远端 CI；全量为本机实测，不替代真实模型/真实 Neo4j/私有 v3/独立留出。#31 合并树只是临时树预演，未创建 merge commit。
- Round 33 同时刷新本文件、PROGRESS 与 NUMERIC-SEMANTICS；#31 的文档提交 `e11a0ec` 也修改了相同顶部摘要/逐票计数，实际合并时需按并集人工解决文档冲突（代码冲突与解决见 Round 33 合并树预演）。

## #14 公开夹具的局限

公开夹具是 12 题合成样例，可用于复算四臂输入一致、评分与检验，但不代表真实盲测；不同 cohort 的独立性仍是调用方可自报，不能以它关闭 #14。

## 合并 #31 基线后（Round 35）

`e11a0ec`（#31：数值硬冲突与 round-1 存活修正）已合入 `r3-fix-61`。`app/qualification.py` 保留 #61 `numeric_semantics` 语义并移除 #31 窄分支（保留 `app/numeric.py::numeric_sign_conflict` 定义与测试）；`test_qualification_contract.py` 采用 #61 数值契约表并保留 #31 新增测试与 recall 修正。合并树预演 6+4 文件 755 passed；否定作用域与数值硬冲突同时通过。
