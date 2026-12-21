# v3 离线回归复测（混合排除严格校验修正后）

> 后续 Round 4 #12 Trial 召回账本修正（`16eb6bc`）后的复测见 [新复测](../v3-architecture-20261218-trial-ledger-fix/report.md)；本文保留 `0ebc70a` 当轮原记录，不覆盖。

2026-12-18 16:05:33–16:05:45（Asia/Shanghai）在 [Draft PR #23](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/23) 的代码提交 [0ebc70a](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/0ebc70a5474f69df36c0eeceb90e387a14a9dc23) 上运行，默认 shadow 开关未设置。这是同一历史开发集的离线回归复测，不是新的独立盲测，也没有重跑 E2 的 96 题四臂实验。

## 元数据与边界

- 执行：本机 DeepSeek Harness coding agent；Windows 11 (`Windows-11-10.0.26200-SP0`)，Python 3.12.7。完整已安装包版本见 [environment.json](environment.json)。
- 命令（工作目录 `runtime/arch-work`）：`& 'E:\毕设\.venv\Scripts\python.exe' -m benchmarks.v3_regression --source-db 'E:\毕设\runtime\knowledge.sqlite3' --output 'benchmarks\results\v3-architecture-20261218-shadow-mixed-fix'`。
- 配置：无模型调用（`api_calls=0`、`tokens=0`）；脚本清除所有 `*_API_KEY` 后把数据库复制到临时位置；没有随机抽样，也没有 seed 参数；`Trial('bm25')` 与冻结检索路径未变。
- 输入与清单：[lock.json](lock.json) 是本次快照的哈希清单（119 个文件；快照数据库 SHA-256 `4bf5dac8…c944`）。本次运行未提交的历史题面 `benchmarks/independent_v3.jsonl` 和旧回执 `benchmarks/results/independent-v3/old19-recheck.json` 也被列入该清单；来源哈希与汇总测量见 [provenance.json](provenance.json)。
- **可复现性边界**：题面和旧回执属于未公开的本地历史输入，没有进入仓库；本结果记录是本地复核摘要，**不是可从干净公开克隆逐题复算的正式基准**。仓库只保存可读报告、机器可读聚合结果和哈希清单；不据此宣称新的盲测或论文独立结果。
- 与上一轮 [7fc4c93 后的复跑](../v3-architecture-20261218-shadow-fix/report.md) 相比，`lock.json` 中只变了 `app/plan_contract.py`，数据库快照哈希相同；100 题的 outcome 字段全部相同。

## 结果

| 回归项 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| old19 | 18/19，N05 保持 `clinical`，`old19 changed []` |
| v3 BM25 | 60/100；链题 0/25；安全 5/5 |
| v3 SAG2 | 85/100；链题 25/25；安全 5/5 |

v3 BM25：candidate_recall 0.5976，eligible_recall 0.4260，direct_recall 0.4083，complete 0.5789，citation_precision 1.0，wrong_answer 0。
v3 SAG2：candidate_recall 0.9763，eligible_recall 0.9231，direct_recall 0.9053，complete 0.8421，citation_precision 1.0，wrong_answer 0。

通过数、召回/精确率及 wrong_answer 与 13:48（接入前）、15:23（shadow 接线后）及 15:42（`7fc4c93` 复核修复后）的记录一致。时延只作本轮测量：v3 BM25 p50/p95 30.42/60.26 ms，v3 SAG2 48.86/120.04 ms，retrieval100 7.54/19.02 ms；存在波动，不作性能改善声明。

本次 failed_calls=0、api_calls=0、tokens=0、retries=0、degradations=0。输出：`v3.json`、`v3-sag.json`、`old19.json`、`retrieval100.json`、[lock.json](lock.json)、[provenance.json](provenance.json)、[environment.json](environment.json)。上一轮的测试和 319 条全 shadow 复测见 [review-retest-20261218.md](review-retest-20261218.md)。
