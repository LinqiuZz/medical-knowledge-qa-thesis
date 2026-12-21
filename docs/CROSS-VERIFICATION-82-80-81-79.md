# 组合验证记录：#82 + #80/#81 + #79

日期：2026-12-21
工作树：`C:\Users\Administrator\orca\workspaces\backend1-main\lane-int-cross`
分支：`backend1/integration-cross`

## 基线与来源

| 来源 | 分支 | SHA | 说明 |
| --- | --- | --- | --- |
| 基线 | `backend1/integration-cross` | `dd78bacbcc3767fe0fac071795d550dd15c4e496` | #82，基于 verify-36 `45fedb2`，其下为 PR #44 快照 `cd23057` 与 main 快照 `ab22a1b` |
| #80/#81 | `backend1/80-81-index-cache` | `2d138344bd8d5c9e80ff11bb6b59545278bd9e28` | 覆盖率缓存持久化与快速路径 |
| #79 | `backend1/79-workbench-fallback` | `c1ca1fe9546296ac13a15bbe88308e96b9359813` | 工作台降级与前端重建 |

合并顺序与结果：
- `66a84aa` Merge branch 'backend1/80-81-index-cache' into backend1/integration-cross
- `de79d62` Merge branch 'backend1/79-workbench-fallback' into backend1/integration-cross
- 验证记录提交见本文件所在 commit。

合并后分支包含三者全部改动；未 push/pull/fetch，未修改原分支（`D:\medical-knowledge-qa-work\backend1-main` 只读）。

## 冲突与解决

### `app/vector_index.py`（内容冲突）
PR #44 侧引入了 `_build_gen`/`_bump_gen()`/`_current_gen()`（作为 `_matrix` 缓存代际与 `search` 缓存键的一部分）、按维度删除旧行（`DELETE FROM vectors WHERE length(value)!=?`）以及 `search` 的 `empty`/`stale`/`not_indexed` 语义与 `_stored_vector_count(reading=False)`。
#80/#81 侧引入了 `_coverage_cache`、`_coverage_lock`、`_build_epoch`、`_invalidate(reading)`、`_file_identity`/`_measure`/`coverage`/`reading_coverage` 缓存路径及单事务读取、失败不缓存。

最小解决：两者全部保留并协同。
- 同时保留 `_build_gen`（搜索矩阵缓存代际）与 `_build_epoch`/`_invalidate`（覆盖率缓存代际与条目失效）。
- `build()` 在开始时调用 `_bump_gen()` 与 `_invalidate(reading)`，在 `finally` 中同样调用 `_bump_gen()`、`_invalidate(reading)` 和 `_matrix.cache_clear()`：既让并发 `search` 的 `_matrix` 键失效，也让 #80/#81 的覆盖率缓存（区分 reading/非 reading）失效并递增 `_build_epoch`。
- 保留 `dim_bytes = embeddings.dimensions() * 4`、按维度清理旧行、按 hash 清理已删除内容的逻辑。
- `_stored_vector_count(reading=False)` 使用 `path(reading)`，供 `search(..., reading=True)` 判定 `stale`。
- `search` 保留 PR #44 的 `disabled` → `empty` → `not_indexed` → `stale` 判定。
- `availability`/`coverage`/`reading_coverage`/`_measure`/缓存键逻辑沿用 #80/#81。

### `app/textbooks.py`（内容冲突）
#80/#81 将 `shelf` 拆为返回 `(shelf, state)` 的 `shelf_state`，并保留 main 的 #70 语义：教材可见性跟随该来源已发布的活动 QA 修订（`JOIN revision seed ... JOIN revision r ON r.source=seed.source AND r.state='published'`），`state` 包含 `(book, revision id)` 以作为覆盖率缓存键。HEAD 侧曾将查询改为直接 `JOIN revision r ON e.revision=r.id` 且删除了 #70 回归测试。

解决：采用 #80/#81 的 `shelf_state`（保留 #70 可见性语义与 `state`），并恢复 `tests/test_textbooks.py` 中被 HEAD 删除的 `test_revised_edition_visibility_follows_published_source` 回归测试，确保 #70 行为不变。

### 自动合并
`app/api/knowledge.py` 自动合并成功：`/api/textbooks` 使用 `textbooks.shelf_state(db)` 与 `vector_index.reading_coverage(db, shelf, state)`；`/api/textbooks/search` 等 #82 改动保留。

## 验证结果

环境：Python 3.14.6、Node v24.19.0、npm 11.17.0；无 Neo4j、无云密钥，临时 SQLite/合成数据。浏览器测试使用 `%TEMP%\heartqa-browser-deps\node_modules`（`NODE_PATH`）、`HEARTQA_PYTHON=python`、`HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`。

### a) 循环依赖
命令：`python -m pytest -q tests/test_import_cycles.py`
结果：**10 passed**。
模块边摘要（含函数内延迟导入，共 66 个模块、209 条边，无环）：
- `publication -> backup, embeddings, graph, source_contract, store, vector_index`
- `source_contract -> models`（无 store/vector_index/publication/backup/jobs 回边）
- `vector_index -> embeddings, gateway, store, textbooks`
- `store -> models, phenotypes, source_contract, terms, textbooks`
- `textbooks -> models`
- `api.knowledge -> auth, explore, qa, store, terms, textbooks, vector_index`
- `api.system -> decision, graph, lingshu, observability, rerank, store, textbooks, vector_index`
- `api.maintenance -> auth, gateway, jobs, models, publication, source_contract, store`
- `simple_cycles == []`（导入期与延迟导入图均无环）。

### b) 发布/撤回/回滚
命令：`python -m pytest -q tests/test_publication_consistency.py tests/test_publication_gap_verification.py tests/test_source_contract.py tests/test_source_contract_api.py tests/test_audit_store.py tests/test_operations.py`
结果：**59 passed, 1 skipped**。跳过项：`tests/test_publication_consistency.py:1736: requires ECG_TEST_BOLT Neo4j`（Neo4j 单列 1 项）。

### c) 覆盖率缓存与教材可见性
命令：`python -m pytest -q tests/test_index_coverage_cache.py tests/test_textbooks.py`
结果：**16 passed**（#80/#81 9 项 + 教材 7 项，含恢复的 #70 可见性回归测试）。
命令：`python -m pytest -q tests/test_semantic_retrieval.py tests/test_embeddings.py`
结果：**50 passed**。

issue #80/#81 复现计次（临时 `ECG_DB` + `ECG_SEED_PROFILE=textbooks`，`WEMM_DIMENSIONS=4`，`WEMM_API_KEY=""`，预热后统计 3 次 GET；统计 `key`/`connect`/`reading_cards` 调用）：
- `/health` 无索引：`{'key': 0, 'connect': 0, 'reading_cards': 0}`
- `/api/textbooks` 无阅读索引：`{'key': 0, 'connect': 0, 'reading_cards': 0}`（total=13575）
- `/health` 有索引：`{'key': 0, 'connect': 0, 'reading_cards': 0}`
- `/api/textbooks` 有阅读索引：`{'key': 0, 'connect': 0, 'reading_cards': 0}`（indexed=total=13575）
- 合并后 `build(reading=True)` 仍使 #80/#81 覆盖率缓存失效：开启 `WEMM_API_KEY=test` 并合成嵌入后执行 `build(reading=True)`，随后首次 GET `/api/textbooks` 计次 `{'key': 13575, 'connect': 1, 'reading_cards': 1}`，再次 GET 回到 `{0,0,0}`；`build()` 后首次 GET `/health` 计次 `{'key': 2207, 'connect': 1, 'reading_cards': 0}`，再次 GET 回到 `{0,0,0}`。
- 发布/撤回/回滚后覆盖率与复算一致：由 `tests/test_index_coverage_cache.py` 的 `test_catalog_revalidates_visibility_revisions_partial_and_deleted_index`、`test_index_cache_invalidates_on_publication_build_replace_delete_and_config` 等用例验证通过（对比直接读索引的 `direct_availability`/`assert_reading_matches_direct`）。
- 教材可见性（#70）：`test_revised_edition_visibility_follows_published_source` 通过；修订发布后仍可见且撤回后隐藏。

### d) 全量 pytest
命令：`python -m pytest -q -rs`
结果：**1008 passed, 26 skipped, 0 failed**（287.48s）。
跳过原因：
- Neo4j 相关 22 项：`tests/test_audit_qa.py` 20 项（`requires Neo4j`，行 39/69/81/91/107/122）、`tests/test_backend.py:197` 1 项、`tests/test_publication_consistency.py:1736` 1 项（`requires ECG_TEST_BOLT Neo4j`）
- 非 Neo4j 4 项：`tests/test_jev_calibration_e2.py:272`（本地 E2.1-R2 运行产物不可用）、`tests/test_multihop_ablation.py:663` 与 `:677`（冻结 v3 开发集/本地运行数据不在公开检出中）、`tests/test_onnx.py:10`（未安装 `onnx` 模块）
说明：本树基于 PR #44 快照 `cd23057` + #82，合并 #80/#81 与 #79；不含 main 后来新增的若干无关测试文件（例如相对 main 缺失的 `tests/test_lead_sources.py`、`tests/test_report_paths.py`，未从 main 恢复/删除这些无关文件）。

### e) #79 浏览器路径与前端构建
配置：`NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`、`HEARTQA_PYTHON=python`、`HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`。

- `node --test tests/browser/wiki-fallback.test.cjs`：**4 passed / 0 failed**（桌面 1440×900 与窄屏 390×844：`/api/wiki` 503 时 `/ui/books.html` 按“心电图”检索并翻页 offset=8/16、`/ui/eval.html?set=bridge` 显示 48 题报告与 `/api/evaluation/bridge` 下载链接；自身失败与过期响应保护；401 跳转登录）。
- `node --test tests/browser/attachments.test.cjs`：**1 passed / 0 failed**。
- `node --test tests/browser/editor-and-evidence.test.cjs`：**19 passed / 0 failed / 3 skipped**（跳过项：2 项需实时 Neo4j 双路对照、1 项需 `HEARTQA_TEST_PROFILE=textbooks`）。
- 构建一致性：`cd frontend; npm ci; npm run build` 成功；构建前后 `app/web/app.js` SHA256 均为 `85DFAC83119896D34BE847BF2E8DB9DA76B6F03FE4B702BF4D639B0E4A23B3C7`，`git status` 无 `app/web` 差异，仓库 `app/web` 产物与前端源码一致。

## 缺陷、修复与未验证项

- 组合缺陷：合并冲突外未发现新的组合不兼容或缺陷；`app/vector_index.py` 仅按上述方案整合构建代际与缓存失效，`app/textbooks.py` 恢复 #70 语义与回归测试。
- 剩余阻塞/未验证项：
  1. Neo4j 相关 22 项测试跳过（本机无 Neo4j / `ECG_TEST_BOLT`）。
  2. `tests/test_jev_calibration_e2.py` 本地运行产物、`tests/test_multihop_ablation.py` 私有 v3 数据不在公开检出，相关 3 项跳过；`onnx` 未安装 1 项跳过。
  3. Playwright 自带 Chromium 二进制未使用（按环境约定使用本机 Chrome）；未验证 Playwright 自带 Chromium 下运行结果。
  4. 无远端，未做 push/pull/fetch，未访问 GitHub；PR #44 快照之外 main 后续新增的无关测试不在本树中。