# 集成验证报告：#41-B 请求层 + #79 失败恢复/历史导航 + #84 组件拆分

## 基线与来源

- 分支：`backend1/integration-41-84`
- 集成基线 HEAD：`0168281f6988fbf2b452ac93cc92c5891f804879`（`main` 本地快照 `ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3` + #79 `c1ca1fe9546296ac13a15bbe88308e96b9359813` + #84 `5cd6f716a08ff57cfbacf757e861deac235ba8b7` + #84 报告）
- #79 通过版本：`c1ca1fe9546296ac13a15bbe88308e96b9359813`
- #84 通过版本：`5cd6f716a08ff57cfbacf757e861deac235ba8b7`
- #41-B（PR #46）本地复验版本：`backend1/verify-41b` = `cb0313fd777968125e90ffd33859c941517ef62a`（基于较旧 `80c3faf` 树）
- 实现提交：`0d9725141cc1a34b38ca9643c8dd8af4c23b4083`
- 本报告提交：见本分支最新 HEAD（仅新增本文件）

只从 `backend1/verify-41b` 取 PR #46 请求层相关前端源码与测试：
`frontend/src/request.js`、`frontend/src/service.js` 的请求层能力、
`tests/browser/request-lifecycle.test.mjs`、`tests/browser/request-lifecycle-browser.test.cjs`、
`tests/browser/README.md` 对应命令与说明。**未**整树合并 verify-41b 上的旧后端、benchmark、旧测试或删除项（例如该旧树中缺失的测试文件），也未引入 `docs/issue-41/` 截图二进制。

## 改动文件

- `frontend/src/request.js`（新增，来自 `verify-41b`）
  - `abortError` / `isAbortError` / `bodyReadError` / `isBodyReadError`
  - `sleep` / `parseRetryAfter` / `isTransient` / `retryDelay` / `withRetries`（幂等读重试、可取消等待、Retry-After 优先）
  - `createSseParser` / `readSse`（增量解析：LF/CRLF/CR 任意分片、BOM、注释、冒号后可选空格、多行 `data`、`event`/`id`/`retry` 不跨帧泄漏、缺空行终止的尾部事件不分发、流中断映射为 `BodyReadError`、取消抛 `AbortError`）
  - `createScope`（channel latest-wins、旧 ticket 中止、`pending`、`listen`/`timeout`/`dispose` 清理）
- `frontend/src/service.js`（以本分支 #79/#84 版本为主干融合）
  - 保留 #79/#84 全部导出与行为：`health`、`catalog`、`catalogLoading`、`catalogLoaded`、`catalogError`、`message`、`terms`、`name`、`notice`、`fail`、`account`、`repeatQuestion`、`resumeTurn`、`authorize`、`restore`、`signOut`、`$`、`esc`、`labels`、`tag`、`api`、`download`、`normalizeTerm`、`sourceLabel`、`refresh`、`loadCatalog`、`ensureCatalog`、`refreshCatalog`；`catalog`/`terms`/`name` 兼容。
  - 接入 PR #46 请求层：
    - `api(path, body, method, options = {})` 保持原参数顺序与调用兼容（`options` 可为 `null`；旧的 `{ signal, receive }` 流式参数形状直接兼容）；未传 `signal` 时不写入 `opt.signal`。
    - SSE：经 `request.js` 增量解析；`result` 事件才是唯一成功终止；只有 `[DONE]`/`done` 而无 `result` 抛 `stream_incomplete`；流在终止事件前结束/缺终止事件失败；`error` 事件读取 `status`（缺省 500，可重试）与 `detail`、`retry_after`；SSE 响应体读取中断归一为 `status: 0, network: true` 可重试网络错误。
    - HTTP 错误：非 2xx 读取响应文本后 `requestError` 统一形状；支持 FastAPI 校验明细（`article` 过滤、字段中文标签、数字下标 +1）、`detail.entities`、`message` 字符串；429/流式 `Retry-After` 解析为 `retryAfterMs` 并在 429 消息追加“约 N 秒后重试”；空响应 `parsed: false` 不再被当作成功 JSON；非法 JSON 抛 `code: 'invalid_response'` 且不误报网络错误；空 204/205 返回 `{}`；网络失败/JSON/下载响应体读取中断归一为 `status: 0` 网络错误；读取中途取消保持 `AbortError`。
    - 401 守卫：捕获发请求时的 session marker；仅当 `status === 401 && sent !== 'guest' && sent === marker` 时 `authorize(null)` + `location.replace('/#login')`；过期 401 不清除新会话、不跳转；覆盖普通响应、流式 `error` 事件、下载，以及 401 响应体读取中途失败的情况。
    - `download()` 接入同一网络错误/401/Retry-After 处理，非 2xx 非 JSON 响应保留 HTTP 状态。
    - `refresh()` 保持 #79“仅请求 `/health`”的按需行为，同时接入 #41-B 生命周期：新 `refresh()` 中止旧请求、ticket 隔离，旧请求因被替换中止时静默返回、过期响应不覆盖 `health`。
    - `loadCatalog(force)` / `ensureCatalog` / `refreshCatalog` 保持 #79 按需加载、`catalogLoading` 防重入、`catalogLoaded`/`catalogError`、`catalogTicket` 防旧响应覆盖与 401 语义；失败时清空 `catalog` 并记录错误消息供页面重试。
  - 冲突处理：`verify-41b` 的 `service.js` 让 `refresh()` 同时请求 `/health` 与 `/api/wiki`，与 #79“`refresh` 仅 `/health`、百科目录按需加载”直接冲突。本集成保留 #79 语义，并相应调整 `request-lifecycle.test.mjs` 中 `refresh...` 这一条用例（总数仍为 27）：断言 `refresh()` 只请求 `/health`、新请求中止旧请求且过期响应不覆盖，同时断言 `loadCatalog()` 按需请求 `/api/wiki` 并更新 `catalog`/`catalogLoaded`/`catalogError`。未删除或削弱 #79/#84 任何既有断言。
- `tests/browser/request-lifecycle.test.mjs`（新增自 `verify-41b`，1 条 refresh 用例按上述融合语义调整；27 项）
- `tests/browser/request-lifecycle-browser.test.cjs`（新增自 `verify-41b`；2 项）
- `tests/browser/README.md`（补充两条 request-lifecycle 命令与说明）
- `app/web/app.js`（由 `frontend: npm run build` 重新生成，包含请求层/SSE/按需目录代码；未手改产物）
- `docs/evidence/int-41-84/REPORT.md`（本文件）

## 构建核对

- `cd frontend; npm ci`：成功，added 37 packages，0 vulnerabilities。
- `cd frontend; npm run build`：成功；产物 `app/web/app.js` 321.04 kB（gzip 101.37 kB）、`app/web/style.css` 65.63 kB（gzip 14.81 kB）；`style.css` 与基线字节一致未变化，`app.js` 按最终源码重新生成。最终源码修改后再次构建结果一致。
- 产物核对：`app/web/app.js` 含 `回答流在结束事件前中断`（请求层）与 `catalogError`/`loadCatalog`（按需目录）相关编译代码。

## 命令与结果（均在集成分支上）

环境：Windows，Python 3.14.6，Node v24.19.0，npm 11.17.0；浏览器用例使用
`NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`、`HEARTQA_PYTHON=python`、
`HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`；无 Neo4j/云密钥，临时 SQLite。

| 命令 | 结果 |
| --- | --- |
| `node --test tests/browser/request-lifecycle.test.mjs` | **27 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/request-lifecycle-browser.test.cjs` | **2 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/wiki-fallback.test.cjs` | **4 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/wiki-navigation.test.cjs` | **2 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/components.test.cjs` | **5 passed / 0 failed / 0 skipped** |
| `node --test tests/frontend/components.test.mjs` | **4 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/attachments.test.cjs` | **1 passed / 0 failed / 0 skipped** |
| `node --test tests/browser/editor-and-evidence.test.cjs` | **19 passed / 0 failed / 3 skipped**（跳过：2 项需实时 Neo4j 对照；1 项需 `HEARTQA_TEST_PROFILE=textbooks`，本次默认 `full`；测试仍出现 Python asyncio 关停时 `ConnectionResetError` 日志，不影响通过） |
| `node --test --test-name-pattern="上传文本\|followup uses\|reduced motion skips\|narrow screen supports\|a missing film" tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs` | **5 passed / 0 failed / 0 skipped** |
| `python -m pytest -q -rs` | **995 passed / 25 skipped / 0 failed**（223.46s） |

pytest 25 项跳过原因：Neo4j 相关 21 项（`test_audit_qa.py` 20 + `test_backend.py` 1）；本地私有运行产物缺失 3 项（`test_jev_calibration_e2.py` 1、`test_multihop_ablation.py` 2）；未安装 `onnx` 1 项（`test_onnx.py`）。

## 剩余阻塞与未验证项

- PR #56 / #60 的管理页/用户评测页仍未包含在本基线中（任务说明的缺失项），本次未新增。
- Playwright 捆绑 Chromium 二进制未安装成功/未复跑；本轮浏览器用例统一通过 `HEARTQA_CHROMIUM` 使用本机 Chrome（Chromium 内核）。
- 无 Neo4j：`editor-and-evidence` 中 2 项实时双路/三路对照与 pytest 中 21 项 Neo4j 用例跳过；真实图谱对照未验证。
- 无云密钥：真实 Lingshu 流式/云端模型未运行，流式与 429/缺终止事件通过单元测试与 Playwright 路由拦截/mock SSE 验证。
- 无 Langfuse：仅验证未连接空态与 mock 空态。
- `docs/issue-41/` 的旧截图未复制到本分支（仅集成请求层源码与测试，不需要旧截图作为运行依赖）。