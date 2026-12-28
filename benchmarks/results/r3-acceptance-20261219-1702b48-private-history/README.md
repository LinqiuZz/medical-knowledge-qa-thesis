# #25 R3 最终集成候选验收（1702b48，含私有历史回放）

2026-12-19 19:42 UTC（2026-12-20 03:42 +08:00），在干净 Windows 检出上对同一受测提交执行完整验收。
基线为 [`80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901)，
受测提交为 [`1702b48`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/1702b484d8a30d16b1d9c91d70f9e09f023a9091)。
本目录与公开离线回执 [`r3-acceptance-20261219-1702b48`](../r3-acceptance-20261219-1702b48/README.md) 分开存放，
避免把私有历史回放混入公开离线口径。

**404/404 项检查通过，失败 0 项（`result=PASS`，`failed_checks=[]`）。**
公开离线的 368 项全部包含在内，另加 36 项私有历史回放检查。

## worktree_clean 与受测提交

- 回执中 `freeze.execution_head=candidate_sha=1702b484d8a30d16b1d9c91d70f9e09f023a9091`，
  `baseline_sha=80c3faf…`，`branch=r3-fix-51`，`worktree_clean=true`，`post_candidate_files=[]`，
  `post_candidate_acceptance_only=true`，`diff_check_exit=0`。回放前后未改 tracked 文件，临时数据库与明文只在系统临时目录。
- 回执/证据提交是 `1702b48` 的子提交，只含证据与文档，不能记录自己的 SHA；受测代码状态仍是 `1702b48`，复跑时先检出该提交的干净树。
- 运行命令（仓库根目录，受控 runtime 根仅在授权本机只读使用）：

```powershell
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
python -m benchmarks.r3_acceptance --runtime-root <受控 runtime 根目录> --out runtime/r3-acceptance-1702b48-private-history.json
```

## 私有历史回放结果（仅聚合；入库不含私有题面、金标或密钥）

- `history.status="rerun"`，`same_as_frozen_ignoring_ms=true`，`v3_rerun.exit=0`（14.22s）。
- `retrieval100` 100/100（wrong 0）；`old19` 18/19（N05=clinical，wrong 0）；v3 BM25 60/100；
  v3 SAG2 85/100；chain 25/25；safety 5/5；wrong 0；calls_with_data=0；failures=0。
- `local96`: n=96, ok=22, wrong=6, gained=0, lost=0, unchanged=96；
  `attempts_off=0`、`attempts_on=0`、`logical_calls=0`。
- 受控材料哈希（只读）：`teaching.sqlite3` `4524a8ee…`；`public/manifest.json` `c88e9d5d…`；
  R2 `historical_seal`: `rows_sha256=ec4be3af…`、`attempts=0`。
- 私有历史不能由公开仓库单独复现，需在受控 runtime root 下运行；`summary.json` 已移除临时 `workdir`，
  不含本机绝对路径、题面或金标。

## 完整性与回归

- 同一回执工作树的全量离线测试为 **1163 passed, 25 skipped**（111.48s，退出 0）；21 项 `requires Neo4j`、1 项缺本地 E2.1-R2 参数、2 项缺 frozen v3/runtime `knowledge.sqlite3`、1 项缺 `onnx` 被跳过，明细见[公开回执 README](../r3-acceptance-20261219-1702b48/README.md)。跳过项不计通过；全量测试只作回归证据，不替代真实 Neo4j 验收。

## 归档

- [机器可读回执](summary.json)，LF 归一化 SHA-256 `26bc6ae41cfe95978cea192c8911941251638b3725479f02f3ba5078397f66e9`。
- [公开离线回执](../r3-acceptance-20261219-1702b48/README.md)、[公开冻结夹具](../../fixtures/r3-acceptance-20261218.json)、[验收脚本](../../r3_acceptance.py)。
- 口径与限制见 [R3 验收文档](../../../docs/R3-ACCEPTANCE-20261218.md) 与 [架构文档](../../../docs/ARCHITECTURE.md)。
