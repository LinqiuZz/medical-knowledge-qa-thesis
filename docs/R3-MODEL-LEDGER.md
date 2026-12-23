# 模型调用预算账本（R3.0-02 / Issue #17）

2026-12-18。这是 `HEARTQA_MODEL_LEDGER=1` 可选开关的补充说明。默认关闭时仍走 #9 以前的路径：`gateway.post` 与 `gateway.stream` 不创建账本，响应和 SSE 事件顺序不变，`trace.model_budget` 不出现。

## 开关与配置

| 环境变量 | 作用 |
| --- | --- |
| `HEARTQA_MODEL_LEDGER=1` | 打开问答级模型调用账本；未设置或为假值时完全沿用原路径 |
| `HEARTQA_MODEL_MAX_ATTEMPTS` | 一次问答普通请求与流式请求合计的真实传输尝试上限；不设置则不设总额 |
| `HEARTQA_MODEL_DEADLINE_MS` | 一次问答从创建账本起的截止时间；每次发送前重新检查，并把剩余时间用于本次 HTTP 超时 |
| `HEARTQA_MODEL_TRAFFIC` | `online` / `offline` 分类，只用于汇总，不混合统计 |
| `HEARTQA_MODEL_CORPUS_VERSION` | 进入请求去重 key 的语料版本；未设置记为 `unversioned` |

测试和服务局部开启示例：

```powershell
$env:HEARTQA_MODEL_LEDGER = '1'
$env:HEARTQA_MODEL_MAX_ATTEMPTS = '4'
$env:HEARTQA_MODEL_DEADLINE_MS = '60000'
python -m pytest -q tests/test_model_budget.py
```

真实调用必须显式配置云端密钥。测试只用 `httpx.MockTransport` 或对 `gateway.httpx.stream` 的模拟器，不读取真实密钥、不访问外网。

## 一次问答的共同生命周期

- `app/api/questions.py` 的 `_events` 是 `/api/qa`、`/api/qa/stream` 的共同事件源。它在 `answer(...)` 之前打开 `model_budget.answer_ledger(q)`，在 `answer` 返回后继续持有同一个 ledger，并用 `_with_ledger(...)` 把 `lingshu.generate(q, result)` 的每一次 `next()` 放进该 ledger 的作用域。因此普通入口在 token 生成结束前同样有账本，流式入口也不会在 `answer_ledger` 退出后丢失账本。
- Starlette 的同步 SSE 生成器由线程池逐次 `next()` 推进，每次调用拿到的是任务上下文的拷贝；围绕 `yield` 的 `ContextVar` 作用域不能跨线程调用保留。`_with_ledger` 因此只在每次推进时进入 `ledger_scope`，在向外 `yield` 事件前恢复上下文，避免悬挂泄漏；它同时绑定当前用户摘要。`send()` 在成功、异常和取消时都显式关闭事件生成器。
- 终态 `result["trace"]["model_budget"]` 在流关闭或异常出口的 `finally` 中写入；它包含流消费完成后的最终计数，而不是 `answer()` 结束时的那份中间快照。`observability.metrics()` 会保留该脱敏快照，避免 Langfuse 的最终 metadata 更新覆盖它。
- `/api/qa/compare` 的各路 `answer` 与 `lingshu.generate` 共用一个账本；不同 HTTP 请求各自新建 ledger，缓存和 `ContextVar` 都不跨请求复用。
- `workflow.answer` 自己仍可在没有 API 外层时单独使用：其 `answer_ledger(q)` 为同一问题创建或复用活动账本。

## 计数、停止与取消

`snapshot` 的六个计数是：`logical`（准入的逻辑调用，含缓存命中）、`attempts`（真实传输尝试）、`success`、`failure`、`retry`（同一请求 key 的后续尝试）、`reused`（同一次问答内命中已成功缓存）。发送前拒绝单独记在 `stop_counts`，不混入 `attempts`。每次尝试还可用 `reconcile(snapshot)` 从逐条 `events` 推导并核对。

- `admit` 为每次非缓存请求预留一个 attempt；真实发送才调用 `attempt_started` 转为 `attempts`。发送前失败用 `abandon` 回滚预留与 `logical`，并记一条 stopped 事件。
- 发送前遇到 `ConnectError` / `ConnectTimeout` 或可重试的 503 等，按策略在预算内重试并计 `retry`；`ReadTimeout` 或已发送后的断流没有回执，记 `no_receipt` 并停止，不再自动重发。
- 首个 token 已经发出后，任何失败都不重试、不写入成功缓存；不会重复输出或重播已消费的流。`gateway.StreamIncomplete` 表示已发送但未收到完成回执的流；`lingshu.generate` 仍将其转为正常的抽取回退。
- 消费者关闭生成器（`GeneratorExit`，包括被取消）时，本次尝试记为 `failure`，事件原因为 `cancelled`，不触发重试；HTTP 流与网关并发槽位在上下文退出时释放。未开始的流不预留、不计数。
- 成功响应若没有可识别的 usage，事件写 `usage_unknown: true`、`usage: {}`、`cost_cny: null`，快照 `usage_unknown` 汇总其数量；不推测 token 或费用。

## 脱敏 trace

`snapshot` 只含版本、traffic、计数、按 provider 的计数、停止原因、截止/剩余信息、请求 key 的短哈希和整数 usage。原始问题、回答/证据正文、附件、用户文本、凭据、异常消息和模型输出都不写入 `trace.model_budget` 或 Langfuse metadata。`request_hash` 是已带问题/用户摘要的规范化请求 key 的 SHA-256 前缀，不可反推内容。

`reconcile` 会拒绝计数与逐条事件、按 provider 桶、`stop_counts` 或 `usage_unknown` 总数不一致的快照。

## 回归边界

[tests/test_model_budget.py](../tests/test_model_budget.py) 覆盖普通/流式的任一次序耗尽预算、发送前重试与首 token 后断流、连接/读取超时、取消与槽位释放、缺失 usage、并发账本隔离、安全题两路零检索零外调、关闭开关时事件顺序，以及真实 `/api/qa`、`/api/qa/stream` 的终态统计。
[app/model_budget.py](../app/model_budget.py) 是计数与脱敏的唯一来源；本票不改冻结题集、评测结果或旧报告。