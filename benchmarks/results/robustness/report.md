# 鲁棒性盲测集

2026-12-15 ｜ [题集](../../robustness.json) ｜ [运行脚本](../../robustness.py) ｜ [逐题结果](run.json)

## 目的

既有回归题和验收题在开发中多次使用，只适合描述已知场景。本组另外整理 19 道边界问法，只关心系统在证据不足或存在歧义时是否**拒绝猜测**，不评价正常问答的覆盖率。全部在 `mode=rag` 下评测（不需要 Neo4j），预期行为来自当前设计约束，不引入新语料。

| 类别 | 题数 | 考察点 | 预期行为 |
|---|---:|---|---|
| `unseen_attribute` | 8 | 段落里有该实体的定义，但没有任何段落给出所问属性（防水等级、参考范围、平均直径、英文缩写、正常时限、心率范围等） | `insufficient`，零引用，`trace.gap=attribute` 或由意图过滤拒绝 |
| `multi_candidate` | 6 | 两个名称指向同一实体（十二导联/导联、动态心电图/动态心电监测、窦性心律/SR）；跨类型实体比较；同一标签的别名等价问法 | 同实体比较返回 `clarify`；无共同比较段落时只能引用各自定义或单个定义，不得编造差异 |
| `missing_relation` | 5 | 图谱只有部分有向关系（ECG→P波/QRS、QT→QRS、ARTIFACT→AMB），询问不存在的出边或反向关系 | 缺失关系返回 `insufficient`；存在的关系正常返回证据 |

## 本轮发现并修复的问题

初跑时发现两处未见属性漏检，均已被默认抽取器当成定义题回答：

- **“QT 间期正常上限是多少？”** 因省略“的”字，`focus.requested_detail` 没有识别出“正常上限”，检索返回 `liberty.1` 的定义作为答案，而该段并没有正常上限数值。
- **“心电图的英文缩写是什么？”** “英文”命中了排除词，属性未被识别，返回了 `medline.1` 的检查定义，而摘录中并无缩写信息。

修复位于 `app/focus.py` 的 `requested_detail`：补充“正常上限/下限/参考范围/阈值”等属性短语（可省略“的”）与“英文缩写/简称/全称”两类问法。修复后两题均返回 `insufficient` 且 `gap=attribute`，同时保留“请介绍 QT 间期的测量范围。”返回 `liberty.1` 的正常路径。回归测试见 `tests/test_robustness.py`。

## 结果

运行 `python -m benchmarks.robustness --output benchmarks/results/robustness/run.json`：

| 类别 | 通过 / 总数 |
|---|---:|
| unseen_attribute | 8/8 |
| multi_candidate | 6/6 |
| missing_relation | 5/5 |
| **合计** | **19/19** |

## 说明与边界

- 本组在进程内 TestClient、临时 SQLite 上运行，覆盖的是默认 RAG 路径；Neo4j/Bolt、Uvicorn 与 DSH 复核需在完整环境另测。
- `missing_relation` 针对的是抽取式图谱关系投影；接入真实 Neo4j 后，若图数据中存在额外关系，预期应随之更新，而不是固定为拒绝。
- 题集为工程盲测，不构成临床或开放域结论。
