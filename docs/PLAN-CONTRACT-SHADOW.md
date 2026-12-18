# QuestionPlan 影子对照（#18）

本页说明 `HEARTQA_PLAN_CONTRACT=shadow` 的重新接线方式。它把 [#7 审计](../app/plan_contract.py) 的确定性计划契约接到真实问答流程旁路，只记录结果，不把计划目标交给旧回答路径，也不改变检索、生成或引用。

## 开关与位置

- 仅服务端环境变量 `HEARTQA_PLAN_CONTRACT` 的值**恰好**为小写 `shadow` 时启用；未设置、`1`、`enforce`、`SHADOW` 或带空格的值都与未启用相同：不导入适配器、不构建、不写 trace。默认关闭，没有 enforce 模式；回退只需取消该变量。判断发生在请求内，不缓存进程级开关或计划。
- 位置在安全分流已放行之后、现有本地/JEV 规划与澄清之后、`prepare` / 检索之前。它复用 `plan()` 已取得的 catalogue，先完成 [plan_adapter.py](../app/plan_adapter.py) 的三阶段比较，之后才进入 `prepare`。安全分流拒绝的 urgent/clinical 请求不会到达这里。
- 新路径只做本地函数调用：不读数据库、不新增检索轮次、不调用 JEV/WeMM/Lingshu/网关、不发送网络请求，也不写历史。`applied=false`、`calls=0`。开启前后除 `trace.plan_contract` 与耗时外，普通及流式接口的旧响应逐字段相同。

## trace 中的记录

启用且计划能对齐时，`trace.plan_contract` 的 `status=ok`，主要有：

| 字段 | 含义 |
|---|---|
| `schema`, `mode`, `source`, `applied`, `calls`, `question_sha256` | 固定为 `question-plan-shadow.v1`、`shadow`、`app.plan_contract`、`false`、`0` 和问题 UTF-8 SHA-256 |
| `alignment` | 严格对齐时为 `normalized_text_equal` |
| `denominator` | 纳入统计的子问行数（对齐成功的计划子问数），不是“有变化的行数”；同时给 `summary.denominator` |
| `subquestion_ids`, `changed`, `changed_ids` | 稳定子问 ID；发生任一阶段变化的 0-based index 与对应 ID |
| `summary` | `raw_targets`/`validated_targets`/`actual_targets` 目标总数，`raw_to_validated_changed`、`validated_to_actual_changed`、`any_changed`、`with_overrides`、`status_counts`、`fractions`（如 `1/11`） |
| `report.diffs[]` | 每行 `index`、`subquestion_id`、`raw`、`validated`、`actual`、`overrides[]`；override 有 `stage`、`before`、`after`、必填 `reason` |
| `reason_counts` | 聚合 `overrides[].reason` |
| `prior` | 交给下一子问校验的 `status`/`targets`/`direct_evidence` 快照，带 `subquestion_id` |
| `legacy` | 每行的 `proposal`、旧 `target_entities` 和实际 `trace.entities`，带 `subquestion_id` |
| `structure` | 仅保留绝对 `span`、clause/mention/qualifier 的 offset、ID、候选、角色、`exclusion_scope` 与 `intent`/`antecedent`/`pointer`/`targets`，不含文本或表面词 |

三阶段定义：

1. **raw**：`plan_contract.build(question, catalogue)` 的直接目标。
2. **validated**：`plan_contract.validate(plan, catalogue, prior=..., actual=..., actual_reasons=...)` 的结果。每个后续子问的 prior 只由已组装的子回答构造：`status == "answered"` 且来自其自身 `claims[].citations` 的才算直接证据；`insufficient`、澄清或无直接证据的前问不继承，并保留 `antecedent_not_answered` / `antecedent_without_direct_evidence` 等 override 原因。
3. **actual**：每个已组装子答的 `trace.entities`（旧检索实际交给回答路径的实体）。`trace.target_entities` 仅是旧角色规划目标，单独进入 `legacy` 供比较；所有实际差异都标 `legacy_retrieval_entities`，不会伪装成校验器改目标。

## 对齐、ID 与分母

`align` 按与 workflow 同样的 `entity_roles.normalize` 文本逐项比较，要求 **1:1 且规范化文本相等**。`分别` 等改写会让计划子问数与 workflow `units` 数不同，此时绝不按索引硬配：记录 `status=skipped`、`stage=alignment`、`reason=subquestion_count`、`detail="1!=2"`（以及两侧数量），该题不进入分母。数量相同但文本不相等则 `reason=subquestion_text:<i>`，同样跳过。

稳定子问 ID 优先取已组装子答的 `id`，否则用 1-based 的 `str(index + 1)`。`subquestion_ids`、`report.diffs[].subquestion_id`、`changed_ids`、`prior[]` 与 `legacy[]` 使用同一套 ID，避免把 index 误当问题身份。

`#7` 的抽查（core 种子、离线 `decision=local`/`semantic=false`/`generator=extract`）得到分母 **11 个子问**；普通与流式入口一致：

| 类别 | 题面 | 回答 status | raw → validated → actual（按子问顺序） | overrides |
|---|---|---|---|---|
| 并列 | P波和QRS波群有什么作用？ | clarify | [PW,QRS] → [PW,QRS] → [PW,QRS] | — |
| 比较 | P波和QRS波群有什么区别？ | answered | [PW,QRS] → [PW,QRS] → [PW,QRS] | — |
| 否定 | 不要解释P波，QRS波群是什么？ | answered | [QRS] → [QRS] → [QRS] | — |
| 背景 | 在窦性心律的背景下，P波是什么？ | answered | [PW] → [PW] → [PW] | — |
| 重名 | P波是什么？P波有什么作用？ | partial | [PW],[PW] → [PW],[PW] → [PW],[PW] | — |
| 跨问指代 | P波是什么？它有什么特点？ | partial | [PW],[] → [PW],[PW] → [PW],[PW] | `antecedent_inherited`×1 |
| 前问无依据 | P波有什么作用？它是什么？ | insufficient | [PW],[] → [PW],[] → [PW],[] | `antecedent_not_answered`×1 |
| 限定条件 | 如果出现P波，QRS波群会怎样？ | insufficient | [QRS] → [QRS] → [PW,QRS] | `legacy_retrieval_entities`×1 |

汇总：`denominator=11`，raw/validated/actual 目标数分别 **11/12/13**；`raw_to_validated_changed=1`（1/11），`validated_to_actual_changed=1`（1/11），`any_changed=2`（2/11），`with_overrides=3`；回答状态 `answered=5`、`clarify=1`、`insufficient=5`；`reason_counts` 为 `antecedent_inherited=1`、`antecedent_not_answered=1`、`legacy_retrieval_entities=1`。

对齐缺失单列，不纳入上述 11：`P波和QRS波群分别是什么？` 的 workflow `units=2`、计划 `subquestions=1`，记录 `status=skipped`、`stage=alignment`、`reason=subquestion_count`、`detail="1!=2"`。

## 脱敏与失败隔离

公开 record 不含原问题、问题文本、mention surface、规范化文本、证据正文、引用摘要或异常 message；题面只留 `question_sha256`。草稿 `plan` 有文本，只留在本次请求的 workflow state，`trace_shadow` 返回 `_public()` 前删除。测试还会递归检查不存在 `text`/`surface`/`normalized`/`question`/`answer` 这类承载文本的 key。

所有阶段异常都被本地捕获并降级为 record，旧回答照常返回：`status=error`、`stage` 为 `build`/`alignment`/`report`/`trace`，`reason` 只是异常类名，`reason_code` 是有限分类（例如 `invalid_span`、`dependency_cycle`、`unexpected_error`），不复制异常 detail；`trace_shadow` 内验证失败标 `stage=report`，workflow 外层捕获标 `stage=trace`。数量不符、缺 `trace.entities` 或计划校验失败都不会改变旧 `status`、`claims`、`citations`、`subanswers` 或节点。

## 复现与边界

~~~powershell
$env:HEARTQA_PLAN_CONTRACT = 'shadow'
.\.venv\Scripts\python.exe -m pytest -q tests/test_plan_contract.py tests/test_plan_contract_adapter.py
~~~

回归覆盖普通/流式 on-off 字段等价、受控分母、安全分流先停、错误与脱敏、无额外检索/外调、并发隔离；固定题面与 `reason_counts` 在 [test_plan_contract_adapter.py](../tests/test_plan_contract_adapter.py)。

这是只读 shadow：没有 enforce，不把 validated 目标用于检索，也不代表 R2 全量配对收益、真实模型调用、Neo4j 或远端 CI 已验证。问题文本去重、改写类拆分或未对齐单位只会 skipped，留待后续决策，不会猜测。
