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

## C · 用户问答、历史与评测页的请求生命周期

三页原先各自维护 ticket / controller / loadNo 并直接 fetch；C 接入 B 的 `createScope()` 与 `withRetries()`，让每次用户动作都有独立通道：取消或卸载会 abort 在途请求，只有当前回合能写状态或修改地址。`safeHttpsUrl()` 统一校验外部来源链接，`safeAppPath()` 只接受本站 `/ui/` 阅读路径。

| 页面 / 状态 | 改前 | 改后 | 测试 |
| --- | --- | --- | --- |
| Ask 首屏样例失败重试 | “重新查询”固定调用 `submit(submitted)`，丢失样例标记；重试后 `sample` 变为 false | 记住 `lastAutomatic` 与 `sample`，`retryLast()` 按首屏样例的语义重新请求，成功后仍显示“示例” | `Ask: first auto-sample failure can be retried with the sample preserved` |
| Ask 重复提交、停止与卸载 | `pending` 防止重复提交，但取消和完成共用单个 `controller`，旧 catch / finally 与卸载后的异步回合仍可写 state | 每次 submit 是 `submitChannel.start()` 的独立回合，只有 `turn.current()` 能写 pending / result / error；停止按钮在 pending 时始终可用，`cancelActive()` 后输入保留并可立即提交下一问，旧回包不能覆盖它；`onUnmounted` 释放 scope | `Ask: duplicate Enter sends one request, stop clears state, and the next answer is not overwritten` |
| History 首屏列表失败 | 读取失败只留下红色文本，没有重试入口 | 幂等列表读取用 `withRetries` 最多 2 次；失败后 `role=alert` 中显示原始消息与“重试加载”，点击后恢复列表和首条详情 | `History: first-load retry works and an outdated detail response cannot change selection or location` |
| History 深链首屏失败重试 | 直接打开 `#history/<id>` 且列表首读失败时，`active` 已被清空；点“重试加载”会按当前选中项（空）重取并默认打开最新一条，把地址改成另一条 | `list()` 同时记住 `lastListStart` 与目标 id（`lastListId`）；`retryList()` 重放原偏移与原目标 id，成功后打开深链记录并把 `#history/<id>` 写回 | `History: a deep link opens the requested record after the first list load fails and retries` |
| History 快速切换 / 旧详情 | `detailTicket` 丢弃旧行，但请求不会 abort；列表删除、搜索与重新提问各自处理状态 | 统一 `listChannel` / `detailChannel` / `actionChannel` / `againChannel`，新选择 abort 旧详情；仅当前回合可写 entry、issue、`history.replaceState` 的 `#history/<id>`，慢回包不改选中项和地址 | 同上，以及 `History: stale parent lookup cannot navigate after another record is selected` |
| History 重新提问 | 等待父记录时只禁用 `busy`，未覆盖“重新提问”自身的 pending；防重复依赖同一标志 | 新增 `againBusy` 防重复；父记录回包还须通过 `turn.current()`、仍是同一 `entry` 且仍在 history 路由才写 `resumeTurn` / `repeatQuestion` / `#ask`；中途选别条后不再跳转 | 同上 |
| Evaluation 引用链接 | 以 `/^https:\/\//i` 预筛后直接 `new URL(ref.url).href`；畸形 HTTPS 抛错会把整份报告变成“无法读取这份评测报告” | `safeHttpsUrl` 只接受 trim 后 `new URL()` 成功、`protocol === 'https:'`、hostname 非空且无用户名/密码的链接，并对 `URL.href` 做规范化（含根路径尾斜杠）；`javascript:`、`data:`、`http:` 与 `https://[broken` 都不渲染，正文仍显示 | `Evaluation: malformed or non-HTTPS references are omitted while valid HTTPS links remain normalized`；`links.test.mjs` |
| Evaluation 首屏失败 / 快速切页 | 内置报告读取失败只有固定错误文本；在途读取只按计数器丢弃 | `builtin()` 的幂等读取用 `withRetries`，失败出现“重试读取”按钮；成功隐藏按钮；`loadChannel.start()` 会 abort 旧数据集请求，回包只允许当前 turn 写 `openReport` / `fail`，快速切到 passages 后旧 mixed 回包不能覆盖 | `Evaluation: first-load failure recovers via retry and an outdated dataset cannot overwrite the current one` |
| Evaluation 本机文件失败 | 本机 JSON 解析/结构错误或超过 8 MB 时 `fail(error)` 默认显示“重试读取”，点击会加载内置报告，混淆本机文件与内置报告 | 本机文件分支调用 `fail(error, true)`，隐藏 `#retry`，不请求 `/api/evaluation/*`，保留错误说明；成功的本机文件仍显示“本机文件 · 文件名”并隐藏重试 | `passage benchmark compares matched reranking, imports locally and opens real evidence`（非法 JSON 与 8 MB 边界断言） |
| Evidence 出处取消与链接 | 所有弹窗共用一个 setup 即启动的 evidence 请求；关闭/切换只靠 selection token 丢弃回包，旧 fetch 继续占用连接；仅 `url` 危险时提示，`reading_url` 单独危险时仍会静默省略 | `show(id)` 每次 `evidenceChannel.start()`；关闭弹窗（`@close`）或换选时 `closeEvidence()` 递增 selection 并 abort 旧 fetch，旧回包不写正文或错误；`url` 或 `reading_url` 任一危险都显示“来源链接不符合 HTTPS 安全规则，未显示。”，安全链接与正文仍显示；卸载由 scope 兜底 | `Evidence: unsafe source and reading URLs are not rendered but the dialog content stays visible`、`Evidence: an unsafe reading_url alone shows the HTTPS notice while the safe source link stays`、`a delayed reference response is aborted on close and cannot overwrite the last selection`、`a closed reference dialog stays closed after its request is aborted` |

### 截图（视口 1440×900 与 390×844）

- 历史列表首屏失败与重试按钮，改前/改后：[桌面改前](c-history-retry-before-desktop.png) · [桌面改后](c-history-retry-after-desktop.png) · [窄屏改前](c-history-retry-before-mobile.png) · [窄屏改后](c-history-retry-after-mobile.png)
- 评测引用畸形 HTTPS 与安全渲染，改前/改后：[桌面改前](c-evaluation-links-before-desktop.png) · [桌面改后](c-evaluation-links-after-desktop.png) · [窄屏改前](c-evaluation-links-before-mobile.png) · [窄屏改后](c-evaluation-links-after-mobile.png)

改前截图来自干净的 `origin/main`（80c3faf），改后来自本分支并已同步 `app/web` 构建产物。截图使用临时库中的合成用户 `cshotdesktop` / `cshotmobile`；历史列表错误是 route 返回的“合成：历史列表暂时不可用”。评测截图对同一份 mixed 报告的 M02 四个引用分别注入 `javascript:alert(1)`、`https://[broken`、`http://example.org/legacy` 与 `https://Example.org`：改前旧代码抛出并被错误处理器捕获，只显示“无法读取这份评测报告，请检查导出的报告格式和题目数量。”；改后仍显示 M02 详情，仅一个规范化为 `https://example.org/` 的 HTTPS 链接。脚本核对桌面与窄屏的 `scrollWidth` 均等于视口宽度，改后的 `pageerror` 为空。

### 验证

在隔离临时 SQLite、随机账号与本地 Uvicorn 下：

- `node --test tests/browser/links.test.mjs` → 3 pass
- `node --test tests/browser/user-pages.test.cjs` → 10 pass
- `node --test tests/browser/editor-and-evidence.test.cjs` → 19 pass，3 skip（2 条实时 Neo4j 对照需要 `ECG_TEST_BOLT`；1 条 Textbook 用例需要 `HEARTQA_TEST_PROFILE=textbooks`）
- `node --test tests/browser/attachments.test.cjs` → 1 pass；`node --test tests/browser/admin-state.test.mjs` → 5 pass；`node --test tests/browser/admin-source-approval.test.cjs` → 11 pass
- `node --test tests/browser/request-lifecycle.test.mjs` → 15 pass；`node --test tests/browser/request-lifecycle-browser.test.cjs` → 2 pass
- `.venv\Scripts\python.exe -m pytest -q` → 959 passed，25 skipped（411.75s）；跳过均为环境条件项（构成同 A：Neo4j 21 条、E2.1-R2 本机素材 1 条、v3 题集 2 条、缺 onnx 1 条），本次未改后端与跳过项
- `git diff --check` → 0

依赖顺序：B（请求层）→ A（管理端来源契约）→ C（本 PR）。C 的 10 条端到端用例使用 route 模拟首屏 503、延迟回包、畸形参考链接与危险出处 URL；既有 delayed / closed reference 用例已改为断言关闭/切换时旧请求被 abort（`requestfailed` 为 `net::ERR_ABORTED`），并继续验证旧回包不覆盖当前选择、关闭后弹窗保持关闭且不显示错误。

### 复测口径（2026-12-20）

以上 A/B/C 计数是在最终修复工作树（基于 `1edcbb65` 的本地 `r3-fix-60`）于本机重新实测的结果，未沿用上轮旧数字。复测从 worktree 根目录直接执行上列 `node --test ...` 与 `.venv\Scripts\python.exe -m pytest -q`；浏览器测试沿用临时 SQLite + 本地 Uvicorn + Playwright 的隔离方式（Playwright 依赖目录经 `NODE_PATH` 注入，`HEARTQA_PYTHON` 指向 `.venv/Scripts/python.exe`）。新增/改写的断言中，Evidence 关闭/切换 abort、深链首屏失败重试、`reading_url` 单独危险时的 HTTPS 提示在修复前 `1edcbb65` 旧产物上失败、修复后通过；Ask 自动样例重试的完整语义、本机文件非法 JSON 与 8 MB 边界在 `1edcbb65` 上已通过，本轮补断言锁定（本机文件修复的基线对照为 `e07367d`）。`git diff --check` → 0；修复说明与前后对照日志见 `runtime/reviews/round2-20261219/fixes/pr-60.md`。
