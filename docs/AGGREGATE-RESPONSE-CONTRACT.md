# 聚合响应结构契约 v1.0

本契约对应 Issue #26，定义评测读取的抽取式聚合响应（单问或复合问答）的独立结构校验。
实现位于 `benchmarks/aggregate_contract.py`，**不导入任何 `app.*`，也不调用生产组装函数**；
调用方只把待评分的响应体交给它，因此可以在不启动服务、不提供原始请求或金标的情况下单独验证。

- schema 名称：`aggregate-extractive-response`
- schema 版本：`1.0`
- 组合标识：`aggregate-extractive-response/1.0`（模块常量 `CONTRACT_VERSION`）
- 入口：`validate(body)`、`assert_valid(body)`；异常类型 `AggregateContractError`

## 1. 适用范围与评分边界

契约只判断响应体内部是否自洽，不判断医学内容是否正确、不调用检索/图/模型，也不重新计算评分策略。
DSH 评测和离线配对验收可复用同一结构校验，但各自的通过条件、来源对齐和宽限规则各自保留。

以下字段不参与契约（评分侧自行预检或使用）：

- `trace`（含 `selected`、`generator`、`review` 等）
- 出处的 `summary`、`source`、`title` 等元数据（契约只要求每个出处有非空字符串 `id`）
- 与结构无关的附加字段（如 `conversation`、`references`、`parallel_stages`）

## 2. 合法状态

顶层允许：`answered`、`partial`、`insufficient`、`clarify`、`urgent`、`clinical`。

子问允许：`answered`、`insufficient`、`clarify`、`urgent`、`clinical`（`partial` 只属于聚合顶层）。

单问响应（没有 `subanswers` 键）不允许顶层 `partial`；合法的拒答/安全状态为
`insufficient`、`clarify`、`urgent`、`clinical`，必须 `claims == []` 且 `citations == []`，
`answer` 为非空字符串。`answered` 单问必须有非空 `claims`，且
`answer == "\n".join(claim["text"] for claim in claims)`。

## 3. 复合问答（带 `subanswers`）

`subanswers` 必须是非空数组，每个元素是对象：

1. **顺序与编号**：第 `i` 个子问（从 1 开始）的 `id` 必须是严格整数 `i`
   （`type(id) is int`，排除 `bool`、字符串和浮点）；`question`、`answer` 为非空字符串；
   `status` 属于子问允许状态。
2. **归属**：每个子问 `claims` 中的每条 claim 必须带 `subquestion_id`，且为严格整数并等于该子问位置编号。
3. **子问回答自洽**：
   - `status == "answered"`：`claims` 非空，且 `answer` 等于该子问 claims 的 `text` 按 `\n` 拼接；
   - 其他状态：`claims == []` 且 `citation_ids == []`。
4. **`citation_ids`**：每个子问必须带 `citation_ids`，元素为非空字符串，**升序、无重复**，
   且集合等于该子问所有 claim 引用 id 的并集。
5. **顶层正文逐字一致**：顶层 `answer` 必须逐字等于
   `"\n".join(f"{n}. {part['question']}：{part['answer']}" for n, part in enumerate(parts, 1))`
   （全角冒号、编号、换行都必须一致；追加、删除、改写、重排正文都会失败）。
6. **顶层 claims 展平一致**：顶层 `claims` 必须与各子问 `claims` 按子问顺序展开后的列表**完全相等**
   （内容、顺序、归属和附加字段都一致），并且顶层不得出现完全重复的条目。
7. **顶层状态推导**：按既有组装规则唯一推导：
   - 全部子问 `answered` → `answered`
   - 存在 `answered` 但并非全部 → `partial`
   - 无 `answered` 但存在 `clarify` → `clarify`
   - 其余 → `insufficient`

## 4. 引用完整性

- 顶层 `citations` 必须是数组；每个元素是对象，带非空字符串 `id`，且 id 不得重复。
- 每条 claim 必须是对象：`text` 为非空字符串，`citations` 为非空字符串数组，同一条 claim 内引用 id 不重复。
- **被引必须有定义**：所有 claim 引用到的 id 都必须在顶层 `citations` 中有定义（缺失引用失败）。
- **定义必须被引**：顶层 `citations` 中每个 id 都必须至少被一条 claim 引用（多出的无依据出处失败）。
  共享引用（多个子问/多条 claim 引用同一张卡）合法。v1.0 不接受仅作支撑、未被任何 claim 引用的顶层出处；
  若未来引入独立的 support 角色，需要升版本并更新本契约。
- 单问响应的 claim 不带 `subquestion_id` 合法；若带则必须是严格整数 `1`（排除 `bool`）。

## 5. 返回值与畸形输入

`validate(body)` 返回：

```json
{
  "ok": false,
  "schema": "aggregate-extractive-response",
  "version": "1.0",
  "contract_version": "aggregate-extractive-response/1.0",
  "failures": [
    {"field": "answer", "code": "aggregate_answer_mismatch", "message": "..."}
  ],
  "failed_fields": ["answer"]
}
```

`failed_fields` 是有序去重的失败字段路径，例如 `answer`、`claims`、`citations`、
`subanswers[0].id`、`subanswers[0].citation_ids`、`subanswers[0].claims[0].subquestion_id`。
`validate()` 对任何畸形输入（`None`、数组、字符串、缺字段、错误类型）都返回失败结果，
不抛未捕获异常。`assert_valid(body)` 在不合法时抛出 `AggregateContractError`（`ValueError` 子类），
异常带有 `result`、`failures`、`failed_fields`，消息中包含失败字段。
校验不修改传入响应体。

## 6. `benchmarks/dsh.py::check()` 的接入

1. 取得响应后**先**调用 `validate(body)`。
2. 结构失败直接返回完整失败行，不进入来源回读、可见正文或宽限判断：
   - `ok=False`、`summary_ok=False`、`visible_ok=False`
   - `contract_ok=False`、`contract_version`、`contract_failures`、`contract_failed_fields`
   - `parts=[]`、`scoring_errors=[]`
   - 保留 `expected_parts` 与缺口分母：`unscored_gaps = expected.count(None)`，`errors=0`
3. 契约通过后，对评分所需字段做预检，避免畸形响应触发 `KeyError`：
   - 顶层及子问 `trace` 必须是对象；子问 `trace` 必须有 `selected`、`generator`；若有 `review` 必须是对象；
   - 顶层 `citations` 每项必须有字符串 `summary` 与 `source`。
   预检失败返回 `contract_ok=True`、非空 `scoring_errors`、`ok=False`、`summary_ok=False`、
   `visible_ok=False`、保留 `expected_parts` 与相同缺口分母的失败行。
4. 正常评分行同样带 `contract_ok=True`、`contract_version`、空的 `contract_failures` /
   `contract_failed_fields` / `scoring_errors`，并新增顶层 `visible_ok`。
5. `summarize()` 可消费失败行（`parts=[]` 且保留 `expected_parts`、`unscored_gaps`、`ms`、`errors`）。

## 7. 与旧 `dsh.check` 的差异

旧检查（仅按子串顺序）：

- 只在顶层 `answer` 中依次 `find` 各子问 `answer`，允许追加无依据结论、改写编号/问题文本而不失败；
- 不校验顶层 `claims`，也不校验 `subquestion_id` 归属；清空或错绑 claims 仍可能 `ok=True`；
- 只以 `part.get("citation_ids", ids)` 宽松比较，未强制排序去重，也未校验顶层 `citations` 有没有未被引用的多余出处；
- 对缺 `trace`/`summary`/`source` 直接下标访问，会抛 `KeyError`；
- `#2` 的留出误拒宽限未感知结构失败，可能把被变异的结构错误响应当成可接受。

新接入后，上述结构问题在入口即返回明确字段失败，评分侧的来源/可见正文/金标检查保持不变。

## 8. #2 留出误拒门禁要求

`benchmarks/dsh.py::holdout_acceptable(row)` 提供主线的硬门禁：满足以下任一条件一律返回 `False`，
无论 `ok`、`summary_ok` 或子问 `reject` 如何：

- `row.get("contract_ok") is False`
- `row.get("aggregate_ok") is False`
- `row.get("scoring_errors")` 非空
- `summary_ok` 不是真值
- `visible_ok` 显式为 `False`

合入 #2（留出题集/误拒指标）时，#2 的 `holdout_acceptable(row)` 必须保留 `summary_ok` 前提，
并显式加入 `if row.get("contract_ok") is False: return False`（以及 `aggregate_ok`/`scoring_errors` 同等硬拒）。
结构失败行的 `parts=[]`、`expected_parts`、`unscored_gaps=expected.count(None)` 是 #2 计算缺口分母与
`summarize()` 兼容所需，不得丢弃。当前基线不含 #2 的留出题集实现，本仓库只提供上述兼容门禁与字段。

## 9. 版本与追踪

- 修改任何校验规则（包括允许/拒绝的字段、状态推导或引用方向）都必须提升 `VERSION` 与
  `CONTRACT_VERSION`，并在本文件记录差异。
- `validate()` 结果和 `dsh.check()` 的每一行（成功或失败）都带 `contract_version`，历史结果可按版本追踪。
- `tests/test_aggregate_contract.py` 断言版本常量与畸形输入；`tests/test_dsh.py` 覆盖真实 S4/M1/G1/B1/B2 响应、
  响应副本变异、评分字段缺失预检、缺口分母与 `holdout_acceptable` 阻断；`tests/test_acceptance_answers.py`
  使用与真实组装一致的响应样例。