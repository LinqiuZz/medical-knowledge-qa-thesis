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
```

脚本会检测切换版本时的操作状态、审核记录归属、出处回包乱序和关闭出处弹窗后的状态。模拟图谱读取期间资料换版，验证 Wiki 会重新取当前资料。另走一遍公开心电图、术语与问答链路。需要对照旧版本时，把 HEARTQA_CHECKOUT 指向干净的旧版目录，仍从当前目录运行同一测试。

`request-lifecycle.test.mjs` 不需要浏览器，直接验证 SSE 任意分片、CRLF/LF/CR、缺少终止事件、429 等待、过期 401、取消/卸载清理，以及 SSE/JSON/下载响应体读取中途失败归一为可重试网络错误、非法 JSON 不返回 `{}` 且不误报网络错误、JSON 读取中途取消仍抛 `AbortError`；并验证 `refresh()` 只请求 `/health`（中止旧请求、忽略过期响应），百科目录由 `loadCatalog()` 按需加载。`request-lifecycle-browser.test.cjs` 用临时库和 Playwright 拦截流式响应，核对缺终止事件不会渲染成功，以及 429 等待提示和重试恢复。

`attachments.test.cjs` 使用隔离的临时库和附件目录，在问答页上传文本与图片，核对“附件参考”区、图片实际加载、提交后清空待发送附件以及页面没有横向溢出。不设置 `NEO4J_URI` 时只走本地文档模式。

如需跑完整 9 项，在同一窗口设置 `ECG_TEST_BOLT` 为独立 Neo4j 的 Bolt 地址，并提供 `NEO4J_USER` 和 `NEO4J_PASSWORD` 环境变量。测试生成独立图命名空间，保留投影以便核查。不提供该地址时测试仅走本地文档模式，跳过实时双路对照。涵盖表单新增、修订、下架及历史、窄屏术语跳转、导入失败和切回原样例。
