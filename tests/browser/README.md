# 浏览器回归

从项目根目录运行。需要 Node.js、已安装项目 Python 依赖的环境，以及 Playwright Chromium。测试启动独立的本机 Uvicorn 和 Chromium，使用临时 SQLite 与随机维护账号。测试结束清理临时库。

```powershell
$browserDeps = Join-Path $env:TEMP 'heartqa-browser-deps'
npm install --prefix $browserDeps --no-package-lock playwright@1.62.1
node (Join-Path $browserDeps 'node_modules/playwright/cli.js') install chromium
$env:NODE_PATH = Join-Path $browserDeps 'node_modules'
$env:HEARTQA_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node --test tests/browser/editor-and-evidence.test.cjs
node --test tests/browser/attachments.test.cjs
node --test tests/browser/request-lifecycle.test.mjs
node --test tests/browser/request-lifecycle-browser.test.cjs
node --test tests/browser/idempotency.test.cjs
node --test tests/browser/response-body.test.cjs
```

脚本会检测切换版本时的操作状态、审核记录归属、出处回包乱序和关闭出处弹窗后的状态。模拟图谱读取期间资料换版，验证 Wiki 会重新取当前资料。另走一遍公开心电图、术语与问答链路。需要对照旧版本时，把 HEARTQA_CHECKOUT 指向干净的旧版目录，仍从当前目录运行同一测试。

`request-lifecycle.test.mjs` 不需要浏览器，直接验证 SSE 任意分片、CRLF/LF/CR、缺少终止事件、429 等待、过期 401、取消/卸载清理，以及 SSE/JSON/下载响应体读取中途失败归一为可重试网络错误、非法 JSON 不返回 `{}` 且不误报网络错误、JSON 读取中途取消仍抛 `AbortError`；并验证 `refresh()` 只请求 `/health`（中止旧请求、忽略过期响应），百科目录由 `loadCatalog()` 按需加载。`request-lifecycle-browser.test.cjs` 用临时库和 Playwright 拦截流式响应，核对缺终止事件不会渲染成功，以及 429 等待提示和重试恢复。

`attachments.test.cjs` 使用隔离的临时库和附件目录，在问答页上传文本与图片，核对“附件参考”区、图片实际加载、提交后清空待发送附件以及页面没有横向溢出。不设置 `NEO4J_URI` 时只走本地文档模式。

`idempotency.test.cjs` 用临时库、虚拟 `LINGSHU_API_KEY` 和 Playwright 路由拦截模拟普通请求断连、流式空响应、收到 SSE 事件后断流、用户主动停止以及“服务端已受理但响应丢失”后的 409；核对每次逻辑提问携带新的合法键、同键最多自动重连 1 次、事件或停止之后不重放、非问答请求不带键、用户点“重新查询”换新键。需要 Playwright Chromium；如自带的浏览器不可用，可设置 `HEARTQA_CHROMIUM` 指向本机 Chrome/Edge 可执行文件。

`response-body.test.cjs` 在本机启动 Uvicorn 和 Node 反向代理，让浏览器经代理访问页面。测试按真实 TCP 截断方式发送 200 响应头与完整 `Content-Length`，只写入一半 JSON 响应体后关闭连接，核对旧代码会吞掉读取错误并崩溃、新代码按传输失败用同一键自动重连 1 次并正常显示回答；同时覆盖已受理后响应体截断的 409 `detail` 展示且不再重试、200 非法 JSON 明确提示且不重试、普通 500 `detail` 展示且不重试，以及缺少 `trace` 或空对象响应不会让问答区消失。

如需跑完整 9 项，在同一窗口设置 `ECG_TEST_BOLT` 为独立 Neo4j 的 Bolt 地址，并提供 `NEO4J_USER` 和 `NEO4J_PASSWORD` 环境变量。测试生成独立图命名空间，保留投影以便核查。不提供该地址时测试仅走本地文档模式，跳过实时双路对照。涵盖表单新增、修订、下架及历史、窄屏术语跳转、导入失败和切回原样例。
