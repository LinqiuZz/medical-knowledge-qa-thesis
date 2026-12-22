# Issue #35 缺口验证报告（本地 main 快照）

- 验证类型：P0 Issue #35 在**本地 main 代码**上的独立缺口验证（不实现 PR #55，不复查 PR #55）
- 分支：`backend1/verify-35-gap`
- 基线 commit：`ab22a1b`（本地 main 快照，对应上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6`）
- 最终 commit：本报告及探针所在分支的 HEAD（交付消息中给出短 SHA；`git log -1` 可复核）
- 关键边界：PR #55 快照不可用，**PR #55 保持“未复验”**；本报告只代表本地 main 的缺口验证。
- 环境：Windows，`python` 3.14.6，Node v24.19.0，npm 11.17.0，本机 Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`，Playwright 依赖位于 `%TEMP%\heartqa-browser-deps`。
- 供应商隔离：全部供应商调用均由探针 monkeypatch 模拟（WeMM `httpx.post`、Lingshu `httpx.stream`）；清空 `TYPESAFE_API_KEY` / `LINGSHU_API_KEY` / `JEV_API_KEY` / `WEMM_API_KEY` / `NEO4J_*` 等真实配置；使用临时 SQLite、临时附件目录与合成附件。**未调用真实供应商，未使用真实密钥或私有数据。**

## 1. 结论摘要

| Issue #35 验收条目 | 判定 | 一句话结论 |
| --- | --- | --- |
| 模拟网关验证未授权、取消、仅同意一类用途、明确授权四种状态，核对传输范围与次数 | **缺失** | main 没有授权/同意模型（无 `attachment_consent`、`send_guard`、`/api/attachments/{id}/revoke`）；未授权与“明确授权”行为相同，上传默认 `semantic=true` 即向 WeMM 发送内容；取消/删除无法撤回已发送处理 |
| 按事件顺序检查流式输出；整段未通过校验时客户端无任何正文片段；历史和日志未保存被拒内容 | **部分（关键子项失败）** | 进度事件先于 delta、历史和 observability 未保存被拒内容通过；但**整段最终被拒时客户端已先收到正文 delta**，随后才收到 `reset` |
| 覆盖空增量、空 choices、仅统计帧、畸形响应、异常结束；双入口结果一致；资源最终可用 | **通过（实现层面）** | 空增量/空 choices/仅 usage/缺 `[DONE]`/非 stop/畸形 JSON/畸形帧/连接中止/异常向量响应均回退本地摘要；`/api/qa` 与 `/api/qa/stream` 最终结果一致；槽位与 active 计数归零。注意部分失败场景在 reset 前存在 delta（见上一条） |
| 桌面与 390px 窄屏可查看授权范围、取消或继续本地处理；附脱敏截图与前端构建结果 | **缺失（界面入口），截图/构建已有** | 1440×900 与 390×844 均无授权范围、同意或继续本地处理入口/对话框；仅有静态云端提示与流式“停止生成”（仅 streaming）；截图与构建结果已附 |
| 改动目标：默认本地附件处理；逐次告知用途/范围/目标服务并明确授权；区分向量化与多模态生成；撤销或取消后停止新请求 | **缺失/部分** | 默认上传 `semantic=true` 会在配置 WeMM 时触发外部向量化；无逐次授权；WeMM 与 Lingshu 在代码层分开但无用户授权状态；无撤销接口，非流式无取消，流式仅客户端 abort，服务端生成器关闭可阻止后续段 |
| 改动目标：限长缓冲、完整性和内容检查后再交付正文；等待期间只发进度；区分数学比较符号与非法标记，保留合法教学表达 | **部分/缺失** | visual 有 600 字上限与子句缓存，但校验失败前已交付前序子句；grounded 逐前缀校验后立即发 delta，无全段缓冲；`PR < 0.12 s`、`QTc > 500 ms` 因 `[<>]` 被拒；控制字符 `\x00` 与“思考过程：……”正文被放行；`reasoning_content` 未泄露 |
| 改动目标：统一处理空增量/仅统计帧/缺少结束标记/异常向量响应/连接中止；本地提示并释放资源 | **通过（部分正文交付问题归入上条）** | 协议异常、畸形向量与连接中止均安全回退；本地摘要与前端提示可理解；gateway 槽位和 active 最终归零 |

## 2. 代码现状逐条对照（本地 main）

| 要求 | main 现状 | 代码位置 |
| --- | --- | --- |
| 默认使用本地附件处理 | **缺失**。上传接口默认 `semantic=True`；配置 WeMM 且 `embeddings.enabled()` 时上传即 `_embed_chunks` / `_embed_image` 发外部请求。前端默认 `mode=auto`（`cloud` 为真）上传时 URL 不加 `semantic=false`。 | `app/api/files.py:15`；`app/attachments.py:430-450, 480-485, 507-540`；`app/embeddings.py:88-110`；`frontend/src/Ask.vue:122, 142, 278` |
| 逐次告知用途/数据范围/目标服务并明确授权 | **缺失**。`Question` 无 consent/authorization 字段且 `extra="forbid"`；附件路由只有上传/文件/元数据/删除，无撤销或授权端点；`gateway.post/stream` 无 `send_guard`；前端只有固定提示与设置说明。 | `app/models.py:29-30, 91-120`；`app/api/files.py:11-45`；`app/gateway.py:215-362`；`frontend/src/Ask.vue:596-608` |
| 区分向量化与多模态生成 | **部分**。WeMM 向量化（上传/查询 embedding）与 Lingshu 多模态/生成在模块和调用上分开，`semantic` 只控制 embedding；但没有面向用户的用途授权、告知或记录，默认云端 UI 同时暗示两者都发送。 | `app/embeddings.py:88-130, 172-173`；`app/lingshu.py:83-130, 146-257`；`app/workflow.py:760-767`；`frontend/src/Ask.vue:356-366` |
| 撤销或取消后停止新请求 | **部分/缺失**。无 `/api/attachments/{id}/revoke`（404）与授权状态；`DELETE /api/attachments/{id}` 只删本地文件，已发出的 WeMM 处理不可撤回。前端仅 streaming 创建 `AbortController` 并显示“停止生成”，非流式 `/api/qa` 无取消信号；探针直接关闭 `lingshu.generate` 生成器后不会再调用后续段。 | `app/api/files.py:41-45`；`frontend/src/Ask.vue:146, 335-338, 675`；`app/lingshu.py:206-257` |
| 限长缓冲、完整性/内容检查后再交付正文 | **部分**。`visual` 累积到 600 字并检查敏感词，但按子句 `yield`，后续失败时已发出的子句由 `reset` 清除；`grounded` 仅检查单片段 ≤4096，逐字符前缀匹配后立即 `yield`，失败时前序 delta 已到客户端。 | `app/lingshu.py:113-130, 181-195, 224-252` |
| 等待期间只发送进度 | **通过**。流起点先发 `stage=retrieval`，生成前发 `stage=answer/material`；首个 delta 前只有 stage 事件；普通响应也共享同一流程。 | `app/api/questions.py:68-96, 110-147`；`app/lingshu.py:217-225` |
| 区分数学比较符号与不允许标记，保留合法教学表达 | **缺失**。`visual` 用 `[<>]` 一律拒绝，导致 `PR < 0.12 s`、`QTc > 500 ms` 被回退；链接与 `<script>`/`<think>` 被拒；但纯文本“思考过程：……”与 NUL 控制字符被放行。`_decode` 只读取 `delta.content`，`reasoning_content` 不进入正文。 | `app/lingshu.py:65-70, 115-130` |
| 统一处理空增量/空 choices/仅统计帧/缺结束标记/畸形响应/连接中止 | **通过**。空 content 跳过、空 choices 跳过、usage 入统计；`[DONE]` 前无 `finish_reason=stop`、非 stop、行结束时均 `StreamIncomplete`；畸形 JSON/结构/连接错误由 `generate` 回退；gateway 在首个内容前按策略重试，内容后不重放。 | `app/lingshu.py:52-73, 227-252`；`app/gateway.py:265-362` |
| 异常向量响应 | **通过**。`_parse` 校验结构、数量、index、维度、有限值；上传失败清除 embedding 并保留本地文本；查询失败回退 `local-text` 并在 trace 标记 `EmbeddingError`。 | `app/embeddings.py:57-110`；`app/attachments.py:480-484, 738-764` |
| 输出失败本地提示并释放资源 | **通过**。Lingshu 失败记 `fallback` 并返回本地摘要；前端显示“云端生成未完成或未通过出处核验，已使用本地资料摘要。”；gateway `attempt` 在 finally 释放信号量。 | `app/lingshu.py:224-252`；`app/gateway.py:125-163`；`frontend/src/Ask.vue:731-736` |
| 前端授权范围/取消/继续本地入口 | **缺失**。桌面与窄屏均无 consent/授权/数据范围/继续本地控件或对话框；只有静态 `.provider-hint`、模式选择中的“本地规则”以及流式 `v-if="controller"` 的“停止生成”。 | `frontend/src/Ask.vue:606-608, 675`；`frontend/src/service.js:67-155` |

## 3. 探针产物与复现命令

产物目录：`docs/evidence/issue-35-gap/`

- `probe_issue35_gap.py`：后端 A（四种授权状态与传输范围/次数）、B（流式顺序、缓冲、拒绝、协议异常、向量异常、取消、资源释放）、C 静态源码扫描；输出 `results.json`。
- `frontend_probe.cjs`：Playwright 桌面 `1440×900` 与窄屏 `390×844` 界面探测；输出 `frontend_results.json` 与 `screenshots/ask-*.png`（仅公开样例 + 合成附件文件名，已脱敏）。
- `results.json`、`frontend_results.json`：探针实际输出。
- 未新增阻断全量套件的 pytest 用例；缺口探针独立运行，避免以当前缺口断言破坏既有测试。

复现命令（在仓库根目录）：

```powershell
python docs/evidence/issue-35-gap/probe_issue35_gap.py

$env:NODE_PATH = Join-Path $env:TEMP 'heartqa-browser-deps\node_modules'
$env:HEARTQA_CHROMIUM = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:HEARTQA_PYTHON = 'python'
node docs/evidence/issue-35-gap/frontend_probe.cjs

# 构建验证：按 vite 配置会写 ../app/web；为遵守“不改 app/”，重定向到临时目录；
# 生成文件与已提交的 app/web 文件 SHA-256 完全一致，说明等价于正常 build。
cd frontend; npm ci; npm run build -- --outDir "$env:TEMP\issue35-build" --emptyOutDir

python -m pytest -q -rs
```

## 4. 失败用例与证据（A：四种授权状态与外部传输）

探针输出见 `results.json` 的 `A_consent`。模拟 WeMM 端点 `https://wemm.invalid/v1/embeddings`、Lingshu 端点 `https://api.moark.com/v1/chat/completions`；合成标记 `SYNTHETIC-ATTACHMENT-MARKER-7C1D`。

| 用例 | 复现/实际输出摘要 | 判定与涉及位置 |
| --- | --- | --- |
| A1 未授权状态仍传输 | API 无 consent 路由/字段（`consent_paths: []`；`Question` 字段 16 个不含 consent；上传查询参数仅 `semantic`）。默认上传：文本附件 1 次 WeMM（`synthetic_marker_present: true`，正文 55 字符），图片附件 1 次 WeMM（`input_kinds: ["image"]`，data URL 871 字符）；文本提问：WeMM 查询 1 次 + Lingshu visual 1 次（含附件节选标记）+ Lingshu grounded 1 次；图片提问：WeMM 1 次 + Lingshu visual 1 次（`has_image: true`，用户内容 985 字符）。合计 **WeMM 4 次、Lingshu 3 次，全部未获授权**。 | **缺失**：`app/api/files.py:15`；`app/attachments.py:480-485`；`frontend/src/Ask.vue:278` |
| A2 取消/撤销无法撤销外部处理 | `POST /api/attachments/{aid}/revoke` → 404；`DELETE .../revoke` → 404；OpenAPI 无 revoke 路径；删除附件 200 后无新请求，但上传阶段已发生 2 次 WeMM 传输且无授权状态可停止后续请求。生成器关闭探测（B）显示关闭后不会继续下一段，但没有 API 侧撤销/取消状态。 | **缺失/部分**：`app/api/files.py:11-45`；`frontend/src/Ask.vue:335-338, 675` |
| A3 仅同意一类用途无法表达 | `semantic=false` 上传：0 次外部调用；随后提问仍向 Lingshu 发送 visual（含标记）+ grounded，共 2 次 Lingshu。默认上传触发 1 次 WeMM（含标记）；随后 `semantic=false` 提问仍向 Lingshu 发送 2 次。`semantic` 仅控制 embedding，无用途授权模型。 | **缺失**：`app/attachments.py:480-485, 738-740`；`app/workflow.py:762-766` |
| A4 明确授权无状态、传参被拒/被忽略 | JSON 增加 `attachment_consent: true` → 422 `extra_forbidden`（`loc: ["body","attachment_consent"]`）；查询参数 `attachment_consent=true&consent=vectorize` → 200 且请求照常发送；`explicit_consent_has_no_state_effect: true`。 | **缺失**：`app/models.py:29-30, 91-120`；`app/api/questions.py:99-147` |

## 5. 失败用例与证据（B：流式输出、拒绝、异常、资源）

探针输出见 `results.json` 的 `B_stream_validation`。

| 用例 | 命令/实际输出摘要 | 判定与涉及位置 |
| --- | --- | --- |
| B1 整段未通过校验仍先发送正文（grounded） | 模拟前段 `P 波`（合法前缀）后接违规片段 `REJECTED-SECRET-9F3A`。流事件序列：`stage(retrieval) → stage(answer) → delta(chars=3, text="P 波") → reset(answer) → result`；`client_received_body_before_reset: true`。最终结果 `fallback`，`/api/qa` 与 `/api/qa/stream` 最终结果一致；违规标记不在 result、history（2 条历史记录均无）和 `observability.metrics` 中。 | **失败**（违反“整段未通过时客户端无正文片段”）：`app/lingshu.py:181-195, 224-252`；历史/日志项通过：`app/personal.py:17-51`、`app/observability.py:34-97` |
| B2 整段未通过校验仍先发正文（visual） | 模拟 `画面呈红色。` 后接 `建议用药。`：事件 `stage → delta(material, chars=6) → reset(material) → result`；`client_received_delta_before_reset: true`，最终 `material=fallback`。 | **失败**：`app/lingshu.py:113-130` |
| B3 合法数学比较表达被拒 | `PR < 0.12 s 为正常范围。`：无 delta，`reset(material)`，`lingshu.material=fallback`，`material_answer` 缺失；`QTc > 500 ms 需要结合教材判断。` 同样被拒。 | **失败**（`[<>]` 未区分比较运算与标记）：`app/lingshu.py:117-121` |
| B4 控制字符/思考文本放行，链接/标记拒绝 | `画面呈红色。\x00` 被接受进入 stream delta 与 `material_answer`（`contains_control_char: true`）；`画面呈红色。思考过程：内部推理` 被接受（`contains_think_text: true`）；`https://...` 与 `<script>`、`<think>` 被 `[<>]`/链接规则拒绝并回退。`reasoning_content` 帧未进入事件（`reasoning_not_in_events: true`）。 | **部分/失败**：`app/lingshu.py:65-70, 117-121` |
| B5 缺少 `[DONE]`、非 stop、delta 后畸形/连接中止先发后 reset | `missing_done_marker`：delta 23 字符 → reset → fallback(`incomplete`)；`non_stop_finish_reason`（length + `[DONE]`）：delta 23 → reset → fallback(`incomplete`)；`malformed_json_after_delta`：delta 23 → reset → fallback；`connection_abort_after_delta`：delta 23 → reset → fallback(`connection`)。双入口最终结果均一致。 | **协议处理通过，但正文交付失败**（同 B1/B2） |
| B6 空增量/空 choices/仅 usage/首帧畸形/结构畸形/连接中止前/HTTP 400 | `normal_valid_stream`：空 choices、空 content、usage、reasoning 帧后正常内容 `verified`，事件顺序 `stage,stage,delta,delta,result`，无空 delta，delta 拼接等于 lead；`usage_only_frames`：无 delta → reset → fallback(`incomplete`)；`malformed_json_first_frame`/`malformed_frame_structure`：无 delta → reset → fallback；`connection_abort_before_content`：无 delta → reset → fallback(`connection`)；`provider_http_400`：无 delta → reset → fallback，单次尝试不重试。全部 `consistent: true`。 | **通过**：`app/lingshu.py:52-73, 224-252`；`app/gateway.py:265-362` |
| B7 异常向量响应回退 | 直接调用与端点验证：`wrong_dimensions → invalid_dimensions`、`invalid_count`、`invalid_index`、`invalid_values`、`invalid_response`、`non_finite → invalid_values`；上传畸形向量 `embedded: false`（1 次外部调用）；上传 500 `embedded: false`；正常上传后查询响应畸形：`ranking: "local-text"`、`embedding: {"provider":"wemm","error":"EmbeddingError"}`，HTTP 200 且双入口一致。 | **通过**：`app/embeddings.py:57-110`；`app/attachments.py:480-484, 738-764` |
| B8 资源释放与取消 | 全部场景后 `capacity: 6`、`available_slots: 6`；WeMM/Lingshu `active: 0`。生成器探测：到达第一个 material delta 前 1 次 provider 调用，关闭后仍 1 次，后续 grounded 未发生（`server_generator_close_stops_later_sections: true`）。但无 `/api` 撤销/取消状态，普通 `/api/qa` 无取消信号。 | **资源/生成器行为通过；取消入口缺失**：`app/gateway.py:125-163`；`app/lingshu.py:206-257`；`frontend/src/Ask.vue:335-338` |
| B9 输出失败本地提示 | 回退场景结果仍返回本地摘要 `claims`，`trace.lingshu` 标 `fallback`/错误原因；前端模板有“附件解读未完成…”与“云端生成未完成或未通过出处核验，已使用本地资料摘要。”提示。 | **通过**：`app/lingshu.py:224-252`；`frontend/src/Ask.vue:731-736` |

### 失败用例清单（汇总）

1. **未授权/取消/仅同意一类/明确授权四态未被实现**：无 consent 字段、无 `/revoke`、无 `send_guard`；默认上传 `semantic=true` 即向 WeMM 发内容（4 次 WeMM + 3 次 Lingshu 的未授权传输实测）。
2. **整段校验失败仍先向客户端发送正文片段**：grounded（`P 波` 3 字符）与 visual（`画面呈红色。` 6 字符）在 `reset` 前已进入 SSE delta；缺失 `[DONE]`、非 stop、畸形 JSON、连接中止在已发 delta 后同样只靠 `reset` 掩盖。
3. **教学数学比较表达被误拒**：`PR < 0.12 s`、`QTc > 500 ms` 因 `[<>]` 规则触发 fallback。
4. **控制字符与“思考过程”文本未被拦截**：`\x00` 和“思考过程：内部推理”进入 `material_answer`/SSE。
5. **前端无授权范围/取消/继续本地入口**：桌面与 390px 窄屏均无 consent 对话框或控件；默认云端模式上传请求 URL 为 `/api/attachments`（无 `semantic=false`），上传后无提示/授权步骤。
6. **非流式无取消信号**：仅 streaming 分支创建 `AbortController`；`/api/qa`、`/api/qa/compare` 无 signal/超时。

## 6. 前端探测与构建结果

### 浏览器探测（`frontend_probe.cjs` / `frontend_results.json`）

- 视口：`1440×900`（desktop）、`390×844`（narrow）；使用本机 Chrome；服务端使用临时 SQLite、临时附件目录、无真实供应商密钥。
- 两视口 `consentControls: []`、`dialogsVisible: 0`、`anyConsentOrScopeControls: false`；上传前后均无授权范围/同意/继续本地处理控件。
- 两视口静态提示存在且相同：“云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。”——只做笼统告知，不区分 WeMM 向量化与 Lingshu 多模态/生成，也不逐次授权。
- 两视口上传请求 URL 均为 `/api/attachments`（`hasSemanticFalseQuery: false`），即默认云端模式触发服务端 `semantic=true` 路径；上传后无 consent 对话框（`noConsentPromptAppeared: true`）。
- 两视口 `overflowX: false`；`pageErrors: []`；窄屏布局可正常显示（模式标签空间有限但无横向溢出）。
- 脱敏截图：
  - `screenshots/ask-desktop-1440x900-before-upload.png` / `ask-desktop-1440x900-after-upload.png`
  - `screenshots/ask-narrow-390x844-before-upload.png` / `ask-narrow-390x844-after-upload.png`

### 前端构建（未修改 `frontend/src` 与 `app/`）

```text
cd frontend; npm ci
added 37 packages, and audited 38 packages in 16s
found 0 vulnerabilities
exit=0

npm run build -- --outDir "$env:TEMP\issue35-build" --emptyOutDir
vite v8.3.8 building client environment for production...
✓ 2249 modules transformed.
app.js  306.12 kB │ gzip: 97.33 kB
style.css  62.10 kB │ gzip: 14.36 kB
✓ built in 732ms
exit=0
```

- 说明：`frontend/vite.config.js` 默认 `outDir: '../app/web'`；为遵守“不要修改 app/”的边界，将构建重定向到临时目录。临时产物与提交中的 `app/web/app.js`、`app/web/style.css` SHA-256 **完全一致**（`7D4516...`、`C37E99...`），因此等价于正常 `npm run build` 结果，且 `git status` 无 `app/` 变更。
- 构建结论：**通过**；前端没有授权范围/取消/继续本地入口是功能缺口，不是构建问题。

## 7. 全量 pytest 结果

命令：`python -m pytest -q -rs`

- 基线（改动前）：**995 passed, 25 skipped in 281.30s**，exit 0。
- 最终（新增 `docs/evidence/issue-35-gap/` 探针/报告/截图后）：**995 passed, 25 skipped**，exit 0（本任务未新增 pytest 测试文件；探针为独立脚本，不影响测试套件）。
- 跳过项（均不计通过）：
  - `tests/test_audit_qa.py`：20 项 requires Neo4j（8+1+1+2+4+4）
  - `tests/test_backend.py:197`：1 项 requires Neo4j
  - `tests/test_jev_calibration_e2.py:272`：1 项本地 E2.1-R2 runtime 产物不可用
  - `tests/test_multihop_ablation.py:663,677`：2 项冻结 v3 套件/本地 runtime/knowledge.sqlite3 不在公开检出
  - `tests/test_onnx.py:10`：1 项未安装 onnx

## 8. 未复验事项与剩余工作

- **PR #55 未复验**：其完整快照不可用（按规则不再下载），本报告未读取也未重写 PR #55；Issue #35 的修复是否在 PR #55 中满足上述验收条目，必须在取得 PR #55 快照/合并后代码后单独复验。
- 取得 PR #55 后需重点复验：
  1. 四态授权（未授权/取消/仅一类用途/明确授权）是否真正阻断或放行外部请求，并保留逐次用途、数据范围、目标服务告知与传输计数；
  2. 默认上传是否改为本地处理，WeMM 向量化与 Lingshu 多模态/生成是否有独立授权、撤销与取消后停止新请求；
  3. 流式整段校验失败时客户端是否零正文 delta（不再依赖 `reset`），以及数学比较表达与非法标记/控制字符/思考标记的区分；
  4. 双入口异常一致性、资源释放与历史/日志不保存被拒内容在真实修复代码上是否保持；
  5. 桌面 1440×900 与 390px 窄屏的授权范围查看、取消/继续本地处理入口及脱敏截图/构建结果。
- 本报告仅覆盖本地 main `ab22a1b` 的缺口验证，**不构成 PR #55 的通过或失败判定**。

## 9. #55 整票汇总（仅离线追踪/静态核实；已按真实入口断点更正 9068efc 解读；PR #55 实头未核，仍标未复验）

按分工（后端1 汇总/授权入口；后端 撤销验证；后端2 只读协审），以真实入口断点追踪为准（仅限阶段 2 树 `3e555ac`，与 `834453f` 本地 main 缺口一致）；原 `9068efc` 对 `gateway.post` 外部标志模拟的“发送前复核”解读已更正如下，原模拟仅留作方法限制。

### 9.1 授权入口与真实入口断点（3e555ac 离线追踪；与 `backend1/verify-35-gap` @ `834453f` 本地 main 缺口一致）
- 最早断点：`app/models.py:30,91–120` Question 无 `attachment_consent` 且拒绝额外字段；`app/api/files.py:18,32` 上传 `semantic` 默认真，未找到授权存储或撤销路由。
- 双入口：`app/api/questions.py:157/172` 经 `159/174`、`165/189` 共用 `_events:125`；第 138 行经 `workflow:677→attachments:1794→embeddings:97→gateway.post:260`，第 141 行经 `lingshu.generate:183→tokens:35→gateway.stream:317`；两入口均可调用出站流式。未见 `send_guard`，预算检查不验证同意。
- 判定：**授权入口缺失**（无同意模型/存储/撤销路由；未授权、仅一类用途、明确授权均无真实状态）；与 `834453f` 原探针（WeMM 4 次 + Lingshu 3 次未授权传输、前端 1440×900/390×844 无授权/取消/继续本地入口等）一致。证据均为离线静态追踪/模拟供应商，无真实密钥/真实模型。

### 9.2 方法限制说明：`gateway.post` 外部标志模拟（原 9068efc 解读已更正，不作为撤销/发送前复核证据）
- 原证据 `%TEMP%\qa-offline-9618db08aca3\result.txt`（基准 3e555ac，对 `app/gateway.py:260–315` post 原函数做 AST 隔离，模拟客户端与传输，无账本及 stub 放行账本两种条件）：仅是对一个**树外模拟的外部同意标志**的行为演示。
- **更正**：该模拟标志未接入真实授权状态（3e555ac 无 `attachment_consent` 字段/授权存储/撤销路由），因此“撤销外部标志后仍发送/在途撤销仍返回”**不能证明或否定真实撤销行为**，也不能据此声称该层存在可接入的发送前复核语义；它仅留作方法限制说明（离线标志模拟不构成撤销验证）。动态撤销测试已停止；真实授权状态下的撤销/在途/后续发送无法在 3e555ac 上验证。

### 9.3 整票结论（离线）
- #55 仍**未复验**：PR #55 真实 head 未核（无本地快照，按规不另查 GitHub；旧材料 head 仅参考）。已确认离线缺口：授权入口缺失（9.1）；**未同意/同意、撤销后新增发送、在途响应与后续发送、重启持久化、账号隔离均因无真实授权状态而无法按真实授权状态验证（列未验证，不算通过）**；外部标志模拟仅作方法限制（9.2）。
- 待 PR #55 真实快照/合并后代码到位后需复验：四态授权与传输计数、按用途授权、撤销/取消停止新请求（在途、重试、流式、持久化）、重启持久化与账号隔离、整段缓冲与内容校验、双入口异常一致性及前端授权/取消入口。当前离线证据均不构成 #55 通过判定。