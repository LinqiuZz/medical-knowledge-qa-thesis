# Round 3 复验回执：受测提交 `93332f0`（Issue #42）

本回执记录 Round 2 复审后，对修复提交 [`93332f0adb4f410a2f3609be74b58293d3d19e79`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/93332f0adb4f410a2f3609be74b58293d3d19e79) 的干净导出执行 `verify-live` 与 `audit` 的结果。

> **环境声明（必读）**：本轮运行在**本机现有 Windows 11 工作环境**，复用工作区已有的 `.venv`（Python 3.12.7），**不是全新 Windows 安装，也不是全新 `.venv`**。它不替代 [`clean-main-80c3faf.json`](clean-main-80c3faf.json) 对 `80c3faf` 的历史全新环境实测，也不宣称最终毕业验收完成。

## 受测版本与命令

| 项目 | 内容 |
|---|---|
| Issue / 修复轮次 | #42 / Round 3 |
| 修复前评审提交 | `87c0224e4ae2b0c280ab4ae4c1def47eca2bc2a4` |
| 受测代码提交 | `93332f0adb4f410a2f3609be74b58293d3d19e79`（本回执随后的证据提交保存，见 `git log`） |
| 干净导出 | 完整 `git archive`（含 benchmarks/docs），553 个文件；导出后 `hygiene.passed=true`，commit 与受测提交一致 |
| 执行时间（UTC） | 2026-12-19T22:54:24Z → 2026-12-19T22:54:34Z（`duration_ms=9687`） |
| 执行人 / 环境类别 | `fix-62 (DeepSeek Harness subagent)` / `existing-workstation` |
| 环境说明（原文） | Existing Windows 11 workstation; reuses workspace .venv; not a fresh Windows install |
| 机器可读证据 | [verify-live JSON](round3-head-93332f0-verify-live.json) · [audit JSON](round3-head-93332f0-audit.json) |

在工作区检出的干净导出目录中执行（命令文本已写入 `provenance.command`，路径为相对路径）：

```powershell
python -m benchmarks.repro_acceptance verify-live --workdir . --python ../../../../.venv/Scripts/python.exe --seed-profile textbooks --source-commit 93332f0adb4f410a2f3609be74b58293d3d19e79 --source-clean-export --operator 'fix-62 (DeepSeek Harness subagent)' --environment-class existing-workstation --environment-note 'Existing Windows 11 workstation; reuses workspace .venv; not a fresh Windows install' --output round3-head-93332f0-verify-live.json
python -m benchmarks.repro_acceptance audit --root . --output round3-head-93332f0-audit.json
```

## 结果摘要

| 验收项 | 结果 | 关键证据 |
|---|---|---|
| `verify-live` 11 项 | **11/11 通过**，`all_executed_passed=true` | `init_db`、`health_and_offline_guard`、静态页与本地 Swagger、`auth_and_rbac_boundaries`、T07 ONNX、T03 Wiki、T02 本地图与 SAG 503、T04/T05、T06 证据与教材、T01 发布/下架/审计、备份恢复演练 |
| T04/T05 路由、历史与连续追问 | 通过 | `trained_provider=trained`、`trained_route=rag`；`history_count=1` 且 `history_contains_conversation=true`；`clarify` 后选择主题 `SR` 再问得到 `answered` 且 `trace.entities=['SR']`；附件上传/问答/删除均为 `200` |
| T07 心电模型 | 通过 | `model_versions.ecg_cnn = ptbxl103-100hz-cnn-v1`；候选含 `SR`，非法波形被拒 |
| `audit` 静态门禁 | 通过 | 浏览器零远程 CDN、PS 5.1 兼容 findings 为空、交付卫生通过（扫描 513 个文本文件）、30 篇文档 0 断链 |
| 论文/评测指标同分母复算 | 通过 | CNN 宏平均 AP `0.691515` / AUROC `0.916648` / F1 `0.64846`；ResNet `0.659745` / `0.917494` / `0.652236`；`recomputed_macro_metrics_match=true` |
| 附件：C1 定向测试 | `34 passed in 12.92s`（`pytest tests/test_repro_acceptance.py -q -rs`，本机现有环境；运行记录见修复报告） | 覆盖卫生反例、PS 5.1 helper 实测、HTTP/multipart、export-clean、退出码与真实回环 provenance |

`audit` 与 `verify-live` 的原始 JSON 保持不变；Git blob（LF 规范化，与历史 `clean-main-80c3faf.json` 同口径）的 SHA-256：`round3-head-93332f0-verify-live.json` = `d4d5dbe391a1651a348a340dee6caaee3b60340431cb84bcf863a6f6c039164a`，`round3-head-93332f0-audit.json` = `08fd9f2a2a56a8ec7700dc8f9f986ffd7241ddf9f6c5019d26ea505b38cc0a28`。在 Windows 工作区检出为 CRLF 行尾时，磁盘文件哈希会不同；需要比对时请使用 Git blob 哈希（`git show HEAD:<path>`）。

## 溯源字段（§9.2）

`verify-live` 顶层 `provenance.schema = delivery-acceptance-42-provenance-v1`，实际内容包括：

- **代码与工作树**：`target_commit=93332f0…`，`worktree_clean=true`，`source_tree.kind=git_archive_export`；导出目录无 `.git`，且不会继承所在目录的父仓库元数据（`git_metadata=null`）。
- **运行环境**：Windows 11 `10.0.26200` / AMD64；CPython `3.12.7`；13 个 `requirements.txt` 锁定包版本；`requirements.txt` SHA-256 `3ca4d661…29471b`；脚本 `benchmarks/repro_acceptance.py` SHA-256 `06e2700d…4fc6744`。
- **解释器位置**：`python.executable_name=python.exe`，`interpreter_inside_workdir=false`（显式声明复用导出目录之外的既有 `.venv`）。
- **输入与语料**：10 个输入文件（knowledge/books/samples/ONNX 模型）的 SHA-256；`corpus` 记录 `textbooks` 的 2,073 来源、2,207 段、2,421 实体、2,506 关系、6 教材/98 章/13,575 段，`schema_user_version=0`。
- **配置与模型**：`network=loopback_only`、`cloud_models=disabled`、`neo4j=unavailable`、隔离临时 SQLite/附件目录、`random_seed=not_applicable`；`model_versions.ecg_cnn=ptbxl103-100hz-cnn-v1`。
- **过程信息**：`operator`、`environment_class`、`environment_note`、`command`、`started_at_utc`/`finished_at_utc`、`duration_ms`；逐项原始观测值保留在 `checks` 中（不只有汇总）。

## 未宣称与边界

- **不是全新 Windows 验收**：沿用现有工作机与既有 `.venv`，没有全新系统安装、全新 `.venv` 创建或 958 项历史基线重跑；新回执不能覆盖或改写 `clean-main-80c3faf.json`。
- **未在本轮验证**：PowerShell 7（本机无 `pwsh`）、真实 Neo4j、Ollama/DSH、自托管 Langfuse、付费云模型与浏览器 Playwright 回归。旧 `80c3faf` 回执中的这些未实测项仍按原记录保留。
- 本轮只把受测提交上的干净导出 `verify-live` 与 `audit` 结果作为 Round 3 的离线回环验收证据；最终毕业验收仍需在真正的干净环境与全部阻塞 PR 合入后复验。
