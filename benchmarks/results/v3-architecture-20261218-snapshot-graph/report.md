# #12 多跳召回四臂复盘（本地 SnapshotGraph，2026-12-18）

> **时延列已失效（2026-12-18 复核，#30）**：本报告由旧 `multihop_runner` 产生的 100 个逐题 `ms` 和四臂 P50/P95/clean 共 16 个时延汇总都不可用；旧值是已舍入的秒，**不得乘以 1000**。非时延字段经逐题对账不变。更正后的同一冻结输入复跑、完整对账与 116 个差异字段见 [时延更正报告](../v3-architecture-20261218-snapshot-graph-latency-fix/report.md)；#29 的异常传播修复也在该提交中。旧时延数字保存在原 artifact 中，仅留作失效证据，不再作为时延结果。

2026-12-18 17:17:25–17:17:32（Asia/Shanghai）在 Draft PR #23 的代码提交 [ab3b9d9](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/ab3b9d967e577807fcdd6266d812fedfab525598) 上，用 `--graph-backend snapshot` 在统一候选预算 4、25 条 v3 链题上实跑四臂。输入沿用 Round 5 lock 所固定的 v3 题集与归档快照：suite SHA-256 `4f10f074…9ff64`，snapshot 摘要 `4a060d2b…05f8f`，SQLite SHA-256 `4bf5dac8…c944`。这是同一历史开发集的本地复盘，不是新冻结题集或独立盲测。

## 本轮改动

- 新增 [benchmarks/snapshot_graph.py](../../snapshot_graph.py)：仅用 `store.snapshot` 返回的冻结 Article 行，重建当前 [KnowledgeGraph.retrieve](../../../app/graph.py) 的读语义（按 anchor 直达段落为 hops 0；经一条事实到达另一实体的提及段落为 hops 1；coverage 按不同 anchor 计、primaryMatch/sortKey/id 排序、limit、revision 校验；自环被排除、路径去重）。只用于 benchmark，不是生产路径，也不是 Neo4j 的等价性验证。
- [benchmarks/multihop_runner.py](../../multihop_runner.py) 新增显式 `graph_backend="snapshot"`（CLI 为 `--graph-backend snapshot`）；默认 `auto` 在缺 Neo4j 时仍输出 graph=unverified 的 partial，不悄悄走新路径。成功时 `environment.graph` 明确写 `backend=local_snapshot`、`live_neo4j=false` 和投影统计。
- [tests/test_multihop_ablation.py](../../../tests/test_multihop_ablation.py) 新增 6 条：直达/一跳路径、逆向关系与重复路径/自环、排序与 limit、revision 过滤与 fail-closed、公开夹具 Recall 的 sag 路径、未知 backend 拒绝。

## 结果

| 臂 | 候选命中/金标 | 候选召回 | 完整路径 | 严格通过 | P50/P95 ms（已失效） | 降级 | 上游目标错误 |
|---|---:|---:|---:|---:|---:|---:|---:|
| BM25 | 20/84 | 0.2381 | 0/25 | 0/25 | 失效（见更正） | 0 | 0 |
| 图谱（本地快照） | 26/84 | 0.3095 | 0/25 | 0/25 | 失效（见更正） | 0 | 0 |
| SAG2 | 24/84 | 0.2857 | 1/25 | 1/25 | 失效（见更正） | 0 | 0 |
| SAG2 补查 | 84/84 | 1.0000 | 25/25 | 25/25 | 失效（见更正） | 0 | 0 |

报告 `status=offline_only`、`missing_arms=[]`、`same_budget=true`、`missing_budget_rows=0`；4 臂各 25 行，全部 `degradations=0`、`upstream_target_errors=0`。graph 的 25 条 trace 都是 `selected=sag`、`fallback=null`，无降级 ledger。逐跳覆盖率（第 1/2/3 跳，第三跳分母为 10 条三跳题）：BM25 `0.60/0.04/0`；图谱 `1.00/0.04/0`；SAG2 `0.60/0.12/0`；SAG2 补查 `1`。

图谱臂候选 26/84，比 BM25 的 20/84 多 6 个、比 SAG2 的 24/84 多 2 个（26 对 20/24），首跳覆盖 25/25，但第二跳仅 1/25、完整路径与严格通过均为 0/25；因此只能说明这张表的局部召回，不足以宣称整题收益。BM25 0/25、SAG2 1/25、SAG2 补查 25/25 的严格通过与上一轮记录一致。时延列已作废（见页首更正声明和链接的更正报告）。`paid_api_calls=0`、`gateway_attempts=0`。

## 验证

- 14 个架构升级测试文件收集 **384** 条（Round 5 的 378 + 本轮 6 条）；`test_multihop_ablation.py` 46 条，无本机输入时 44 passed / 2 skipped，恢复输入后 46 条通过。
- 全量（无临时输入）**911 passed, 25 skipped**（89.58s）。恢复 4 份临时本机输入（v3 题集、manifest、old19-recheck、归档 DB）后默认 **913 passed, 23 skipped**（108.08s）；`HEARTQA_MODEL_LEDGER=1` 同条件 **913 passed, 23 skipped**（108.56s）。临时输入已删除。默认 auto 的 graph=unverified 合同回归在这组全量中仍通过。
- 本轮 `graph` 是本地快照复算，并非连接真实 Neo4j；真实 Neo4j 部署路径本轮未验证。仍未新增冻结多跳题集，也未关闭 #12 或 #14。

## 复现与边界

```powershell
python -m benchmarks.multihop_runner --source-db E:/毕设/runtime/backups/knowledge-20261216T015547Z-a01e1e9e.sqlite3 --graph-backend snapshot --output E:/毕设/runtime/round6-four-arm-snapshot.json
```

运行输出逐字节复制为 [v3-four-arm.json](v3-four-arm.json)（744,936 字节，SHA-256 `710753752f075bc583fae5080eb554650c9eef45d08a0580cc935f1af51ae8e9`）；完整口径见 [provenance.json](provenance.json)、[lock.json](lock.json)、[environment.json](environment.json)。锁覆盖 121 个源/benchmark 文件；相对 Round 5 仅 `benchmarks/multihop_runner.py` 改变并新增 `benchmarks/snapshot_graph.py`。

当前 live DB 的 SHA-256 已变为 `ff172f7c…c8cd`，所以没有用它冒充上一轮对照；使用的是与 Round 4/5 lock 相同的归档快照 `4bf5dac8…c944`。v3 私有题面与金标仅在运行期临时复制，未提交；这是可从本机复算的开发集证据，不是干净公开克隆可逐题复跑的正式 benchmark。
