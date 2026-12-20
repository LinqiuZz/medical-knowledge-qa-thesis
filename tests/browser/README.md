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
node --test tests/browser/idempotency.test.cjs
```

脚本会检测切换版本时的操作状态、审核记录归属、出处回包乱序和关闭出处弹窗后的状态。模拟图谱读取期间资料换版，验证 Wiki 会重新取当前资料。另走一遍公开心电图、术语与问答链路。需要对照旧版本时，把 HEARTQA_CHECKOUT 指向干净的旧版目录，仍从当前目录运行同一测试。

`attachments.test.cjs` 使用隔离的临时库和附件目录，在问答页上传文本与图片，核对“附件参考”区、图片实际加载、提交后清空待发送附件以及页面没有横向溢出。不设置 `NEO4J_URI` 时只走本地文档模式。

`idempotency.test.cjs` 用临时库、虚拟 `LINGSHU_API_KEY` 和 Playwright 路由拦截模拟普通请求断连、流式空响应、收到 SSE 事件后断流、用户主动停止以及“服务端已受理但响应丢失”后的 409；核对每次逻辑提问携带新的合法键、同键最多自动重连 1 次、事件或停止之后不重放、非问答请求不带键、用户点“重新查询”换新键。需要 Playwright Chromium；如自带的浏览器不可用，可设置 `HEARTQA_CHROMIUM` 指向本机 Chrome/Edge 可执行文件。

如需跑完整 9 项，在同一窗口设置 `ECG_TEST_BOLT` 为独立 Neo4j 的 Bolt 地址，并提供 `NEO4J_USER` 和 `NEO4J_PASSWORD` 环境变量。测试生成独立图命名空间，保留投影以便核查。不提供该地址时测试仅走本地文档模式，跳过实时双路对照。涵盖表单新增、修订、下架及历史、窄屏术语跳转、导入失败和切回原样例。
