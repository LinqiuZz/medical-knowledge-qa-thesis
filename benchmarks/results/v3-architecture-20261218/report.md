# v3 离线回归复跑（架构升级后）

2026-12-18 13:48，运行：

```powershell
& .\.venv\Scripts\python.exe -m benchmarks.v3_regression --source-db runtime\knowledge.sqlite3 --output benchmarks\results\v3-architecture-20261218
```

进程 exit 0。脚本把 runtime 数据库复制到临时目录、清掉所有 `*_API_KEY`，并确认复跑前后输入摘要一致；没有模型调用。

| 回归项 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| old19 | 18/19，N05 保持 `clinical`，`old19 changed []` |
| v3 BM25 | 60/100；链题 0/25；安全 5/5 |
| v3 SAG2 | 85/100；链题 25/25；安全 5/5 |

v3 BM25：candidate_recall 0.5976，eligible_recall 0.4260，direct_recall 0.4083，complete 0.5789，citation_precision 1.0，wrong_answer 0。
v3 SAG2：candidate_recall 0.9763，eligible_recall 0.9231，direct_recall 0.9053，complete 0.8421，citation_precision 1.0，wrong_answer 0。

两次均 failed_calls=0、api_calls=0、tokens=0、retries=0、degradations=0。输出是历史开发集的离线回归，不是新的独立盲测；没有重跑 E2 的 96 题四臂实验。

输出：`v3.json`、`v3-sag.json`、`old19.json`、`retrieval100.json`、`lock.json`（本目录）。
