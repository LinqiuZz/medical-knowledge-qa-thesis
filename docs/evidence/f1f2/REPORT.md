# F1 / F2 前端修复与验证报告（backend1/frontend-f1f2）

日期：2026-12-22

- 只读基准：`%TEMP%\opencode\stage2-integration`，分支 `local/stage2-integration`，HEAD `3e555acf4fe1e99c4504a5b3f6f3da75ac7e8e8c`，tree `e9de6556cabe5f7aa7a1684e3271288524697b08`；施工前已核对 HEAD/tree 且 `git status` 为空。
- 独立 LF 克隆：`D:\medical-knowledge-qa-work\frontend-f1f2`（`git clone -c core.autocrlf=false -c core.eol=lf -c core.filemode=false`，克隆后移除 origin 远端，仅本地操作）。
- 施工分支：`backend1/frontend-f1f2`，起点即上述基准提交；未 push、未联网 GitHub、未改 PR/Issue、未调用真实模型/provider/Neo4j。
- 范围：首批仅前端源码、前端测试与重建 `app/web`；未改 Python 源码，未跑全量 pytest（按交接留待后续工作台发布索引票补 pytest 含 #38 与导入环）。

## 1. 缺陷与修复

### F1：组件拆分后畸形子答案绕过归一化

- 位置：`frontend/src/qaView.js` `partIsSafe` / `safeAnswer` / `safeTrace` / `safeClaims`，渲染入口 `frontend/src/components/TraceDetails.vue`、`AnswerCard.vue`。
- 原因：旧 `partIsSafe` 只检查 claims 为数组、trace.entities/paths 为数组；子答案 `trace.attempts:'oops'`、`claims:[null,{citations:'bad'}]` 会被判定为安全并原样复用，`TraceDetails.vue` 的 `attempts?.map` 在渲染时抛 `TypeError`，详情整块中断。
- 修复：
  - `partIsSafe` 做完整校验：claims 每个元素为非 null 对象且 `citations` 为字符串数组；可选 `citations` 若存在必须为非 null 对象数组；`trace` 的 `entities`/`paths` 必须为数组，`paths` 元素为非 null 对象，可选 `attempts` 若存在必须为非 null 对象数组。
  - `safeTrace` 过滤 `paths`/`attempts` 中的非对象项；`safeClaims` 过滤 claim 的非字符串引用编号。
  - `safeAnswer` 仅在所有 parts 通过完整校验时复用 `raw`（保留正常对象引用）；混合列表中仅归一化畸形 part，正常 part 保持原引用。
- 回归测试（先红后绿）：
  - `tests/frontend/qa-view-malformed.test.mjs`（新增 4 项）：畸形 attempts/null claim/非法 citations 归一化、嵌套畸形与缺失 trace 归一化、正常 parts 引用保持、混合列表只归一化畸形项。
  - `tests/browser/response-body.test.cjs` 新增真实渲染用例：返回含畸形子答案（`attempts:'oops'`、`claims:[null,{citations:'bad'}]`、`citations:'bad'`）的 200 响应，在 1440×900 与 390×844 下 `.answer-card` 与 `.trace-inner` 均正常渲染，无 pageerror / console render crash / 横向溢出，且只发送 1 次请求并带合法幂等键。

### F2：同键二次请求的两种独立触发机制

- 位置：`frontend/src/service.js` 流式分支（及 `idempotency.js` 复核）。
- 原因：
  1. `received` 仅在解析出对象事件后置位；仅 `data: [DONE]`、`data: null` 或其它非对象 JSON 帧到达时 `received` 仍为 false，流结束后 `stream_incomplete` 带 `reconnect=!received=true`，同键再请求一次。
  2. 合法 stage 帧后 `opts.receive(event)` 抛 `TypeError` 等普通异常时，异常穿透到 `idempotency.reconnectable`，按异常名 `TypeError`/`TimeoutError` 误判为可重连，记录两次同键请求。
- 修复：
  - 帧一旦从 SSE 解析器回调（含 `[DONE]`、`null`/原始值 JSON、结束事件）即置 `received=true`，与结果有效性分开记录；帧到达后 `stream_incomplete` 为 `reconnect=false`。
  - 新增 `nonReconnectable(error)`：保留原错误对象（仅在冻结等不可写时包装并保留 message/name/cause），强制 `reconnect=false`；`opts.receive` 回调抛出异常及任一已收帧后的异常统一经它处理，不再因异常名触发重放。
  - 仅首事件前可重试的运输错误（fetch 拒绝、首帧前响应体读中断、首帧前空流中断）仍按原语义同键最多重连 1 次；取消、401、SSE error 事件、格式错、正常 result/done 均不重试。
  - `idempotency.js` 保持原有显式/名称约定与 O1/O2、会话切换、幂等键、草稿行为不变；其既有 Node 用例全部原样通过（未修改或弱化原 53 项断言）。
- 回归测试（先红后绿）：`tests/frontend/stream-reconnect.test.mjs`（新增 8 项）覆盖：
  - 仅 `[DONE]`、仅 `null` 帧、仅原始值 JSON 帧：同键请求 1 次，保留 `stream_incomplete` 错误且 `reconnect=false`；
  - stage 后 `receive` 抛 `TypeError`：保留同一错误对象（name/message 不变）且仅 1 次同键请求；已收帧后自带 `reconnect=true` 的异常也不再重连；
  - 正常 `result`/`done`、取消（AbortError）、HTTP 401、SSE 401 error、非法 JSON 格式错均不重试；
  - 首事件前 fetch 拒绝/响应体读失败/空流允许同键重连 1 次（含重试预算仍为 1 次）；首帧后响应体中断不重试。

## 2. 构建与哈希

环境：Node v24.19.0 / npm 11.17.0 / Vite 8.3.8；克隆内 `frontend` 执行 `npm ci --offline`（added 37 packages，0 vulnerabilities）。

`npm run build` 连续执行两次，均 `2279 modules transformed`，两个产物 SHA-256 两次一致：

| 产物 | 字节 | SHA-256 |
| --- | ---: | --- |
| `app/web/app.js` | 325546 | `DD60BABF296189AE9FA4AA53D46AD19ABC620B59538DAE05EF30A3EFD5156B7C` |
| `app/web/style.css` | 65630 | `1564F3C48F4D2BA842DB41B9568598D401A2194DF6D8289459C6AC7D0A82462E` |

`style.css` 与基准一致（未改模板/样式）；`app/web/app.js` 为包含 F1/F2 修复后的重建产物。

## 3. 测试命令与结果

证据日志目录：`%TEMP%\opencode\f1f2-evidence\`（含各浏览器测试逐文件日志、`browser-exits.txt`、`node-all.log`、`browser-acceptance-pattern.log`）；修复前红测日志：`%TEMP%\opencode\f1f2-red.log`（Node 新增 12 项：3 通过 / 9 失败）、`%TEMP%\opencode\f1-browser-red.log`（新增渲染用例失败：`.trace-inner` 0 !== 1）。

- Node 纯逻辑/服务层：`node --test tests/frontend/*.test.mjs tests/browser/*.test.mjs`
  - **65 passed / 0 failed**（原 53 项全部通过 + 新增 12 项：`qa-view-malformed.test.mjs` 4、`stream-reconnect.test.mjs` 8）。
- 浏览器（本机 Chrome：`C:\Program Files\Google\Chrome\Application\chrome.exe`；`NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`；`HEARTQA_PYTHON=python`；`NEO4J_URI` 与云模型 key 清空），9 个 `.cjs` 文件逐个执行、退出码均为 0：
  - **48 passed / 0 failed / 3 skipped**（原 47 项 + 新增 `response-body` 渲染 1 项）。
  - 逐文件：attachments 1、editor-and-evidence 19/3 skipped、components 5、eval-spa-lifecycle 4、request-lifecycle-browser 2、wiki-fallback 4、wiki-navigation 2、idempotency 5、response-body 6。
  - 3 项跳过原因（均在 `editor-and-evidence.test.cjs`）：2 项需实时 Neo4j（未设 `ECG_TEST_BOLT`）；1 项需 `HEARTQA_TEST_PROFILE=textbooks`。
  - pageerror：全部浏览器用例自身记录并断言为空；新增畸形渲染用例显式断言 1440/390 下 pageerror 与 console render crash 为空（实跑无 pageerror）。
  - 覆盖 1440×900 与 390×844：`components`、`eval-spa-lifecycle` 原有双视口用例及本次新增畸形渲染用例均验证无横向溢出。
- 验收 pattern：`node --test --test-name-pattern="上传文本|followup uses|reduced motion skips|narrow screen supports|a missing film" tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs`
  - **5 passed / 0 failed / 0 skipped**。

## 4. 边界与剩余

- 上述请求次数仅描述浏览器/内存桩行为，未连接真实后端模型调用，不能从请求次数推断计费或执行次数。
- 未验证真实 Neo4j、真实云模型/provider、Langfuse、Python 3.12；未跑全量 pytest（首批范围仅前端）。
- 后续工作台发布索引票待清单到达后另建分支，补对应 pytest（含 #38 审计链与导入环）。
- 本分支未 push/合并/评论/关闭任何 PR；合并权仅 PM。

## 5. 提交（冻结后以 git rev-parse HEAD / HEAD^{tree} 为准）

- F1 修复提交、F2 修复提交、`app/web` 重建提交、本证据报告提交依次见 `git log --oneline 3e555ac..HEAD`。
