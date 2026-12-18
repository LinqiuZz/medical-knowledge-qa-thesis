# v3 离线回归复测（#12 Trial 召回账本修正后）

> 后续 Round 5 的 #12 fusion 贡献 ids 与最终顺序修正（`81f668d`）复测见 [Round 5 v3 复测](../v3-architecture-20261218-fusion-provenance/report.md)；本文保留 `16eb6bc` 当轮原记录，未重写历史。

2026-12-18 16:30:32–16:30:44（Asia/Shanghai）在 Draft PR #23 的代码提交 [16eb6bc](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/16eb6bca12c5273f58cc2560bf69e4b5caab872b) 上运行，默认 shadow 开关未设置。这是对同一历史开发集的离线复测，不是新的独立盲测，也没有重跑 E2 的 96 题四臂实验。

## 本轮改动

`app.recall.collect` 的 Trial 分支原先在 `trial.search()` 后立即构建 `recall_ledger`，调用方直到 `collect` 返回后才把 `trial.channels` 写入 `trace.retrieved_by`。公开夹具 C01 的 `Trial("bm25")` 当时 `retrieved_by` 已有 bm25=4、fusion=4，但 ledger 只有一条 `final: 0`。现在 Trial 分支在 `trial.search()` 后、构建 ledger 前复制 channels 和 reranked；同一题 ledger 变为 `lexical: 4 → final: 4`。

同时把纯函数 `build_recall_ledger` 及相关常量移到 [app/recall_ledger.py](../../../app/recall_ledger.py)，benchmarks/multihop_ablation.py 重新导出同名对象。`app.recall` 不再 import benchmarks，移除了反向依赖；默认非 Trial 路径的候选、顺序、分数和阈值未改。

## 结果

| 回归项 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| old19 | 18/19，N05 保持 `clinical`，`old19 changed []` |
| v3 BM25 | 60/100；链题 0/25；安全 5/5 |
| v3 SAG2 | 85/100；链题 25/25；安全 5/5 |

v3 BM25：candidate_recall 0.5976，eligible_recall 0.4260，direct_recall 0.4083，complete 0.5789，citation_precision 1.0，wrong_answer 0。
v3 SAG2：candidate_recall 0.9763，eligible_recall 0.9231，direct_recall 0.9053，complete 0.8421，citation_precision 1.0，wrong_answer 0。

通过数、召回/精确率及 wrong_answer 与 [混合排除修正后复测](../v3-architecture-20261218-shadow-mixed-fix/report.md) 一致。这次运行 failed_calls=0、api_calls=0、tokens=0、retries=0、degradations=0。时延只作单次测量：v3 BM25 p50/p95 33.96/64.47 ms，v3 SAG2 52.95/125.47 ms，retrieval100 9.44/20.94 ms；存在波动，不作性能改善声明。

`lock.json` 当前含 120 个文件（上一轮 119）；相对上一轮只变 `app/recall.py`、新增 `app/recall_ledger.py`、`benchmarks/multihop_ablation.py`，数据库快照 SHA-256 同为 `4bf5dac8…c944`。完整边界与输入哈希见 [provenance.json](provenance.json)，环境见 [environment.json](environment.json)。

题面与 old19 旧回执仍属于未公开的本地历史输入，没有进入仓库；该结果是本地复核摘要，不是可从干净公开克隆逐题复算的正式公开基准。
