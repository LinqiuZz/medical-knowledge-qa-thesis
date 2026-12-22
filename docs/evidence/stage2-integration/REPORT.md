# 阶段 2 本地整合报告（local/stage2-integration）

日期：2026-12-22

- 整合工作区（最终冻结克隆）：`%TEMP%\opencode\stage2-integration`（LF 检出，`core.autocrlf=false`，`core.eol=lf`）
- 分支：`local/stage2-integration`
- 整合合并提交（代码定版，不含本报告）：`6e5081138009c0bba55b564b6d09f4be82200afb`
  - 父提交：`874277a32a9f171be1d133c61233ca03f56d7e9e`（cand25 + 证据线修复候选）、`6bf55620cd8be7112d460b9f285169cc4af62eab`（阶段 1 `backend1/integration-all`）
  - 合并提交 tree：`348bec552a5603cdc5a8162e6658faca0a5d373e`
- 最终冻结 HEAD：本报告提交（报告提交后不再改动；验证时以 `git rev-parse HEAD` / `HEAD^{tree}` 为准）。#85/#83 证据在最终 HEAD 上重跑，顶层 `candidate_commit` / `candidate_tree` 与最终 HEAD/tree 一致、`dirty=false`。
- 只读来源（未修改，`git status` clean，HEAD/tree 未变）：
  - `D:\medical-knowledge-qa-work\backend1-main` 分支 `backend1/integration-all` HEAD `6bf55620cd8be7112d460b9f285169cc4af62eab`，tree `2f31fa21c76a454767d8fb0656fba7a0d11bc320`
  - `%TEMP%\opencode\fix-h25` 分支 `local/evidence-h25-fix` HEAD `874277a32a9f171be1d133c61233ca03f56d7e9e`，tree `0062dc4a65348efaeda76708b562ae908acfb1a8`
  - 来源均为本地只读 clone/fetch；未 push/merge/close/release，未改远端、未联网 GitHub、未调用真实模型/provider/Neo4j/Langfuse（验证时云密钥为空）。

## 1. 祖先关系与纳入来源

- 共同祖先（merge-base）：`ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`（基线 main 快照）。
- `git merge-base --is-ancestor 4a47a26 874277a` 为真：`4a47a267bd17af0eafd50157e12fcfec32786412`（tree `f9fef2408b84e2e292a4eb8f58a38676c7314630`）是 `874277a` 祖先；未重复 cherry-pick `4a47a26` / `eb30837` / `90f0be66` / `6e1de76` / `7744642`。
- `6bf5562`（阶段 1 合并：PR #44 快照 + #82 + #80/#81 + #79 + #84 + #41-B + O1/O2 + #13 溯源）作为第二个父提交并入；合并前 `git merge-tree --write-tree` 列出 11 个文本冲突文件，实际 `merge --no-ff` 亦为同一批。
- `874277a` 侧保留：证据线修复 A-01..A-16/B 类、#33 三入口安全短路、#45 附件授权、#52 usage_governance/Lease、#34/#37、#28/#27/#26/#29/#38/#10/#14、b315e48+30671ee+e39c545+72f08dc+a6206c1 等价、前端幂等键 + 响应体防御 + `idempotency.js` / `response.js`。
- 阶段 1 侧保留：#84 组件拆分（Ask 父状态 + AskAttachments/AskAttachmentPicker/AskSubmitControls/AnswerPanel/AnswerCard/TraceDetails/AttachmentReferences、AdminEvaluation 拆分、`qaView.js`/`evaluationBoard.js`）、#41-B `request.js`、#79 按需百科、O1/O2 修复（evaluation.js onPopState/dispose、service.js restoreSeq/restoreRequest/requestError guard、BroadcastChannel reload 恒定）、#13 provenance/citations/relations、#80/#81 索引覆盖率缓存、#82 preflight_batch/publication 去环、#44 构建代际/维度清理、#70 可见性、board.py REPORT 路径修复。

## 2. 冲突文件与逐项取舍

文本冲突（11 个）：

| 文件 | 取舍 |
| --- | --- |
| `app/jobs.py` | 导入合并为 `usage_governance` + `can_verify_revisions`；保留 874277a 的 `identity_scope("background","jobs")`/`category_scope("background_index")`，同时保留阶段 1 的图谱同步版本校验与 submit 失败清理。 |
| `app/textbooks.py` | 取阶段 1 侧：保留 #80/#81 `shelf_state`（含 `state` 缓存键）与 #70 可见性（同来源已发布活动修订）。同时恢复被 874277a 的 PR #52 快照误删的 #70 回归测试 `test_revised_edition_visibility_follows_published_source`。 |
| `app/vector_index.py` | 以阶段 1 侧为基准（#44 构建代际/按维度清理、#80/#81 coverage 缓存/文件身份失效），保留 874277a 的 `copy_context().run` 线程上下文传播（保证 usage governance/并行上下文）。 |
| `app/web/app.js`、`app/web/style.css` | 冲突标记文件不手工拼接；由合并后的 `frontend` 重新 `npm run build` 生成并提交。 |
| `benchmarks/model_arms.py`、`benchmarks/multihop_runner.py`、`tests/test_multihop_ablation.py` | #29 三件套以 874277a 为准（主错误保留、cleanup/close 异常处理、付费调用计数与回归测试，包含证据候选追加的 29 行）；不采用阶段 1 快照的旧版回退。 |
| `frontend/src/Ask.vue` | 以阶段 1 拆分后的父组件为基础，注入 874277a 的 `beginQuestion()/settleQuestion()` 与 `api()` 第 5 参 `questionKey`；`safeAnswer/safeTrace/safeClaims/safeCitations` 与稳健 `citations()` 下沉到 `qaView.js`（AnswerCard/TraceDetails 使用同一归一化结果）。 |
| `frontend/src/service.js` | 以阶段 1 生命周期/restore guard/按需百科实现为骨架，合并 874277a：`api(path, body, method, options, key)` 兼容第 5 参 questionKey 或 `options.key`，写入 `Idempotency-Key`，对带键请求 `withReconnect`；使用 `classifyBody`/`invalidJsonError`，`networkError` 统一 `status:0/network:true/reconnect`；保留 `requestError` 的 `entities`、`retryAfterMs` 与 `reconnect=false`；流式在收到任何 SSE 事件后绝不重放、未收到事件时可同键重连 1 次；`download()`/`refresh()`/`loadCatalog()` 行为保持阶段 1。 |
| `tests/browser/README.md` | 合并两侧条目：保留 idempotency/response-body 说明，并加入 request-lifecycle/request-lifecycle-browser 说明与命令。 |

非冲突但必要的整合期修正：

- `app/board.py`：恢复 `REPORT` 指向 `benchmarks/results/independent-v2/run.json`（阶段 1 修复；874277a 的 PR #52 快照曾回退为 `independent/run.json`）。
- 导入环清零：新增叶子模块 `app/request_context.py` 存放 `budget` 与 `experiment` 两个 ContextVar；`gateway.py`/`retrieval.py` 从该模块导入（`gateway.budget`、`retrieval.experiment` 仍为同一对象）；`usage_governance.py` 改为读取 `request_context`，不再函数级导入 `gateway`/`retrieval`。`tests/test_import_cycles.py` 10 passed，0 环。
- 前端错误语义统一：`frontend/src/response.js` 的 `INVALID_JSON_MESSAGE` 合并阶段 1 的“无法识别”匹配与 874277a 浏览器测试所需文案前缀；`invalidJsonError` 附带 `code='invalid_response'`/可选 `cause`；`service.js` 流式未终止错误文案同时覆盖两侧断言（“流式回答中断，请重新提问。”与“结束事件前中断”）；`status:0/network:true` 传输错误统一 `reconnect` 语义。
- `frontend/src/qaView.js`：新增安全归一化并由 `answerCards()` 使用；`citationsFor()` 过滤非字符串引用并为缺失引用补 `{id}`，保持原有测试身份/顺序断言。
- 行尾/编码：清理合并带入的阶段 1 新增文本文件中的 CRLF/BOM（含日志与 `issue13` 产物），并对两处证据日志去除行尾空白；`git ls-files --eol` 无 `w/crlf`；改动文件无 UTF-8 BOM；未修改历史 `benchmarks/results/*` 旧文件（保留其原有 BOM）。
- 自动合并确认：`app/api/maintenance.py` 同时保留阶段 1 的 `publication.publish_batch`/`index_availability`/#13 provenance 路由与 874277a 的 `usage_governance.report()`；`app/properties.py`、`app/qualification.py`、`app/qualification_adapter.py`、`app/qualification.py` 等继承 874277a 证据修复（阶段 1 PR 快照版本为旧回退，未采用）；`app/api/evaluation.py`、`app/api/waveforms.py`、`app/ecg.py`、`app/lingshu.py`、`tests/test_backend.py` 两侧一致保持不变。

## 3. 构建

环境：Node v24.19.0 / npm 11.17.0 / Vite 8.3.8；离线 `npm ci --offline`（added 37 packages，0 vulnerabilities）。

| 产物 | 字节 | SHA-256 |
| --- | ---: | --- |
| `app/web/app.js` | 324948 | `A333620D4E5F91CD6EE6142CFF9551925C7F586E485767AEB178389527CC0DEA` |
| `app/web/style.css` | 65630 | `1564F3C48F4D2BA842DB41B9568598D401A2194DF6D8289459C6AC7D0A82462E` |

- `npm run build` 连续两次均 2279 modules transformed，两个产物 SHA-256 两次完全一致；`git status` 无构建后差异。
- `style.css` 与阶段 1 字节数相同、SHA 不同仅因 `Ask.vue` 内容变化导致 scoped 样式 id 哈希变化（`data-v-fb3344bb` → `data-v-f7c2f999`）。

## 4. 测试与验证数字

环境：Python 3.14.6 / pytest 9.1.1（无 Python 3.12，未验证 3.12 差异）；`PYTHONPATH=D:\medical-knowledge-qa-work\deps-fc996`；清空 `NEO4J_URI`/云模型 key/Langfuse key；浏览器使用本机 Chrome（`HEARTQA_CHROMIUM`）+ `NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules` + `HEARTQA_PYTHON=python`；日志在 `%TEMP%\opencode\stage2-evidence\`。

### 4.1 Python / pytest

- 全量：`python -X utf8 -m pytest -q -rs --tb=short`
  - **1523 passed, 26 skipped, 0 failed, 1 warning in 395.48s**（collect：1549 tests）
  - 26 项 skip 明细：Neo4j 相关 22（`tests/test_audit_qa.py` 20 项，`tests/test_backend.py:197` 1 项，`tests/test_publication_consistency.py:1736` 1 项）；本地运行产物/私有数据 3（`tests/test_jev_calibration_e2.py:570` 1 项、`tests/test_multihop_ablation.py:663/677` 2 项）；缺 `onnx` 1（`tests/test_onnx.py:10`）。
- #38 相关专项：`tests/test_eval_integrity.py tests/test_acceptance_38_10.py tests/test_jev_calibration.py tests/test_jev_calibration_e2.py` → **126 passed, 1 skipped in 3.49s**。
- 导入环：`tests/test_import_cycles.py` → **10 passed**（0 环）。
- 关键后端专项（import cycles + usage governance/gap + model budget + parallel context + textbooks + source contract/api/report）→ **118 passed**。

### 4.2 前端纯逻辑（Node）

`node --test tests/frontend/*.test.mjs tests/browser/*.test.mjs` → **53 passed / 0 failed**：

- `tests/frontend/idempotency.test.mjs` 7
- `tests/frontend/response.test.mjs` 7
- `tests/frontend/restore-guard.test.mjs` 8
- `tests/frontend/components.test.mjs` 4
- `tests/browser/request-lifecycle.test.mjs` 27

### 4.3 浏览器（Playwright + 本机 Chrome）

| 文件 | 结果 |
| --- | --- |
| `tests/browser/attachments.test.cjs` | 1 pass / 0 fail |
| `tests/browser/editor-and-evidence.test.cjs` | 19 pass / 0 fail / 3 skipped |
| `tests/browser/components.test.cjs` | 5 pass / 0 fail |
| `tests/browser/eval-spa-lifecycle.test.cjs` | 4 pass / 0 fail |
| `tests/browser/request-lifecycle-browser.test.cjs` | 2 pass / 0 fail |
| `tests/browser/wiki-fallback.test.cjs` | 4 pass / 0 fail |
| `tests/browser/wiki-navigation.test.cjs` | 2 pass / 0 fail |
| `tests/browser/idempotency.test.cjs` | 5 pass / 0 fail |
| `tests/browser/response-body.test.cjs` | 5 pass / 0 fail |
| 合计 | **47 pass / 0 fail / 3 skipped** |

- 验收 pattern（attachments + editor-and-evidence 名称过滤）→ **5 pass / 0 fail**。
- `editor-and-evidence` 3 skip：2 项需实时 Neo4j 对照、1 项需 `HEARTQA_TEST_PROFILE=textbooks`。
- 浏览器测试覆盖 1440×900 与 390×844 无横向溢出、无 pageerror/console render crash（由各测试断言）。

### 4.4 证据绑定（最终 HEAD 实测）

DB 使用只读复制自 `%TEMP%\opencode\fix-h25-evidence\db-final.sqlite3` 的副本（每项独立副本），输出在 `%TEMP%\opencode\stage2-evidence\`。

- `python -X utf8 -m benchmarks.evidence_pairs <db副本> <out>`：
  - 顶层绑定：`candidate_commit=<最终 HEAD>`、`candidate_tree=<最终 tree>`、`dirty=false`、`base_commit=4a47a267...`、`base_tree=f9fef240...`、`reference_commit=90f0be66...`、`passages=2207`、`model=not_run`。
  - 各 arm：`original-4` strict 2/5、false_refusal 3、false_allow 0、wrong_citation 0；`shadow-4` strict 2/5；`controlled-4` strict 2/5；`original-16` strict 3/5；`shadow-16` strict 3/5、projected_strict 4；`controlled-16` strict 4/5；全部 `external_calls=0`。
- `python -X utf8 -m benchmarks.evidence_pairs <db副本> <out> --holdout`：
  - 顶层绑定同上，`extra_development_set=true`；全部 4 arm `strict=6/10`、`false_allow=0`、`wrong_citation=0`、`external_calls=0`；`shadow-16` projected_strict 7。
- `python -X utf8 -m benchmarks.paired_replay <db副本> <out>`：
  - 顶层绑定同上，`dirty=false`，`rows=16`。
  - 与 `4a47a26` 基线（`fix-h25-evidence/replay.json`）仅 4 条 `gap` 差异（行索引 2/3/6/7，新增 `unsupported_direction`）；与 `15345d3`（`fix-h25-evidence/15345d3-replay-v2.json`）零差异。
- `python -X utf8 %TEMP%\opencode\review-b\evidence2\fc996-diff83.py <out>`：
  - 200 行；SHA-256 = `B16108C72D764FF039D18A67DE7134F08C0746C08E5674DE4422CDFBB0288DF5`（与 874277a 一致）。
- 证据产物顶层均无外部调用（`external_calls=0`）。

### 4.5 仓库卫生

- `git diff --check`（合并提交）：退出 0，无输出。
- `git ls-files --eol`：`w/crlf` 计数 0；改动文本文件无 BOM、无 CRLF（二进制 PNG 除外）。
- 最终工作树 `git status --porcelain=v1` 为空；来源仓库/克隆 HEAD/tree 未变且 clean。

## 5. 未纳入 / 未修复 / 未验证项

- **N1（中，已知未修）**：`app/focus.py:203-209` 句尾否定误判（如“并非事实/是不可能的/并不成立/说法错误”等），保持 874277a 冻结行为，未在本轮修改。
- **N2（中/低-中，已知未修）**：`app/numeric_semantics.py:35-55,68-70` 去 casefold 后 MG/IU/Eq/mEq/L/MMHG/KG/MMOL/BPM 等无歧义大写单位变 `insufficient`；`app/subquestion_review.py:442-447` 对相同 `140 mEq/L` 误报 `numeric_conflict`，保持 874277a 冻结行为，未在本轮修改。
- **N3–N7（低项，已知未修）**：独立复验列出的低项均未在本轮修改；启用 #47 正式路径前需处理上述 N1/N2 风险。
- 未验证真实 Neo4j / `ECG_TEST_BOLT`（22 项 pytest skip、2 项浏览器 skip）；未验证真实云模型/provider/Langfuse（云 key 清空）；未验证 Playwright 捆绑 Chromium（使用本机 Chrome）；未验证 Python 3.12（仅 3.14.6）；未执行 GitHub/PR/CI/push/merge/close/release。
- 本地运行产物/私有数据 3 项 skip（E2.1-R2 runtime、冻结 v3 开发集）与 `onnx` 缺失 1 项保持未验证。
- 阶段 1 证据日志/issue13 产物在我方分支做了行尾/空白归一（内容除行尾与两处日志行尾空格外未改）；`benchmarks/results/*` 历史旧文件未改。
- #85 holdout 为开发期合成对照集（非独立预注册 holdout）；#85/#83 为离线证据，不调用外部服务。

## 6. 残余风险

1. 为清零导入环新增叶子模块 `app/request_context.py` 并调整 `usage_governance.py`/`gateway.py`/`retrieval.py` 的 ContextVar 引用；已通过全量 pytest 与 usage/model_budget/parallel_context 专项，但未做多进程真实服务压测。
2. 前端错误文案为兼容两侧既有断言采用合并措辞（非法 JSON 与流式中断文案略长于任一单侧原文），行为与 code/重连语义已由两侧测试验证。
3. 合并后浏览器测试依赖本机 Chrome 与临时 SQLite；未验证真实生产部署、外部 Neo4j 与云端模型链路。
4. N1/N2 与 N3–N7 未修，已知会影响句尾否定、部分大写医学单位与数值冲突判定，启用 #47 正式路径前应优先处理。
5. 本次仅本地克隆内提交与本地 bundle 传输，未推送、未创建 PR、未触发 CI。
