# JEV 离线校准合成夹具（issue #10）

真实 E2.1-R2 rescue/gold 原始记录是私有材料，不在公开仓库中，见
[评测隔离与重叠审计](../../results/eval-integrity-20261218/report.md) 的未核验项。
本目录提供**仅用于离线入参守卫与回放/开关门演示**的合成夹具：

- `synthetic_samples.json`：3 条低置信合成分 + 1 条含畸形额外键（`unitX`、`roleX_0`、
  `refZ`）的合成样本。全部实体、题面语义、金标和 outcomes 均为虚构，不含任何真实题面、
  金标或私有材料。

## 复算命令

在仓库根目录运行（离线、无网络、无模型调用）：

~~~powershell
python -X utf8 -m benchmarks.jev_calibration benchmarks/fixtures/jev_calibration/synthetic_samples.json --development-subset --source-cohort-size 96 --compact
~~~

## 预期与限制

- 畸形额外键样本必须降级为 `status=fallback`、`reason=invalid_structure`，不得崩溃或静默通过。
- 低置信样本在 baseline-0.80（整题回退）下回退，在候选阈值下按子问/决策接受；报告按
  `proposal` / `validated` / `actual` 三阶段给出分母。
- 即使夹具中候选 outcomes 看起来更好，也**不是独立留出验证**：CLI 仍保持默认策略
  `baseline-0.80`，`switch_decision` 因缺少独立留出/开发错题子集标记而 blocked
  （`blocked_by` 含 `no_independent_holdout`、`development_post_hoc_subset`）。
- 不得把夹具命中写成开发集或留出集的净收益；74/96 这类 A 失败错题子集同样不可外推全量净收益。