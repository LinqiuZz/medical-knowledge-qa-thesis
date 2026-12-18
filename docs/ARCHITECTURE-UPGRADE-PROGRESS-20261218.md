# 架构升级九票交付记录（2026-12-18）

R2 基线已经通过 [PR #22](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/22) 合入 `main`（squash 提交 `e406126`）。下表记录 `e406126` 之上、提交到 [PR #23](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/23) 的架构升级状态（架构代码 `bd7412a`，独立审查后的修复 `7fc4c93`、混合排除严格性修正 `0ebc70a`、合同回归补充 `0ff5adf`、#12 召回账本修正 `16eb6bc`、#12 fusion 贡献 ids 与最终顺序修正 `81f668d`、#12 本地快照图谱四臂补齐 `ab3b9d9`）；默认策略没有切换，新契约/资格/复核/校准/消融均保持独立、shadow 或 opt-in 路径。逐票审计报告与未公开复现材料只留在本机 `runtime/`，不提交。R2 接手清单见 [R2-BASELINE.md](R2-BASELINE.md)。

> 状态（2026-12-18，Round 12 更新）：PR #23 已被维护者 squash-merge 为 `e74361d`；PR #24 已被维护者合并为 main `41180af`（含 Round 6–9 的树 `6211aa3`，合并时 head 为 `8e954ae`）。PR #24 合并后，Round 10 的改动已从 main 重放到 [Draft PR #31](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/31)：代码/测试提交 `4c55b02` → 初始 docs 提交 `e21b93f`（本次状态更正随后的 docs 提交）。Round 8 的 #29/#30 复核阻塞项修复在 `8a0a2f2`，含 [时延更正报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md)。

## 逐票交付

| 票 | 模块与入口 | 测试 | 当前状态 |
|---|---|---:|---|
| #6 | [R2-BASELINE.md](R2-BASELINE.md)、[test_r2_baseline.py](../tests/test_r2_baseline.py) | 9 | 已由 PR #22 合入；干净 worktree 539 passed / 22 skipped。 |
| #7 | [plan_contract.py](../app/plan_contract.py)、[plan_adapter.py](../app/plan_adapter.py) | 66 | `HEARTQA_PLAN_CONTRACT=shadow` 才在 trace 写对齐报告；默认/其它值不调用。未做 enforce，未做 R2 全量配对回退；属性级排除与整实体排除分开记录；混合句仍对真正被排除的整实体目标报错。 |
| #8 | [qualification.py](../app/qualification.py)、[qualification_adapter.py](../app/qualification_adapter.py)、[qualification_replay.py](../benchmarks/qualification_replay.py)、[公开合成配对回放报告](../benchmarks/results/qualification-replay-public-20261218/report.md) | 78 | `HEARTQA_EVIDENCE_QUALIFY=shadow` 只写 trace，不改变 ranked/proof/eligible；Round 11 新增只读固定计划离线回放（11 题/14 候选，合成开发证据）；仍未做 on/enforce 或 R2 真实计划回放。 |
| #9 | [model_budget.py](../app/model_budget.py) 与 gateway/API 接线 | 34 | `HEARTQA_MODEL_LEDGER=1` 时才启用：post 与 API 流式生成共用 ledger，compare 共享预算，无 `[DONE]` 记 no_receipt 并停止，Lingshu 缺密钥记 refusal。Round 7 `50d4619` 新增 4 条流式异常账本回归：402 停/恢复、429 Retry-After 冷却、ConnectTimeout 重试安全、ReadTimeout 无回执停止。仍未覆盖所有 provider、索引和逐 token deadline。 |
| #10 | [jev_calibration.py](../benchmarks/jev_calibration.py)、[jev_calibration_e2.py](../benchmarks/jev_calibration_e2.py) | 56 | 用 74 条 E2 开发错题做了可复现的事后校准；`evidence_class=development_post_hoc`，不是留出。默认 0.80 未改，切换门禁返回 blocked。 |
| #11 | [subquestion_review.py](../app/subquestion_review.py) 与 qa/workflow | 70 | `HEARTQA_SUBQUESTION_REVIEW=shadow` 只写 trace/投影，默认等价；reviewable 来自 #8 shadow；安全终止在读取知识库前跳过 shadow。未做 on 门控替换与模型复核。 |
| #12 | [multihop_ablation.py](../benchmarks/multihop_ablation.py)、[multihop_runner.py](../benchmarks/multihop_runner.py)、[snapshot_graph.py](../benchmarks/snapshot_graph.py)、[recall_ledger.py](../app/recall_ledger.py) | 68 | Round 6 `ab3b9d9` 在 25 条 v3 链题、budget=4 上跑出四臂记录（status=offline_only）：BM25 0/25、本地快照图谱 0/25、SAG2 1/25、SAG2 补查 25/25 严格通过；图谱候选召回 26/84、首跳覆盖 25/25、第二跳 1/25。图谱臂由 SnapshotGraph 用同一冻结 Article 行复算 retrieve，显式 `backend=local_snapshot`、`live_neo4j=false`，默认 auto 缺 Neo4j 仍 graph=unverified；不是真实 Neo4j 验证或新冻结题集。Round 4 `16eb6bc` 修了 Trial 召回账本顺序与 app→benchmark 反向依赖；Round 5 `81f668d` 补了 fusion 输入、贡献 ids、overlap 与实际返回顺序。 Round 8 `8a0a2f2` 修了 #29 的图异常边界并补 22 条回归；同时更正 #30 时延：旧秒值被当毫秒的 0.03–0.13 ms 等时延列作废，不能乘 1000，逐题非时延字段不变。 |
| #13 | [source_contract.py](../app/source_contract.py) 与 admin API | 13 | 新增管理员 preflight/register/review/import、rollback、availability 入口，并堵住 jobs import 绕过；默认 opt-in 不变，无新语料、UI、全局加强开关或真实 Neo4j 验证。 |
| #14 | [architecture_ablation.py](../benchmarks/architecture_ablation.py)、[公开合成夹具](../benchmarks/fixtures/architecture_ablation/public_fixture.json)、[Round 9 验收报告](../benchmarks/results/architecture-ablation-public-20261218/report.md)、[独立留出协议（草案）](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md) | 48 | Round 9 补齐可复算公开合成验收报告（四臂、分组、精确 McNemar、P50/P95、网关/费用缺失、上线建议）并刷新 #6–#13 delivery summary；Round 10 加已提交报告复算回归与独立留出预注册草案；Round 12 新增机器可读留出预注册校验与 fail-closed evidence_class 门（布尔字段单独不再能给 holdout 标签）；仍仅公开合成 12 题开发集，无实际登记对象或独立留出。 |

## 本轮验证（2026-12-18）

```powershell
& .\.venv\Scripts\python.exe -m pytest -q
# 911 passed, 25 skipped in 89.58s（无临时输入）
$env:HEARTQA_MODEL_LEDGER='1'; & .\.venv\Scripts\python.exe -m pytest -q
# 913 passed, 23 skipped in 108.56s（带 4 份临时本机输入）
```

Round 6 #12 本地 SnapshotGraph 四臂（`ab3b9d9`）后，14 个架构升级测试文件共收集 **384** 条（Round 5 的 378 加本轮 6 条快照图谱回归）。无临时输入的全量为 **911 passed, 25 skipped**（89.58s）；恢复 v3 题集/manifest、old19-recheck 和归档 DB 四份临时本机输入后默认 **913 passed, 23 skipped**（108.08s），`HEARTQA_MODEL_LEDGER=1` 同条件 **913 passed, 23 skipped**（108.56s），四份输入跑后已删。skip 均为条件项，未设置云密钥，无远端 CI 结果。上一轮 906 passed / 24 skipped 是 378 条集合加 3 份临时输入的结果，不能直接与本轮相减。详见 [Round 6 本地快照图谱四臂报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph/report.md)。

复核修复（`7fc4c93`）后的 319 条三开关全 shadow 复测：`visible_mismatch=[]`；`plan_contract` error 1→0；`subquestion_review` 的 7 条安全终止改为 `skipped`（无 `projected_status`），projected insufficient 97→90。混合排除严格性修正（`0ebc70a`）后再次重跑，聚合计数和 319 条 `plan_contract` trace 均未变；新增的混合句回归守住真正被排除的整实体。详见 [最新独立审查复核复测](../benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/review-retest-20261218.md)。

Round 4 #12 补修（`16eb6bc`）：`app.recall.collect` 在 `trial.search()` 后先复制 `trial.channels` 和 `reranked`，再构建 `recall_ledger`；纯 helper 移到 [app/recall_ledger.py](../app/recall_ledger.py) 并由 benchmark 重导出，`app.recall` 不再 import benchmarks。公开夹具 C01 的 `Trial("bm25")` 修复前 `retrieved_by` 有 bm25=4、fusion=4 而 ledger 只有 `final:0`，修复后为 `lexical:4 → final:4`。新增 #12 回归 1 条；`test_multihop_ablation.py` 37 条、`test_retrieval100.py` 18 passed，默认/ledger 全量均 903 passed / 24 skipped。16:30 v3 复测保持 retrieval100 100/100、old19 18/19、v3 BM25 60/100、SAG2 85/100，见 [Round 4 v3 复测](../benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md)。

Round 5 #12 fusion 补修（`81f668d`）：`trace["fusion"]` 现在同时记录有界 `ids`、输入 `inputs`、每个候选的 `contributors`、逐通道 `contributor_ids` 与 `overlap`；Trial channels 的 bm25 映射为 lexical，并保留实际 graph/vector 输入。ledger 的 fusion 条目由此有完整 ids，`trace["final_candidates"]` 记录过滤后的返回顺序并优先用于 final 条目；Trial 的 `retrieved_by["fusion"]` 也更新为返回顺序，RRF 原序留在 `trace["fusion"]["ids"]`。公开夹具 C01 的 ledger 从 `lexical:4 → final:4` 变为带 lexical 来源的 fusion 阶段并匹配最终候选；以 `Trial("post")` 反序重排回归确认两套顺序不互换。新增 3 条回归，`test_multihop_ablation.py` 40 条（38 passed / 2 条缺本地私密文件 skip）；`test_retrieval100.py` 18 passed，相关 8 个检索/trace 模块 136 passed / 2 skipped，默认和 ledger 全量均 906 passed / 24 skipped。16:48 v3 复测使用哈希与上轮 lock 相同的归档 DB（live DB 已变），结果仍为 retrieval100 100/100、old19 18/19、v3 BM25 60/100、SAG2 85/100，逐题 outcome 与上轮无差异，见 [Round 5 v3 复测](../benchmarks/results/v3-architecture-20261218-fusion-provenance/report.md)。

Round 6 #12 本地快照图谱臂（`ab3b9d9`）：新增 [snapshot_graph.py](../benchmarks/snapshot_graph.py)，在显式 `graph_backend="snapshot"` 时用同一冻结 Article 行复算 `KnowledgeGraph.retrieve` 的 hops/coverage/paths 排序，runner 的 `environment.graph` 明确标 `backend=local_snapshot`、`live_neo4j=false`。这是 benchmark 本地图谱臂，不是 Neo4j 连接或生产回退；默认 auto 缺 Neo4j 时仍为 graph=unverified。25 条 v3 链题 budget=4：BM25 20/84 候选（0/25 严格通过）、本地快照图谱 26/84（0/25）、SAG2 24/84（1/25）、SAG2 补查 84/84（25/25）；四臂齐全，same_budget=true，degradations=0、paid_api_calls=0、gateway_attempts=0。新增 6 条回归（`test_multihop_ablation.py` 40→46）；见 [Round 6 四臂报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph/report.md)。

Round 7 #9 流式异常覆盖（`50d4619`）：未改生产代码，`test_model_budget.py` 30→34 条，逐项覆盖流式 402 的 stop/显式 resume、429 Retry-After 冷却与到期恢复、ConnectTimeout 重试安全，以及已发送后的 ReadTimeout 按 no_receipt 停止且不自动重试。14 个架构升级测试文件收集 **388** 条（384+4）；无临时输入全量 **915 passed, 25 skipped**（100.78s），`HEARTQA_MODEL_LEDGER=1` 同条件 **915 passed, 25 skipped**（98.31s）。仍没有覆盖所有 provider、embedding/index、逐 token deadline，未切换默认 traffic/语料版本；#9 保持 open。

Round 8 #29/#30 独立复核修复（`8a0a2f2`）：owner 的 PR #24 复核新开 [#29](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/29)（P1）和 [#30](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/30)（P2）。#29：snapshot 与模拟 Neo4j 的 graph 分支只捕获 `app.graph.GraphUnavailable`；非零 `_api_calls`、候选超限、评分异常在各臂一致传播，CLI 非零退出且不写成功回执，不再写成 `unverified`/`paid_api_calls=0`；默认 auto 的 partial/unverified 与正常 snapshot `offline_only` 保留。#30：`elapsed_ms = (perf_counter() - started) * 1000` 只换算一次，`benchmarks.retrieval.score(..., elapsed_ms)` 按 ms 舍入；固定时钟旧 0.12 ms→新 125.0 ms。旧 Round 6 snapshot-graph 报告的 100 个逐题 ms 与 16 个 P50/P95/clean 汇总全部失效（不得乘 1000），其余非时延字段逐题不变；116 个差异全为时延，去除后的规范 JSON SHA-256 相同。仅该旧 bundle 由 `multihop_runner` 产生，其它 v3 报告不受此 runner 时延错误影响。

验证：新增 22 条公开合成回归（snapshot 四臂/模拟 Neo4j 四臂的 API 调用、候选超限、评分异常、CLI 不写回执；固定时钟逐题 125ms、P50/P95、clean 分组；score 不重复缩放），`test_multihop_ablation.py` 68 条；14 个架构升级测试文件收集 **410** 条（388+22）。无临时输入全量 **937 passed, 25 skipped**（98.46s）；带 4 份临时本机输入默认 **939 passed, 23 skipped**（102.01s），`HEARTQA_MODEL_LEDGER=1` 同条件 **939 passed, 23 skipped**（102.28s），跑后已删。时延、逐题对账、前后哈希、故障注入 before/after 见 [Round 8 更正报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md)、[provenance](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/provenance.json) 与 [reconciliation](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/reconciliation.json)。#12/#14/#29/#30 仍保持 open，图谱臂不是真实 Neo4j 验证或新冻结题集。

Round 9 #14 公开合成验收报告与交付摘要刷新（`511fd04`）：补上 #14 工单要的“可复算验收报告”，保存 [report.md](../benchmarks/results/architecture-ablation-public-20261218/report.md)。证据仅为公开合成 12 题开发集（`evidence_class=development`），不是独立留出。四臂 strict_ok：A 7/12、B 10/12、C 9/12、D 12/12；主对照 B−A 新增 4、退步 1，双侧精确 McNemar p=0.375（12 对，complete）；D−A p=0.0625，不作显著或留出结论。分组 1–2 题只作描述。OfflineGateway logical_requests=40、attempts=23、completed=23、reused=17，actual_cost=null（离线合成桩，无真实调用、无账单）。本机测量的 P50/P95：每臂 `score_arm` 360 样本 0.0026–0.0029/0.0031–0.0032 ms，`evaluate_fixture` 20 次 2.8145/2.9058 ms，仅描述性，不作性能结论。另刷新 [deliveries.json](../benchmarks/fixtures/architecture_ablation/deliveries.json) 中过时的 Round 2 摘要（#7/#8/#11 shadow、#9 流式 ledger、#12 快照四臂/#29/#30 修复、#13 管理员 API）；[delivery-summary.json](../benchmarks/results/architecture-ablation-public-20261218/delivery-summary.json) 的 summary_digest 为 `6c9f35b2…`，取代旧 `f33f6ac7…`。报告同时汇总 #6–#13 的交付版本、未验证项、回退开关、剩余风险，并明确不建议默认切换任何新模块。29 条 #14 测试 passed；本轮无临时输入全量默认 **937 passed, 25 skipped**（94.89s）。仍无独立留出，不关闭 #14。

Round 10 #14 复算回归与独立留出预注册草案（code `4c55b02`，docs `e21b93f`）：新增 `test_committed_round9_report_summary_recompute`，读回已提交的 `ablation-report.json`/`delivery-summary.json`/`timings.json`/`provenance.json`，按 fixture 重算并校验 `report_digest` `cdb1bf3d…`、summary_digest `6c9f35b2…`、`p50_ms≤p95_ms≤max_ms` 与样本数 360/20。`test_architecture_ablation.py` 29→30 条，14 个架构升级测试文件收集 **411** 条；无临时输入全量 **938 passed, 25 skipped**（98.14s），未重跑带临时输入全量。另新增 [独立留出预注册协议（草案，未执行）](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md)：独立保管者、八层 n≥96 的建议目标、锁定代码/语料/评分器/预算、B−A 单主要检验、安全泄漏停外调、题面/金标不公开；当前没有冻结留出集或结果，仍不能关闭 #14。

Round 11（code `410f1d3`）状态同步与 #8 固定计划离线资格回放：纠正 PR #24 合并后仍称其为 Draft 的过期文字，并将 Round 10 SHA 从旧分支的 `5caff97` 改为 main 之上重放的 `4c55b02`（docs `e21b93f`）。另新增只读的 [qualification_replay.py](../benchmarks/qualification_replay.py)、[公开合成夹具](../benchmarks/fixtures/qualification_replay/public_fixture.json) 和 [公开合成配对报告](../benchmarks/results/qualification-replay-public-20261218/report.md)：11 题/14 候选，fixed Subquestion+PublishedSnapshot+有序候选+budget 不变，逐题逐段给出 reason/硬性/可复核/精确原文 span；基线→资格判定 strict_ok 3/11→10/11，new_wins 8/regressions 1，段级 new_coverage 2/new_wrong 0/removed_wrong 8/lost_coverage 1。离线 gate 被 `lost_coverage` 阻断（QR-009 同义改写被语义回退），`production_switch_allowed=false`。新增 13 条 `test_qualification_replay.py`；15 个架构升级测试文件收集 **424** 条；无临时输入全量 **951 passed, 25 skipped**（97.80s）。基线标签是 fixture 手写、不能当生产旧路径实测；仍无 on/enforce 或 R2 真实计划配对回放，不能关闭 #8/#14。

Round 12（code `063a7dc`）#14 留出预注册 fail-closed 门：`architecture_ablation.py` 新增 `validate_holdout_registration(registration, fixture=None)` / `holdout_binding_digest(fixture)`。登记对象必须带 schema、protocol_version、frozen/executed 状态、`registered_at≤frozen_at`、`frozen_before_run=true` 与独立保管者证明摘要；绑定八层 `per_stratum`+n、隔离重叠审查、代码/语料/索引/图谱/模型/阈值/顺序/评分器/环境摘要，以及 registration_digest 和 dataset.fixture_digest。`evidence_class` 现在只有两个隔离布尔均为真**且**完整登记验证与 fixture 摘要绑定成功才返回 holdout，任何缺失、过期、自相矛盾或不一致登记一律 fail-closed 为 development 加 limitation。此门只验证字段完整/摘要一致，不能证明保管人诚实，也没有真实登记对象或留出集。`test_architecture_ablation.py` **30→48 passed**（新增/替换 18 条校验门测试：布尔单独不足、完整合成登记→holdout、字段缺失/不绑定、冻结后变更、executed 时间顺序、摘要自校验）；15 个架构测试文件收集 **442** 条；无临时输入全量 **969 passed, 25 skipped**（138.74s）。仍不能关闭 #14。

## 必须保持的未验证项

- #7/#8/#11 只做到 shadow/接口层，没有 enforce 或端到端收益；没有 R2 全量配对回退统计。 Round 11 #8 的 11 题回放仅为合成开发证据，不是 R2 真实计划回放。
- #9 Round 7 已补流式 402/429/ConnectTimeout/ReadTimeout 的逐项回归，但仍未覆盖全部 provider、embedding/index、逐 token deadline，也未切默认 traffic/语料版本。
- #10 的 74 条来自筛选出 A 失败题、促成校准假设的同一开发集，事后候选不能叫独立留出；候选下游 outcomes 与 candidate actual 未实测。
- #12 Round 4 修了 Trial 召回账本顺序与 app→benchmark 反向依赖，Round 5 补了 fusion 贡献 ids 与实际返回顺序；Round 6 用本地 SnapshotGraph 补上了可复算的第四臂，但这是对 retrieve 语义的本地复算，不是真实 Neo4j 验证；仍没有新冻结多跳题集，不能称独立盲测通过。 Round 8 修正旧时延单位错误并修复 #29 异常传播，#29/#30 待复核。
- #13 无新中文专业语料、无全局加强开关、无 UI/provenance HTTP 或真实 Neo4j 回滚验证。
- #14 Round 9 补了公开合成 12 题验收报告，但仍没有独立留出集或真实四臂重跑；报告中的 p 值与分组计数只描述该夹具，不能外推上线。 Round 10 的独立留出协议目前只是未执行草案，不是留出证据；Round 12 只加机器可读校验/fail-closed 门，没有真实登记、冻结题集或留出结果。
- 13:48 的 v3 离线复跑是 shadow 接入前记录；15:23（接线后）、15:42（复核修复 `7fc4c93` 后，默认开关未设）、16:05（混合排除严格性修正 `0ebc70a` 后）、16:30（#12 召回账本修正 `16eb6bc` 后）、16:48（#12 fusion 贡献 ids 修正 `81f668d` 后）各重跑一次，通过数、召回、精确率与错答一致，见 [Round 5 v3 复测](../benchmarks/results/v3-architecture-20261218-fusion-provenance/report.md)、[Round 4 v3 复测](../benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md)、[混合排除后复测](../benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/report.md) 与 [上一轮复测](../benchmarks/results/v3-architecture-20261218-shadow-fix/report.md)。这仍是历史开发集回归，没有公开 CI 结果。

## 回退开关

- #7：`HEARTQA_PLAN_CONTRACT=shadow` 才启用，未设即走原路径；没有 enforce。
- #8：`HEARTQA_EVIDENCE_QUALIFY=shadow` 才写 trace，未设/legacy 完全走原路径。
- #9：不设 `HEARTQA_MODEL_LEDGER` 时旧路径不变；`HEARTQA_MODEL_MAX_ATTEMPTS`、`HEARTQA_MODEL_DEADLINE_MS`、`HEARTQA_MODEL_TRAFFIC` 可配置。
- #10：默认 0.80 未改；`switch_decision()` 无独立留出/完整 outcomes 时返回 blocked。
- #11：`HEARTQA_SUBQUESTION_REVIEW=shadow` 才写 trace；未设/其它值不调用。
- #13：无契约旧来源按原逻辑；`publication.rollback()` 可回退，availability 显式报 partial/stale。
- #14：独立 benchmark 工具，不在默认路径导入；#12 需要显式调用 runner。
