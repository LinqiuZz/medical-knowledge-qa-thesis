# #10 JEV 规划置信度离线校准（development / post-hoc）

日期：2026-12-18；证据类别：**development_post_hoc**；是否留出：**否**；默认策略：baseline-0.80（未变）。

数据：runtime/e2-r2-1218/rescue.jsonl 的 E2.1-R2 失败题开发集；74 题 / 95 子问；金标状态 {'answered': 69, 'clarify': 5}；mention 对齐 70/74。该集合由本地 A 失败筛选而来，且是提出校准假设的同一开发集，**不是独立留出**。

## 与 E2 评分口径对齐的目标准确数（69 道 answered，已应用对齐门槛）

| 阶段 | targets | roles |
|---|---:|---:|
| proposal | 61 | 61 |
| validated | 38 | 29 |
| actual | 37 | 29 |

与 benchmarks/results/e2-r2-20261218/audit.json 的 B 臂逐项一致：True。
逐子问与 E2 score.plans(record, B, level) 一致率：proposal 74/74，validated 74/74，actual 74/74。

全 74 题模块回放 baseline：statuses={'fallback': 67, 'accepted': 7}，fallback_reasons={'low_confidence': 79, 'no_target': 6}，changed_targets=0。
post-hoc 候选：posthoc-role050-clarify050-antecedent030-per-unit（role=0.50, clarify=0.50, antecedent=0.30, per_unit_fallback=True）。
候选 validated 目标一致 55/74（模块全74口径）；评分对齐口径（69 answered）validated 目标 38→54；paired validated={'gained': 16, 'lost': 0, 'same': 58, 'denominator': 74}；true_clarify={'hits': 0, 'denominator': 5, 'value': 0.0}；changed_targets=16；候选 actual 未实测（共享 B 臂输入）。

## 分组可靠性（对齐 70 题；correct / n 与 reliability）

| 类别 | 置信区间 | n | correct | reliability | accepted |
|---|---|---:|---:|---:|---:|
| role | 0.0–0.5 | 7 | 4 | 0.571 | 0 |
| role | 0.5–0.6 | 15 | 14 | 0.933 | 0 |
| role | 0.6–0.7 | 20 | 19 | 0.950 | 0 |
| role | 0.7–0.8 | 25 | 22 | 0.880 | 0 |
| role | 0.8–0.9 | 33 | 29 | 0.879 | 2 |
| role | 0.9–1.0 | 21 | 19 | 0.905 | 12 |
| clarify | 0.0–0.5 | 27 | 22 | 0.815 | 0 |
| clarify | 0.5–0.6 | 8 | 8 | 1.000 | 0 |
| clarify | 0.6–0.7 | 19 | 19 | 1.000 | 0 |
| clarify | 0.7–0.8 | 14 | 14 | 1.000 | 0 |
| clarify | 0.8–0.9 | 23 | 23 | 1.000 | 10 |
| clarify | 0.9–1.0 | 0 | 0 | — | 0 |
| antecedent | 0.0–0.5 | 6 | 6 | 1.000 | 0 |
| antecedent | 0.5–0.6 | 3 | 3 | 1.000 | 0 |
| antecedent | 0.6–0.7 | 2 | 2 | 1.000 | 0 |
| antecedent | 0.7–0.8 | 1 | 1 | 1.000 | 0 |
| antecedent | 0.8–0.9 | 0 | 0 | — | 0 |
| antecedent | 0.9–1.0 | 0 | 0 | — | 0 |

switch_gate：recommend_switch=False，blocked_by=['no_independent_holdout', 'outcomes_missing', 'outcomes_incomplete']，default_changed=False。

## 限制（不可夸大）

- development/post-hoc：74 条是促成校准的 E2 A 失败子集，不是留出
- 没有候选的 strict_pass/wrong_citation/safety outcomes；actual_targets 是已记录的 B 臂目标，两策略共用，候选 actual 未实测
- holdout_validated 只是调用方声明，不构成独立证明
- 候选阈值属事后选择，不能当作已验证策略
- reliability_aligned_70 是描述性子集；74 条中 4 条 mention 未与金标对齐
- 解码 proposal 无法恢复 reference-none 的置信度

## 复现命令

~~~powershell
python -m benchmarks.jev_calibration_e2 --out benchmarks/results/jev-calibration-20261218
python -m pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py
~~~
