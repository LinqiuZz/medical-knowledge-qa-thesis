# 浏览器回归

从项目根目录运行。需要 Node.js、已安装项目 Python 依赖的环境，以及 Playwright Chromium。测试启动独立的本机 Uvicorn 和 Chromium，使用临时 SQLite 与随机维护账号。测试结束清理临时库。

```powershell
$browserDeps = Join-Path $env:TEMP 'heartqa-browser-deps'
npm install --prefix $browserDeps --no-package-lock playwright@1.62.1
node (Join-Path $browserDeps 'node_modules/playwright/cli.js') install chromium
$env:NODE_PATH = Join-Path $browserDeps 'node_modules'
$env:HEARTQA_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node --test tests/browser/liquid-glass.test.mjs
node --test tests/browser/editor-and-evidence.test.cjs
node --test tests/browser/attachments.test.cjs
node --test tests/browser/request-lifecycle.test.mjs
node --test tests/browser/request-lifecycle-browser.test.cjs
```

`liquid-glass.test.mjs` 只需要 Node.js（CI 使用 Node 22，不安装 Playwright），由 `.github/workflows/ci.yml` 的 “Check WebGPU controller and shader” 步骤运行。它用进程内 mock WebGPU 设备覆盖 WGSL/控制器辅助函数、着色器编译错误与警告、设备丢失清理、`setPaused`、`document.hidden`/`visibilitychange`、IntersectionObserver 离屏停启、`pushErrorScope`/`popErrorScope` 管线校验错误回退、render/ResizeObserver 中 `configureSurface()` 抛错回退，以及 submit 失败清理。**这些 mock 测试不是真实 GPU 适配器验收**；无 GPU 时的浏览器真实回退由 `editor-and-evidence.test.cjs` 的用例覆盖。

一次运行三组（需要上面的 Playwright 环境）：`node --test tests/browser/liquid-glass.test.mjs tests/browser/editor-and-evidence.test.cjs tests/browser/attachments.test.cjs`。2026-12-20 在修复提交 `2d22c59` 上实测：单跑 `liquid-glass.test.mjs` 18 通过；三组合计 42 项、39 通过、3 跳过、0 失败。命令、跳过原因与限制见 [WebGPU 页面复验](../../docs/WEBGPU-VERIFICATION-20261219.md)。

脚本会检测切换版本时的操作状态、审核记录归属、出处回包乱序和关闭出处弹窗后的状态。模拟图谱读取期间资料换版，验证 Wiki 会重新取当前资料。另走一遍公开心电图、术语与问答链路。需要对照旧版本时，把 HEARTQA_CHECKOUT 指向干净的旧版目录，仍从当前目录运行同一测试。

`request-lifecycle.test.mjs` 不需要浏览器，直接验证 SSE 任意分片、CRLF/LF/CR、缺少终止事件、429 等待、过期 401、取消/卸载清理，以及 SSE/JSON/下载响应体读取中途失败归一为可重试网络错误、非法 JSON 不返回 `{}` 且不误报网络错误、JSON 读取中途取消仍抛 `AbortError`。`request-lifecycle-browser.test.cjs` 用临时库和 Playwright 拦截流式响应，核对缺终止事件不会渲染成功，以及 429 等待提示和重试恢复。

`attachments.test.cjs` 使用隔离的临时库和附件目录，在问答页上传文本与图片，核对“附件参考”区、图片实际加载、提交后清空待发送附件以及页面没有横向溢出。不设置 `NEO4J_URI` 时只走本地文档模式。

如需跑完整 9 项，在同一窗口设置 `ECG_TEST_BOLT` 为独立 Neo4j 的 Bolt 地址，并提供 `NEO4J_USER` 和 `NEO4J_PASSWORD` 环境变量。测试生成独立图命名空间，保留投影以便核查。不提供该地址时测试仅走本地文档模式，跳过实时双路对照。涵盖表单新增、修订、下架及历史、窄屏术语跳转、导入失败和切回原样例。
