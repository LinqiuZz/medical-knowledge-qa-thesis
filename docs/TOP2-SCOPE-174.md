# Top2 有序关系覆盖实验

关联 #155、#174，基线 db205dec。仅运行离线对照，默认服务没有变化。运行 `python -m benchmarks.top2_experiment`，查看各组 rows 和 audit。每臂至多一次 K4，最多 4 条引用，保持原评分和金标。模型选择和确认均为脚本模拟。

scope 只复核 guard 因字符覆盖不足拒绝的提案。按起点、中间关系、最终问槽的顺序匹配整句。仅唯一匹配且通过原路径回执检查才采用。取证前确定分支，不按结果重试。同节点异来源仍回退，详见 [#171 分析](TOP2-PROVENANCE-171.md)。

|公开开发组|Top2 命中|guard 严格通过|scope 严格通过|新增通过|退步|新增错引|
|---|---:|---:|---:|---:|---:|---:|
|原问法|12/12|8|10|2|0|0|
|迁移|12/12|0|7|7|0|0|
|第一批改写，已调参|12/12|5|12|7|0|0|
|第二批改写，冻结后|12/12|3|3|0|0|0|

迁移组 T14 采用次位。其余未过的 5 题中，3 题同节点异来源，2 题仍无法绑定完整问法。原有 16 条负例与新增 6 条虚构来源限制均无直接引用或回答。

## 泛化限制

通过 OpenCode 调用 DeepSeek，分两次新会话改写同六个公开开发主题，各含两种说法。沿用原题预期，未经独立标注。第一批初测两组都通过 5 题，查看后调整了连接词和关系短语。第一批附加限定的 6 条可能仍可回答，排除在负例统计外。冻结后第二批没有新增通过，说明已有收益依赖具体措辞。不能外推为独立集、真实 JEV 或 E2 成绩。暂不启用，也不据第二批继续扩写模板。

## 补充样本复跑

在仓库根目录运行下列 Python。正例按组打印 Top2、guard、scope、退步、新增错引，负例打印两组泄漏数。只替换输入，题号用于评分。原始 40 题与补充样本分开运行。

```python
from pathlib import Path
from unittest.mock import patch
import hashlib, json
from benchmarks import top2_experiment as e

raw = Path("benchmarks/top2_scope_cases.json").read_text(encoding="utf8")
assert hashlib.sha256(raw.encode()).hexdigest() == "13bbb94ff1f595f8df5a52c65f2d2aa5bb34dbee60e318c0ec1bf43a318e1438"
with patch.object(e, "inputs", return_value=json.loads(raw)):
    groups = e.run()["groups"]
for name, group in groups.items():
    t = group["totals"]
    if name == "missing_source":
        print(name, t["guard_leak"], t["scope_leak"])
    else:
        print(name, t["top2"], t["guard_exact"], t["scope_exact"],
              t["scope_lost"], t["scope_new_wrong"])
```
