# 证据资格影子对照（#19）

本页说明 `HEARTQA_EVIDENCE_QUALIFY=shadow` 的接入方式。它把 [#8 的确定性资格契约](../app/qualification.py) 接到真实检索入口旁路：对**旧过滤前的同一份有序候选池**逐子问运行 `qualify`，只向 trace 写入脱敏诊断，不应用资格结果，也不改变回答、引用或生成。默认关闭，没有 enforce 模式。

## 开关与位置

- 仅服务端环境变量 `HEARTQA_EVIDENCE_QUALIFY` 的值**恰好**为小写 `shadow` 时启用；未设置、`1`、`Shadow`、`enforce` 或带空格的值都与未启用相同。`shadow_enabled()` 每次调用都读当前 `os.environ`，不缓存进程级开关；回退只需取消该变量。开关关闭时 `retrieve` 不新增 DB 读取，trace 中也没有 `qualification_shadow` / `qualification_shadow_summary`。
- 位置在 `retrieve` 取得 `candidates, ranking, paths = pool.cards, pool.ranking, pool.paths` 之后、旧的 `if plan:` 链式分支和普通属性过滤之前。传入的 `candidates` 仍是原列表、原顺序；调用后不切片、不重排、不改任何 card。旧过滤随后照常运行，最终 `status`、`claims`、`citations`、`subanswers` 与关闭时一致（只差耗时和新增 trace 字段）。
- 在同一个 `with store.database() as db` 里额外读一次撤稿/取代修订的 passage id（这次读取本身也在本地异常隔离内；失败写 `status=error`、`stage=retired` 的脱敏记录并跳过影子，旧回答不变）；`articles`、`catalogue`、`evidence` 复用 `store.snapshot(db)` 已取得的已发布投影，不再调用 `store.snapshot`，不访问图谱/向量/模型/网关，也不发网络请求。`applied=false`、`calls=0`。
- 每个子问的绑定 ID 来自 `workflow.prepare` 写入 `role_plan["subquestion_id"] = index + 1` 的既有 1-based 编号（与 `claim["subquestion_id"]`、#18 `plan_contract` 的 `subquestion_ids` 一致）。缺少该 ID 时不做猜测：记录 `status=skipped`、`stage=binding`、`reason=missing_subquestion_id`。
- `workflow._answer` 在 `plan_contract` 之后附加根级 `trace.qualification_shadow_summary`；单子问的细记录在根 `trace.qualification_shadow`，多子问的细记录在各 `subanswers[].trace.qualification_shadow`。

## 统一结构：QueryPlan → Subquestion

[#8](../app/qualification.py) 的 `Subquestion` 是校验后的统一结构。适配器只做不丢字段的映射，不能表达就明确 `skipped`，不近似、不补猜：

| `query` 形态 | 映射 | 约束 |
|---|---|---|
| `direct` | `mapping=direct` | 一个 `Constraint(predicate=direct.predicate, value=direct.names[0], unique=True)`；`aliases=direct.subject_names` |
| `property_match` | `mapping=property_match` | `Constraint(predicate=left, value=right, quantity=count or None, modifier=modifier)`；`aliases=match.aliases` |
| 无 `direct` / `property_match` 的单目标 | `mapping=target_only` | 空约束；`intent∈{definition,context}`；alias 用快照的 `snapshot.aliases[target]` |

`excluded` 原样带入 `Subquestion.excluded`；`Subquestion.id` 只用既有的 `subquestion_id`。`Negation` 在 `QueryPlan` 中没有可用的结构极性，所以问题文本命中否定词时一律 `skipped` / `negated_question_unrepresented`，不猜 `Constraint.negated` 的值；#8 的 `negated` 字段与否定冲突仍由契约测试覆盖。

跳过原因（`status=skipped`、`stage=mapping`）：`invalid_plan`（无 id、`direct` 无 predicate/names/aliases 等）、`multiple_targets`、`unsupported_chain_plan`、`unsupported_aspect`、`unsupported_requirement`、`unsupported_context`、`unsupported_intent`、`property_subject_mismatch`、`ambiguous_value_surface`、`unsupported_property_field`（`category`/`setting`/`setting_id`/量词）、`unsupported_qualifier_scope`、`conflicting_query_plan`、`negated_question_unrepresented`。

## 快照与可回放出处

`published_snapshot()` 从 `store.snapshot(db)` 的同一投影构造 #8 的 `PublishedSnapshot`：

- `revisions`：每篇已发布 `Article` 的每段 → `<revision>.i` → revision id；`withdrawn`：同一连接上 `revision.state IN ('withdrawn','superseded')` 的 passage id。
- `aliases`：`catalogue` 实体名的全部 alias + `name`；`relations`：来自同一 `evidence` card 的 `(subject, predicate, object)`，按当前 `target` 的 subject 过滤并去重。
- 每篇记录保留 `ordered_candidates[]`（`id`、`revision`，按旧候选顺序）及 `candidate_order_sha256`。`verdicts[]` 与 `ordered_candidates[]` 同序同长，`candidate_id` 逐位相等。
- 过期/未发布/撤稿候选绝不会被悄悄丢弃或混入已发布快照：`qualify` 给出硬理由 `revision_mismatch` / `unpublished` / `withdrawn`，`eligible=false`。

## trace 字段（单个子问）

`trace.qualification_shadow` 在 `status=ok` 时含：

| 字段 | 含义 |
|---|---|
| `schema`, `mode`, `source`, `applied`, `calls`, `question_sha256` | `evidence-qualification-shadow.v1`、`shadow`、`app.qualification`、`false`、`0`、当前子问规范化文本（`q.question`）的 SHA-256 |
| `subquestion_id`, `mapping`, `target`, `constraint_count` | 既有子问 ID、映射方式、目标实体 id、约束数 |
| `denominator`, `candidate_count`, `candidate_budget` | 本题候选池分母（不是“有变化数”）；等于 `len(ordered_candidates)` |
| `candidate_order_sha256`, `ordered_candidates[]` | 旧过滤前有序候选的 (id, revision) 快照与摘要 |
| `binding.published_revision_count`, `binding.published_revisions_sha256` | 当次已发布修订数/摘要，证明比对的是同一份发布投影 |
| `summary` | `denominator`、`eligible`、`reviewable`、`rejected`、`hard`、`target_candidates`、`roles{direct,support,background}`、`reason_counts`、`main_reason` |
| `verdicts[]` | 每个候选：`candidate_id`、`revision`、`conclusion`（`eligible`/`reviewable`/`rejected`）、`eligible`、`hard`、`reviewable`、`reason`、`seen_reasons`、`role`、`span` |
| `span` | 仅 eligible 有：`candidate_id`、`revision`、`sentence_index`、`start`、`end`（不复制 `quote` 文本）；`verdicts` 的 span 字段可直接用于快照 `summary[start:end]` 回放 |
| `comparison` | 旧过滤 `trace.filter.candidates[].eligible` 与本记录的对照（见下） |

### 角色

- `direct`：**只有** `verdict.eligible == true` 的候选。引用候选 = `conclusion=eligible`。
- `support`：未通过资格、但实体列表或关系触及目标（`target`）的候选；可作支持/背景线索，绝不可计为直接证据。
- `background`：未通过且未绑定的候选。
- 不变量（测试固定）：`eligible == (role == "direct")`；非 eligible 的 `role` 绝不会是 `direct`；非 eligible 的 `conclusion` 不是 `eligible`。`hard` 的 `may_override_with_semantic_review()` 为 `false`；只有 `semantic_uncertain` 可审阅。

### 与旧过滤的比较分母

旧过滤写出 `trace.filter` 后，适配器用 `note_legacy(trace)` 追加 `comparison`：

- `denominator` = 该子问的有序候选数（= `candidate_count` = verdict 数）；**不是**子问数。
- `legacy_eligible` / `shadow_eligible` / `both_eligible`：旧过滤与资格判定的 eligible 数；`newly_eligible[]` / `newly_rejected[]` 是候选 id 列表，`changed = 两者长度之和`，`unchanged = denominator - changed`。
- 旧过滤与资格看到的候选 id 集合不一致时不会硬配：`comparison.status=unavailable`，带有限 `reason`（`candidate_count_mismatch` / `candidate_id_mismatch`）。

## 根级汇总与逐阶段分母

`trace.qualification_shadow_summary` 覆盖本次结果所有子问，仅含 id、计数和理由码：

| 字段 | 含义 |
|---|---|
| `denominator` | 本次结果的子问数（根级单子问为 1；多子问为 `subanswers` 数） |
| `evaluated` / `stage_denominator` | `status=ok` 的子问数；`status_counts` 为 `ok`/`skipped`/`error`/`missing` 计数 |
| `skip_reason_counts` / `error_reason_counts` | 按 `reason` 聚合跳过/错误子问数 |
| `verdict_counts` | `eligible` / `reviewable` / `rejected` / `hard` 候选合计 |
| `role_counts`, `reason_counts` | 角色与主理由聚合（`reason_counts` 是 verdict 的 `reason` 计数） |
| `stage_counts` | 逐阶段损失：`not_evaluated`（跳过/错误/缺失，`evaluated` 之外）+ 已评估子问的 `target_error`（`target` 不在旧检索 `trace.entities` 中）、`candidate_missing`（无候选实体含 `target`）、`qualification_rejected`（有候选但无人 eligible）、`citation_omission`（有 eligible 但未被最终 claims 引用）、`covered`。合计 = `denominator` |
| `comparison` | 汇总各子问 `comparison` 的 `denominator`/`legacy_eligible`/`shadow_eligible`/`both_eligible`/`changed`/`unchanged`，并给 `changed_ids` |
| `target_consistent` | 目标一致子集（`record.target ∈ trace.entities`）的分母：`denominator` 子问数、`candidate_denominator` 候选数；`qualification_changed`、`newly_eligible`、`newly_rejected`、`unchanged` 只在这一子集上统计 |
| `citation` | 仅对 `status=ok` 且目标一致（`target_consistent`）的子问统计：这些子问的 `eligible` 候选数、进入最终 `claims[].citations`/`citation_ids` 的 `cited` 数、`omitted = eligible - cited`；`skipped`、`error` 与 `target_error` 子问不计入 |
| `subquestions[]` | 每子问的 `subquestion_id`、`status`、`mapping`、`stage`、`candidate_count`、`eligible`、`cited_eligible`、`citation_omitted`、`qualification_changed`（跳过/错误只留状态与原因） |

`target_consistent` 用旧检索实际交给回答路径的 `trace.entities` 作“目标一致”的基线，不拿影子自己的 `target` 自证；`qualification_changed` 的分母是目标一致子集内的候选 verdict 数，并单列 `candidate_denominator`。`_answer` 末尾只在已有任一 `qualification_shadow` 记录时附加汇总；安全分流、澄清等未到检索的响应没有该字段。

### 离线 gold 损失归因（不写在线 trace）

`app.qualification_adapter.loss_summary(rows)` 是纯函数，供本地评测对每条冻结 gold 证据给布尔行 `target_ok / candidate / qualified / cited / legacy_eligible` 时使用，按最先阻断的阶段归类：`target_error`（目标不对）、`candidate_missing`（不在候选池）、`qualification_rejected`（资格拒绝）、`citation_omission`（eligible 但未引用）、`covered`。它同时给出 `target_consistent` 子集（`target_ok`）的分母与 `qualification_changed` / `newly_eligible` / `newly_rejected` / `unchanged`。在线 `aggregate` 不读取 gold，也不会对题集写特判。

### 本地受控计数（core 种子 + 合成文章，离线 `decision=local`/`semantic=false`/`generator=extract`）

对多子问 `“甲酶素直接抑制什么？甲酶素抑制哪两个酶素？”`（`tests/test_qualification_shadow.py`）：`denominator=2`、`evaluated=2`、`verdict_counts={eligible:1, reviewable:4, rejected:11, hard:7}`、`role_counts={direct:1, support:9, background:2}`、`stage_counts={covered:1, qualification_rejected:1}`、`candidate_denominator=12`、`comparison.changed=1`、`target_consistent.qualification_changed=1`（newly_rejected=1）。同一段落在子问 1 是 `supported`/direct，在子问 2 是 `quantity_conflict`/support。单题 `“P波是什么？”`：`denominator=3`、`eligible=1`、`hard=2`、`comparison.changed=0`、`stage_counts={covered:1}`。这些数字由测试固定，不是全量冻结集收益，也不代表真实模型调用。

## 脱敏与异常隔离

- 公开 record 不含原问题文本、证据 `summary`/`quote`、`detail`、alias surface 或异常 message；只留 `question_sha256`、id、计数、字节跨度与理由码。`span` 不含 `quote`。测试递归检查 `question/text/quote/detail/surface/normalized/answer` 这些键不存在，并在 JSON 中检查题面和合成证据文本不出现。
- 所有阶段异常都被本地捕获并降级为 `status=error` record，旧回答照常返回：`stage` 为 `retired`（读取撤稿修订失败；此时不再调用 `shadow_record`，影子记录直接是 `stage=retired` 的错误）/`mapping`/`snapshot`/`qualify`/`record`/`retrieve`/`aggregate`，`reason` 只是异常类名，`reason_code` 为有限分类（`invalid_input` / `unexpected_error`）；不复制异常字符串。`retired_candidate_ids`、`aggregate` 或 `shadow_record` 抛出也不改变旧 `status`、`claims`、`citations`、`subanswers`。
- `trace.qualification_shadow_summary` 会把错误数放进 `error_reason_counts`，把 `evaluated` 计入分母口径；不会把错误候选当成 eligible。

## 复现与边界

~~~powershell
$env:HEARTQA_EVIDENCE_QUALIFY = 'shadow'
.\.venv\Scripts\python.exe -m pytest -q tests/test_qualification_contract.py tests/test_qualification_shadow.py
~~~

回归覆盖：开关精确值/逐请求、逐子问记录与子问 ID、旧回答字段等价、有序候选与发布投影不变、关系反向、数量冲突、跨句、否定跳过、撤稿/过期修订/未发布、同一候选对两子问不同资格、角色不变量、脱敏与错误隔离、gold 损失归因函数。真实模型调用/远端检索 0；测试用临时 SQLite、清空云密钥并把 HTTP(S)/ALL 代理指向 `http://127.0.0.1:9` 阻外网。

这是只读 shadow：没有 enforce，不把资格结论交给回答路径，也不代表 R2 全量配对收益、真实模型审计、Neo4j 或远端 CI 已验证。无法映射的计划（多目标、`required`/`aspect`/`context`/链式/否定等）只记录 skip 原因，留待后续决策；不猜测、不硬塞。