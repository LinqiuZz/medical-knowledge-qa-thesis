# Round 4 主线适配回执：受测提交 `4923d7c`（Issue #42）

本回执记录 Draft PR #62 适配当前 `origin/main` 时，在修复提交 `4923d7ca6bfae59aaf3cc39a4531e6b783d1cf00`（本地分支提交，未 push）上实际执行的静态 `audit` 与定向 pytest 结果。该提交在 merge commit `b098de115b05a12f957412c2b1d52f587e15792e` 之后，后者把 PR #62 head `f195c0968b9efe4b2f19a8d578390032c7d2d886` 合入 `origin/main` `11d9d792b1fc2ee4a55373b2a4331500fa596f64`。

> **环境与范围声明（必读）**：本轮运行在**本机现有 Windows 11 工作环境**，复用工作区已有 `.venv`（Python 3.12.7），**不是全新 Windows 安装，也不是全新 `.venv`**。本回执只记录静态 `audit` 与两个定向 pytest 文件；**没有**重跑 `verify-live`、全量 pytest、浏览器回归或全新环境安装。它不替代 [`clean-main-80c3faf.json`](clean-main-80c3faf.json) 与 [Round 3 回执](round3-head-93332f0.md)，也不宣称最终毕业验收完成。

## 受测版本与命令

| 项目 | 内容 |
|---|---|
| Issue / 轮次 | #42 / Round 4 主线适配 |
| 受测代码提交 | `4923d7ca6bfae59aaf3cc39a4531e6b783d1cf00`（本回执在随后的证据提交保存，见 `git log`） |
| 主线基线 | `origin/main` = `11d9d792b1fc2ee4a55373b2a4331500fa596f64`（2026-12-25） |
| 合入的 PR head | `origin/pr/62` = `f195c0968b9efe4b2f19a8d578390032c7d2d886` |
| 执行时间（UTC） | `2026-12-25T08:06:35Z`（见 audit JSON 的 `checked_at_utc`） |
| 机器可读证据 | [Round 4 audit JSON](round4-head-4923d7c-audit.json) |
| 原始 audit 命令 | `python benchmarks/repro_acceptance.py audit --root . --output benchmarks/results/delivery-acceptance-42/round4-head-4923d7c-audit.json`（退出码 0） |

```powershell
.\.venv\Scripts\python.exe benchmarks/repro_acceptance.py audit --root . --output benchmarks/results/delivery-acceptance-42/round4-head-4923d7c-audit.json
.\.venv\Scripts\python.exe -m pytest -q tests/test_repro_acceptance.py
.\.venv\Scripts\python.exe -m pytest -q tests/test_eval_admin.py
```

## 结果摘要

| 验收项 | 结果 | 关键证据 |
|---|---|---|
| `audit` 静态门禁 | **退出码 0** | `browser_cdn.passed=true`（`app/web/` 6 个文件，零远程 CDN，Swagger 本地包）；`doc_links` 39 篇文档 612 条相对链接 **0 断链**；`powershell_compatibility.finding=[]`；`delivery_hygiene.passed=true`（扫描 633 个文本文件） |
| 提交指标复算 | 通过 | CNN 宏平均 AP `0.691515` / AUROC `0.916648` / F1 `0.64846`，ResNet `0.659745` / `0.917494` / `0.652236`；`recomputed_macro_metrics_match=true`；其余已记录分母/摘要校验仍通过 |
| acceptance 定向测试 | **37 passed**（13.12s） | `pytest -q tests/test_repro_acceptance.py`，覆盖 audit、卫生正反例、PS 5.1 兼容、export-clean、退出码与真实回环 provenance |
| 受影响主线测试 | **10 passed**（3.49s） | `pytest -q tests/test_eval_admin.py`；未改动 main 的测试断言 |

## Round 4 修复的三类 audit 失败

1. **文档断链**：`docs/ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md` 中 `test_qualification_adapter.py` 链接指向 main 已随 #51 集成移除的文件。保留该历史文件名与 `27 + 38` 历史计数，不再使用失效链接，并注明当前覆盖见 `tests/test_qualification_shadow.py`。
2. **PowerShell 5.1 兼容**：恢复 `config.example.ps1` 的 `SMTP_PASSWORD` 示例为 `Read-HeartQASecret`（与同文件其他密钥示例一致）；将 `docs/R2-BASELINE.md` 第 4、5 节两处 `py -3.12 -m venv .venv` 改为 `python -m venv .venv`。
3. **交付卫生误报**：`tests/test_eval_admin.py` 的测试反例字面量（`must-not-leak` 哨兵）被 `credential_assignment` 误报。扫描器现在仍扫描测试模块的 provider token、私钥与真实凭据赋值，仅对 test 模块中显式 `must-not-leak` / `should-not-leak` / `do-not-log` 这类断言哨兵豁免 credential_assignment。新增正例（测试哨兵/`eval-admin-password` 通过）、反例（test 文件里的非占位真实口令仍被标记）与反向边界（非测试模块的 `must-not-leak` 仍被标记）回归。

## 未宣称与边界

- **不是全新 Windows 验收**：复用现有工作机与既有 `.venv`；没有全新系统安装、全新虚拟环境创建或全量 pytest。
- **本轮未验证**：`verify-live`（含 T01–T07 离线回环与备份恢复）、全量 pytest、Playwright 浏览器回归、PowerShell 7、真实 Neo4j、Ollama/DSH、自托管 Langfuse、付费云模型与全新环境复现。Round 3 和 `clean-main-80c3faf` 的旧回执仍各自只代表其受测提交；不得引用为 `4923d7c` 的 `verify-live` 通过证据。
- 本轮只证明当前 main 合入 PR #62 后，修好的静态 `audit` 门禁通过，以及两个定向测试文件通过；最终毕业验收仍需在全部阻塞 PR 合入后于真正干净环境复验。
