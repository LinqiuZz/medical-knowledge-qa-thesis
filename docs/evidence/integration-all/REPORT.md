# 阶段 1 整合验证报告（lane-integration-all）

日期：2026-12-22  
工作树：`C:\Users\Administrator\orca\workspaces\backend1-main\lane-integration-all`  
分支：`backend1/integration-all`（基于 main 快照 `ab22a1b`，LF，`core.autocrlf=false`）

## 1. 版本与来源

| 角色 | 引用 | SHA |
| --- | --- | --- |
| 基线 | `main` / `ab22a1b` | `ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3` |
| 来源 1（#44 + #82 + #80/#81 + #79） | `backend1/integration-cross` | `4209fd5e95ba411b455ce4ac7b0bfbe6a0002805` |
| 来源 2（#84 + #41-B + #79 + O1/O2） | `backend1/integration-41-84` | `bce4d51423d2fec94fd45df3697f6f322daf5a28` |
| 来源 3（#13 溯源接口与可用性） | `backend1/13-source-release` | `3b70dff4cba1685cfe6a53837b9548e127e26272` |
| 合并完成 HEAD（本报告提交前） | `3f90569` | `3f90569e34953d726b4c3481cfa22a9b1e2e9ec7` |
| 合并完成 tree | `3f90569^{tree}` | `8b1f27727ef41b6a9e7dc5abe5210bf963420ccb` |

### 合并提交

- `6b41b8ac6f29bebe08a9cc81e59c8e3427775de7` — Merge branch 'backend1/integration-cross' into backend1/integration-all（父：`ab22a1b`、`4209fd5`；结果树与 `4209fd5` 一致）
- `a5fec5947f68e497d99f832e28d309950afb1cd0` — Merge branch 'backend1/integration-41-84' into backend1/integration-all（父：`6b41b8a`、`bce4d51`）
- `3f90569e34953d726b4c3481cfa22a9b1e2e9ec7` — Merge branch 'backend1/13-source-release' into backend1/integration-all（父：`a5fec59`、`3b70dff`；文本冲突 `app/source_contract.py`）
- 另附修复提交：`app/board.py` 评测看板报告路径恢复为 `benchmarks/results/independent-v2/run.json`（详见第 2 节末尾）

## 2. 冲突清单与解决依据

### 2.1 `6b41b8a`（合入 integration-cross，无新增冲突）
- 合并结果树等于 `4209fd5`，此前在 `integration-cross` 已解决的组合取舍原样带入：
  - `app/vector_index.py`：同时保留 PR #44 的 `_build_gen`（`_matrix` 缓存代际）、按维度清理旧向量行、`empty`/`stale`/`not_indexed` 语义，以及 #80/#81 的 `_coverage_cache`/`_build_epoch`/`_invalidate(reading)`/`reading_coverage` 缓存与失效路径；`build()` 前后同时递增代际、失效覆盖率缓存并清理矩阵缓存。
  - `app/textbooks.py`：保留 #80/#81 的 `shelf_state`（含 `state` 缓存键）与 #70 可见性语义（教材可见性跟随来源已发布活动修订）；#70 回归测试保留。
  - `app/api/knowledge.py`：保留 `/api/textbooks` 使用 `textbooks.shelf_state` + `vector_index.reading_coverage`，以及 #82 对 `/api/textbooks/search` 的改动。
  - `app/publication.py` / `app/source_contract.py` / `app/api/maintenance.py`：保留 #82 去环结果（`apply_batch`、`index_availability`、批次发布与审计归 `publication`；`source_contract` 不再依赖 `store`/`vector_index`/`publication`/`backup`/`jobs` 回边）。
- 说明：该分支继承自 PR #44 快照，按来源分支原样删除了基线中的若干无关测试文件（`test_lead_sources.py`、`test_qualification_adapter.py`、`test_qualification_contract.py`、`test_report_paths.py` 以及 `test_backend.py`/`test_multihop_ablation.py` 的部分用例）；整合阶段未恢复，因为它们属于该来源分支的有意取舍，且与本任务要求保留的三分支测试无关。

### 2.2 `a5fec59`（合入 integration-41-84，无文本冲突）
- `git diff <merge> <both parents>` 交集为空：前端拆分与生命周期代码来自 `bce4d51`，后端 #82/#80/#81/#79 来自 `6b41b8a`，自动合并完整。
- 保留 #84 组件拆分（`frontend/src/components/*`）、#41-B 请求生命周期 `request.js`、#79 维基/评测降级、O1/O2 审查修复；`Ask.vue`、`service.js`、`evaluation.js`、`Evaluation.vue`、`AdminEvaluation.vue` 与新组件引用完整。
- `app/web/app.js`、`style.css` 为合并后重新 `npm run build` 的产物，构建后 `git status` 无 `app/web` 差异。

### 2.3 `3f90569`（合入 13-source-release，冲突：`app/source_contract.py`）
- 冲突点：#82 已删除 `source_contract.apply_batch` 与 `source_contract.index_availability` 并增强 `preflight_batch`（重复来源整批拒绝、HPO 保护、实体目录冲突、批次内实体冲突顺序无关）；#13 在 `source_contract.py` 修改 `_locate`、新增 `CitationVersionConflict` 与 `trace_citation`/`trace_relation`。
- 解决：语义合并两者，未降级任何一方：
  - 保留 #13 的 `CitationVersionConflict`（非规范编号、非 published 修订抛冲突，不存在抛 `CitationUnavailable`）及溯源函数；
  - 保留 #82 的 `preflight_batch` 增强并维持 `apply_batch`/`index_availability` 仅存在于 `publication`；
  - `app/api/maintenance.py` 中 `/api/admin/knowledge/availability` 走 `publication.index_availability`，合同导入走 `publication.publish_batch`，同时保留 #13 的 `/api/admin/provenance/citations/{pid}`、`/api/admin/provenance/relations/{pid}` 路由以及 `review_contract` 审计日志；
  - `app/publication.py` 保留 #82 统一发布协调器与 #13 所需可用性状态（Neo4j `configured`/`source`/`extra` 等）；
  - `tests/test_source_contract.py`、`tests/test_source_contract_api.py` 合并两侧新增用例（#82 的 `publication.apply_batch/index_availability` 调用迁移 + #13 的交出版本冲突/溯源测试），并新增 `tests/test_source_report.py`。

### 2.4 整合期发现的语义回退（已修复）
- 现象：#84 的浏览器测试 `tests/browser/components.test.cjs` 断言评测看板显示 `独立多跳 v2 唯一路径对照`，实际显示旧题集 `独立多跳检索对照题（2026-12-16）`。
- 根因：来自 PR #44 快照（`6b41b8a` 继承）的 `app/board.py` 将 `REPORT` 指向 `benchmarks/results/independent/run.json`；基线与 #84/#13 分支均指向 `benchmarks/results/independent-v2/run.json`。这是 PR #44 快照相对基线 main 的陈旧差异，并非新需求。
- 修复：`app/board.py` 恢复 `REPORT = ROOT / "benchmarks" / "results" / "independent-v2" / "run.json"`；重跑 `tests/browser/components.test.cjs` 5 passed / 0 failed，随后全量 pytest 与其余浏览器测试全部通过。

## 3. 构建

命令：`cd frontend; npm ci; npm run build`（Node v24.19.0 / npm 11.17.0 / vite 8.3.8）

- `npm ci`：added 37 packages, 0 vulnerabilities（日志 `npm-ci.txt`）
- `npm run build`：2277 modules transformed，built in 918ms（日志 `build.txt`）
- 构建后 `git status` 无 `app/web` 变更，说明仓库产物与前端源码一致（重复重建幂等）。

| 产物 | 大小（字节） | SHA-256 |
| --- | --- | --- |
| `app/web/app.js` | 322032 | `DED707D2CA82A5B69C4A7C717C3962F05A6EAFFEDC9073B798209D7514345A85` |
| `app/web/style.css` | 65630 | `3EB0F34CBAA3B63E5B5DA2FCE59BF6BA3C40590CF3EE7F904AC5284D79A2FB78` |

## 4. 测试结果

环境：Python 3.14.6、Node v24.19.0、npm 11.17.0；无 Neo4j、无云密钥、不联网。浏览器测试使用 `NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`、`HEARTQA_PYTHON=python`、`HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`。

### 4.1 Python / pytest

| 测试 | 结果 | 日志 |
| --- | --- | --- |
| `pytest -q tests/test_import_cycles.py` | **10 passed**（0 环） | `pytest-import-cycles.txt` |
| 关键专项 11 个文件（见下） | **131 passed, 1 skipped**（154.34s） | `pytest-targeted.txt` |
| 全量 `pytest -q -rs` | **1014 passed, 26 skipped, 0 failed**（296.26s） | `pytest-full.txt` |

关键专项文件：`test_index_coverage_cache.py`、`test_source_contract.py`、`test_source_contract_api.py`、`test_source_report.py`、`test_publication_consistency.py`、`test_publication_gap_verification.py`、`test_textbooks.py`、`test_semantic_retrieval.py`、`test_embeddings.py`、`test_operations.py`、`test_audit_store.py`。其中 1 项跳过为 `tests/test_publication_consistency.py:1736`（requires `ECG_TEST_BOLT` Neo4j）。

全量跳过 26 项原因（`pytest -rs` 原样）：

- Neo4j 相关 22 项：`tests/test_audit_qa.py` 20 项（行 39/69/81/91/107/122，requires Neo4j）、`tests/test_backend.py:197` 1 项（requires Neo4j）、`tests/test_publication_consistency.py:1736` 1 项（requires `ECG_TEST_BOLT` Neo4j）
- 本地运行产物/私有数据 3 项：`tests/test_jev_calibration_e2.py:272`（本地 E2.1-R2 运行产物不可用）、`tests/test_multihop_ablation.py:663`、`tests/test_multihop_ablation.py:677`（冻结 v3 开发集/本地运行数据不在公开检出）
- 依赖缺失 1 项：`tests/test_onnx.py:10`（未安装 `onnx` 模块）

### 4.2 前端 Node 测试

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `node --test tests/browser/request-lifecycle.test.mjs` | 27 pass / 0 fail | `node-request-lifecycle.txt` |
| `node --test tests/frontend/restore-guard.test.mjs` | 8 pass / 0 fail | `node-restore-guard.txt` |
| `node --test tests/frontend/components.test.mjs` | 4 pass / 0 fail | `node-components.txt` |

### 4.3 浏览器测试（本机 Chrome + Playwright）

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `tests/browser/request-lifecycle-browser.test.cjs` | 2 pass / 0 fail | `browser-request-lifecycle.txt` |
| `tests/browser/wiki-fallback.test.cjs` | 4 pass / 0 fail | `browser-wiki-fallback.txt` |
| `tests/browser/wiki-navigation.test.cjs` | 2 pass / 0 fail | `browser-wiki-navigation.txt` |
| `tests/browser/components.test.cjs` | 5 pass / 0 fail | `browser-components.txt` |
| `tests/browser/eval-spa-lifecycle.test.cjs` | 4 pass / 0 fail | `browser-eval-spa-lifecycle.txt` |
| `tests/browser/attachments.test.cjs` | 1 pass / 0 fail | `browser-attachments.txt` |
| `tests/browser/editor-and-evidence.test.cjs` | 19 pass / 0 fail / 3 skipped | `browser-editor-and-evidence.txt` |
| 验收 pattern（`--test-name-pattern="上传文本\|followup uses\|reduced motion skips\|narrow screen supports\|a missing film"` 作用于 attachments + editor-and-evidence） | 5 pass / 0 fail | `browser-acceptance-pattern.txt` |

`editor-and-evidence.test.cjs` 跳过 3 项：2 项需实时 Neo4j 对照（live Neo4j comparison / three-way comparison），1 项需 `HEARTQA_TEST_PROFILE=textbooks`（Textbook answer opens original paragraph）。

## 5. 日志清单

`docs/evidence/integration-all/` 下：`npm-ci.txt`、`build.txt`、`pytest-import-cycles.txt`、`pytest-targeted.txt`、`pytest-full.txt`、`node-request-lifecycle.txt`、`node-restore-guard.txt`、`node-components.txt`、`browser-request-lifecycle.txt`、`browser-wiki-fallback.txt`、`browser-wiki-navigation.txt`、`browser-components.txt`、`browser-eval-spa-lifecycle.txt`、`browser-attachments.txt`、`browser-editor-and-evidence.txt`、`browser-acceptance-pattern.txt`、`REPORT.md`。日志均为 UTF-8。

## 6. 未验证项与残余风险

1. 无 Neo4j / `ECG_TEST_BOLT`：相关 22 项 pytest 与 2 项浏览器对照跳过，图谱写入、`synced_revisions` 真实同步与回填路径未在真实 Neo4j 上验证；`availability` 的 Neo4j `ready/stale/unavailable` 仅覆盖内存/桩实现。
2. 无真实模型/云密钥/网络：未验证真实 LLM/向量服务、Langfuse 在线、GitHub PR 流程；涉及跳过项同 4.1（本地 E2.1-R2 产物、v3 私有数据、`onnx` 缺失）。
3. 浏览器测试使用本机 Chrome；Playwright 自带 Chromium 未验证。`editor-and-evidence` 3 项跳过（2 项 Neo4j、1 项需 `HEARTQA_TEST_PROFILE=textbooks`）。
4. PR #44 快照（`integration-cross`）相对基线 main 删除了若干与本阶段无关的测试文件/用例（`test_lead_sources.py`、`test_qualification_adapter.py`、`test_qualification_contract.py`、`test_report_paths.py`、`test_backend.py` 的波形快照用例等），按来源分支原样保留；这些被删用例不在当前测试覆盖内。
5. 本次仅本地提交，未 push/merge 到 main，未 close/release；未改动既有分支/worktree。