# Issue #84 交付报告

## 基线、分支与提交
- Issue: #84（P2，Vue 工作台：分离问答页的附件、提交状态与答案展示，拆出评测看板独立区块；含追加的 #79 历史导航回归）
- 分支: `backend1/84-component-split`
- 实际检出基线: `c1ca1fe9546296ac13a15bbe88308e96b9359813`（#79 已通过回归版本），其父提交为上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6` 的本地快照 `ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`
- 实现提交: `5cd6f716a08ff57cfbacf757e861deac235ba8b7`
- 本报告提交: 见本分支 HEAD（仅新增 `docs/evidence/issue-84/REPORT.md`）
- 说明：本基线没有 PR #46 的 `request.js` 也没有 #41 生命周期用例（它们位于未取得的 PR 快照）。**#41 生命周期用例在本基线缺失，待整合时需重跑。**
- 未修改后端 `app/*.py`，未引入 PR #41/#45/#55 内容，未修改 `App.vue`、`service.js`、`Books.vue`、`Evaluation.vue`。

## 改动文件与拆分结构

### 问答页 `frontend/src/Ask.vue`
行数从 1,174 行（脚本 431/模板 482/样式 258）降为 480 行（脚本 307/模板 163/样式 7）。

父组件 `Ask.vue` 继续独占请求与会话状态：`attachments`（唯一附件列表）、`attachError`、`uploading` 派生、`submittedAttachments`、`pending`、`streamed`、`stage`、`canStop`、`controller`、`previous`、`ctx`、`mode`、`settings`、`result`、`error`、`submitted`、`sample`、`compared`、`q`、`keep`；以及普通/流式/对照入口选择、追问消歧（`chooseTopic` / `changeContext` / `clearTurn`）、提交后清理、请求票号 `ticket` + `alive` 过期响应保护、卸载中止流式请求。所有既有 API 路径、字段、DOM id、class、aria 与键盘行为保持不变。

新增聚焦子组件（均位于 `frontend/src/components/`，只通过 props/emit 读写，不复制父状态）：
- `AskAttachments.vue`：已选附件列表、上传中/类型图标、移除按钮、限制与错误提示。props：`attachments`、`pending`、`error`；emit：`remove`。样式从原 `Ask.vue` 迁入 scoped。
- `AskAttachmentPicker.vue`：附件按钮 `#attachment-input` 选择入口与数量/上限禁用展示。props：`attachments`、`pending`、`uploading`、`maxFiles`、`accept`；emit：`files`。`#attachment-input` 与 `.attach-btn` 保持原 DOM 位置（toolbar 首个子元素）。
- `AskSubmitControls.vue`：检索方式 `#mode`、上下文术语 `#context`、问答设置 `#options`、提交按钮 `#go`。props：`modes`、`mode`、`ctx`、`ctxLabel`、`catalog`、`pending`、`uploading`、`settings`、`cloud`、`health`；emit：`update:mode`、`context`、`update:settings`（设置更新通过新对象回传父组件）。
- `AnswerPanel.vue`：提问标题与已提交附件、进行中/停止生成、错误/重试、需要补充、同题对照、答案卡片循环、附件参考。props：`result`、`compared`、`pending`、`canStop`、`stage`、`streamed`、`error`、`submitted`、`sample`、`submittedAttachments`、`hasChoice`、`previous`、`cards`、`references`；emit：`retry`、`stop`、`copy`。
- `AnswerCard.vue`：单张答案卡片、状态/复制、要点摘录、附件解读、子问答案、引用按钮（保留 `data-ref`/`.ref`）、教材延伸阅读。props：`card`；emit：`copy`。
- `TraceDetails.vue`：检索过程 `<details>`、路由说明、候选/复核/回退、SAG2 扩展、证据路径与关系依据按钮。props：`answer`、`parts`。
- `AttachmentReferences.vue`：附件参考图片/文本/文件分组展示与无内容空态。props：`references`、`submittedAttachments`。

纯逻辑模块（无 Vue/window 依赖，`node --test` 可直接测试）：
- `frontend/src/attachments.js`：附件上限/MIME 扩展名/`uploadName`/`sizeLabel`/`prepareAttachment`/`attachmentPayload`/`replaceAttachment`/`dropAttachment`/`attachmentRequestPath`/`attachmentCountLabel`。
- `frontend/src/qaView.js`：`answerCards`/`collectReferences`/`splitReferences`/`citationsFor`/`cardTitle`/`cardCopyText`/`answerLink`。

### 评测看板 `frontend/src/AdminEvaluation.vue`
行数从 816 行（脚本 149/模板 393/样式 271）降为 152 行（脚本 57/模板 39/样式 52）。

父组件保留：`data`/`loading`/`error`、统一 `load()`（`loading` 防重复请求，失败保留上一次 `data` 并显示错误面板 + 提示，成功清除错误与提示）、导出 `save()`、刷新/重试/权限路由。所有派生数据由父组件用纯函数生成后作为同一份 props 传给展示组件：
- `EvaluationMetrics.vue`：6 项核心指标卡片（`online`、`latest`、`bestArm`）。
- `EvaluationOnline.vue`：在线运行区块（`online`、`generations`），保留状态/路径/来源/生成器/向量/回退 chips、最近问答表、最近未完成与未连接空态。
- `EvaluationNodes.vue`：LangGraph 节点耗时区块（`online`、`nodeRows`），保留节点表与两种空态。
- `EvaluationReport.vue`：独立多跳对照区块（`latest`、`arms`），保留报告摘要、方案表、脚注、未答全明细与无报告空态。
- `EvaluationScores.vue`：Langfuse 离线评分区块（`scores`、`scoreStatus`）。
- `EvaluationHistory.vue`：评测历史区块（`history`），保留历史行与空态。

纯逻辑模块 `frontend/src/evaluationBoard.js`：收拢重复的键遍历、格式化与派生逻辑（`routeLabels`/`decisionLabels`/`vectorLabels`/`nodeStatusLabels`/`generatorLabels`、`percent`/`number`/`ms`/`statusText`/`route`/`decision`/`vector`/`generator`/`time`/`traceUrl`/`scoreGroup`、`buildGenerations`/`buildArms`/`pickBestArm`/`sortNodeRows`/`historyBest`）。

### 追加 #79 历史导航的最小兼容改动
`frontend/src/evaluation.js`（#79 相关文件，仅做极小必要修改）：切换 `#dataset` 时用 `history.pushState` 同步 URL `set` 参数，并监听 `popstate` 以在浏览器前进/后退时重新读取 URL `set` 并加载对应报告；原有过期响应 `loadNo` 保护、清空旧报告、失败提示和导入逻辑未改。因为改动了 #79 文件，已重跑 `tests/browser/wiki-fallback.test.cjs`（4/4 通过）。

### 构建产物
- `frontend/src/Ask.vue`、`AdminEvaluation.vue` 拆分后的所有子组件都使用 `<style scoped>`（无新增非 scoped 样式）。
- 在 `frontend` 运行 `npm ci`（37 packages，0 vulnerabilities）并 `npm run build`，同步生成 `app/web/app.js`（316.81 kB / gzip 99.97 kB）与 `app/web/style.css`（65.63 kB / gzip 14.81 kB）。产物包含新组件编译代码及迁移后的 scoped 类（如 `.attachment-error`、`.asked-attachments`、`.attachment-panel`、`.history-row`）。

## 新增测试
- `tests/frontend/components.test.mjs`：纯逻辑单测（附件限制/上传命名/单一列表更新/请求路径；答案与对照卡片、引用去重、附件参考分组、复制文本、证据链接；看板格式化、标签、代际、arms/best、节点排序、历史最佳）。4 passed。
- `tests/browser/components.test.cjs`：问答页与评测看板关键路径浏览器测试（详见下）。5 passed。
- `tests/browser/wiki-navigation.test.cjs`：#79 补齐的教材/评测/百科历史导航回归（桌面 1440×900 + 窄屏 390×844）。2 passed。

## 验收逐条判定

### 1. 问答页（父状态唯一、子组件 props/emit）
- [x] **附件上传、移除、上传失败、提交失败保留、正常提交后清理**：`components.test.cjs`「问答页：附件上传、移除、失败保留与提交后清理…」覆盖：上传文本两连、计数 1/5、不支持类型提示、DELETE 移除、POST 503 后临时条目消失并显示错误、`/api/qa` 503 时保留待发送附件与输入、点“重新查询”成功后 `.attachments .attachment` 为 0、`.asked-attachments a` 为 1、附件参考出现。通过。
- [x] **追问消歧与取消/新话题**：`components.test.cjs` 以注册普通用户登录，追问“它反映什么？”返回 `clarify`，`.follow-options` 两个主题，选择 QRS 后 `#context=QRS` 且“需要补充”消失；点击“新话题”清空追问与上下文。通过。原 `editor-and-evidence.test.cjs` 的 `followup uses owned citations, disambiguates and resumes a branch` 也通过。
- [x] **普通/流式/对照均只提交一次**：普通（Enter 提交）POST `/api/qa` 计数 +1；对照 POST `/api/qa/compare` 计数 +1（无 Neo4j 环境用真实 `/api/qa` 结果构造两臂 200 响应验证 `.compare-panel` 与 2 张卡片）；流式（mock `/health` 使 `models.lingshu=true` 激活流式分支，mock SSE 返回真实答案）POST `/api/qa/stream` 计数 +1。均通过。
- [x] **取消（停止生成）与切页**：流式慢响应期间点击“停止生成”，显示“已停止生成，输入内容已保留。”且输入保留、`#go` 恢复；之后放行过期响应不覆盖当前错误态。切页：持有 `/api/qa` 响应时点击侧栏“术语百科”，放行响应后仍停留 `#wiki` 且无 pageerror；返回问答页显示新的自动示例，不显示被放弃的问题。通过。
- [x] **引用定位正确版本**：问答页点击 `#answer .ref` 打开证据弹窗，断言出现“资料版本 vN”，Esc 关闭。通过；原 `narrow screen supports … correct versioned citations` 也通过。
- [x] **过期响应保护**：父组件新增请求票号与卸载标记，流式事件/响应/异常仅在当前票号且组件存活时生效；切页/停止生成测试覆盖。

### 2. 评测看板
- [x] **5 个区块加载成功且无重复请求**：临时管理员登录打开 `/#admin-eval`，5 个区块标题（在线运行、LangGraph 节点耗时、独立多跳对照、Langfuse 离线评分、评测历史）各 1 个，`.board .panel` 为 5，指标卡 6；初始 GET dashboard 仅 1 次，点击刷新后共 2 次（无重复）。通过。
- [x] **刷新 503 保留旧区块并提示，恢复 200 后提示消失**：仅拦截 dashboard 刷新返回 503，显示 `.board .error` “评测看板暂时不可用”，5 个 `panel:not(.error)` 与旧报告内容仍在；解除拦截点“重试”返回 200 后 `.board .error` 与 `#notice` 均隐藏，区块保留。通过。
- [x] **空记录/无报告**：mock dashboard 为空数据（Langfuse 未连接、无报告、无评分、无历史），5 个区块仍在，分别显示对应空态；“导出 JSON/CSV”按钮禁用；指标显示“—”。通过。
- [x] **导出**：点击“导出 JSON”命中 `/api/admin/evaluation/report` 200，下载文件名 `heartqa-independent-report.json`；点击“导出 CSV”命中 `/api/admin/evaluation/export.csv` 200，下载文件名 `heartqa-independent-cases.csv`。通过。
- [x] **无权限**：未登录访问 dashboard 401；普通用户 token 访问 dashboard / export.csv 均 403；普通用户浏览器登录后进入 `/#admin-eval` 被路由回问答页，不渲染看板且不请求 dashboard。通过。
- [x] **当前管理员权限/路由/样式**：保留原 Admin 守卫、路由、API；scoped 样式已迁入对应子组件，桌面 1440×900 与 390×844 无横向溢出。

### 3. 浏览器测试与回归
- 验收指定命令：
  `node --test --test-name-pattern="上传文本|followup uses|reduced motion skips|narrow screen supports|a missing film" tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs`
  结果：**5 passed / 0 failed**（上传文本、narrow screen supports、reduced motion skips、a missing film、followup uses）。
- `node --test tests/browser/attachments.test.cjs`：**1 passed / 0 failed**（含在上面的 pattern 运行中）。
- `node --test tests/browser/components.test.cjs`：**5 passed / 0 failed**。
- `node --test tests/browser/wiki-navigation.test.cjs`：**2 passed / 0 failed**。
- `node --test tests/browser/wiki-fallback.test.cjs`（#79 回归，因 `evaluation.js` 极小修改重跑）：**4 passed / 0 failed**。
- 额外全量 `node --test tests/browser/editor-and-evidence.test.cjs`：**19 passed / 3 skipped / 0 failed**（跳过：2 项需 Neo4j 实时双路差异，1 项需 `HEARTQA_TEST_PROFILE=textbooks`；本次 profile 为 `full`）。
- `python -m pytest -q -rs`：**995 passed / 25 skipped / 0 failed**（281.92s），与基线一致。跳过原因：Neo4j 相关 21 项、本地私有运行产物 3 项、未安装 onnx 1 项。
- 浏览器环境：使用 `HEARTQA_CHROMIUM=C:\Program Files\Google\Chrome\Application\chrome.exe`（Playwright 自带 Chromium 未完成安装）和 `HEARTQA_PYTHON=python`；Node v24.19.0 / Python 3.14.6。所有用例均经 Playwright 驱动真实 Chrome（Chromium 内核）通过。
- 无 Neo4j/云密钥，禁用真实模型；`/api/qa/compare` 在无 Neo4j 时后端返回 503，所以“对照只提交一次”的渲染路径用 mock 两臂响应验证，真实双路对照仍列为未验证项。

### 4. 追加：#79 历史导航回归（基线 `c1ca1fe` 补齐）
`tests/browser/wiki-navigation.test.cjs` 保持仅精确路径 `/api/wiki` 返回 503（`/health` 200）：
- [x] **桌面 1440×900 教材**：从 `/ui/books.html` 点常用主题“心电图” → 翻页 `offset=8` → `page.reload()` → `goBack()` → `goForward()` → 翻页 `offset=16` → `page.reload()` → `goBack()`（`offset=8`）→ `goForward()`（`offset=16`）；每一步比较 URL 查询参数（q/offset）、总数、分页文案、卡片列表与按钮禁用状态完全一致，无 `#books-error`/`#catalog-error`，全程请求记录无 `/api/wiki`，`/health` 200。
- [x] **桌面 1440×900 评测**：`/ui/eval.html?set=bridge` 显示 48 题与“同时补查中间关系和终点定义”；切换 `mixed` 后 URL `set=mixed`，仍 48 题但 study/首题变化且旧报告不残留；`reload()` 后一致；`goBack()` 回 bridge、`goForward()` 回 mixed；再切 `hpo` 显示 60 题、URL `set=hpo`，`reload()` 一致。全程无 `/api/wiki`、`/health` 200。
- [x] **桌面/窄屏百科依赖页**：导航后进入 `/#wiki` 显示 `#catalog-error` 与 `#retry-catalog`，解除拦截点击重试 `/api/wiki` 200 并恢复 `#terms [data-wiki]`，错误消失。
- [x] **窄屏 390×844**：完成 `/ui/books.html?q=心电图` 翻页到 `offset=8` → reload → goBack → goForward；`/ui/eval.html?set=bridge` 切 `hpo`（60 题）→ reload → goBack → goForward；随后 `/#wiki` 报错与重试恢复。全程无横向溢出、无 pageerror、无 `/api/wiki`（before recover）。
- 证据：`docs/evidence/issue-84/wiki-navigation-desktop.json`、`wiki-navigation-narrow.json`（请求/响应与控制台记录）。

### 5. 构建与样式/键盘/移动布局
- [x] `frontend: npm ci` 成功；`npm run build` 成功并同步 `app/web`；产物与最终源码一致（最终构建在最后一次源码修改后执行）。
- [x] scoped 样式：拆分后的 `.vue` 组件均带 `<style scoped>`（`AskSubmitControls.vue`、`TraceDetails.vue` 无自身样式，沿用全局既有样式）。
- [x] 键盘：问答页 Enter 提交（普通请求只提交一次）；既有 `reduced motion skips…`、`a missing film…`、`narrow screen supports…` 回归通过；证据弹窗 Esc 关闭。
- [x] 移动布局：桌面 1440×900 与 390×844 新用例均断言 `scrollWidth <= innerWidth`，无 pageerror。

## 截图与证据（`docs/evidence/issue-84/`）
- `desktop-ask-attachments.png` — 桌面问答页附件上传/提交结果/引用
- `desktop-ask-followup.png` — 桌面问答页追问与取消后的状态
- `narrow-ask-attachments.png` — 390px 问答页附件列表
- `narrow-ask-stream.png` — 390px 流式取消后保留输入
- `desktop-admin-eval.png` — 桌面评测看板 5 区块
- `desktop-admin-eval-refresh-503.png` — 刷新 503 时错误提示与保留旧区块
- `desktop-admin-eval-empty.png` — 空记录/无报告空态
- `desktop-member-denied.png` — 普通用户无权限被路由回问答页
- `narrow-admin-eval.png` — 390px 评测看板
- `desktop-books-navigation-offset16.png` — 桌面教材 offset=16 历史导航
- `narrow-books-navigation.png` — 390px 教材历史导航
- `desktop-eval-navigation-mixed.png`、`desktop-eval-navigation-hpo.png` — 桌面评测题集历史导航
- `narrow-eval-navigation-hpo.png` — 390px 评测题集历史导航
- `desktop-wiki-navigation-error.png`、`desktop-wiki-navigation-recovered.png` — 桌面百科报错/重试恢复
- `narrow-wiki-navigation-error.png`、`narrow-wiki-navigation-recovered.png` — 390px 百科报错/重试恢复
- `components-console.json` — 组件浏览器用例的 pageerror/console 记录
- `wiki-navigation-desktop.json`、`wiki-navigation-narrow.json` — 历史导航请求/响应记录与 console 记录

## 控制台结果
- 新增 `components.test.cjs` 全部 5 个用例及 `wiki-navigation.test.cjs` 2 个用例：**pageerror 均为 `[]`**。
- `components-console.json` 中普通问答/流式/窄屏看板/无权限页面 console errors 为 `[]`；仅在被测主动注入故障的用例出现浏览器资源加载日志（附件上传/问答 503、刷新 503 及一个 404 资源日志）。
- `wiki-navigation` 两个用例的 console errors 仅为被拦截的 `/api/wiki` 503 资源日志（`Failed to load resource: the server responded with a status of 503 (Service Unavailable)`），无未捕获异常；恢复后重试成功。

## 剩余阻塞与未验证项
- **PR #46 `request.js` 与 #41 生命周期用例在本基线缺失**，整合 PR 快照后需重跑相关前端生命周期测试。
- 无 Neo4j：实时双路/三路对照（`editor-and-evidence` 2 项、pytest 21 项）未运行；对照入口本次用 mock 两臂 200 响应验证只提交一次与渲染，未验证真实 Neo4j 对照返回。
- 无云密钥/真实模型：流式分支用 mock `/health` + mock SSE 真实答案验证；真实 Lingshu 流式未运行。
- 无 Langfuse：在线运行/评分以真实后端的“未连接”空态和 mock 空态验证；真实在线统计未运行。
- Playwright 自带 Chromium 二进制未安装成功，统一使用本机 Chrome（`HEARTQA_CHROMIUM`），未在 Playwright 捆绑 Chromium 下复跑。
- `evaluation.js` 为满足追加历史导航做了 URL 同步最小修改（原属 #79 文件边界），已重跑 `wiki-fallback.test.cjs` 4/4 通过并在此说明。