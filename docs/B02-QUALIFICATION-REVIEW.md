# 资格层与子问复核影子诊断（B02）

本文说明 Issue #20 B02 涉及的 `HEARTQA_EVIDENCE_QUALIFY=shadow`、`HEARTQA_SUBQUESTION_REVIEW=shadow` 两个诊断开关、四阶段 trace 字段口径、硬限制映射与当前验证边界。两个开关默认关闭，只有精确取值为 `shadow` 才启用；启用后只追加 `trace.qualification_shadow` 与 `trace.subquestion_review`，不改变用户可见的 `status` / `answer` / `claims` / `citations`，不调用真实模型，不写历史或计费。

## 1. 四阶段与 trace 入口

1. **资格层**（[app/qualification.py](../app/qualification.py)）：对同一有序候选快照逐个给出 verdict；`trace.qualification_shadow` 记录 `status`、`mapping`、`target`、`main_reason`、`eligible_ids`、`reviewable_ids`、`reason_counts`、`verdicts`。
2. **适配层**（[app/qualification_adapter.py](../app/qualification_adapter.py) 与 [app/qa.py](../app/qa.py)）：把资格 verdict 转成复核候选记录；`subquestion_review.audit[*].candidates[*].adapter` 记录 `direct_eligible`、`legacy_cited`、`role`、`reviewable`、`provisional_direct`、`hard_limits`、`drop_reason`。
3. **复核入口**：`review_entry` 记录候选是否进入冻结复核池（`in_review_pool`）、是否实际送审（`sent_to_review`）、`hard_limits` 与 `drop_reason`。
4. **聚合结果**：`trace.subquestion_review` 输出 `actual_status`、`projected_status`、`summary`、`audit`、`terminal_signature`、`reviewable_requests`、`extra_requests` 等；`summary` 含 `candidate_count`、`eligible_count`、`legacy_cited_count`、`review_pool_count`、`sent_to_review_count`、`review_calls`、`rejection_reasons`。

`/api/qa` 与 `/api/qa/stream` 复用同一工作流与同一 `subquestion_review_shadow` 聚合，因此两个入口的 `summary`、`audit`、`terminal_signature` 相同。安全终止在读取知识库前跳过影子诊断；影子分支异常只写 `status=error`，不回退或影响正式回答。

## 2. 硬限制映射与不可覆盖性

资格层 `HARD_REASONS` 共 13 类，全部映射为复核层 `HARD_LIMITS`：

| 资格硬拒原因 | 适配/复核 `hard_limits` |
|---|---|
| `withdrawn` / `unpublished` / `revision_mismatch` | `unpublished` |
| `subject_conflict` / `ambiguous_subject` | `subject_conflict` |
| `explicit_exclusion` | `excluded` |
| `quantity_conflict` / `value_conflict` | `numeric_conflict` |
| `direction_conflict` | `direction_conflict` |
| `negation_conflict` | `negation_conflict` |
| `qualifier_conflict` | `qualifier_conflict` |
| `ambiguous_relation` | `ambiguous_relation` |
| `cross_sentence` | `cross_sentence` |

- 硬拒候选不能进入冻结复核池，也不能被模拟 `select` 恢复为直接引用；复核聚合会保留具体硬拒原因并将该子问降为 `insufficient`、清空 `claims` 与 `direct_citations`。
- `legacy_cited=True` 只表示旧回答曾经引用该候选，不等于具备直接证据资格。若资格层对该候选给出 `hard=True`，适配层不再把它标为 `role=direct`，而是保留 `hard_limits` 并让复核层以该硬拒原因阻断旧引用。
- `direct_eligible` 仍只在资格层 `supported`（或资格层未运行时旧回答已引用）且无硬拒时成立；软 `semantic_uncertain` 仅可进入复核候选池，不能被自动当作已核实直接引用。

## 3. 池、送审与调用次数口径

| 字段 | 含义 |
|---|---|
| `in_review_pool` / `summary.review_pool_count` | 候选进入冻结复核池、可构造复核请求的数量；不代表已经调用复核器 |
| `sent_to_review` / `summary.sent_to_review_count` | 仅当该子问的复核记录显示实际发生调用（`review.calls > 0`）时，把对应请求中的候选计为已送审；`not_called` / 无 `reviewer` / 无 `decisions` 时为 `false` / `0` |
| `summary.review_calls` / `extra_requests` | 实际发起的复核调用/决策次数；与 `sent_to_review_count` 同增，但前者是子问调用数，后者是送审候选数 |
| `reviewable_requests` | 存在非空冻结复核池的子问数（与 #51 的 `option_count > 0` 口径一致）；它可以大于 0 而 `review_calls=0` |
| `summary.sent_to_review_count` 与 `review_entry.sent_to_review` | 两处使用同一份“实际送审候选集合”，不会再因构造了请求而虚报 |

默认不传 `reviewer` / `decisions` 时，`review.status=not_called`、`calls=0`、`extra_requests=0`、`sent_to_review_count=0`；候选可留在池中等待显式离线复核。

## 4. 真实端点上的适配范围

`subquestion_from_query` 仍坚持“无法无损表达就跳过”的保守原则：

- **已映射**：`direct` 结构化属性计划、`property_match` 单值属性计划，以及只含单个目标实体、没有额外语义的裸定义查询（`intent=definition`，且无 `path` / `aspect` / `required` / `dimension` / `context` / 否定问法）；裸定义映射使用空约束元组，只检查候选主语与目标别名绑定，不臆造谓词。
- **仍跳过**：多目标、关系路径、属性/方面过滤、需要限定词或数值数量但计划无法无损表达的查询、上下文指代、否定问法，以及无结构化约束的开放属性/上下文计划（例如“P波的振幅是多少？”中的内部属性过滤不在 `QueryPlan` 内）。此类 trace 明确写 `status=skipped, reason=unsupported_query_plan`。

因此，对“P波和QRS波群是什么？”这类纯定义复合题，`/api/qa` 与 `/api/qa/stream` 会在真实候选上实际运行资格层→适配层→复核层→聚合四阶段（`mapping=query.definition`）；不需要 `monkeypatch`。集成测试中仍保留一个合成资格回执用例，用于覆盖“只进入复核池但未调用”的分支，它只验证适配/聚合口径，不代表真实资格层输出；另有独立真实双入口用例覆盖真实四阶段链路。

## 5. #31 否定范围能力线索

`app/qualification.py` 的 `_NEGATION_SCOPE_STOP` 含 `add17ef` 的能力线索分支：规范化后的 `即能` / `仍能` / `才能` 作为否定作用域边界，同时排除对线索本身的否定（`不即可`、`并非仍可` 等）。因此“甲酶不依赖钙离子即可抑制乙酶。”按正面断言处理，`甲酶仍可不抑制乙酶。` 与 `甲酶并非仍可抑制乙酶。` 仍按否定断言处理。

## 6. 验证与限制

- 本轮回归见 `tests/test_qualification_negation_scope.py`、`tests/test_qualification_adapter.py`、`tests/test_subquestion_review.py`、`tests/test_subquestion_review_integration.py`；含修复前反例与修复后断言。
- 专项命令：`.venv/Scripts/python.exe -m pytest -q tests/test_qualification_contract.py tests/test_qualification_adapter.py tests/test_qualification_negation_scope.py tests/test_subquestion_review.py tests/test_subquestion_review_integration.py tests/test_parallel_context.py`；全量命令：`.venv/Scripts/python.exe -m pytest -q -rs`。
- 本轮只做离线本地验证：真实模型/JEV 调用为 0，未在真实 Neo4j、私有留出集或独立浏览器环境验收；Neo4j / `onnx` / 本地评测产物缺失项按测试输出跳过，不计为通过。
- Shadow 诊断不切换默认策略；正式启用前仍需完成独立复审。与 #31 / #61 / #51 的重叠合并及 #69 的大写对象 ID 修复依赖，按仓库合入顺序另行处理。
