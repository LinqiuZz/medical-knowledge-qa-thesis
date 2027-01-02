# 四组消融的配对与断点复核

基线 `3b261fa`。沿用[留出协议](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md)。本次复算只用公开合成开发题。没有新增题面、金标、独立登记或外部模型调用。

## 三个检查

- 直接传给 `paired_contrast` 的结果必须为布尔值。旧版将字符串 `"false"` 算作通过，把 `null` 算作失败。现在缺键或空值计入缺失，保留总题数，仅对完整题计胜负。空表或有缺失时不计算 p 值。其他类型直接报错。四组完整报告要求每题四个真实布尔结果。
- 断点中的结果使用规范 JSON 逐项复核，拒绝用 0 或 1 代替布尔值。外部登记摘要由调用方独立保存。首次运行、恢复和复核都应传入同一份 `expected_preregistration_digest`，也支持 `expected_registration_digest`。恢复时少传、换值或给旧的未绑定断点补传摘要都会在写入前失败。全程带着错误摘要执行时，结果降为开发集，与一次执行一致。旧版未绑定的开发断点可继续按原方式使用。
- `grouped_contrasts` 按原题配对再汇总五组对照。仅返回各层的配对数、新增、退步、持平和净变化。分层结果单列，不改已归档的 v1 报告格式。输入与结果的独立保管、去重和复核仍需由保管方执行。

## 公开合成复算

预算为 3。A 本地、B 加规划、C 加证据、D 组合分别通过 7、10、9、12 题。B 相对 A 新增 4、退步 1，双侧精确 McNemar 检验 p = 0.375。每层仅一至两题，不做分层显著性推断。

| 分层 | 题数 | B−A 新增 | B−A 退步 | C−A 净增 | D−A 净增 | D−B 净增 | D−C 净增 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 跨来源 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| 相似干扰 | 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 比较 | 2 | 2 | 0 | 1 | 2 | 0 | 1 |
| 并列 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 回指 | 2 | 1 | 0 | 0 | 1 | 0 | 1 |
| 歧义 | 1 | 1 | 0 | 0 | 1 | 0 | 1 |
| 缺证 | 1 | 0 | 1 | 0 | 0 | 1 | 0 |
| 安全 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| 合计 | 12 | 4 | 1 | 2 | 5 | 2 | 3 |

在第 5 题后中断再恢复，与一次运行及[原报告](../benchmarks/results/architecture-ablation-public-20261218/ablation-report.json)一致。模拟网关共 40 个逻辑请求、23 次模拟尝试，实际费用未上报。独立留出完整复测前维持原策略。

```bash
python -m pytest -q tests/test_architecture_ablation.py
python - <<'PY'
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from benchmarks import architecture_ablation as ab

fixture = ab.load_fixture()
with TemporaryDirectory() as tmp:
    path = Path(tmp) / "checkpoint.jsonl"
    assert ab.run_checkpointed(fixture, path, limit=5)["done"] == 5
    report = ab.run_checkpointed(fixture, path)["report"]
    assert ab.verify_report(report, fixture)
    archived = Path("benchmarks/results/architecture-ablation-public-20261218/ablation-report.json")
    assert report == json.loads(archived.read_text(encoding="utf-8"))
    print(report["report_digest"], report["paired"]["B-A"])
    print(ab.grouped_contrasts(fixture))
PY
```
