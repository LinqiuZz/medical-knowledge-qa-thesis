# Issue #42 干净 Windows 环境实测脱敏证据索引

本目录保存 Issue #42 第二阶段对 [`origin/main` 基线 `80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901) 执行的独立干净 Windows 环境复现与验收。Round 3 另对修复提交 `93332f0` 做了**本机现有环境**复验（**非全新 Windows**）；Round 4 将 PR #62 合入当前 `origin/main` `11d9d79` 后修复 audit 失败，只记录静态 `audit` 与定向 pytest（**未重跑 `verify-live`/全量**）；旧回执保持原样。

## 文件清单

- [clean-main-80c3faf.json](clean-main-80c3faf.json) 是 2026-12-19 的脱敏运行清单和回执，记录受测提交、环境、七模块回环、单元及浏览器测试与未实测项。Git 中原文件的 SHA-256 为 `2bf3d241550a2b593981546179b7032b757ebee2ccf9be276a1a9f39e08a434f`。**该历史文件不被 Round 3/4 覆盖。**
- [round3-head-93332f0.md](round3-head-93332f0.md) 是 Round 3 复验说明：受测修复提交 `93332f0adb4f410a2f3609be74b58293d3d19e79`，**本机现有 Windows 11 工作环境（复用既有 `.venv`，非全新 Windows）**，含 §9.2 provenance 摘要与未宣称边界。
- [round3-head-93332f0-verify-live.json](round3-head-93332f0-verify-live.json)（Git blob SHA-256 `d4d5dbe391a1651a348a340dee6caaee3b60340431cb84bcf863a6f6c039164a`）是干净导出上的 `verify-live` 原始回执：11/11、`all_executed_passed=true`，并带完整 `provenance` 与逐项 `checks` 观测值。
- [round3-head-93332f0-audit.json](round3-head-93332f0-audit.json)（Git blob SHA-256 `08fd9f2a2a56a8ec7700dc8f9f986ffd7241ddf9f6c5019d26ea505b38cc0a28`）是同一干净导出上的 `audit` 回执：零 CDN、0 断链、PS 5.1 兼容 findings 为空、卫生通过、AP/AUROC/F1 同分母复算一致。
- [round4-head-4923d7c.md](round4-head-4923d7c.md) 是 Round 4 主线适配说明：受测修复提交 `4923d7ca6bfae59aaf3cc39a4531e6b783d1cf00`（合入 `11d9d79` 后），**本机现有 Windows 11 环境**，只含静态 `audit` 与定向 pytest（`test_repro_acceptance.py` 37 passed、`test_eval_admin.py` 10 passed），**未重跑 `verify-live` / 全量 / 浏览器**。
- [round4-head-4923d7c-audit.json](round4-head-4923d7c-audit.json) 是同一受测提交工作树的真实 `audit` 输出（退出码 0）：零远程 CDN、39 篇文档 612 条链接 0 断链、PS 5.1 兼容 findings 为空、交付卫生通过（633 个文本文件）。

## 关联文档与复现命令

- 主交付手册：[docs/DELIVERY-ACCEPTANCE-42.md](../../../docs/DELIVERY-ACCEPTANCE-42.md)
- 论文图表与实验证据对齐：[docs/THESIS-EVIDENCE-ALIGNMENT-42.md](../../../docs/THESIS-EVIDENCE-ALIGNMENT-42.md)
- 实测回执与最终集成复验清单：[docs/CLEAN-ENV-VERIFICATION-42.md](../../../docs/CLEAN-ENV-VERIFICATION-42.md)
- 自动化复现脚本：[benchmarks/repro_acceptance.py](../../repro_acceptance.py)

```powershell
# 在从固定提交导出的干净目录中执行（需 Python 3.12 与 requirements.txt）
.\.venv\Scripts\python.exe benchmarks/repro_acceptance.py audit --root .
.\.venv\Scripts\python.exe benchmarks/repro_acceptance.py verify-live --workdir . --python .\.venv\Scripts\python.exe
.\.venv\Scripts\python.exe -m pytest -q -rs
```

## Round 3 复验口径（现有 Windows 环境）

- 受测代码提交 `93332f0` 由 `git archive` 完整导出（无 `.git`、无旧 `.venv`/`runtime`），`hygiene.passed=true`；在该导出目录中以现有的 Python 3.12.7 解释器运行，未重装依赖。
- **不得将本轮结果表述为“全新 Windows 干净环境验收”**；它只证明 Round 3 修复在现有 Windows 11 工作机回环条件下 11/11 通过。真正全新机器/全新 `.venv` 的复验与历史 `80c3faf` 回执的 958 项全量测试仍分开记录。
- `verify-live` 的 `provenance.environment_class=existing-workstation` 且 `environment_note` 明示非全新安装；`target_commit` 是受测提交 `93332f0`，`worktree_clean=true` 来自干净导出的调用方声明（导出目录本身无 `.git`）。
- 本轮未验证 PowerShell 7、Neo4j、Ollama/DSH、Langfuse、付费云模型及浏览器回归；详见 [Round 3 说明](round3-head-93332f0.md)。

## Round 4 主线适配口径（现有 Windows 环境，只有静态 audit）

- 受测修复提交 `4923d7c`：PR #62 head `f195c096` 合入当前 `origin/main` `11d9d79` 后，修复文档断链、PS 5.1 示例与交付卫生误报；静态 `audit` exit 0、`tests/test_repro_acceptance.py` 37 passed、`tests/test_eval_admin.py` 10 passed。
- **未重跑** `verify-live`、全量 pytest、Playwright 与全新环境安装；Round 3 与 `clean-main-80c3faf` 的旧回执保持原样，不能当作 `4923d7c` 的 `verify-live` 或最终毕业验收证据。详见 [Round 4 回执](round4-head-4923d7c.md) 与 [audit JSON](round4-head-4923d7c-audit.json)。
