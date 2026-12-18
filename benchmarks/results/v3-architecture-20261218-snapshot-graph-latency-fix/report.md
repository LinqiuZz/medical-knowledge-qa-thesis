# #12 本地 SnapshotGraph 四臂时延更正（#29/#30 独立复核修复）

> 更正 [Round 6 本地快照图谱四臂报告](../v3-architecture-20261218-snapshot-graph/report.md) 的时延列。Round 6 的候选命中、路径、严格通过等非时延结果逐题不变；它报告的每条 `ms`、P50/P95 与 clean 分组时延字段均已失效，**旧值已按秒四舍五入，不能乘以 1000 当成毫秒**。本目录是在同一冻结输入上的新运行，是有效时延证据。

2026-12-18 17:55:00–17:55:08（Asia/Shanghai）在提交 [8a0a2f2](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/8a0a2f244991679e351e00348c0eabd6cdbb846a) 上，以 `--graph-backend snapshot`、budget=4 重跑同一份 25 条 v3 链题。suite、快照和归档 DB 的 SHA-256 与 [Round 6 provenance](../v3-architecture-20261218-snapshot-graph/provenance.json) 相同（suite `4f10f074…9ff64`，DB `4bf5dac8…c944`）。这是历史开发集的本地复核，不是新冻结题集、独立盲测或真实 Neo4j 验证。

## 复核问题与修复（#29、#30）

- [#29](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/29)：图谱分支原先用宽泛 `except Exception` 把 graph unavailable、付费 API 调用、候选超限和评分异常都吞成 `unverified`，并把非零调用写成 `paid_api_calls=0`。现在 snapshot 和模拟 Neo4j 的 graph 分支都只捕获 `app.graph.GraphUnavailable`；`paid_api_calls`、候选预算/覆盖约束、`score()` 的异常都会向 CLI 传播，CLI 非零退出且不写成功回执。评分异常带题号/臂名/原因重新抛出。默认 auto 缺 Neo4j 的 unverified 和正常 snapshot 四臂 `offline_only` 的边界保持不变。
- [#30](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/30)：`elapsed = perf_counter() - started` 的秒值此前直接传给按毫秒舍入的 `score(..., elapsed)`，如 0.12 秒被写到 `ms=0.12`。现在只转换一次为 `elapsed_ms = (perf_counter() - started) * 1000`，`benchmarks.retrieval.score(..., elapsed_ms)` 按毫秒舍入；其它入口本来已在传入前乘 1000，没有重复换算。
- 本次改动是 [benchmarks/multihop_runner.py](../../multihop_runner.py)、[benchmarks/retrieval.py](../../retrieval.py) 和 [tests/test_multihop_ablation.py](../../../tests/test_multihop_ablation.py) 的回归，没有改默认检索/生产路径。

## 更正后的逐臂结果

| 臂 | n | 候选命中/84 | 候选召回 | 完整路径 | 严格通过 | P50 / P95 ms | clean P50 / P95 ms | 降级 | 上游目标错误 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| BM25 | 25 | 20 | 0.2381 | 0/25 | 0/25 | 36.46 / 42.77 | 36.46 / 42.77 | 0 | 0 |
| 图谱（本地快照） | 25 | 26 | 0.3095 | 0/25 | 0/25 | 38.41 / 44.27 | 38.41 / 44.27 | 0 | 0 |
| SAG2 | 25 | 24 | 0.2857 | 1/25 | 1/25 | 54.72 / 120.06 | 54.72 / 120.06 | 0 | 0 |
| SAG2 补查 | 25 | 84 | 1.0000 | 25/25 | 25/25 | 60.96 / 141.02 | 60.96 / 141.02 | 0 | 0 |

图谱臂候选 26/84，**比 BM25 的 20/84 多 6 个、比 SAG2 的 24/84 多 2 个**（Round 6 正文写成“高 2 个”是把两种比较混写了）。图谱首跳覆盖 25/25、第二跳 1/25，完整路径/严格通过均 0/25，仍只能说明局部候选召回。`status=offline_only`、`missing_arms=[]`、`same_budget=true`、`missing_budget_rows=0`，四臂各 25 行、`degradations=0`、`upstream_target_errors=0`、`paid_api_calls=0`、`gateway_attempts=0`。四条臂各有 25 个 clean 行，clean P50/P95 与全量相同。时延是单次本地计时（四臂范围分别 33.25–151.34 / 32.95–47.73 / 34.58–139.85 / 42.55–169.29 ms），不据此作性能改善结论。

## 新旧对账：只改了时延字段

- Round 6 旧 artifact 是 [v3-four-arm.json](../v3-architecture-20261218-snapshot-graph/v3-four-arm.json)，744,936 字节，SHA-256 `710753752f075bc583fae5080eb554650c9eef45d08a0580cc935f1af51ae8e9`。
- 本次 [v3-four-arm.json](v3-four-arm.json) 是 745,059 字节，SHA-256 `441c450c1e5081c180d826f0897db6a905a339b69463cd299be1ca1cb084c882`。
- 深比较 100 条逐题记录及汇总：共 116 个差异字段，全部是时延（100 个逐题 `records.*[].ms` + 4 臂 × `p50_ms`/`p95_ms`/`clean_p50_ms`/`clean_p95_ms` 共 16 个）。去掉所有 `ms` 字段并递归排序键后，新旧规范 JSON 逐字节相同，SHA-256 同为 `0b3da3035238ea3841f4120607fca46b81fb22d5f2c459f223a0c9a359d241ec`；非时延差异为 0。机器可读对账见 [reconciliation.json](reconciliation.json)。
- 受影响历史范围：检索仓库内的 `v3-four-arm` 和 runner 调用后，只有这个 Round 6 `v3-architecture-20261218-snapshot-graph` bundle 由 `benchmarks.multihop_runner` 产生；其它已提交 v3 报告来自别的评分入口，未使用此 runner 的时延。该 bundle 的旧时延不得引用；其非时延数字按上面的对账仍然有效。旧值 0.03–0.13 是舍入后的秒，不是可换算的毫秒（例如 BM25 P50 从 0.03 改为 36.46，而不是 30）。旧报告已加失时延声明并链接本页。

## #29 故障注入前后

同一归档 DB 的 T01，mock `_api_calls` 返回 1（不产生真实 API 调用）；旧提交 `d5b0cc9` 的结果来自隔离 worktree，新提交 `8a0a2f2` 重跑，原始输出见 [fault-injection-after-review.json](fault-injection-after-review.json)。

- 旧：BM25 抛 `RuntimeError: paid retrieval API call observed for T01 bm25: 1`；graph 返回 `status=unverified`、`paid_api_calls=0`，graph 被写成 `unverified`（原因含 `RuntimeError: paid retrieval API call observed for T01 graph: 1`）。
- 新：BM25 和 graph 都抛 `RuntimeError: paid retrieval API call observed for T01 bm25/graph: 1`。旧 graph 将评分异常吞成 `unverified`；新 graph 抛 `RuntimeError: scoring failed for T01 graph: RuntimeError: synthetic scoring failure`。
- 固定时钟（`perf_counter` 返回 0 和 0.125 秒）旧 graph 写 `ms=0.12`，新写 `ms=125.0`。新增的 22 条公开合成回归在 snapshot 四臂和模拟 Neo4j 四臂上覆盖非零 API 调用、候选超限、评分异常、CLI 不写成功回执；保留正常 snapshot 四臂 `offline_only`、默认 auto 缺 Neo4j 的 partial/unverified、显式 `GraphUnavailable` 仍 unverified。

## 验证

- `tests/test_multihop_ablation.py`（恢复 4 份临时本机输入）**68 passed**；不带私有输入为 66 passed / 2 skipped。
- 14 个架构升级测试文件收集 **410** 条（Round 7 的 388 + 本轮 22 条回归）。不带私有输入的默认全量：**937 passed, 25 skipped**（98.46s）。带 4 份临时本机输入时默认 **939 passed, 23 skipped**（102.01s），`HEARTQA_MODEL_LEDGER=1` 同样 **939 passed, 23 skipped**（102.28s）；临时输入跑后已删。
- 测试日志为本机 `runtime/` 文件，未提交；公开回归使用合成夹具，可随仓库复算。全量测试没有云端密钥，无远端 CI。

## 复现与边界

```powershell
python -m benchmarks.multihop_runner --source-db E:/毕设/runtime/backups/knowledge-20261216T015547Z-a01e1e9e.sqlite3 --graph-backend snapshot --output E:/毕设/runtime/round8-four-arm-snapshot.json
```

完整输入/环境/校验见 [provenance.json](provenance.json)、[lock.json](lock.json)（121 个源/benchmark 文件）、[environment.json](environment.json)、[reconciliation.json](reconciliation.json)。lock 相对 Round 6 只改 `benchmarks/multihop_runner.py` 与 `benchmarks/retrieval.py`。带 `graph_backend=snapshot` 的图谱臂是同一冻结 Article 行的本地 SnapshotGraph 复算，不是真实 Neo4j 等价性验证，也未新增冻结多跳题集；#12、#14、#29、#30 保持 open 待维护者验收。
