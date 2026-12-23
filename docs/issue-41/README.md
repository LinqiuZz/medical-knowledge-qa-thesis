# Issue #41 前端工作台验收证据

以下证据只在隔离的临时 SQLite 数据库与本地 Uvicorn 上生成，没有连接 Neo4j、云端模型或任何真实资料。B 的截图使用游客身份；A 的截图使用仅存在于临时库的合成审核员账号（“合成审核员”）。截图中的来源、正文与审核意见均为合成文本，不含 Cookie 或本机路径。

## A · 管理端来源契约、批次结果与任务反馈

| API / 状态 | 旧行为 | 新行为 | 测试 |
| --- | --- | --- | --- |
| 来源契约读取 | 管理端没有读取来源契约的只读接口，无法显示声明、审批记录 | 新增管理员只读 `GET /api/admin/source-contracts`（按 source、updated 倒序）与 `GET /api/admin/source-contracts/{source}/{digest}`，详情附 `review_log`（倒序），未知摘要返回 404；两条都使用既有 `auth.admin`，匿名 401、普通用户 403 | `tests/test_source_contract_api.py` |
| 修订与契约摘要 | `GET /api/revisions/{rid}` 没有内容摘要 | 响应增加 `digest = article_digest(article)`，原有字段保持不变；UI 按摘要精确匹配相同内容的来源契约 | `test_revision_detail_exposes_digest_for_contract_linking`，浏览器用例 |
| 预检 / 登记 / 审核 | 预检只返回原因代码，管理页没有表单和审批记录 | `#contract-form` 填写来源类型、授权范围、版次、责任人及逐段章节/页码/定位；`#contract-preflight` 同时显示中文原因与原始 code；可登记、通过、退回并显示审核人、时间、备注；切换所选修订会取消在途动作，迟到的登记/审核响应不会应用到新选择也不提示成功 | `source contract UI: digest, preflight labels, register, review and audit log`、`late source-contract register and review responses for a previous selection are ignored` |
| 来源契约批次 | 批量导入只有接口结果，管理页没有逐项反馈 | `BatchOutcome` 显示创建 / 拒绝 / 跳过计数，逐 source 显示原因标签、原始 code 与已创建来源；0 计入空态有独立文案。浏览器用例覆盖 1 创建 / 1 拒绝 / 1 跳过。已创建修订的来源/版本元数据查询遇瞬态失败会重试一次；仍失败时保留占位 id，并显示「重试读取来源信息」按钮，恢复后补出来源与版本 | `contract batch UI...`、`created revision metadata failures stay visible and can be retried`、`admin-state.test.mjs` |
| 后台任务反馈 | 管理页没有任务列表和提交入口 | 新增 `AdminJobs`：运行中每 2 秒轮询；429 按 `Retry-After` 显示等待并禁用提交；轮询中断保留旧行并自动重试；失败任务显示安全错误文案和 code；成功但 0 创建 / 0 拒绝 / 0 跳过的 import 明确显示“任务已完成，但导入结果为空”；已创建草稿元数据读取失败同样可重试 | `a real failed import job...`、`poll interruption...`、`a 429 job submission...`、`admin-state.test.mjs` |
| 历史版本回滚 | 发布 / 下架后无法从历史版本重新发布 | 仅管理员且状态为 `withdrawn` 或 `superseded` 时才显示“回滚到此历史版本”；确认框说明将回滚的目标版本；撤销确认不会发请求，确认后调用回滚 API 并刷新；编辑内容未保存时按钮禁用 | `rollback is confirmation-gated...` |
| 批次发布后的未保存草稿 | 保留旧 `base`，从未保存草稿点保存恒 409「当前发布版本已变化，请刷新」 | 后台刷新保留编辑内容与编辑票据，同时把保存基线切到新的现行发布版本，并在编辑器显示 `#draft-rebased` 提示；点击保存返回 201，新草稿基于新发布版本、标题为未保存的修改 | `publishing the selected source in a batch refreshes its revision and rebases the preserved draft` |
| 初始加载失败 | 加载失败后停留在“正在加载维护资料…” | 显示常驻错误与重试按钮，幂等读请求用 `withRetries` 最多 2 次退避；重试成功后恢复仪表盘 | `initial maintenance load failure...` |
| 生命周期与权限 | 旧管理页用自建 request / disposed 计数器 | `Admin.vue` 加载/动作、`AdminSourceApproval` 与 `AdminJobs` 的读取接入 `createScope` / `withRetries`，卸载释放通道与定时器；旧 edit 响应继续按 ticket 丢弃。普通用户无维护导航，直接打开 `#admin` 被带回问答页，服务端仍返回 403 | 浏览器用例、`test_source_contract_admin_routes_require_admin` |

新接口的 404 文案为“来源契约不存在”。`GET /api/revisions/{rid}` 仅在原响应上追加 `digest`，现有发布、审核与回滚接口不改签名。

### 截图（视口 1440×900 与 390×844）

- 来源契约与审批记录，改前/改后：[桌面改前](a-source-before-desktop.png) · [桌面改后](a-source-after-desktop.png) · [窄屏改前](a-source-before-mobile.png) · [窄屏改后](a-source-after-mobile.png)
- 批次结果，改前/改后：[桌面改前](a-batch-before-desktop.png) · [桌面改后](a-batch-after-desktop.png) · [窄屏改前](a-batch-before-mobile.png) · [窄屏改后](a-batch-after-mobile.png)
- 后台任务反馈，改前/改后：改前 [桌面](a-jobs-before-desktop.png) · [窄屏](a-jobs-before-mobile.png)；改后失败 [桌面](a-jobs-failed-after-desktop.png) · [窄屏](a-jobs-failed-after-mobile.png)、空结果 [桌面](a-jobs-empty-after-desktop.png) · [窄屏](a-jobs-empty-after-mobile.png)、刷新中断 [桌面](a-jobs-interrupted-after-desktop.png) · [窄屏](a-jobs-interrupted-after-mobile.png)、429 冷却 [桌面](a-jobs-429-after-desktop.png) · [窄屏](a-jobs-429-after-mobile.png)
- 回滚按钮（可用 / 草稿未保存时禁用），改前/改后：改前 [桌面](a-rollback-before-desktop.png) · [窄屏](a-rollback-before-mobile.png)；改后可用 [桌面](a-rollback-enabled-after-desktop.png) · [窄屏](a-rollback-enabled-after-mobile.png)、禁用 [桌面](a-rollback-disabled-after-desktop.png) · [窄屏](a-rollback-disabled-after-mobile.png)

改前截图来自干净的 `origin/main`（80c3faf），改后来自本分支并已同步 `app/web` 构建产物。来源契约与批次两组截图使用同一份合成来源和审核意见；改前的管理页没有来源契约、批次导入、后台任务面板或回滚按钮。后台任务与回滚截图同样只使用隔离的临时 SQLite 与合成数据：失败任务为真实 `revision_conflict` 导入任务；空结果、刷新中断与 429 由 Playwright 路由拦截返回对应响应（与浏览器回归同一构造方式）；回滚截图使用合成的已替代 v1。回滚确认框是浏览器原生 `confirm`，页面截图不能包含原生对话框；截图脚本记录了实际弹窗文案「确认将 shotrollback 回滚到 v1（历史版本）？\n回滚后当前发布内容会保留为历史版本。」并取消，按钮可用/禁用状态见截图。新增截图脚本核对过 1440 / 390 视口的 `scrollWidth` 均未超过视口宽度，且每页 `pageerror` 为空；新增图均为 1440×900 或 390×844。

### 验证

在隔离临时 SQLite 和随机管理员账号下：

- `node --test tests/browser/admin-state.test.mjs` → 7 pass
- `node --test tests/browser/admin-source-approval.test.cjs` → 13 pass
- `node --test tests/browser/editor-and-evidence.test.cjs` → 19 pass，3 skip（2 条实时 Neo4j 对照需要 `ECG_TEST_BOLT`；1 条 Textbook 用例需要 `HEARTQA_TEST_PROFILE=textbooks`）
- `node --test tests/browser/attachments.test.cjs` → 1 pass
- `node --test tests/browser/request-lifecycle.test.mjs` → 15 pass；`node --test tests/browser/request-lifecycle-browser.test.cjs` → 2 pass
- 全量 `pytest -q -rs` → 959 passed，25 skipped（Round 2 复审在 b64b105 上复跑 396.38s；跳过为 Neo4j 21、E2.1-R2 运行时产物 1、私有 v3 题集/本机库 2、未安装 onnx 1）；本次仅改前端与浏览器测试，未改任何 Python 文件；复跑 `tests/test_source_contract.py tests/test_source_contract_api.py` → 15 passed（8.66s）
- `cd frontend && npm run build` → Vite 8.3.8，2257 modules；`app/web/app.js`、`style.css` 与源码同步
- `git diff --check` → 0

依赖顺序：B（请求层）→ A（本 PR）→ C（用户评测页面）。`admin-source-approval.test.cjs` 的回归包含：切修订延迟响应不覆盖当前选择（含迟到的契约登记/审核响应）、批次发布后保留的未保存草稿基于新 base 保存成功、批次元数据失败重试、完整的管理员登录、审核 / 批量 / 任务反馈、普通用户权限与首屏错误恢复。

## B · 请求层与流式生命周期

| API / 状态 | 旧行为 | 新行为 | 测试 |
| --- | --- | --- | --- |
| `/api/qa/stream` 缺 `result` 终止事件 | 仅能按 `\n\n` 分隔；流结束即 accept，页面显示“流式回答中断，请重新提问。” | 增量解析 CRLF/LF/CR、任意分片、多行 `data:`；只有 `result`（或携带 result 的 `done`）算成功，缺终止事件明确报未完成，页面不渲染正文 | `request-lifecycle.test.mjs`, `request-lifecycle-browser.test.cjs` |
| `/api/qa/stream` 429 事件 / 429 HTTP 响应 | 丢弃 `retry_after` 头，页面只说“请求过于频繁” | Error 保留 `status`、`retryAfterMs`；429 文案追加“约 N 秒后重试” | 同上，以及 `api... HTTP responses...` |
| 401 与快速切换账号 | HTTP 与下载检查发出请求时的 `marker`；SSE 事件只抛出正文错误 | HTTP 响应、SSE `error` 事件、下载统一使用过期会话守卫；过期 401 保留新会话，当前会话 401 跳转登录 | `request-lifecycle.test.mjs` 分别注入 HTTP、SSE 事件和下载 401 |
| 任意取消 / 页面卸载 | 各组件自建 ticket/timeout；卸载后继续写 state | 新增 `createScope()`：按通道取消旧 ticket、abort 在途 fetch、清定时器与监听；`withRetries()` 只在幂等读任务上按退避或 `Retry-After` 重试 | `a request scope...`, `withRetries...` |
| 网络断开（含响应体读取中途） | 裸 TypeError 文本；JSON 读取中断被吞成 `{}` | fetch 拒绝与 SSE/JSON/下载响应体读取中断统一成 `status: 0`、可重试的中文网络错误；非法 JSON 明确报错而不返回 `{}`，非 JSON 的 HTTP 错误保留原状态码 | 直接拒绝 `fetch`、SSE 事件后断流、JSON 与下载响应体读至一半失败、非法 JSON 响应及 HTML 错误页；另覆盖 JSON 响应体读取中途取消仍抛 `AbortError` |

### 截图（1440×900 与 390×844）

- 缺终止事件，改前/改后：[桌面改前](b-incomplete-before-desktop.png) · [桌面改后](b-incomplete-after-desktop.png) · [窄屏改前](b-incomplete-before-mobile.png) · [窄屏改后](b-incomplete-after-mobile.png)
- 429 等待，改前/改后：[桌面改前](b-rate-limit-before-desktop.png) · [桌面改后](b-rate-limit-after-desktop.png) · [窄屏改前](b-rate-limit-before-mobile.png) · [窄屏改后](b-rate-limit-after-mobile.png)

改前截图来自干净的 `origin/main`（80c3faf）；改后来自本 PR 分支并已同步 `app/web` 构建产物。

```powershell
$env:NODE_PATH = Join-Path $env:TEMP 'heartqa-browser-deps\node_modules'
$env:HEARTQA_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node --test tests/browser/request-lifecycle.test.mjs
node --test tests/browser/request-lifecycle-browser.test.cjs
```
