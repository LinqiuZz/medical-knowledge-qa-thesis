# Issue #41 前端工作台验收证据

以下证据只在隔离的临时 SQLite 数据库与本地 Uvicorn 上生成，没有连接 Neo4j、云端模型或任何真实资料。截图中的问题、正文与审核意见均为合成文本；截图使用游客身份，不含账号、Cookie 或本机路径。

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
