# 统一用量治理（Issue #37）

本模块位于 `app/usage_governance.py`，在原有请求内预算账本（`app/model_budget.py`）和网关并发/访客窗口（`app/gateway.py`）之上增加跨请求准入。它复用既有账本的尝试次数、停止/冷却和去重语义，不重复建设请求内预算系统。

## 准入维度

| 维度 | 配置前缀 | 说明 |
| --- | --- | --- |
| 身份 | `HEARTQA_USAGE_{GUEST,USER,ADMIN,BACKGROUND,EXPERIMENT}_*` | 访客按 IP 摘要隔离，普通用户/管理员按账号摘要隔离；后台任务固定为 `background`；离线检索与模型对照的 `Trial.post` 始终以 `experiment` 身份经网关计数，含 `model_comparison` 在 `evaluate` 之外的生成调用 |
| 分类 | `HEARTQA_USAGE_{BACKGROUND_INDEX,DSH,LOCAL_GENERATION,CLOUD,SHADOW}_*` | 分别统计后台索引（含其嵌入调用）、DSH 证据复核、Ollama/LoRA 本地生成、云端网关调用和 shadow 实验 |
| 服务总量 | `HEARTQA_USAGE_SERVICE_*` | 跨身份、跨分类的进程级总上限 |
| 请求尝试 | `HEARTQA_USAGE_MAX_ATTEMPTS` | 单次 HTTP 请求内真实模型尝试上限；与 `HEARTQA_MODEL_MAX_ATTEMPTS` 的请求内账本上限同时生效，取更严格者 |

每类上限由 `*_PER_WINDOW`（固定时间窗内实际尝试次数）和 `*_CONCURRENCY`（同时占用槽位）组成。时间窗由 `HEARTQA_USAGE_WINDOW_SECONDS` 配置，默认 60 秒；并发等待时限由 `HEARTQA_USAGE_WAIT_MS` 配置，默认 1000 毫秒。窗口、并发、等待超限均返回 HTTP 429 与中文提示，并带整数 `Retry-After`；`/api/qa/stream` 在 SSE `error` 事件中返回相同的 `status=429`、`detail` 与 `retry_after`。

## 计数、释放与对账

- 实际发送前先原子预占身份、分类和服务三层窗口及并发槽位；未发送即取消/超时/拒绝时释放槽位并退回窗口计数。
- 正常完成、异常、客户端断开（`GeneratorExit`）、取消、超时和无回执均通过 `finally` 释放槽位并写入一条脱敏回执。
- 已开始发送的尝试按实际次数计数；`compare` 各模式和复合问答各子问的每次真实传输均单独计数，重复的相同缓存键不重复占用。
- Shadow（语义规划/证据影子）调用同样按 `shadow` 分类计数并受服务总上限约束，但其失败只记录在 `shadow` 分类、脱敏日志与请求账本计数中，不会触发主请求账本的停止/冷却状态，主回答及后续流式生成继续。
- `counts.unknown_cost` 单列“已发送但费用未知”的尝试，并拆分 `no_receipt`（如读超时、断连、无 `[DONE]`）与 `unreported_usage`（成功但提供方未返回用量）。不再回执的调用不会计入成功。
- `GET /api/admin/models/usage` 除原网关报告外返回 `governance` 报告；`usage_governance.reconcile_usage(gateway_report, ledger_snapshot, governance_report)` 可核对网关、预算账本与治理脱敏日志三处 attempts/success/failure 计数。报告只含随机盐后的身份摘要、分类、结果和错误类型名，不含账号、IP、问题、正文、提示词、凭据或异常消息。
  同一账本混合类别时用 `category=("cloud", "shadow")`（或列表）按所选类别汇总核对，单类别调用保持原来的参数与返回形状；返回结果另外列出 `categories` 与逐类别治理计数 `by_category`，空类别或未知类别抛出 `ValueError`。

## 多进程、重启与回退

- 状态只保存在当前 Python 进程内存中，默认 `scope=process`、`boundary=in-memory per process; not shared across workers; restart resets windows and slots`。多 worker 部署时各进程独立计数，服务总上限不是集群级硬上限；如无法切到单 worker 或共享后端，应使用更紧的 `HEARTQA_USAGE_PROFILE=conservative` 并按 worker 数人工下调各 `*_PER_WINDOW`/`*_CONCURRENCY`。
- 进程重启会清空窗口和所有活动槽位；重启前已发送但未收到回执的调用不会跨进程补记，仍由提供方账单核对。
- 默认配置缺省为 `balanced`；`HEARTQA_USAGE_PROFILE=conservative` 与 `balanced` 使用相同的时间窗长度（仍由 `HEARTQA_USAGE_WINDOW_SECONDS` 控制，默认 60 秒），但等待时限降为 250 毫秒（默认 1000）、单请求尝试上限降为 8（默认 24），并下调各身份/分类/服务总窗口与并发上限（如 `cloud` 60 次/2 并发、服务总量 120 次/4 并发；`balanced` 分别为 600 次/8 并发和 1200 次/16 并发）。非法数值、越界、未知 profile 或未知开关会抛出 `ValueError` 失败关闭，不会静默放宽限制。
- 临时回退可显式设置 `HEARTQA_USAGE_GOVERNANCE=off`，恢复原有网关访客窗口与请求账本路径；治理报告保持 `enforcing=false` 且计数、日志为空，该开关只用于应急回退，不改变数据或数据库结构。

## 与 PR #31 的关系

`main` 已包含 `model_budget.Ledger` 与网关预算记账（来自已合并的 PR #24）。PR #31 最新提交 `d91deae` 另行修正了 #9 的总 deadline（缓冲响应与逐 token 检查）和非法预算环境变量失败关闭，尚未合并。本模块不复制这些改动：等待时限和分类/服务准入在本模块实现，请求内尝试/deadline 仍由既有 `Ledger` 与 PR #31 的修复合围。PR #31 合入后需在合并结果上复跑 `tests/test_model_budget.py` 与 `tests/test_usage_governance.py`，确认 `deadline_exceeded` 回执在三处计数中仍一致。

## 验证

```text
python -m pytest -q tests/test_model_budget.py tests/test_usage_governance.py
python -m pytest -q
node --test tests/frontend/idempotency.test.mjs
node --test tests/frontend/response.test.mjs
```

测试仅使用模拟时钟、模拟传输和临时数据库，不调用真实计费接口或生产账号。
Node 单元测试不需要浏览器或第三方依赖。浏览器端到端测试（`tests/browser/idempotency.test.cjs`、`tests/browser/response-body.test.cjs` 和既有回归）需要 Playwright 与已安装项目依赖的 Python，命令与依赖见 [`tests/browser/README.md`](../tests/browser/README.md)。

## HTTP 重连与重复提交

客户端可为一次逻辑提问生成随机的 `Idempotency-Key`，重连时沿用，主动重新提问时换新。允许 1 到 128 个 ASCII 字母、数字或 `_.:-`。普通、流式和对照接口共享同一组记录。相同账号或同一访客 IP 再次提交同一键时，在调用模型前返回 HTTP 409，即使切换了接口或问题文本。服务只保存身份与键的组合摘要和时限，不缓存或回放回答。流式连接中断后也不续传。

记录覆盖正在处理的请求及处理结束后 5 分钟，包括失败请求。单个应用实例最多保留 8192 个键，满时新键返回 429。重启、多进程、超时后重试和未带键的请求不享受该保证。网页当前在中断时提示重新提问，手动重提按新请求计量。

网页端已自动使用该协议：每次逻辑提问（含初始自动样例）生成新键，普通与流式问答请求都带 `Idempotency-Key`，非问答请求不带。普通请求发生传输失败（如网络错误、超时，或收到 200 响应头后读取响应体中断），或流式请求在收到任何 SSE 事件前中断时，页面用同一个键自动重连 1 次；一旦收到任意 SSE 事件，断流或报错都不重放；用户点击“停止生成”主动中止也不重发。2xx 响应体读取完整但不是合法 JSON 时，页面明确提示“服务返回的数据格式异常，请稍后重试。”且不自动重连；非 2xx 响应（含 409 已受理和普通 4xx/5xx）沿用服务端 `detail` 展示，也不自动重连。用户重新提问或点击“重新查询”会换新键，本次请求结束（成功、失败或停止）后清除待用键；页面刷新或重启不恢复旧键。如果首次请求已被服务端受理但响应丢失，同键自动重试会收到 409“该请求已受理，请勿重复提交。”而不再调用模型，用户可点“重新查询”用新键重提。未带键的直接 API 调用保持原有只发送一次、不自动重连的行为。

访客在首次发送前取消会归还原窗口的预留额度。身份窗口已满时仅清理已过期或未占用且没有活动租约的条目。`Trial.post` 的真实传输（重试的每一次实际发送）通过网关计入 `experiment` 身份和对应模型分类的窗口；配额拒绝会在发送前以 429 中止且不重试，`trial.calls` 不增加。`retrieval.experiment` 的上下文变量仅用于检索实验标记，不再是离线实验是否受治理的前提。
