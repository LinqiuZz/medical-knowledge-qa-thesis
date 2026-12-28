# 浏览器回归

从项目根目录运行。需要 Node.js、已安装项目 Python 依赖的环境，以及 Playwright Chromium。测试启动独立的本机 Uvicorn 和 Chromium，使用临时 SQLite 与随机维护账号。测试结束清理临时库。

```powershell
# request-lifecycle.test.mjs 从 frontend/src 加载 Vue，需先按锁文件安装依赖
npm ci --prefix frontend --no-audit --no-fund --prefer-offline
$browserDeps = Join-Path $env:TEMP 'heartqa-browser-deps'
npm install --prefix $browserDeps --no-package-lock playwright@1.62.1
node (Join-Path $browserDeps 'node_modules/playwright/cli.js') install chromium
$env:NODE_PATH = Join-Path $browserDeps 'node_modules'
$env:HEARTQA_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node --test tests/browser/liquid-glass.test.mjs
node --test tests/browser/liquid-glass-engine.test.mjs tests/browser/liquid-performance.test.mjs
node --test tests/browser/editor-and-evidence.test.cjs
node --test tests/browser/attachments.test.cjs
node --test tests/browser/ui-components.test.cjs
node --test tests/browser/request-lifecycle.test.mjs
node --test tests/browser/request-lifecycle-browser.test.cjs
node --test tests/browser/wiki-catalog.test.mjs
node --test tests/browser/wiki-failure-isolation.test.cjs
node --test tests/browser/admin-state.test.mjs
node --test tests/browser/admin-source-approval.test.cjs
node --test tests/browser/links.test.mjs
node --test tests/browser/user-pages.test.cjs
node --test tests/browser/idempotency.test.cjs
node --test tests/browser/response-body.test.cjs
```

完整回归可在上述依赖和环境变量就绪后执行。默认数据会跳过双语教材用例，以下命令单独补测该用例并恢复原数据配置。实时图谱用例仍需下文的独立 Neo4j 环境。

```powershell
node --test --test-concurrency=1 tests/browser/*.test.cjs tests/browser/*.test.mjs tests/frontend/*.test.mjs
if ($LASTEXITCODE) { throw '浏览器或前端回归失败' }
$previousProfile = $env:HEARTQA_TEST_PROFILE
try {
    $env:HEARTQA_TEST_PROFILE = 'textbooks'
    node --test --test-name-pattern='Textbook answer opens' tests/browser/editor-and-evidence.test.cjs
    if ($LASTEXITCODE) { throw '双语教材回归失败' }
} finally {
    $env:HEARTQA_TEST_PROFILE = $previousProfile
}
```

`liquid-glass.test.mjs` 只需要 Node.js（CI 使用 Node 22，不安装 Playwright），由 `.github/workflows/ci.yml` 的 “Check WebGPU controller and shader” 步骤运行。它用进程内 mock WebGPU 设备覆盖 WGSL/控制器辅助函数、着色器编译错误与警告、设备丢失清理、`setPaused`、`document.hidden`/`visibilitychange`、IntersectionObserver 离屏停启、`pushErrorScope`/`popErrorScope` 管线校验错误回退、render/ResizeObserver 中 `configureSurface()` 抛错回退，以及 submit 失败清理。**这些 mock 测试不是真实 GPU 适配器验收**；无 GPU 时的浏览器真实回退由 `editor-and-evidence.test.cjs` 的用例覆盖。

`liquid-glass-engine.test.mjs` 与 `liquid-performance.test.mjs` 分别覆盖工作台全景着色器的模式映射/回退，以及 60 Hz 调度、减少动画、页面隐藏、微倾角弹簧和 WebGPU 编译失败清理；三项纯 Node 测试都在 CI 的同一 Node 步骤执行，不需要 Playwright。

一次运行三组（需要上面的 Playwright 环境）：`node --test tests/browser/liquid-glass.test.mjs tests/browser/editor-and-evidence.test.cjs tests/browser/attachments.test.cjs`。2026-12-20 在修复提交 `2d22c59` 上实测：单跑 `liquid-glass.test.mjs` 18 通过；三组合计 42 项、39 通过、3 跳过、0 失败。命令、跳过原因与限制见 [WebGPU 页面复验](../../docs/WEBGPU-VERIFICATION-20261219.md)。

脚本会检测切换版本时的操作状态、审核记录归属，以及关闭出处弹窗时 abort 在途请求后的状态（旧回包不覆盖当前选择、弹窗保持关闭）。模拟图谱读取期间资料换版，验证 Wiki 会重新取当前资料。另走一遍公开心电图、术语与问答链路。需要对照旧版本时，把 HEARTQA_CHECKOUT 指向干净的旧版目录，仍从当前目录运行同一测试。

`request-lifecycle.test.mjs` 不需要浏览器，直接验证 SSE 任意分片、CRLF/LF/CR、缺少终止事件、429 等待、过期 401、取消/卸载清理，以及 SSE/JSON/下载响应体读取中途失败归一为可重试网络错误、非法 JSON 不返回 `{}` 且不误报网络错误、JSON 读取中途取消仍抛 `AbortError`。`request-lifecycle-browser.test.cjs` 用临时库和 Playwright 拦截流式响应，核对缺终止事件不会渲染成功，以及 429 等待提示和重试恢复。

`wiki-catalog.test.mjs` 是纯 Node 回归（需要能解析 `frontend/node_modules` 里的 Vue 依赖），覆盖 `refresh()` 只请求 `/health`、按需获取并缓存百科目录、目录失败清空旧数据以及过期目录响应不能覆盖新响应。`wiki-failure-isolation.test.cjs` 用临时库和 Playwright 覆盖：仅 `/api/wiki` 503 时教材搜索/翻页与 bridge 评测直达仍可用且不请求完整百科（含 390×844 窄屏）；百科目录失败可重试恢复；主页问答不受目录失败影响并显示提示；health 或教材检索失败显示错误且不保留旧结果。

`links.test.mjs` 是 3 个纯 Node 测试，覆盖 HTTPS 链接规范化、尾斜杠与危险协议拒绝，以及本站教材阅读路径只允许 `/ui/`。`user-pages.test.cjs` 在临时库和 Playwright 下覆盖 10 条端到端场景：问答首屏样例失败重试保持示例语义（以登录用户断言重试仍是 `decision=local`、`save_history=false` 的同步 `/api/qa` 请求）、重复 Enter 只发一笔请求、停止后下一笔回答不被旧请求覆盖、历史列表首屏失败后可重试、深链 `#history/<id>` 首屏失败重试仍打开原记录并写回原地址、快速切换记录后旧详情无法改写选中项与地址、慢父记录回包不能把页面带走、评测引用只渲染预期 HTTPS 链接并会忽略过期数据、评测页首屏失败重试后过期数据集不能覆盖当前内容，以及出处弹窗对危险 `url` / `reading_url` 不渲染链接但保留正文、`reading_url` 单独危险时显示 HTTPS 提示并保留安全来源链接。

`admin-state.test.mjs` 是纯逻辑测试：核对来源原因码的可见标签与未知码回退、批次创建/拒绝/跳过计数、后台任务空结果、可回滚状态和批次 JSON/UUID 输入校验。`admin-source-approval.test.cjs` 使用临时 SQLite、随机管理员与 Playwright，依次覆盖：修订摘要与契约匹配、预检可读原因、登记与审核记录、混批计数与来源、真实失败的导入任务、轮询中断时保留旧列表、成功但缺批次结果时的空态、429 提交冷却、确认回滚与撤销确认不发请求、普通用户看不到也打不开维护页，首屏维护资料加载失败后的重试恢复，以及后端不支持来源契约或后台任务接口时的升级提示。

`attachments.test.cjs` 使用隔离的临时库和附件目录，在问答页上传文本与图片，核对“附件参考”区、图片实际加载、提交后清空待发送附件以及页面没有横向溢出。不设置 `NEO4J_URI` 时只走本地文档模式。

`idempotency.test.cjs` 用临时库、虚拟 `LINGSHU_API_KEY` 和 Playwright 路由拦截模拟普通请求断连、流式空响应、收到 SSE 事件后断流、用户主动停止以及“服务端已受理但响应丢失”后的 409；核对每次逻辑提问携带新的合法键、同键最多自动重连 1 次、事件或停止之后不重放、非问答请求不带键、用户点“重新查询”换新键。需要 Playwright Chromium；如自带的浏览器不可用，可设置 `HEARTQA_CHROMIUM` 指向本机 Chrome/Edge 可执行文件。

`response-body.test.cjs` 在本机启动 Uvicorn 和 Node 反向代理，让浏览器经代理访问页面。测试按真实 TCP 截断方式发送 200 响应头与完整 `Content-Length`，只写入一半 JSON 响应体后关闭连接，核对旧代码会吞掉读取错误并崩溃、新代码按传输失败用同一键自动重连 1 次并正常显示回答；同时覆盖已受理后响应体截断的 409 `detail` 展示且不再重试、200 非法 JSON 明确提示且不重试、普通 500 `detail` 展示且不重试，以及缺少 `trace` 或空对象响应不会让问答区消失。

`ui-components.test.cjs` 覆盖本轮引入的组件库：vue-sonner 通知可关闭、Reka UI tooltip 可聚焦并 Escape 关闭、VueUse `useDropZone` 的文件与文本边界、`@number-flow/vue` 侧栏计数、`@tanstack/vue-table` 两张管理表的升降序与 `aria-sort`。

如需跑完整 9 项，在同一窗口设置 `ECG_TEST_BOLT` 为独立 Neo4j 的 Bolt 地址，并提供 `NEO4J_USER` 和 `NEO4J_PASSWORD` 环境变量。测试生成独立图命名空间，保留投影以便核查。不提供该地址时测试仅走本地文档模式，跳过实时双路对照。涵盖表单新增、修订、下架及历史、窄屏术语跳转、导入失败和切回原样例。
