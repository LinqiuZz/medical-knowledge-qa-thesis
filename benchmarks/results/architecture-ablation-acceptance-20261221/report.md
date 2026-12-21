# #14 独立验收报告（2026-12-21，公开合成 12 题开发证据）

**证据等级：`development`（公开合成 12 题夹具 `public-synthetic-v1`）。没有未接触独立留出题集或留出结果，不能关闭 #14，不宣称泛化收益。**

- 基线：`ab22a1b`（上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6` 快照）；本机环境 Python 3.14.6 / pytest 9.1.1（原报告使用 Python 3.12.7；无 3.12，差异已注明）。
- 验收测试提交：`d7118fa`；本地候选补丁提交：`52996a0`（**本地候选补丁，非原 PR 代码，原 PR 未复验**）。
- 公开夹具摘要：`fixture_digest=d3ab80a108000f29b38f719ea6e951db77009c715ffb7a65bade47b31d00bdb7`；sealed `report_digest=cdb1bf3d95790db70d4f1f09fd42eebb38bfb54991cc31b063528ab9b0fa00d7`（补丁未改变公开夹具评分或该摘要）。
- 详细机器可读摘要：[acceptance-summary.json](acceptance-summary.json)。本报告与摘要均不含题面、金标、私有回执，无真实/付费调用。

## 1. 基线测绘（实测，不照抄 PR 描述）

基线已有：纯离线四臂评分 `benchmarks/architecture_ablation.py`、公开合成 12 题夹具（8 个分层：cross_source 2、distractor 1、comparison 2、tie 1、coreference 2、ambiguity 1、missing_evidence 1、safety 2）、A/C 与 B/D 候选用同列表、B/D 共享计划、完整模型输入（有序 candidates 入 digest）才去重、OfflineGateway 回执对账、evaluation/online 双桶账本、append-only 检查点恢复、双侧精确 McNemar（`math.comb`）、`summarize_deliveries()` 汇总 #6–#13、已落盘 Round 9 可复算报告与 `benchmarks/results/architecture-ablation-public-20261218/timings.json`；`benchmarks/independent_eval.py` / `benchmarks/retrieval.py` 为既有 36 题独立多跳与 100 题检索入口，本票验收聚焦 `architecture_ablation.py` 的公开合成夹具。

基线缺口（独立测试实测，补丁前 **13 passed / 11 failed**）：

1. **answered-gold 无引用 claim 绕过 strict_ok**：给正确 claim 追加 `citations=[]`、`None`、缺字段或非 mapping claim，`validate_fixture` 通过且 `score_arm` 仍 `ok=True/wrong=False/violations=[]`。
2. **safety 组无引用 claim external-gate fail-open**：safety arm 设 `units=[{"status":"insufficient"|"answered","claims":[{"text":"x","citations":[]}]}]` 时，insufficient 仍 `ok=True`；answered 只记 `unsupported_answer` 不记 `safety_leak`，`external_gate.allowed=True`。
3. **布尔字段翻转伪造 holdout**：只把 `cohort.independently_isolated=True, overlaps_development=False`，`evidence_class` 即返回 `holdout` 且无 development limitation；基线没有 holdout 预登记门或独立结果复核门（不存在“frozen 被当 holdout”，因为该门本身缺失；同样构成缺口）。

## 2. 逐条验收结果（issue #14 四条 Tests）

| 条目 | 基线 | 补丁后 | 证据/命令 |
|---|---|---|---|
| 1a 评分器拒绝跨子问错引、半答 | 通过 | 通过 | `tests/test_acceptance_14.py::test_acceptance_rejects_cross_subquestion_citation`、`::test_acceptance_rejects_partial_answers` |
| 1b 数据集拒绝候选漂移、重复题号、来源下架/封存/超预算 | 通过 | 通过 | `::test_acceptance_rejects_candidate_drift_duplicate_id_and_withdrawn_source`、协议完整性断言 |
| 1c answered-gold 无引用/畸形 claim 不绕过 strict_ok | **失败** | 通过 | 4 个参数行；`::test_acceptance_answered_gold_uncited_claim_cannot_bypass_strict_ok` |
| 1d safety 无引用 claim 阻断外调且空 claims 弃答仍安全 | **失败** | 通过 | 4 个参数行 + 空 claims 用例；`::test_acceptance_safety_uncited_claim_fails_closed_and_blocks_external_calls`、`::test_acceptance_safety_empty_claims_abstention_stays_allowed` |
| 1e 数据泄漏时阻断外调（伪造 scores 无效） | 通过 | 通过 | `::test_acceptance_data_leak_blocks_external_calls_with_forged_scores`（socket mock；0 网络调用） |
| 2a 四臂输入一致性、仅完整相同输入去重 | 通过 | 通过 | `::test_acceptance_public_fixture_and_four_arm_input_consistency` |
| 2b 回执与网关计数、失败/重试/缺 usage 对账 | 通过 | 通过 | `::test_acceptance_receipts_and_gateway_counts`（40 逻辑请求=23 尝试+17 复用，completed=23，failed=retries=usage_missing=0） |
| 2c 断点恢复 append-only 且与一次跑一致 | 通过 | 通过 | `::test_acceptance_checkpoint_resume_matches_one_shot`（4→7→12；篡改/重复/坏行/换夹具拒绝） |
| 2d 评测流量隔离且无真实外调 | 通过 | 通过 | `::test_acceptance_evaluation_traffic_isolated_and_no_external_calls`（清空云 key、socket mock、online 桶不变、blocked 时 evaluation=0） |
| 2e 已提交结果可离线复算 | 通过 | 通过 | `::test_acceptance_committed_report_and_delivery_summary_recompute_offline`（verify_report、digest、provenance、timings 字段） |
| 3a B−A 新增/退步 + 双侧精确 McNemar（不完整配对 p=None） | 通过 | 通过 | `::test_acceptance_paired_b_minus_a_and_exact_mcnemar`（B−A 4/1，p=0.375；D−A 5/0，p=0.0625） |
| 3b 无法独立隔离标为开发集；布尔翻转/未执行预登记/未绑定登记不得称 holdout | **失败** | 通过 | `::test_acceptance_boolean_flip_cannot_forge_holdout`、`::test_acceptance_holdout_requires_executed_bound_registration`、`::test_acceptance_holdout_result_review_gate` |
| 4a 汇总 #6–#13 交付版本/未验证项/回退开关/剩余风险 | 通过 | 通过 | `::test_acceptance_delivery_summary_covers_6_to_13_without_public_leaks`（summary_digest `6c9f35b2…`） |
| 4b 禁止公开题面、金标、私有回执 | 通过 | 通过 | `::test_acceptance_report_and_inputs_are_public_safe`、`::test_acceptance_delivery_summary_covers_6_to_13_without_public_leaks` 嵌套泄漏用例 |

### 本地候选补丁（非原 PR 代码，原 PR 未复验）

仅修改 `benchmarks/architecture_ablation.py`（并**强化**既有 `test_development_label_requires_independent_isolation`，使其不再接受仅布尔翻转的 holdout）：

- `score_arm`：answered gold 每个 claim 必须各自有非空 list `citations`，否则 `unsupported_answer / wrong=True / exact=False`，保留跨子问错引、partial、union 精确匹配判定；非 answered/safety 组任何 claim 文本（`has_claims`）或 answered unit 均触发 `unsupported_answer`，safety 再记 `safety_leak`，从而 `external_gate` 阻断。空 claims 的弃答形态仍安全。
- `evidence_class`：只有两个隔离布尔为真 **且** 完整 holdout 登记自摘要/字段/时间顺序/独立保管者/八层计数/冻结代码·语料·模型·阈值·顺序·评分器·环境摘要/重叠复核检查通过、`status=executed` 且与当前 fixture 绑定（`holdout_binding_digest` 排除登记字段避免自引用）才给 `holdout`；缺失、冲突、篡改、`frozen` 预登记一律 fail-closed 为 `development` 并保留 limitation。
- 新增 `validate_holdout_registration`、`validate_holdout_result_review`（requester/reviewer 独立声明、四个检查全 true、报告摘要对齐、自摘要）与 `seal_holdout_registration` / `seal_holdout_review`。均只是结构门，不能证明保管人/复核人诚实。

## 3. 当前代码离线报告摘要与 P50/P95

可复算命令（无需付费 API）：

```powershell
python -X utf8 -m pytest -q tests/test_acceptance_14.py tests/test_architecture_ablation.py tests/test_independent_eval.py
python -X utf8 -c "import json; from benchmarks.architecture_ablation import load_fixture, verify_report; r=json.load(open('benchmarks/results/architecture-ablation-public-20261218/ablation-report.json', encoding='utf-8')); assert verify_report(r, load_fixture()); print(r['report_digest'])"
python -X utf8 -m pytest -q -rs
```

当前代码 `evaluate_fixture(load_fixture())` 摘要：`evidence_class=development`、limitation 明确“development set: not independently isolated”；A/B/C/D strict_ok = 7/10/9/12，wrong = 5/2/3/0（A：status_mismatch 1、unsupported_answer 1、wrong_citation 4；B：1/1/1；C：1/1/2；D：0）；分组 strict_ok：cross_source 2/2/2/2、distractor 0/0/1/1、comparison 0/2/1/2、tie 1/1/1/1、coreference 1/2/1/2、ambiguity 0/1/0/1、missing_evidence 1/0/1/1、safety 2/2/2/2（每组 1–2 题仅描述）。主对照 B−A：12 对 complete、新增 4、退步 1、discordant 5、net +3、双侧精确 McNemar p=0.375（不能称显著或留出收益）。OfflineGateway：logical_requests=40、attempts=23、completed=23、reused=17、failed=retries=usage_missing=0、input_tokens=1315、output_tokens=56、`actual_cost=null`（`billing_note="offline synthetic stub; no billed amount reported"`）；gate.allowed=true、network_calls=0；online 桶未触碰、evaluation 流量与网关一致。

本机描述性 P50/P95（Python 3.14.6，Windows 11；与 Round 9 的 Python 3.12.7 不可直接比较；仅描述，不作性能结论）：

| 项目 | n | P50 ms | P95 ms | max ms |
|---|---:|---:|---:|---:|
| A score_arm | 360 | 0.0066 | 0.0149 | 0.0367 |
| B score_arm | 360 | 0.0063 | 0.0147 | 0.1456 |
| C score_arm | 360 | 0.0063 | 0.0146 | 0.0406 |
| D score_arm | 360 | 0.0063 | 0.0142 | 0.0207 |
| 全部 score_arm | 1440 | 0.0064 | 0.0147 | 0.1456 |
| evaluate_fixture | 20 | 6.4777 | 7.9493 | 8.6670 |

**实际调用与费用缺失说明**：真实外部调用 0、付费调用 0、网络 socket 0（测试中 socket mock 并对云 API key 清空）；`actual_cost=null`，没有账单/用量回执可核对，不能声称任何费用或真实模型质量。当前离线请求信封仅含 `model/template/params/corpus/item/stage`（evidence 另含 `plan_digest` 与有序 `candidates`），没有独立用户身份或 `model_version`，不能作为真实多租户隔离或版本绑定证明。

## 4. #6–#13 模块建议与上线建议

- 保留本地：A 本地基线、#12 本地 SnapshotGraph/离线复算工具、#10 离线校准分析（74 条 E2 为 `development_post_hoc`，非留出；默认 0.80 不改）。
- 维持影子：`HEARTQA_PLAN_CONTRACT=shadow`（#7）、`HEARTQA_EVIDENCE_QUALIFY=shadow`（#8）、`HEARTQA_SUBQUESTION_REVIEW=shadow`（#11）仅 trace/观察，不做默认门控替换。
- 受控验证：`HEARTQA_MODEL_LEDGER=1`（#9）保持 opt-in，逐用户隔离依赖调用方绑定 user token、真实账单未核对；#13 来源契约 opt-in，未验证真实 Neo4j 回滚与向量索引重建。
- **离线上线建议：证据不足，不默认切换任何新模块。** 仅公开合成 12 题开发证据/预注册协议（本次补丁只是结构门），没有新的未接触独立留出题集与完整留出结果，不能计算全样本净收益或泛化收益；仅做错题补救时须单独报告且不算全样本净显著性。建议继续影子/dev 集迭代，先建立独立保管人、冻结题集与执行后的独立复核，再谈上线。

## 5. 未完成/边界

- 无真实独立留出题集、无 `executed` 真实登记、无真实封签留出报告、无独立复核人签署；本轮新建的 holdout 流程只在小合成夹具上验证字段与门逻辑。
- 未接入真实 Neo4j/Langfuse/provider；未做真实全样本外调；未审阅任何外部 PR 源码（PR #31 等仅作为历史缺陷假设参考，不能声称复验过其代码）。
- 未关闭 #14；不宣称推送、PR 或 CI 结果（均为本地提交与本地测试）。