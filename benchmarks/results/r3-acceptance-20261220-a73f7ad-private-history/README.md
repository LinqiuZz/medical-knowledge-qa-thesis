# #25 R3 最终集成候选验收（a73f7ad，含私有历史回放）

2026-12-20 06:37 UTC（2026-12-20 14:37 +08:00），在干净 Windows 检出上对同一受测提交执行完整验收（Round 4）。
基线为 [`80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901)，
受测提交为 [`a73f7ad`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/a73f7ad9aebafb100c3511bbeada570a594c8e32)。
相对上一轮 `1702b48`，最新 head 已前进到 `a73f7ad`（merge PR #50 / `af95e32`，统一子问结算与阶段取消修复）；
旧 [`1702b48` 私有历史回执](../r3-acceptance-20261219-1702b48-private-history/README.md) 保留作历史。
本目录与公开离线回执 [`r3-acceptance-20261220-a73f7ad`](../r3-acceptance-20261220-a73f7ad/README.md) 分开存放，
避免把私有历史回放混入公开离线口径。

**404/404 项检查通过，失败 0 项（`result=PASS`，`failed_checks=[]`）。**
公开离线的 368 项全部包含在内，另加 36 项私有历史回放检查。

## worktree_clean 与受测提交

- 回执中 `freeze.execution_head=candidate_sha=a73f7ad9aebafb100c3511bbeada570a594c8e32`，
  `baseline_sha=80c3faf…`，`branch=r3-fix-51`，`worktree_clean=true`，`post_candidate_files=[]`，
  `post_candidate_acceptance_only=true`，`diff_check_exit=0`。回放前后未改 tracked 文件，临时数据库与明文只在系统临时目录。
- 回执/证据提交是 `a73f7ad` 的子提交，只含证据与文档，不能记录自己的 SHA；受测代码状态仍是 `a73f7ad`，复跑时先检出该提交的干净树。
- 运行命令（worktree 根目录 `E:/毕设/runtime/wt-r2/pr-51`，受控 runtime 根仅在本机只读使用）：

```powershell
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
& 'E:/毕设/.venv/Scripts/python.exe' -m benchmarks.r3_acceptance --runtime-root E:/毕设/runtime --out E:/毕设/runtime/tmp-r4/pr-51/summary-private-history.json
```

  实际于 06:37:41–06:38:19 UTC 运行（约 38.5s）退出 0。须使用项目 venv 的 Python；
  系统 Python 缺 `swagger_ui_bundle`，冻结基线 uvicorn 无法启动。

## 私有历史回放结果（仅聚合；入库不含私有题面、金标或密钥）

- `history.status="rerun"`，`same_as_frozen_ignoring_ms=true`，`v3_rerun.exit=0`（12.72s）。
- `retrieval100` 100/100（wrong 0）；`old19` 18/19（N05=clinical，wrong 0）；v3 BM25 60/100；
  v3 SAG2 85/100；chain 25/25；safety 5/5；wrong 0；calls_with_data=0；failures=0。
- `local96`: n=96, ok=22, wrong=6, gained=0, lost=0, unchanged=96；
  `attempts_off=0`、`attempts_on=0`、`logical_calls=0`。
- 受控材料哈希（只读）：`teaching.sqlite3` `4524a8ee…`；`public/manifest.json` `c88e9d5d…`；
  R2 `historical_seal`: `rows_sha256=ec4be3af…`、`attempts=0`。
- 私有历史不能由公开仓库单独复现，需在受控 runtime root 下运行；`summary.json` 已移除临时 `workdir`，
  不含本机绝对路径、题面或金标。

## 完整性与回归

- 同一回执工作树的全量离线测试为 **1174 passed, 25 skipped**（119.28s，退出 0）；21 项 `requires Neo4j`、1 项缺本地 E2.1-R2 参数、2 项缺 frozen v3/runtime `knowledge.sqlite3`、1 项缺 `onnx` 被跳过，明细见[公开回执 README](../r3-acceptance-20261220-a73f7ad/README.md)。跳过项不计通过；全量测试只作回归证据，不替代真实 Neo4j 验收。
- 定向测试 `python -m pytest -q tests/test_r3_acceptance.py` → **24 passed**（0.23s，退出 0）。

## 归档

- [机器可读回执](summary.json)，LF 归一化 SHA-256 `384887dcf2f705068c50f9ae13f7f70a3ad9ca0b443323321051d94154bf7599`。
- [公开离线回执](../r3-acceptance-20261220-a73f7ad/README.md)、[上一轮 1702b48 私有历史回执](../r3-acceptance-20261219-1702b48-private-history/README.md)、[公开冻结夹具](../../fixtures/r3-acceptance-20261218.json)、[验收脚本](../../r3_acceptance.py)。
- 口径与限制见 [R3 验收文档](../../../docs/R3-ACCEPTANCE-20261218.md) 与 [架构文档](../../../docs/ARCHITECTURE.md)。
