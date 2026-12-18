# #8 固定计划离线资格配对回放（公开合成 development）

这是 [qualification_replay.py](../../../benchmarks/qualification_replay.py) 对 [public_fixture.json](../../../benchmarks/fixtures/qualification_replay/public_fixture.json) 的可复算报告。**11 道合成题、14 个候选段；evidence_class=synthetic_development；不是 R2 真实计划/真实来源回放，不是独立留出，不能关闭 #8 或切换默认开关。**

- 报告 JSON：[report.json](report.json)（report_digest `9facd79a206a0e25c7e755571506f87ae6bf9c55122952239ec8b774d3360942`）
- fixture_digest：`b037bcbbb6e8604b988abe7bc78cd45c43a15cb0c35e87aa63228b1f7d30da29`
- 固定输入：每个记录同一份 `Subquestion`、`PublishedSnapshot`、有序候选池和 `candidate_budget`；`qualify()` 只读，不改候选/顺序/预算。
- 基线说明：`baseline_eligible_ids` 是合成 fixture 手写的 frozen legacy 标签，**不是生产旧路径的实测结果，也不是用 `qualify` 反推**。因此下表只证明回放器与报告能重算，不能当作线上准确率/收益。

## 配对结果

| 指标 | 基线 | 资格判定 |
|---|---:|---:|
| 严格通过（eligible 集合恰等于 gold） | 3/11 | 10/11 |
| eligible 段 | 11 | 4 |
| 真阳性段 | 3 | 4 |
| 假阳性段（错引） | 8 | 0 |
| 假阴性段（漏掉 gold） | 2 | 1 |

- 配对：both_ok 2，baseline_only 1（**退步 QR-009**），qualified_only 8（QR-002/003/004/005/006/007/008/010），neither 0。
- 段级：新增覆盖 `new_coverage=2`（QR-002 的 p2、QR-003 的 p2；均有原文 span），新增错引 `new_wrong=0`，移除错引 `removed_wrong=8`，失去覆盖 `lost_coverage=1`。
- 逐题与逐段明细在 report.json 的 `records[].verdicts[]`：每个 verdict 有 reason/hard/reviewable、quote/start/end，以及 span 是否等于 summary 的精确切片；`summary.by_group` 是按判别类型的题数与计数。

## 结论与边界

离线 gate **未通过**，阻断为 `lost_coverage` 与 `qualified_false_negative`：QR-009 的同义改写“甲酶会压制乙酶。”被判 `semantic_uncertain`，而 fixture 的基线标签接受它；同时资格判定有 1 个 qualified 假阴性。Round 20 起 gate 除 baseline 相对退步外，任何 `qualified_false_positive`/`qualified_false_negative` 均阻断，即使手写 baseline 也犯同一错误。gate 不允许只看新增覆盖。`production_switch_allowed=false`。

这是一份可复算的 #8 验证工具与合成开发证据，不修改 `app/retrieval.py`、不新增 on/enforce 开关，也没有真实 R2 固定计划的配对回放结果。下一步只能用冻结 R2 计划/来源快照重跑同一格式，并在 qualified 没有假阳性/假阴性（包括不由 baseline 相对指标暴露的错引/漏召回）且有可定位新增覆盖后，才谈受控验证。

## 复算

```sh
python -m pytest -q tests/test_qualification_replay.py
python -m benchmarks.qualification_replay --out runtime/qualification_replay.json
```

生成器使用规范 JSON SHA-256 封装；`verify_report()` 会从 fixture 重算整份报告并校验摘要。
