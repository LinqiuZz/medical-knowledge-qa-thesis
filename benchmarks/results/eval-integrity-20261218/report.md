# #38 评测数据隔离与重叠审计（纠偏报告）

日期：2026-12-18；schema：`eval-integrity/v1`；脚本版本：`eval-integrity/v1.0.0`；脚本 SHA-256：`ae011f30f6e9e18e11e3954e18dbb1ccae76d805ee436290b5e37e321f673583`；近重复模板阈值：0.80。

本审计离线、仅用标准库，基于仓库公开数据实跑；仅输出计数、交集、哈希与来源族 ID，不含题面、金标或答案文本。静态历史结果不覆盖，本报告为只读纠偏。

## 预注册隔离维度与定义

- `sample_id`：exact case/sample identifier intersection
- `canonical_question`：NFKC + lowercase + alphanumeric-only exact intersection
- `template_near_dup`：difflib.SequenceMatcher ratio >= 0.80 on normalized templates (digits collapsed), excluding exact canonical duplicates already counted under canonical_question
- `evidence_passage`：source:index passage intersection, reported separately vs labeled training passages and vs retrievable KB passages
- `source_family`：source ID (prefix before ':') intersection, reported separately vs labeled training sources and KB sources

## 四任务训练/评测交集（实算）

| 任务 | 评测集 | 记录/计分 | sample_id | 规范题面 | 近重复模板 | 证据段落(标注) | 来源族(标注) |
|---|---|---:|---:|---:|---:|---:|---:|
| router | atlas-cases | 48/40 | 40/48 (0.833) | 40/48 (0.833) | 0/48 (0.000) | 40/40 (1.000) | 40/40 (1.000) |
| router | atlas-holdout | 30/24 | 24/30 (0.800) | 24/30 (0.800) | 0/30 (0.000) | 24/24 (1.000) | 24/24 (1.000) |
| router | architecture-probes | 20/16 | 16/20 (0.800) | 16/20 (0.800) | 0/20 (0.000) | 16/16 (1.000) | 16/16 (1.000) |
| router | cardio-heldout | 40/32 | 0/40 (0.000) | 0/40 (0.000) | 0/40 (0.000) | 0/32 (0.000) | 0/32 (0.000) |
| passage_scoring | passage-heldout | 36/36 | 0/36 (0.000) | 0/36 (0.000) | 0/36 (0.000) | 29/36 (0.806) | 36/36 (1.000) |
| lora_qa | qa-lora-evaluation | 12/12 | 0/12 (0.000) | 0/12 (0.000) | 0/12 (0.000) | 12/12 (1.000) | 12/12 (1.000) |
| jev_calibration | jev-calibration-20261218 | 74/74 | 未核验 | 未核验 | 未核验 | 未核验 | 未核验 |

### 区分知识库可检索原文与参与训练的标注样本

- **router**：知识库可检索 30 来源 / 51 段（来源族 IDs：aha_af, aha_arr, aha_fast, aha_pac, aha_slow, borders, btch, ishne_hrs, liberty, lit_j, lit_p, lit_pr, lit_qt, lit_rate, lit_sinus, lit_st, lit_t, med_diary, med_elect, med_event, medline, medline_rhythm, msd_ecg, nhlbi_beat, nhlbi_chambers, nhlbi_ectopic, nhs_ecg, nhsa, ptbxl, xmu）；标注训练样本：80 条，标注证据段落 42 段，标注来源族 24 个。
- **passage_scoring**：知识库可检索 30 来源 / 51 段（来源族 IDs：aha_af, aha_arr, aha_fast, aha_pac, aha_slow, borders, btch, ishne_hrs, liberty, lit_j, lit_p, lit_pr, lit_qt, lit_rate, lit_sinus, lit_st, lit_t, med_diary, med_elect, med_event, medline, medline_rhythm, msd_ecg, nhlbi_beat, nhlbi_chambers, nhlbi_ectopic, nhs_ecg, nhsa, ptbxl, xmu）；标注训练样本：38 条，标注证据段落 29 段，标注来源族 21 个。
- **lora_qa**：知识库可检索 5 来源 / 9 段（来源族 IDs：btch, medline, nhsa, ptbxl, xmu）；标注训练样本：159 条，标注证据段落 9 段，标注来源族 5 个。

### 关键分母与交集细节

- **router/atlas-cases**：总记录 48，计分分母 40；证据段落分母 40，标注训练重叠 40（唯一段落 37/37，引用 77/77），KB 可检索重叠 40（唯一段落 37/37）；来源族分母 40，标注训练重叠 40（aha_af, aha_arr, aha_fast, aha_pac, aha_slow, liberty, lit_j, lit_p, lit_pr, lit_qt, lit_rate, lit_sinus, lit_st, lit_t, med_elect, medline, msd_ecg, nhlbi_beat, nhlbi_chambers, nhs_ecg, ptbxl）；KB 来源族重叠 40。
- **router/atlas-holdout**：总记录 30，计分分母 24；证据段落分母 24，标注训练重叠 24（唯一段落 26/26，引用 43/43），KB 可检索重叠 24（唯一段落 26/26）；来源族分母 24，标注训练重叠 24（aha_arr, aha_fast, aha_pac, aha_slow, liberty, lit_j, lit_pr, lit_qt, lit_st, lit_t, med_diary, med_elect, med_event, medline, msd_ecg, nhlbi_beat, nhlbi_chambers, nhlbi_ectopic, nhs_ecg）；KB 来源族重叠 24。
- **router/architecture-probes**：总记录 20，计分分母 16；证据段落分母 16，标注训练重叠 16（唯一段落 21/21，引用 32/32），KB 可检索重叠 16（唯一段落 21/21）；来源族分母 16，标注训练重叠 16（aha_fast, aha_pac, aha_slow, liberty, lit_pr, lit_qt, lit_st, lit_t, med_diary, med_elect, medline, msd_ecg, nhlbi_beat, nhlbi_chambers, nhs_ecg）；KB 来源族重叠 16。
- **router/cardio-heldout**：总记录 40，计分分母 32；证据段落分母 32，标注训练重叠 0（唯一段落 0/36，引用 0/58），KB 可检索重叠 0（唯一段落 0/36）；来源族分母 32，标注训练重叠 0（无）；KB 来源族重叠 0。
- **passage_scoring/passage-heldout**：总记录 36，计分分母 36；证据段落分母 36，标注训练重叠 29（唯一段落 25/42，引用 75/119），KB 可检索重叠 36（唯一段落 32/42）；来源族分母 36，标注训练重叠 36（aha_af, aha_arr, aha_fast, aha_pac, aha_slow, liberty, lit_pr, lit_qt, lit_rate, lit_sinus, lit_st, lit_t, med_elect, medline, msd_ecg, nhlbi_beat, nhlbi_chambers, nhlbi_ectopic, ptbxl）；KB 来源族重叠 36。
- **lora_qa/qa-lora-evaluation**：总记录 12，计分分母 12；证据段落分母 12，标注训练重叠 12（唯一段落 9/9，引用 24/24），KB 可检索重叠 12（唯一段落 9/9）；来源族分母 12，标注训练重叠 12（btch, medline, nhsa, ptbxl, xmu）；KB 来源族重叠 12。
- **lora_qa 期望引用集合**：可答题 7 条（全部目标落在训练段落集合 7 条），期望引用 9 个目标引用，其中 9 个落在训练段落集合；证据摘要漂移：唯一未匹配摘要 1 段（fuzzy 解析 1），base/adapter 各 4/4 行受影响；训练行数 159 与 evaluation.training_examples=159 一致=True。

## 未核验项（缺失原始记录摘要=未核验）

- **jev_calibration**：missing_raw_record_digest — runtime E2 rescue/gold/questions/key 不在公开仓库，历史 74 条逐记录不可核验
- **router**：observations_not_committed — route-model.observations.json 未入库，逐臂原始观测未核验；训练输入集合可核验
- **lora_qa**：external_base_weights_not_in_repo — 外部基座权重不在库，在线推理未核验；仅数据集重叠可核验
- **hpo**：out_of_four_task_scope — 未在四任务审计中重新核验

JEV 历史 74 条（A 失败 74/96 错题子集）原始 rescue/gold/questions/key 不在公开仓库，逐记录交集、输入构造与金标一致性均标为未核验；不得以 v1 汇总文件替代原始记录复核。

## 纠偏报告：历史结果适用范围

| 历史结果 | 纠偏定位 | 独立性 | 说明 |
|---|---|---|---|
| benchmarks/results/atlas/, benchmarks/results/architecture/ | development_regression | 不可 | atlas-holdout / architecture-probes / atlas-cases 已进入 train_router.development() 训练集；仅同库开发回归 |
| benchmarks/results/cardio/ | first_test_source_disjoint_then_development_regression | 不可 | 五维与训练集 0 重叠（本轮实测）；但已被评测并据结果修复，后续只能算开发回归 |
| benchmarks/results/passages/ | development_regression | 不可 | passage-heldout 与训练证据段落/来源族大量重叠（见审计分母）；只支持同库重排对比 |
| benchmarks/results/jev-calibration-20261218/ | unverified_gold_leakage_error_subset | 不可 | v1 用 gold_unit['text']/direct_options 构造输入；原始材料未入库未核验；74/96 为 A 失败错题事后开发子集，禁止作为留出或全量净收益依据 |
| artifacts/qa-lora/evaluation.json | development_regression | 不可 | 12 题候选池来自训练同 9 段 5 来源；1 段证据摘要相对当前知识库已漂移；外部基座权重不在库，在线推理未核验 |
| benchmarks/results/hpo/ | not_audited_in_four_task_scope | 不可 | 不在本四任务清单内，未重新核验其历史首测/复测；不可据此声称独立留出 |

以上历史结果中除特别标注为未核验外，均只能作为**开发回归**；新的独立留出集需按 `eval_manifests.json` 的 `grouped_holdout` 协议收集未接触样本后冻结。

## 复算命令

~~~powershell
python -m benchmarks.eval_integrity
python -m benchmarks.eval_integrity --out-dir <tmp> --manifest-out <tmp>/eval_manifests.json
python -X utf8 -m pytest -q -rs tests/test_eval_integrity.py tests/test_jev_calibration_e2.py
python -X utf8 -m pytest -q -rs
~~~
