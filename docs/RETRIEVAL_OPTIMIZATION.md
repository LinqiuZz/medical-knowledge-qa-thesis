# 检索优化复现

[本次报告](../benchmarks/results/retrieval-optimization/report.md) · [实体角色](ENTITY_ROLE_DESIGN.md) · [JEV 协议](JEV_QUERY_PLANNING.md) · [证据校验](EVIDENCE_FILTERING.md)

## 离线

使用 Python 3.12、项目依赖、pytest、onnx 和 Ruff。在仓库根目录运行。评测使用临时数据库，不需要启动问答服务。默认写入 runtime/optimization。

~~~powershell
$python = ".\.venv\Scripts\python.exe"
& $python -m benchmarks.optimization
& $python -m benchmarks.replay_main
& $python -m pytest -q -rs
.\.venv\Scripts\ruff check .
~~~

第一条命令校验旧题、语料和新增标注的 SHA-256，使用随仓库提供的历史 BM25 结果作为参照。指定 --diagnosis 加原始附件目录可额外生成三方对照、37 条损失和 11 道回退表。可用 --baseline 指向同版本复跑结果，逐题核对除耗时外的原始字段。第二条命令依赖本地 Git 中的 3b1486b 提交，在临时归档中运行原代码，生成 main-replay.json、independent-before.json 和两张配对表。比较同一目录中的优化后结果，无需切换分支。

## 有限真实调用

只在获准上传公开教学题和摘要的环境运行。已有本机配置可先执行下面第一行。若只做离线实验，无需加载。每轮选择新的输出目录，以免混用不同版本的检查点。

~~~powershell
. .\config.local.ps1
& $python -m benchmarks.moark_check
& $python -m benchmarks.model_comparison --groups A B C D E F hybrid rerank lingshu --limit 1
& $python -m benchmarks.model_comparison --groups A B C D E F hybrid rerank lingshu --limit 3
~~~

A 为本地规则与 BM25。B 使用 JEV 语义规划。C 再加入 WeMM。D 加 Neo4j。E 再按已发布关系扩展。F 使用 JEV 决定是否用图、补查或重排。hybrid 和 rerank 分别为本地规划的双路召回与双路全量 Qwen。lingshu 用本地 BM25 的直接依据进行受约束的逐字回答。前 3 题固定为 C04、H13、D04，覆盖口语、跨问指代和干扰项。若条件允许再将上限扩到 100，配额按实际服务端计费。

TypeSafe 需要 TYPESAFE_API_KEY。图谱实验必须有独立测试库和 ECG_BENCH_GRAPH_WRITE=1，细节见[原实验说明](../benchmarks/retrieval100.md)。图服务会写入测试命名空间并清理该空间的节点。切勿连接正式图数据库。
