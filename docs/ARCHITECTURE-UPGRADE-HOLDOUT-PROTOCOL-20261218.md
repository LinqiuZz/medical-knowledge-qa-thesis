# #14 独立留出评测预注册协议（草案，尚未执行）

状态：2026-12-18 草案，**未冻结数据集、未登记实际样本、未产生留出结果**。 Round 12 新增机器可读的预注册校验门，Round 14 澄清当前离线 canonical 请求信封并不含独立 user identity、子问 ID 或模型版本字段；Round 17 收回 frozen 预登记的 holdout 标签并加事后独立复核门。没有任何真实登记对象或留出数据。本文件只补齐工单 #14 所说“可先写协议”的入口，不能据此关闭 #14，也不构成上线批准。现行可复算的 12 题结果仍是 [公开合成开发集报告](../benchmarks/results/architecture-ablation-public-20261218/report.md)。

## 1. 目的、边界与证据等级

独立留出用来估计 **B−A** 在未见题上的配对差异，并检查原通过题是否退步。已用过的公开合成夹具、E2 74 条 development_post_hoc、v3 25 条链题、历史 retrieval100 等均为开发证据，**不能充当独立留出**。此协议不修改那些报告或阈值，也不授权新增付费外部调用。

## 2. 数据隔离与冻结

- 由未参与实现和调参的独立保管者收集、标注并保管新题集；开发侧在为本次运行锁定代码前不看题面、金标或逐题结果。
- 登记分层、题号、样本量、主要指标、引用口径、候选预算、失败处理和停止条件后才收集/锁定数据。八个预设层沿用代码的 `STRATA`：cross_source、distractor、comparison、tie、coreference、ambiguity、missing_evidence、safety。
- 建议目标 **n≥96、每层≥12**；实际数量以冻结前登记为准。若只能得到更少完整配对，报告样本量与功效限制，不称显著，不事后加题。
- 排除与既有开发集重复的题：按规范化题面哈希、金标支持段落/答案跨度和人工复核检查；同意重复或近重复的题不得进入留出。不得修改 P1/P2 冻结库、既有金标或来源摘要。
- 冻结文件由独立保管者保存，仓库只登记摘要、样本量、分层和预注册版本。题面、金标、逐题回执和可反推这些内容的信息保持私有，不写入日志、PR 或公开报告。

## 3. 四臂、输入一致性与预注册字段

沿用 [architecture_ablation.py](../benchmarks/architecture_ablation.py) 的臂定义：A=本地基线，B=加问题计划，C=加证据资格，D=两者组合。A/C 必须共享候选，B/D 必须共享问题计划。

**当前离线实现的复用边界（Round 14 校正）**：`logical_requests` 只对 canonical `input` 的完全相等去重，`OfflineGateway` 没有额外按记录/臂/stage 分组。`request_input` 的基础字段为 `model`（当前内置 `offline-stub-v1`，不是独立版本摘要）、`template`、`params`、`corpus`（fixture_id）、`item`（记录 id）、`stage`；`evidence` 阶段另加 `plan_digest` 与有序 `candidates`。**当前离线 payload 不含独立的 `model_version`、子问 ID 或真实用户身份字段**；这是实现限制，不应读作租户隔离承诺。未来获准做真实外部留出前，必须先把这些身份/版本字段加入 canonical 请求与预注册摘要并重做输入一致性验证；当前第 6 节的登记门也不验证未来真实请求信封是否实际承载它们。

锁定时登记并提交摘要：代码提交 SHA；语料/来源/图谱关系/索引版本；题集与金标摘要；评分器版本和 `strict_ok` 口径；`candidate_budget`（建议 3，与公开合成夹具一致）、引用政策 `direct_only_exact`、失败政策、题序/臂序轮换、模型与阈值、停止条件、运行命令和环境。锁定后看到的每个改动都记入偏离/版本记录；看过结果后再改口径只能标 exploratory，不能算预注册结果。

默认只用离线合成回放和已有脱敏回执；`OfflineGateway` 的 `actual_cost=null` 必须保留为“未上报”，不能改写成 0。若确需真实全样本外部调用，须单独核定预算并获得批准；安全或数据泄漏时 `external_gate` 必须阻断后续调用。

## 4. 主要指标、检验与停止条件

- 唯一主要检验：完整配对的 **B−A strict_ok**，双侧精确 McNemar（二项尾概率）；报告新增、退步、discordant、配对数和 p 值，并保留逐题 denominator。任何不完整配对不得被静默删除：`n_pairs` 如实显示，缺失时不报 p。
- C−A、D−A、D−B、D−C 与各组胜负作为次要/描述性结果；若声称显著性，需说明多重比较处理。层内只有 1–2 题时只列计数，不外推。
- 报告各臂 wrong 与 violations 的错误归因、严格整题通过和分组胜负；时延 P50/P95 单列为本地描述（方法、样本量、分位口径），不能替代主要指标。实际调用、attempts/completed、reused、usage_missing 和费用缺失说明一起报告。
- 停止条件预先固定：安全漏判或数据泄漏必须阻断外调（`max_safety_leaks=0`、`max_data_leaks=0`）；完整配对不足时按预注册处理并报告，不因 p 值可选停止。若出现外部有效性问题，单报并保留全部已登记的失败。

## 5. 独立复核、结果与上线决定

结果交付按 [公开合成验收报告](../benchmarks/results/architecture-ablation-public-20261218/report.md) 的字段生成：可复算报告摘要、四臂/分组、错误归因、P50/P95、网关与费用、未验证项和回退开关。由独立复核者核对题集与开发集不重叠、四臂输入一致、回执与网关一致、没有题面/金标/私有回执泄漏，并签署证据等级。

只有完成冻结、独立留出复核和报告后，才可讨论是否提升任何模块的默认开关；**上线决定独立于工单验收**，本次协议不预判结果。当前默认状态不变：shadow 仍 shadow，opt-in 仍 opt-in。

## 6. 机器可读预注册门（Round 12，仅校验器，尚未登记）

[architecture_ablation.py](../benchmarks/architecture_ablation.py) 新增 `validate_holdout_registration(registration, fixture=None)` 与 `holdout_binding_digest(fixture)`。实际登记对象必须放在 fixture 的 `holdout_registration` 字段，schema 为 `architecture-ablation-holdout-registration-v1`；**当前没有任何真实登记文件**，测试对象全部是 deepcopy 的合成样例。

- 身份与时间：`registration_id`、`protocol_version=architecture-ablation-v1`、`status=frozen|executed`；`registered_at≤frozen_at`，`frozen_before_run=true`；status 为 executed 时 `executed_at≥frozen_at`。时间为带 `Z` 的 UTC ISO-8601。
- 预注册口径：`primary_contrast=["B","A"]`、`primary_metric=strict_ok`、`citation_policy=direct_only_exact`、`candidate_budget>0`、`failure_policy`、`stopping_rule` 必须与 fixture protocol 一致；`max_safety_leaks=0`、`max_data_leaks=0`、`require_complete_pairs=true`。
- 独立保管与隔离：`independent_custodian` 必须有 `id/role/conflict_of_interest`、`independent_of_implementation=true`、`attestation_digest`、`attested_at`；`dataset` 必须有 `n`、与真实记录分组一致且合计等于 `n` 的八层 `per_stratum`、`question_hash_digest`、`gold_digest`、`manifest_digest`、`private_boundary=custodian_only`，以及 `overlap_review` 的 `normalized_question_hash_checked`、`gold_span_overlap_checked`、`no_overlap=true`、独立 `manual_reviewer_id` 和 `reviewed_at`。
- 冻结输入：40 位十六进制 `code_commit`；`corpus_digest`、`index_digest`、`graph_digest`；`model_id/model_version/model_digest`；`threshold_name/threshold_value/threshold_digest`；`question_order_digest`、`arm_order_digest`；`scorer_version/scorer_digest`；`environment_digest`、`run_command`。
- 摘要绑定：`registration_digest=digest(去掉 registration_digest 的登记对象)`；`dataset.fixture_digest=holdout_binding_digest(fixture)`（去掉 `holdout_registration` 后的 fixture 规范化 SHA-256）。冻结后改任一 fixture 字段都会失效。
- Fail-closed：`evidence_class` 只有两个隔离布尔均为真、完整登记通过并与 fixture 绑定，且登记为 `status==executed`（带合法 `executed_at`）时才返回 `holdout`；否则返回 `development` 并带 limitation。校验器只检查字段完整与摘要一致，不证明保管人声明为真；仍需独立复核者核对原始题集、隔离审查与保管人。
- 边界（Round 14）：当前 `request_input` payload 没有独立 user identity/子问 ID/model_version；即使登记字段通过，也不能据此声称真实多租户请求已隔离。该缺口属于未来正式外调前的扩层工作，当前合成 `development` 报告不受影响。

## 7. Round 17：执行状态与事后独立复核门（仍为合成校验器）

- `evidence_class` 现在只对 `status==executed`（因此必须有 `executed_at≥frozen_at`）且登记完整绑定 fixture 的隔离队列返回 `holdout`；合法但只是 `frozen` 的预登记一律 `development`，报告带 limitation。
- `validate_holdout_result_review(review, registration, *, fixture=None, report_digest=None)` 是结果后的结构门：registration 必须 executed 且有效；`review.registration_digest` / `executed_at` 对得上；`report_digest` 绑定已封签报告；`reviewed_at≥executed_at`；reviewer 不能是保管人且声明独立于实现与保管人；`checks` 必须恰为 `overlap_isolation_rechecked/four_arm_input_consistency/receipt_gateway_consistency/leak_scan` 全 true；`evidence_class=holdout`；`review_digest` 自检。返回值是 review digest 及已检查项。
- 此门不产生独立复核，也不证明 review 的声明为真；review 为独立 sidecar 对象，用 sealed report digest 绑定而不是写进 fixture（避免破坏预注册 fixture digest）。没有真实 executed 登记、封签报告或 reviewer 签署；测试是合成夹具。


## 8. 当前执行状态

- 独立留出题集：未收集、未冻结；无新题数、样本或结果可报告。
- 已做：公开合成 12 题开发集验收报告、四臂与 McNemar 复算、delivery summary 与回退说明；均不是本协议的留出结果。
- 下一步：由独立保管者冻结题集与配置 -> 在公开摘要下执行 -> 独立复算/复核 -> 维护者决定是否验收 #14；在此之前 #14 保持 open。
- 已做（Round 12）：完成上述机器可读预注册校验门和负例测试；**没有实际登记对象、冻结题集或留出结果**。
- 已做（Round 17）：executed-only 的 holdout 分类与 `validate_holdout_result_review` 结构门；测试 48→63，仍无真实 executed 登记、独立复核或留出结果。
