# 规划校准中的实测目标与配对分母

基线 `c23a527`。旧脚本会把校验后的目标副本计入实际检索准确率。对同一份合成低置信角色回执，0.80 基线回退，0.60 候选在校验阶段选对主体。两侧均未运行检索时，旧脚本仍报告实际检索新增 1/1。若只提供历史 B 臂目标，旧脚本又把两侧都记成已实测。

## 采集与计分

- `actual_targets` 仅用于历史 0.80 基线。新采集结果可用 `sample["actual_targets_by_policy"][policy.fingerprint]` 传入。指纹覆盖名称、三种阈值和是否逐子问回退。值为按子问排列的实体 ID 列表，例如双子问的 `[["A"], ["B"]]`。应从同一输入下各策略自己的检索追踪取得。
- 缺失时保留校验后副本用于诊断，`measured` 为假。显式格式错误另记 `invalid_targets`，不再用其他观测替代。准确率只计有标注且该策略实际观测到的行。新增、退步和持平仅在两侧均实测的交集上计算。空分母的准确率为空。
- E2 转换器沿用 v2 结构，执行脚本版本更新为 v2.1。隔离评分会核对题号、回执摘要、策略指纹和实测目标。旧的中间执行结果要从原始回执重新生成。历史报告不覆盖。
- 上述合成例修复后，校验新增仍为 1/1，实测配对分母为 0。只有分别提供两侧目标才会进入实际比较。未使用私有回执，未调模型，默认阈值和生产策略不变。

## 历史审计复核

在干净的 `d132155` 上执行 `python -m benchmarks.eval_integrity --out benchmarks/results/eval-integrity-20270102-calibration --executor Codex`，生成[新审计](../benchmarks/results/eval-integrity-20270102-calibration/report.md)。相对 20261219-coverage，除运行来源信息和 E2 转换器源码摘要外，四个任务的审计字段均未改变，清单逐字节一致。旧报告只读保留。复算请指定新的空目录。

## 四组流程复核

使用 [#14 公开合成夹具](../benchmarks/fixtures/architecture_ablation/public_fixture.json) 的原始配置，候选预算 3。A 本地、B 规划、C 证据、D 组合分别通过 7、10、9、12 题，共 12 题。B 相比 A 新增 4，退步 1，双侧精确 McNemar 检验 p = 0.375。唯一退步来自缺证组。40 个逻辑请求经模拟网关去重为 23 个模拟尝试。无网络开销。该夹具演示评分规则，不能代表实际模型效果，也不与 K4 开发实验合并。

```bash
python -m pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py tests/test_architecture_ablation.py
python - <<'PY'
from pathlib import Path
from tempfile import TemporaryDirectory
from benchmarks import architecture_ablation as ab
fixture = ab.load_fixture()
with TemporaryDirectory() as tmp:
    path = Path(tmp) / "scores.jsonl"
    assert ab.run_checkpointed(fixture, path, limit=5)["done"] == 5
    report = ab.run_checkpointed(fixture, path)["report"]
    assert report == ab.evaluate_fixture(fixture) and ab.verify_report(report, fixture)
    print(report["groups"], report["paired"]["B-A"], report["report_digest"])
PY
```

当前缺口仍为独立保管、按策略实测的留出数据，以及与题号和版本对齐的正确引用、严格通过和安全结果。仅有错题回执时不外推总体净收益。
