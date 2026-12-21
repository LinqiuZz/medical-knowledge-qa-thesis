# 交叉复审缺陷修复报告（#41-B / #79 / #84 集成候选）

## 基线与范围

- 修复分支：`backend1/integration-41-84`
- 复审基线 HEAD：`309a0438f211bfa9af709625cff1f524036983f7`（实现提交 `0d97251`）
- 修复提交：本次本地提交（位于 `309a043` 之上，未 push/merge/close/release，未合并 cand25）
- 依据：后端2 交叉复审报告 `%TEMP%\opencode\cross-review-41-84-report.md` 第 2 节（P1/P2/P3）
- 环境：Windows；Python 3.14.6；Node v24.19.0 / npm 11.17.0；Playwright 1.62.1（`%TEMP%\heartqa-browser-deps\node_modules`）；Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`；无 Neo4j/云密钥，测试使用临时 SQLite + 合成/公开题集数据。

## 改动文件

- `frontend/src/Evaluation.vue`
- `frontend/src/evaluation.js`
- `frontend/src/service.js`
- `frontend/src/request.js`
- `tests/browser/eval-spa-lifecycle.test.cjs`（新增）
- `tests/frontend/restore-guard.test.mjs`（新增）
- `app/web/app.js`（由 `frontend` 目录 `npm ci && npm run build` 重新生成，未手改；`app/web/style.css` 字节未变）
- `docs/evidence/int-41-84/FIX-REVIEW.md`（本文件）及同目录 `fix-review-*.txt` 日志

## 缺陷修复说明

### 1. P1（中）：`/#eval` SPA 深链 `popstate` 泄漏与卸载后写 DOM

- **`frontend/src/evaluation.js:5-7`**：增加实例生命周期状态 `disposed`、`loadNo`、`requestController`。
- **`frontend/src/evaluation.js:491-510`**：`popstate` 改为具名 `onPopState()`，回调先检查 `disposed` 与 `$('dataset')` 是否存在；`activate()` 末尾返回 `dispose()`：置 `disposed=true`、`loadNo++`、`requestController?.abort()` 并 `removeEventListener('popstate', onPopState)`。`syncSet()` 的 `history.pushState`（`evaluation.js:480-485`）保持原样，`/ui/eval.html` 静态路径行为不变。
- **`frontend/src/evaluation.js:426-466`**：`builtin()` 在已销毁或 DOM 缺失时直接返回；每次请求创建 `AbortController` 并中止上一请求，`fetch(url, { signal })` 在卸载时被取消；响应/解析后同时检查 `disposed || idx !== loadNo`，晚到响应不再调用 `openReport()`/`fail()`。
- **`frontend/src/evaluation.js:403-424`**：本机文件导入同样检查 `disposed`/`idx`/DOM 元素，卸载后不再写 `#meta` 或 `#file`。
- **`frontend/src/evaluation.js:272-273, 377-378, 391-392`**：`openReport()`、`clearView()`、`fail()` 入口在 `disposed` 或所需 DOM（`#overview`/`#inspect`/`#meta`）缺失时直接返回，不再对已卸载 DOM 赋值抛错。
- **`frontend/src/Evaluation.vue:2-11`**：改为 `onMounted` 保存 `activate()` 返回的清理函数，`onUnmounted` 调用清理并清空引用。

### 2. P2（低/潜伏）：`service.js` `restore()` 无序号/中止守卫

- **`frontend/src/service.js:17-19, 33-53`**：
  - 增加 `restoreSeq` 与内部 `applySession(data)`（仅负责写入 `marker/account` 并重置 `repeatQuestion/resumeTurn`，保持原 `authorize` 语义）。
  - `authorize()` 在广播/应用会话前递增 `restoreSeq`，使任何在途 `restore()` 失效；外部广播、重置 `repeatQuestion/resumeTurn` 行为不变。
  - `restore()` 发出请求时记录 `seq = ++restoreSeq` 与 `started = marker`；成功仅在 `seq === restoreSeq && marker === started` 时 `applySession(data)`；catch 中若已过期直接返回（旧 401 或旧错误不清除新会话、不覆盖新身份、不抛给调用方），仅当前请求且非 401 时重新抛出，当前 401 才 `applySession(null)`。
- **`frontend/src/service.js:200-201`**：`api()` 对 `/api/auth/me`（restore 请求）不再触发通用的 `guardSession(401, ...)`，由 `restore()` 自己按序号/标记决定 401 结果，避免并发旧 restore 401 误触发 `location.replace('/#login')` 或清除新会话；其它接口及 401 过期守卫行为不变。
- **`frontend/src/service.js:23-29`**：`BroadcastChannel` 的 `message` 回调改为始终 `location.reload()`（不再要求 `account.value` 已存在）。跨标签登录/登出在另一标签页 restore 尚未完成（`account` 仍为 `null`）时也会重载同步最新 cookie 会话，关闭复审指出的同步缺口；同标签不需要广播，不会形成循环。

### 3. P3（可选 nit）

- **`frontend/src/request.js:286`**：`if (disposed | !target)` 改为 `if (disposed || !target)`。
- **`frontend/src/service.js` 文件末尾**：补上缺失的换行符。

## 新增回归测试

### `tests/browser/eval-spa-lifecycle.test.cjs`（4 项，浏览器）

- 桌面 1440×900 与窄屏 390×844 各覆盖：
  - a) `/#eval` 加载成功（`#overview`/`#inspect` 显示、48 题、`#study`/`#meta`/`#download` 正确）→ 切 `#ask`（断言 `popstate` 监听移除）→ `page.goBack()` 回到 `#eval` → 再往返两次 → 最后切 `#ask` 卸载：断言每阶段 `pageerror == []`、无 `unhandledrejection`、每次回到 `#eval` 只发出 1 次 `/api/evaluation/bridge` 请求、最终 `popstate added == removed == 4`、DOM 无重复/错写、无横向溢出。
  - b) 拦截并延迟 `/api/evaluation/bridge` 响应，在途切 `#ask` 卸载后放行响应：断言 `pageerror == []`、无 `unhandledrejection`、页面保持在 `#ask`、无已卸载 DOM 写入错误、无横向溢出。

### `tests/frontend/restore-guard.test.mjs`（5 项，Node）

复用 `request-lifecycle.test.mjs` 的全局 mock 结构（`window`、`location`、`BroadcastChannel`、可 deferred 的 `fetch`）：

- restore 挂起 → `authorize(session-B)` + 设置 `repeatQuestion='追问草稿'`/`resumeTurn={id:7}` → 旧 `/api/auth/me` 返回 `session-A/userA`：断言新身份保留、草稿/续问未被清空。
- 两次并发 `restore()`：无论旧响应先到还是后到，仅最新请求生效。
- 旧 restore 返回 401（包括新 `authorize` 后与并发 restore 场景）：不清除新会话、不触发 `location.replace` 跳转。
- 跨标签 `BroadcastChannel` 消息在 restore 挂起时也会触发 `location.reload()`。
- 当前 restore 正常响应仍会应用身份并按原逻辑重置旧草稿。

## 自测复现脚本结果（已修复）

在修复后的 worktree 上分别运行复审提供的两个脚本（通过 `REVIEW_CLONE`/`HEARTQA_CHECKOUT` 指向本 worktree）：

- `repro-restore-race.mjs`：`markerAfter = "userB"`、`account = {username:"userB"}`、`repeatQuestion = "追问草稿"`、`resumeTurn = {id:7}`（旧响应不再覆盖新身份/清空状态）。
- `repro-popstate-leak.cjs`：
  - Scenario A：`popAfterMount={added:1,removed:0}`、`popAfterUnmount={added:1,removed:1}`、`afterBack={hash:"#eval", pop:{added:2,removed:1}, pageErrors:[]}`、`finalPop={added:4,removed:3}`（脚本结束时停在已挂载的 `#eval`）、`pageErrorsTotal:[]`、`evalRequestsAfterSecondBack:1`。
  - Scenario B：`hash:"#ask"`、`pageErrors:[]`、`consoleErrors:[]`。

## 构建

- `cd frontend; npm ci`：成功，added 37 packages，0 vulnerabilities。
- `cd frontend; npm run build`：成功（vite 8.3.8，2277 modules，703 ms；`app/web/app.js` 321.89 kB gzip 101.69 kB，`app/web/style.css` 65.63 kB gzip 14.81 kB）。
- 连续两次构建产物 SHA-256 完全一致：`app/web/app.js` = `259A0F8AD4E81292F073209A07FAA623CCF8F5FEA741A80040AFF8601F3C7BDA`（321,890 B）；`app/web/style.css` = `3EB0F34CBAA3B63E5B5DA2FCE59BF6BA3C40590CF3EE7F904AC5284D79A2FB78`（65,630 B，字节未变）。日志：`fix-review-build.txt`。

## 全部验证命令与结果（均在 lane-int-41-84 / 本 worktree 执行）

浏览器变量：`NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`、`HEARTQA_PYTHON=python`、`HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`。

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `node --test tests/browser/request-lifecycle.test.mjs` | **27 passed / 0 failed / 0 skipped** | `fix-review-node-request-lifecycle.txt` |
| `node --test tests/frontend/components.test.mjs tests/frontend/restore-guard.test.mjs` | **9 passed / 0 failed / 0 skipped**（components 4 + restore-guard 5） | `fix-review-node-frontend-tests.txt` |
| `node --test tests/browser/request-lifecycle-browser.test.cjs` | **2 passed / 0 failed / 0 skipped** | `fix-review-browser-request-lifecycle.txt` |
| `node --test tests/browser/wiki-fallback.test.cjs` | **4 passed / 0 failed / 0 skipped** | `fix-review-browser-wiki-fallback.txt` |
| `node --test tests/browser/wiki-navigation.test.cjs` | **2 passed / 0 failed / 0 skipped** | `fix-review-browser-wiki-navigation.txt` |
| `node --test tests/browser/components.test.cjs` | **5 passed / 0 failed / 0 skipped** | `fix-review-browser-components.txt` |
| `node --test tests/browser/attachments.test.cjs` | **1 passed / 0 failed / 0 skipped** | `fix-review-browser-attachments.txt` |
| `node --test tests/browser/editor-and-evidence.test.cjs` | **19 passed / 0 failed / 3 skipped**（跳过 2 项需真实 Neo4j、1 项需 `HEARTQA_TEST_PROFILE=textbooks`） | `fix-review-browser-editor-and-evidence.txt` |
| `node --test --test-name-pattern='上传文本\|followup uses\|reduced motion skips\|narrow screen supports\|a missing film' tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs` | **5 passed / 0 failed / 0 skipped** | `fix-review-browser-acceptance-pattern.txt` |
| `node --test tests/browser/eval-spa-lifecycle.test.cjs`（新增） | **4 passed / 0 failed / 0 skipped** | `fix-review-browser-eval-spa-lifecycle.txt` |
| `python -m pytest -q -rs` | **995 passed / 25 skipped / 0 failed**（203.59 s） | `fix-review-pytest.txt` |
| `REVIEW_CLONE=<本 worktree> node repro-restore-race.mjs` | 通过：markerAfter=userB，草稿/续问保留 | `fix-review-repro-restore.txt` |
| `HEARTQA_CHECKOUT=<本 worktree> node repro-popstate-leak.cjs` | 通过：Scenario A/B 均无 pageErrors，监听随卸载移除 | `fix-review-repro-popstate.txt` |

pytest 25 项跳过构成与基线一致：Neo4j 21 项（`test_audit_qa.py` 20 + `test_backend.py` 1）；本地私有运行产物缺失 3 项（`test_jev_calibration_e2.py` 1、`test_multihop_ablation.py` 2）；未安装 `onnx` 1 项（`test_onnx.py`）。

## 未验证项

- 真实 Neo4j：`pytest` 21 项跳过、`editor-and-evidence` 2 项跳过，未验证实时图谱链路（本次未改后端）。
- Playwright 捆绑 Chromium 未安装/未复跑，浏览器用例仍通过 `HEARTQA_CHROMIUM` 使用本机 Chrome（Chromium 内核）。
- 真实云端模型/真实 429/Langfuse 在线统计未调用（无云密钥），沿用既有 mock/空态验证。
- 未在目标 Python 3.12 环境运行（本机 Python 3.14.6，与基线报告一致）。
- 未做真实物理多标签页人工交互验证；`BroadcastChannel` 重载同步由 Node 单测（mock `location.reload`）覆盖，浏览器用例未启动双标签页。
- 未合并 cand25、未 push/merge/close/release、未访问 GitHub。

---

## 复验后观察项 O1/O2 小修复（基线 `b79c992`）

依据：后端2 复验报告 `%TEMP%\opencode\cross-review-41-84-reverify-b79c992.md` 与后续清理任务 `%TEMP%\opencode\followup-o1-o2-to-backend1.md`。本次改动仅涉及 O1/O2 及其测试，未合并 cand25、未改后端。

### 修复内容

- **O2（`frontend/src/service.js`）**：
  - `service.js:183-184`：`api()` 用 `restoreRequest = path === '/api/auth/me' && body === undefined` 统一识别无 body 的 restore 请求（`X-HeartQA: restore`）。
  - `service.js:116-117,255-261`：`requestError()` 新增内部 `guard` 参数（默认 `true`，导出签名向后兼容）；`api()` 非 2xx 分支对 restore 请求传 `guard = !restoreRequest`，使 `requestError()` 侧同样豁免 `guardSession(401, sent)`，与入口 `service.js:205` 的豁免一致。`Profile.vue` 的 `PATCH /api/auth/me`（带 body）仍走原通用 401 守卫。
  - `service.js:50-56`：`restore()` 的 401 结果改由自身 seq/marker 守卫决定，且仅在 `started === 'guest'` 的启动恢复中 `applySession(null)`；非 guest marker 下发起的 restore 收到 401 时保留当前会话、不 `location.replace`、不抛错；其它接口/流式事件/下载 401 守卫行为不变。
- **O1（`frontend/src/evaluation.js`）**：
  - `evaluation.js:491-505`：`onPopState()` 先确认仍在评测路由（静态 `/eval.html` 或 SPA `location.hash.split('/')[0] === '#eval'`），否则直接返回，忽略离开 `#eval` 时先派发的 `popstate`；仅在解析出的合法 `?set`（缺省 `bridge`）与当前 `#dataset` 值不同时才更新并调用 `builtin()`。`/#eval` 的真实 `?set` 前进/后退与静态 `/ui/eval.html?set=` 行为不变，`syncSet()` 的 `pushState` 未改。

### 新增/修改测试

- `tests/frontend/restore-guard.test.mjs:137-180`（+3 项，共 8 项）：
  - 非 guest marker 下 `restore()` 收到 401：保留会话与草稿/续问、不 `location.replace`、不抛错，且请求头为 `X-HeartQA: restore`。
  - `PATCH /api/auth/me`（带 body）401 仍清会话并跳转 `/#login`，请求头为发送时 marker。
  - 普通接口 `api('/api/history')` 401 仍清会话并跳转。
- `tests/browser/eval-spa-lifecycle.test.cjs:104-117,177-280`：新增 `/api/evaluation/*` 的 `requestfailed` 跟踪与断言；每次离开 `#eval` 时评测请求数不增加；整个生命周期仅初始加载 + 3 次后退共 4 次评测请求；无被中止的评测请求；保留原有 `added == removed`、延迟桥响应跨卸载、无 `pageerror`/`unhandledrejection` 断言，未改弱原断言。

### 构建与验证（均在 lane-int-41-84 执行）

- `cd frontend; npm ci`（37 packages，0 vulnerabilities）+ `npm run build` 连续两次：成功（vite 8.3.8，2277 modules）；两次构建产物完全一致：
  - `app/web/app.js` SHA-256 = `DED707D2CA82A5B69C4A7C717C3962F05A6EAFFEDC9073B798209D7514345A85`（322,032 B）
  - `app/web/style.css` SHA-256 = `3EB0F34CBAA3B63E5B5DA2FCE59BF6BA3C40590CF3EE7F904AC5284D79A2FB78`（65,630 B，字节未变）
  - 日志：`fix-review-o1-o2-build.txt`
- 复现验证（`%TEMP%\opencode\reverify-restore-extra.mjs` + `repro-restore-race.mjs`）：
  - 场景 6（marker 非 guest 调用 `restore()` 收 401）：`{"account":{"username":"loggedIn"},"redirects":[],"threw":null}`（修复前为 `account:null`、`redirects:["/#login"]`）。
  - 其余场景保持：并发旧响应不覆盖、旧 401 保留 userB/草稿/续问、当前 guest 401 清空不跳转、网络错误重抛、广播 reload 2 次、旧响应竞态 `markerAfter=userB`。日志：`fix-review-o1-o2-repro-restore.txt`

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `node --test tests/browser/request-lifecycle.test.mjs` | **27 passed / 0 failed** | `fix-review-o1-o2-node-request-lifecycle.txt` |
| `node --test tests/frontend/restore-guard.test.mjs tests/frontend/components.test.mjs` | **12 passed / 0 failed**（restore-guard 8 + components 4） | `fix-review-o1-o2-node-frontend.txt` |
| `node --test tests/browser/request-lifecycle-browser.test.cjs` | **2 passed / 0 failed** | `fix-review-o1-o2-browser-request-lifecycle.txt` |
| `node --test tests/browser/wiki-fallback.test.cjs` | **4 passed / 0 failed** | `fix-review-o1-o2-browser-wiki-fallback.txt` |
| `node --test tests/browser/wiki-navigation.test.cjs` | **2 passed / 0 failed** | `fix-review-o1-o2-browser-wiki-navigation.txt` |
| `node --test tests/browser/components.test.cjs` | **5 passed / 0 failed** | `fix-review-o1-o2-browser-components.txt` |
| `node --test tests/browser/attachments.test.cjs` | **1 passed / 0 failed** | `fix-review-o1-o2-browser-attachments.txt` |
| `node --test tests/browser/editor-and-evidence.test.cjs` | **19 passed / 3 skipped / 0 failed** | `fix-review-o1-o2-browser-editor-and-evidence.txt` |
| 验收 pattern（5 项） | **5 passed / 0 failed** | `fix-review-o1-o2-browser-acceptance-pattern.txt` |
| `node --test tests/browser/eval-spa-lifecycle.test.cjs`（含 O1 新断言） | **4 passed / 0 failed** | `fix-review-o1-o2-browser-eval-spa-lifecycle.txt` |
| `python -m pytest -q -rs` | **995 passed / 25 skipped / 0 failed**（242.73 s） | `fix-review-o1-o2-pytest.txt` |

pytest 25 项跳过与基线一致：Neo4j 21 项、本地私有运行产物缺失 3 项、未安装 `onnx` 1 项。

未验证项与上节相同：真实 Neo4j/云模型、捆绑 Chromium（仍用本机 Chrome）、Python 3.12 环境、真实双标签页人工交互均未覆盖。