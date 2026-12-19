# 统一用量治理（Issue #37）

本模块位于 `app/usage_governance.py`，在原有请求内预算账本（`app/model_budget.py`）和网关并发/访客窗口（`app/gateway.py`）之上增加跨请求准入。它复用既有账本的尝试次数、停止/冷却和去重语义，不重复建设请求内预算系统。

## 准入维度

| 维度 | 配置前缀 | 说明 |
| --- | --- | --- |
| 身份 | `HEARTQA_USAGE_{GUEST,USER,ADMIN,BACKGROUND,EXPERIMENT}_*` | 访客按 IP 摘要隔离，普通用户/管理员按账号摘要隔离；后台任务固定为 `background`；离线实验可显式绑定 `experiment` |
| 分类 | `HEARTQA_USAGE_{BACKGROUND_INDEX,DSH,LOCAL_GENERATION,CLOUD,SHADOW}_*` | 分别统计后台索引（含其嵌入调用）、DSH 证据复核、Ollama/LoRA 本地生成、云端网关调用和 shadow 实验 |
| 服务总量 | `HEARTQA_USAGE_SERVICE_*` | 跨身份、跨分类的进程级总上限 |
| 请求尝试 | `HEARTQA_USAGE_MAX_ATTEMPTS` | 单次 HTTP 请求内真实模型尝试上限；与 `HEARTQA_MODEL_MAX_ATTEMPTS` 的请求内账本上限同时生效，取更严格者 |

每类上限由 `*_PER_WINDOW`（固定时间窗内实际尝试次数）和 `*_CONCURRENCY`（同时占用槽位）组成。时间窗由 `HEARTQA_USAGE_WINDOW_SECONDS` 配置，默认 60 秒；并发等待时限由 `HEARTQA_USAGE_WAIT_MS` 配置，默认 1000 毫秒。窗口、并发、等待超限均返回 HTTP 429 与中文提示，并带整数 `Retry-After`；`/api/qa/stream` 在 SSE `error` 事件中返回相同的 `status=429`、`detail` 与 `retry_after`。

## 计数、释放与对账

- 实际发送前先原子预占身份、分类和服务三层窗口及并发槽位；未发送即取消/超时/拒绝时释放槽位并退回窗口计数。
- 正常完成、异常、客户端断开（`GeneratorExit`）、取消、超时和无回执均通过 `finally` 释放槽位并写入一条脱敏回执。
- 已开始发送的尝试按实际次数计数；`compare` 各模式和复合问答各子问的每次真实传输均单独计数，重复的相同缓存键不重复占用。
- `counts.unknown_cost` 单列“已发送但费用未知”的尝试，并拆分 `no_receipt`（如读超时、断连、无 `[DONE]`）与 `unreported_usage`（成功但提供方未返回用量）。不再回执的调用不会计入成功。
- `GET /api/admin/models/usage` 除原网关报告外返回 `governance` 报告；`usage_governance.reconcile_usage(gateway_report, ledger_snapshot, governance_report)` 可核对网关、预算账本与治理脱敏日志三处 attempts/success/failure 计数。报告只含随机盐后的身份摘要、分类、结果和错误类型名，不含账号、IP、问题、正文、提示词、凭据或异常消息。

## 多进程、重启与回退

- 状态只保存在当前 Python 进程内存中，默认 `scope=process`、`boundary=in-memory per process; not shared across workers; restart resets windows and slots`。多 worker 部署时各进程独立计数，服务总上限不是集群级硬上限；如无法切到单 worker 或共享后端，应使用更紧的 `HEARTQA_USAGE_PROFILE=conservative` 并按 worker 数人工下调各 `*_PER_WINDOW`/`*_CONCURRENCY`。
- 进程重启会清空窗口和所有活动槽位；重启前已发送但未收到回执的调用不会跨进程补记，仍由提供方账单核对。
- 默认配置缺省为 `balanced`；`HEARTQA_USAGE_PROFILE=conservative` 使用更小的时间窗、并发和请求尝试上限。非法数值、越界、未知 profile 或未知开关会抛出 `ValueError` 失败关闭，不会静默放宽限制。
- 临时回退可显式设置 `HEARTQA_USAGE_GOVERNANCE=off`，恢复原有网关访客窗口与请求账本路径；该开关只用于应急回退，不改变数据或数据库结构。

## 与 PR #31 的关系

`main` 已包含 `model_budget.Ledger` 与网关预算记账（来自已合并的 PR #24）。PR #31 最新提交 `d91deae` 另行修正了 #9 的总 deadline（缓冲响应与逐 token 检查）和非法预算环境变量失败关闭，尚未合并。本模块不复制这些改动：等待时限和分类/服务准入在本模块实现，请求内尝试/deadline 仍由既有 `Ledger` 与 PR #31 的修复合围。PR #31 合入后需在合并结果上复跑 `tests/test_model_budget.py` 与 `tests/test_usage_governance.py`，确认 `deadline_exceeded` 回执在三处计数中仍一致。

## 验证

```text
python -m pytest -q tests/test_model_budget.py tests/test_usage_governance.py
python -m pytest -q
```

测试仅使用模拟时钟、模拟传输和临时数据库，不调用真实计费接口或生产账号。

## HTTP 重连与重复提交

客户端可为一次逻辑提问生成随机的 `Idempotency-Key`，重连时沿用，主动重新提问时换新。允许 1 到 128 个 ASCII 字母、数字或 `_.:-`。普通、流式和对照接口共享同一组记录。相同账号或同一访客 IP 再次提交同一键时，在调用模型前返回 HTTP 409，即使切换了接口或问题文本。服务只保存身份与键的组合摘要和时限，不缓存或回放回答。流式连接中断后也不续传。

记录覆盖正在处理的请求及处理结束后 5 分钟，包括失败请求。单个应用实例最多保留 8192 个键，满时新键返回 429。重启、多进程、超时后重试和未带键的请求不享受该保证。网页当前在中断时提示重新提问，手动重提按新请求计量。

访客在首次发送前取消会归还原窗口的预留额度。身份窗口已满时仅清理已过期或未占用且没有活动租约的条目。没有显式身份或 HTTP 预算的检索实验在绑定 `retrieval.experiment` 时共用实验配额。
