# 子问复核与答案装配影子（#20）

本层把三份已存在的影子产物串成一条离线对照链：
[#18 计划契约](PLAN-CONTRACT-SHADOW.md) 的 `trace.plan_contract` →
[#19 证据资格](QUALIFICATION-SHADOW.md) 的 `qualification_shadow` →
[#11 子问复核](../app/subquestion_review.py) 的输入与 aggregate →
[#17 模型账本](R3-MODEL-LEDGER.md) 的当前作用域。

它只在 trace 中新增 `subquestion_review`，不改变正式回答、引用、claims、subanswers、nodes
或历史。没有 enforce 模式，`applied` 恒为 `false`、`calls` 恒为 0。`source` 是
`app.review_assembly`，schema 是 `subquestion-review-assembly-shadow.v1`。

## 开关与组合

- 新开关沿用候选分支的开关名 `HEARTQA_SUBQUESTION_REVIEW`，值必须**恰好**为小写
  `shadow`；`Shadow`、带空格的值、`1`、`on`、`enforce` 和其他值都等同关闭。
  `review_assembly.shadow_enabled()` 每次读取 `os.environ`，没有进程级缓存，可在请求间切换。
- **不隐式打开上游**。要得到完整串联，同时设置：
  `HEARTQA_PLAN_CONTRACT=shadow`、`HEARTQA_EVIDENCE_QUALIFY=shadow`；需要账本证明时再设
  `HEARTQA_MODEL_LEDGER=1`。三个开关各自仍是 #18/#19/#17 的独立 opt-in。
- 只开 `HEARTQA_SUBQUESTION_REVIEW=shadow` 而没有 plan 记录时，得出
  `status=skipped`、`stage=plan`、`reason=plan_shadow_missing` 的脱敏记录（`node_counts`
  全 0），不读快照、不猜测、不影响旧回答。缺某个子问的 qualification 记录时该子问直接
  `insufficient` / `qualification_missing`，不会用旧答案回填资格。
- 关闭时 workflow 不调用新层的 `run_shadow`，不产生 `subquestion_review` 键，不新增
  DB 读取、模型调用或历史写入。
- 该开关名在候选旧分支里是另一个只写 trace 的实现；这里不是那个实现的兼容副本，而是
  #18/#19/#11/#17 的重新组装。旧候选代码不在本基线中。

## 接入点与流程

`workflow._answer` 在 #18 写 `trace.plan_contract`、#19 写 `qualification_shadow_summary` 后，
按请求检查开关，并调用：

```python
review_assembly.run_shadow(
    q, result, plan_contract=result["trace"].get("plan_contract")
)
```

`run_shadow` 只读 `result`，不写回。plan 记录为 `status=ok` 且 ID 数与真实 subanswer 行数
一致时才开始。此时（仅此时）用一次 `with store.database() as db` 读取
`store.snapshot(db)[2]` 的 evidence 与 `store.active_ids(db)`；没有网络、网关、嵌入或模型调用。
`node_counts` 的固定顺序为
`plan`（通过预检为 1）、`qualification`（n）、`review`（n）、`assemble`（1）、
`citation_check`（n），用于证明流程实际走到的节点，不是耗时。

### plan 投影

- 子问 ID 和顺序来自 `plan_contract.subquestion_ids`；目标实体优先用
  `report.diffs[i].validated`（回退 `structure[i].targets`）。
- `depends_on` 来自 plan `structure[i].antecedent`（0-based → 1-based ID，只接受更早的
  plan ID）并合并真实 trace 的 `depends_on`。`aggregate` 按原有拓扑顺序处理；前置未答、
  依赖环、引用失败分别是 `dependency_unanswered` / `dependency_cycle` /
  `unresolved_reference`。
- 多目标/比较 plan 把目标列表作为 #11 的 `required_entities`，所以只覆盖一侧会得到
  `comparison_missing_side`；单目标不额外加实体义务。
- 成功检索的 `trace.paths` 映射为 #11 的 `paths`，`trace.chain.complete=true` 时把
  `from→to` 对映射到 `required_paths`。若 `chain.complete=false`，该子问被固定为
  `insufficient` / `missing_hop`，不发起复核决策，任何 select 都不能把它恢复为 answered。
- plan diff 的 `antecedent_ambiguous` / `antecedent_not_published` /
  `antecedent_excluded` 覆盖标记，或真实 trace 的 `reference_failed`，会设置
  `reference_failed`。

### 资格结果到 #11 候选

- `qualification_shadow.status=ok`：逐条 `verdicts[]` 映射为 #11 candidate。id/revision 取
  verdict，summary/entities 从同一次已发布快照的 evidence 取（无原文复制到 trace）。
  `conclusion=eligible` → direct；只有 `reviewable=true`、非 hard 且
  `conclusion=reviewable` 的 `semantic_uncertain` → **临时** direct 进入封闭选项池。
  其他 hard/rejected 候选保持 support/background 或非 direct 角色。
- 复核结束后，未被 select 的临时 direct 一律恢复为 #19 的原 support/background；被 select
  的才是 direct。这样未选的软冲突候选不能当 direct 引用，select 的候选也仍要经过 #11 的
  逐条 `_verify_subquestion` 复核（数字、实体、路径、预算）。
- 硬限制映射到 #11 认识的槽：`withdrawn` / `unpublished` / `revision_mismatch` →
  `unpublished`（并令 `published=false`），`subject_conflict` / `ambiguous_subject` →
  `subject_conflict`，`explicit_exclusion` → `excluded`，`quantity_conflict` /
  `value_conflict` → `numeric_conflict`，`direction_conflict` → `direction_conflict`，
  `negation_conflict` → `negation_conflict`，`qualifier_conflict` → `qualifier_conflict`，
  `ambiguous_relation` → `ambiguous_relation`，`cross_sentence` → `cross_sentence`。
  13 类资格硬原因全部映射到 #11 的 9 类硬限。试图 select 非选项池中的这些候选得到
  `review.status=invalid`、`reason=hard_limit`、`action=keep` 和 `hard_limits` 列表。
- `qualification_shadow.status=skipped` 只表示该 plan 无法被 #19 表达（例如 multiple targets），
  并不是资格失败。此时使用 `fallback=legacy_filter`：从旧的已排序 `trace.filter.candidates`、
  `selected_ids`、`trace.paths[].support`、真实 claim 的 citations 按旧顺序收候选；被
  真实回答引用的才 direct，路径 support 是 support，其余 background，`reviewable=false`。
  所以比较缺方/路径/引用仍可被 #11 检查，但不会凭空产生可复核选项。
- `qualification_shadow` 缺失或 error（非 skipped）一律不猜：该子问为
  `insufficient` / `qualification_missing`（error 是 `qualification_error`），候选置空。

### 本地模拟决策（不外呼）

有可复核请求时，每个子问调用一次确定性的
`review_assembly.simulate_decision(request)`（默认 `{"action":"keep"}`）。测试可用
`decisions={subquestion_id: decision}` 或替换该函数来验证 `select` / `abstain` / timeout /
畸形响应。这些是本地 receipt：`simulated_receipts` 是本层计数，`calls` 与 `extra_requests`
仍为 0，`applied=false`。没有真实 JEV 复核请求、没有网络。若模拟 response 抛异常，只隔离
该子问（`status=insufficient`、`reason=shadow_subquestion_error`、`error={stage,reason,reason_code}`），
其他子问继续；top-level `status` 仍为 `ok`，`differences.error_count` 记数。

`aggregate` 使用 #11 的既有规则（拓扑依赖、citation budget、direct-only 引用、数字/实体/路径
义务）。`q.limit` 作为 `citation_budget`。

### 候选计数（#65）

`reviewable_requests` 统计有备选项的子问数。每个子问的 `review.option_count` 是冻结候选数。
仅当复核层消费了本地模拟回执时，`review.sent_to_review_count` 才计入这批候选。
例如有 3 项备选但未提供决策时计 0，收到模拟超时回执时计 3。
`summary.sent_to_review_count` 按子问累加，同一段落参与两次复核会分别计数。
真实外调仍由 `calls` 与账本记录。

## trace 字段（只新增 `trace.subquestion_review`）

根级：
`schema, mode, source, applied, calls, extra_requests, simulated_receipts, question_sha256,
status, stage/reason（skipped/error 时）, denominator, subquestion_ids, actual_status,
projected_status, strict_pass, partial, citation_budget, coverage,
subquestions[], differences, summary, reviewable_requests, terminal_signature,
terminal_signature_sha256, ledger, node_counts`。

`subquestions[]` 每项：
`subquestion_id, order, status, reason, actual_status, depends_on, reference_failed,
target_entities, required_entities, required_path_count, support_paths, support_citations,
direct_citations, candidate_count, candidates[], reason_counts, review, qualification, error`。

- `candidates[]` 每项只有
  `candidate_id, qualification_role, role, reviewable, hard, reason, selected`。
- `review` 只有 `status, action, reason, option_count, selected, hard_limits, simulated`。
- `qualification` 只有 `status, reason, fallback, reviewable_candidates, hard_candidates,
  candidate_count, mapping, denominator, summary, binding_sha256`。
- `differences` 含 `actual_status, projected_status, strict_pass, partial, status_changed,
  status_changed_ids, actual_status_counts, projected_status_counts, actual_claim_count,
  projected_claim_count, actual_direct_citation_count, projected_direct_citation_count,
  citation_budget, mis_citation_count, reason_counts, mis_citation_reason_counts,
  reviewable_candidates, hard_candidates, qualification_fallbacks, error_count`。
- `terminal_signature` 只含状态、原因、引用 ID 与计数；`terminal_signature_sha256` 是它的
  规范 JSON SHA-256。
- `ledger` 只含 `present, counts_before, counts_after, delta`。有 #17 账本时 `present=true`，
  `delta` 应全为 0；账本关闭时 `present=false`。本层从不记模型调用。

### 脱敏

整个 `subquestion_review` 记录不含问题原文、答案、claim 文本、candidate summary、异常文本、
文件路径或请求体。可比较的只有 id/哈希、状态、原因、计数、候选 id 与角色。异常只保留
异常类名与 `reason_code`。`run_shadow` 的失败返回 `status=error` 记录，不会覆盖真实回答。

## 复现（本地，无云密钥）

```powershell
cd E:\r3-work\r20
$env:PYTHONIOENCODING='utf-8'
& 'E:\毕设\.venv\Scripts\python.exe' -m pytest -q tests/test_subquestion_review.py tests/test_subquestion_review_integration.py
& 'E:\毕设\.venv\Scripts\python.exe' -m pytest -q tests/test_plan_contract_adapter.py tests/test_qualification_shadow.py tests/test_model_budget.py
git diff --check
```

完整链路的手工 smoke：设置本页开头四个环境变量，`decision=local`、`semantic=false`、
`rerank=false`、`generator=extract`、`mode=rag`、`save_history=false`，向 `/api/qa` 发
`P波是什么？P波有什么作用？`（core 种子）或发表合成文章后发 `甲酶素直接抑制什么？`。
安全边界问题（`我现在胸痛呼吸困难怎么办？`）只走 `screen` 节点。集成 #25 保留了
#23 的显式安全终止：记录 `status=skipped`、`stage=safety`、`reason=safety_screen`
（带 `safety=urgent|clinical`），所有 node_counts 为 0，无 `projected_status`，不读库，
账本 attempts 为 0。非安全路径缺少 plan 记录时仍是 `stage=plan`、
`reason=plan_shadow_missing`。

## 已知边界

- 本层是影子对照，不是复核采购或 enforce。不调用 JEV，不写历史，不改变答案；`applied=false`。
- 资格为 `skipped` 时使用旧过滤回退，没有 `reviewable` 候选；该回退只能检查旧回答的覆盖/
  路径/引用，不能声称经过 #19 资格审查。
- `trace.chain` 不暴露缺失的具体 hop 对，因此 `missing_hop` 只记录原因，不臆造节点对。
- 若 #19 或 #18 随后改变实现，本层依赖它们的脱敏 record 字段名（`status`、`verdicts[]`、
  `report.diffs`、`structure`、`subquestion_ids`）和 #11 的公开接口；契约变化时须同步升级
  `SCHEMA`。没有对旧候选实现做兼容层。
