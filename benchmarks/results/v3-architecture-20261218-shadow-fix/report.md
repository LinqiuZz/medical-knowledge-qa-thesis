# v3 离线回归复跑（PR #23 复核修复后）

2026-12-18 15:42（Asia/Shanghai），在 Draft PR #23 的复核修复 `7fc4c93` 工作树、默认 shadow 开关均未设置时运行：

> 后续混合排除严格性修正（`0ebc70a`）的复测与完整元数据见 [新复测](../v3-architecture-20261218-shadow-mixed-fix/report.md)；本文保留 `7fc4c93` 当轮原记录，不覆盖。

```powershell
& .\.venv\Scripts\python.exe -m benchmarks.v3_regression --source-db runtime\knowledge.sqlite3 --output benchmarks\results\v3-architecture-20261218-shadow-fix
```

实际从 `runtime/arch-work` 调用主工作树的 `.venv`，`--source-db` 指向主工作树的只读 `runtime/knowledge.sqlite3`；运行所需的未提交历史输入未包含在提交中。进程 exit 0。脚本把数据库备份到临时目录、清掉所有 `*_API_KEY`，并在复跑前后核对输入摘要；没有模型调用。

| 回归项 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| old19 | 18/19，N05 保持 `clinical`，`old19 changed []` |
| v3 BM25 | 60/100；链题 0/25；安全 5/5 |
| v3 SAG2 | 85/100；链题 25/25；安全 5/5 |

v3 BM25：candidate_recall 0.5976，eligible_recall 0.4260，direct_recall 0.4083，complete 0.5789，citation_precision 1.0，wrong_answer 0。
v3 SAG2：candidate_recall 0.9763，eligible_recall 0.9231，direct_recall 0.9053，complete 0.8421，citation_precision 1.0，wrong_answer 0。

通过数、召回/精确率及 wrong_answer 与 13:48 的接入前记录、15:23 的 shadow 接线后记录一致；时延是单次运行值（v3 BM25 p50/p95 36.08/75.02 ms，v3 SAG2 53.44/128.83 ms，retrieval100 8.83/22.04 ms），存在波动，不作性能改善声明。

本次 failed_calls=0、api_calls=0、tokens=0、retries=0、degradations=0。这是历史开发集的离线回归，不是新的独立盲测；没有重跑 E2 的 96 题四臂实验。

输出：`v3.json`、`v3-sag.json`、`old19.json`、`retrieval100.json`、`lock.json`（本目录）。
