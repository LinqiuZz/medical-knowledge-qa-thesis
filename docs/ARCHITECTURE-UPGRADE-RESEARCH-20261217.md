# 医疗常识问答系统架构升级外部技术调研

**调研日期**：2026-12-17　|　**工作目录**：`E:\毕设`　|　**范围**：只做外部技术调研与架构建议；不修改业务代码、测试、数据、配置或已有文档，不提交、不推送。

> 配套综合报告：[ARCHITECTURE-UPGRADE-20261217.md](ARCHITECTURE-UPGRADE-20261217.md)。本文是外部技术调研底稿；前者是面向本系统的综合判断与路线图。

> 文中以代码格式标注的 2026-12-17 实验产物仅保存在本机。按[交付手册中的历史证据说明](DELIVERY-ACCEPTANCE-42.md#11-本地历史证据)核对原件范围。

> **结论先行**：下一轮最值得做的不是再加一层 GraphRAG、LightRAG 或 Agent 框架，而是把“候选证据是否足够、引用以什么角色出现、何时拒答”做成显式、可审计、可回滚的证据治理层，并先补上真正的外部盲测。当前 15 个剩余失败中 14 个的 gold 已在候选池内；A–F 六臂严格整题均为 85/100，增加模型没有改变严格通过，却把 P95 从 A 的 0.24 s 拉到 F 的 4.91 s。外部文献里最贴近这一失败结构的，是 CRAG 的“检索质量评估 → 纠错动作”接口和 Self-RAG 的“检索/批判/生成”分段思想；不是 GraphRAG 的社区摘要，也不是需要 GPU 训练的检索式 Agent。

## 0. 执行摘要

### 0.1 五条关键发现

1. **当前瓶颈在“候选后的判定”，不在召回。** `independent100-20261216` 的 15 个失败题里，除 N05 外，gold 都已在候选集合中；D 组 11 题是 `eligible` 为空，D11 是选错卡，H22 是多引了一张支撑卡，M11 是两张 gold 只选中一张。H 组多跳已经到 24/25，A 组澄清 10/10、C 组定义/别名 20/20。继续加召回通道或模型，边际收益很低；证据充分性判断、引用角色和拒答边界才是主战场。数据见最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md`）和final-85.json（`benchmarks/results/retrieval-optimization/final-20261217/independent100/final-85.json`）。
2. **A–F 的零增益必须被正确解释。** 六臂严格整题都是 85/100；B–F 增加了真实 JEV/WeMM/Neo4j/SAG2/Qwen 调用，F 为 398 次调用、82,381 tokens、P95 4.91 s，Qwen 实际只执行 7 次且都落在 A 已通过的题上。这只能证明“在这套题、这次实现和这次配置下没有严格整题增益”，不能证明组件本身无价值；同样，B–F 的 11 条 `degraded` 是 clarify/clinical 无路由标签的伪降级，`provider_failures=0`，说明必须先修测量语义，再谈模型升级。
3. **外部方法解决的是不同失败模式。** GraphRAG/DRIFT/LazyGraphRAG 针对全局 sensemaking（“整个语料在讲什么”），RAPTOR 针对长文档的多抽象层理解，RAG-Fusion 针对查询措辞/召回多样性，Adaptive-RAG 针对“要不要多步检索”的路由，HippoRAG 针对图上的多跳关联，Self-RAG/CRAG 才针对“检索错了/证据不够/该不该答”。当前失败主要落在最后一类。
4. **GraphRAG 家族需要分开看，但都不是当前答案。** 截至 2026-12-17，[Microsoft GraphRAG 仓库](https://github.com/microsoft/graphrag)明确写“研究项目、基本维护模式、不再接受新功能 PR”，并警告索引可能昂贵；[LazyGraphRAG 官方博客](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/)称其索引成本与向量 RAG 相同、为 full GraphRAG 的 0.1%，但这是微软自报，且目标仍是 local/global sensemaking。社区摘要和主题摘要缺少逐条事实的精确出处，和本项目“每个属性都要有直接引用”的目标冲突。
5. **下一步的工程收益大于算法收益。** 建议优先做：显式证据状态机、版本化 trace、离线索引 manifest、真正的外部盲测与回归门禁、模型/配置能力开关、超时降级与失败分类、PHI/日志边界。这些改动不增加在线模型调用，不依赖 GPU，适合单机小语料，而且能直接把 15 个失败中的 14 个变成可诊断、可比较的实验对象。

### 0.2 推荐与不推荐

- **最推荐**：先做“证据治理层”的最小闭环——对 `eligible` 为空的候选做一次有界、可审计的充分性复核，输出 `accept/retry/expand/abstain` 之一；同时把引用分成“直接回答证据”和“路径支撑证据”，并为拒答建立独立的 `safety_route` 与 `answerability` 原因码。它直接对应 D、H22、N05，不需要新语料、新模型或新服务。
- **最不推荐**：现在用 GraphRAG/LightRAG 替换现有 BM25+Neo4j+WeMM 主链路，或引入 agentic deep research/多智能体。前者维护成本高、语料规模不匹配、社区摘要不利于引用；后者调用次数、开放网络依赖、评测不稳定性都不适合一个 2207 段的单机毕业设计。

### 0.3 证据使用说明

- 本地事实以最终报告和结果文件为准；仓库文档记录了多个历史阶段（例如 [ARCHITECTURE.md](ARCHITECTURE.md) 仍保留“53 份来源/97 段”的早期口径，[HANDOFF.md](HANDOFF.md) 也包含多轮旧数字）。本报告把 `2073 sources / 2207 passages / 2421 entities` 作为当前独立评测口径，把旧数字只当演进证据。
- 外部证据优先来自 arXiv 摘要页/正文、官方 GitHub README、官方文档和官方博客。论文数据、基线、限制均标明；作者自报与独立复现分开描述；LLM-as-judge 的结果不作为确定性事实。
- 本次 `web_search` 接口返回 HTTP 402，不能做关键词穷尽检索；改用 `web_fetch` 直接打开已知原始 URL 核验。所有关键来源的核验状态见第 8 节。未核验或仅二手的条目已单列。

## 1. 调研方法与证据边界

### 1.1 调研问题与范围

围绕“如何升级这套医疗 QA 的检索与编排架构”，本报告覆盖 2024–2026 年的主要架构/方法：Agentic RAG、GraphRAG、LightRAG、HippoRAG/HippoRAG 2、Adaptive-RAG、Self-RAG、CRAG、RAPTOR、RAG-Fusion、模块化/多阶段检索、query planning/decomposition、iterative retrieval、evidence verification/abstention、知识图谱/社区摘要、agentic deep research；同时保留必要的 2022–2023 基础工作（Self-Ask、Least-to-Most、ReAct、IRCoT、RAGAS/ARES）。

### 1.2 证据口径

- **本地事实**：最终报告、`independent100` 结果、`model-arms/af.json`、当前代码路径与文档。
- **外部证据**：论文摘要/正文中的数据集、基线、指标和作者自述限制；官方仓库 README 的维护状态、依赖和成本警告；官方文档的机制描述。
- **区分**：作者自报的提升、LLM-as-judge 的偏好、独立复现的结果、与本项目无关的任务，不能混写成“普遍结论”。本报告不给出“换成某方法必然提升”的承诺。
- **不构成临床验证**：所有外部医疗 RAG 工作也只在其数据集和评测设置内有效；本报告不提供诊疗建议。

### 1.3 术语消歧

- **GraphRAG**：本报告默认指 Microsoft GraphRAG（[arXiv:2404.16130](https://arxiv.org/abs/2404.16130)）及其 DRIFT/LazyGraphRAG 变体；泛指的“graph-based RAG”会另写。
- **CRAG**：在方法处指 Corrective RAG（[arXiv:2401.15884](https://arxiv.org/abs/2401.15884)）；在评测处指 Meta 的 CRAG Benchmark（[arXiv:2406.04744](https://arxiv.org/abs/2406.04744)），二者不是同一工作。
- **SAG2**：本项目当前使用的 BM25 + 决策模型的 embedding-free 多跳检索（[arXiv:2610.22588](https://arxiv.org/abs/2610.22588)），不要与 HippoRAG 2 或上游 SAG 混写。当前项目文档也提醒“项目的 SAG 与上游 SAG/SAG2 应分别描述”（[ARCHITECTURE.md](ARCHITECTURE.md)）。
- **支撑卡**：不直接回答问题、但用于连接一步推理或提供背景的已发布段落。它与“直接回答证据”在引用角色上应区分，但都必须有出处。

## 2. 现状与瓶颈映射

### 2.1 当前检索链路（与代码/文档对应）

```text
FastAPI
  → 安全分流/澄清（screen）
  → 术语/指认/子问/查询计划（plan、prepare）
  → 候选召回（BM25 + WeMM + Neo4j；RRF 融合）
  → 扩展（SAG2/chain；最多两轮）
  → 证据筛选/复核（retrieval、review）
  → 引用核对/生成/发布版本检查（qa、assemble）
  → answer / clarify / insufficient / clinical
```

| 阶段 | 当前实现/入口 | 关键事实 | 与本次失败的关系 |
|---|---|---|---|
| 安全分流 | [workflow.py](../app/workflow.py) 的 `screen`；紧急/临床先分流 | A 组 10/10；N 组 9/10；N05 被路由为 `clinical` | 拒答边界与原因码 |
| 拆题/规划 | [terms.py](../app/terms.py)、[planning.py](../app/planning.py)、[compound.py](../app/compound.py)；JEV 只做决策，TypeSafe planner 未配置 | 多实体规划仍为 local；问题被映射到 `intent`、`required`、`aspect` | D 组的“问属性”可能被解析成定义/上下文 |
| 候选召回 | [recall.py](../app/recall.py)：SQLite FTS5/BM25、WeMM 向量、Neo4j 图、RRF；实验候选预算 4 | 独立 100 的候选召回已足够（15 个失败中 14 个 gold 在候选内） | “再多一路召回”不是主要矛盾 |
| 扩展/多跳 | [sag2.py](../app/sag2.py)、[chain.py](../app/chain.py) | H 组 24/25；H22 仍多引一张支撑卡 | 残余多是引用角色/证据选择 |
| 证据筛选 | [retrieval.py](../app/retrieval.py) 的 `retrieve()`；`evidence_filter` | 对 `definition` 只保留 `kind=="definition"`，对 `context` 要求非别名词项；`ATTRIBUTE_MISMATCH`/`NON_ALIAS_TERM`/`INTENT_OR_COVERAGE` 都是硬拦截 | D 组 11 题 gold 在候选里但 `eligible` 为空 |
| 重排/复核 | [decision.py](../app/decision.py)（JEV gate）、[review.py](../app/review.py)、Qwen rerank | F 的 JEV gate 为 123 keep/7 rerank；Qwen 实际 7 次；严格通过无增量 | 复核/重排没有进入“证据够不够”的判断 |
| 引用/发布 | [qa.py](../app/qa.py) | 核对所选段落、路径旁证、版本和引用预算 | H22 支撑卡、M11 双实体覆盖、N05 原因码 |
| 观测/评测 | [observability.py](../app/observability.py)、[board.py](../app/board.py)、`benchmarks/` | root/节点 span 只带技术指标；看板不读用户正文；frozen 100 为 100/100 | 85 是 post-hoc；缺少新盲测与逐组门禁 |

代码层面的关键点：`retrieval.py` 的 `matches_terms()` 只接受“问题中出现的候选词项”，`definition` 意图只接受 `definition` 类型卡，`context` 意图只接受“非别名词项”的证据（[retrieval.py:180-262](../app/retrieval.py#L180-L262)、[retrieval.py:345-402](../app/retrieval.py#L345-L402)）。这套规则在冻结 100 上把 37 条证据损失修复到 100/100，但也解释了为什么 D 组“答案段落已经召回、却因为问法/卡片类型/词项组合不匹配被拦掉”会集中出现。它更像“证据充分性判断”问题，而不是“检索是否找到”问题。

### 2.2 A–F 真实消融：数字与解释

| 臂 | 组成 | 严格整题 | 真实调用 | P95 | 备注 |
|---|---|---|---:|---:|---|
| A | 本地规则 + BM25 | 85/100 | 0 | 0.24 s | 复现本地基线 |
| B | + JEV 选路 | 85/100 | 130 次 JEV | 见报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md`） | 11 条 degraded 为 clarify/clinical 无路由标签的伪降级 |
| C | + WeMM | 85/100 | 260 次（JEV+WeMM） | 见报告 | 全局语义召回未转成严格整题增益 |
| D | + Neo4j 融合 | 85/100 | 260 次 | 见报告 | 同上 |
| E | + SAG2 扩展 | 85/100 | 260 次 | 见报告 | H 组多跳已在本地路径修复到 24/25 |
| F | + Qwen gate | 85/100 | 398 次（JEV 261、WeMM 130、Qwen 7） | 4.91 s | 82,381 tokens；C–F 多出 D13 错误引用；`focus_definition` 救援触发 6→1（诊断量） |

**对 A–F 的正确解读**：

- 它是“严格整题通过”这一单一终点的消融；C–F 的引用质量出现轻微退化（D13），说明模型组件不是无代价的；`focus_definition` 救援触发 6→1 是通道分工变化，不是独立的质量退化指标。
- 它没有测量“纯检索召回”在部分题上的改善，也没有对 15 个失败题逐题做 oracle 归因；因此不能从中推出“Neo4j/SAG2 无用”这类组件级结论。
- B/C 的映射（例如把 `hybrid` 归到 `rag`）和 TypeSafe planner 未配置，会让“语义规划”变量不纯；后续实验应在 trace 中记录**实际生效**的能力，而不是只记录请求的组名。
- B–F 的 11 条 `degraded` 不是服务失败，说明 `degraded` 的语义混用了“没有路由标签”和“provider 故障”；这是测量工程问题，应先修。

### 2.3 15 个剩余失败的结构

以下归因来自 final-85.json（`benchmarks/results/retrieval-optimization/final-20261217/independent100/final-85.json`），是工程归因，不是医学正确性判定。

| 组/题 | 状态 | 候选是否含 gold | 卡点 | 归因 |
|---|---|---|---|---|
| D01、D07、D08、D09、D13、D15、D16、D17、D18、D19、D20（11 题） | `insufficient` | 是 | `eligible` 为空 | 硬过滤/证据充分性 |
| D11 | `answered`，`wrong=True` | 是 | gold 在候选，但 `eligible` 为 `nhs_ecg.1`，引用了非 gold | 证据选择/排序 |
| H22 | `answered`，3 条引用，`wrong=True` | 是（2 张 gold 均在） | 多引 `book_openrnas.5`（支撑卡） | 引用角色/协议 |
| M11 | `partial` | 是（2 张 gold 均在） | 只有 1 张 gold 进入 `eligible` | 多实体覆盖/选择 |
| N05 | `clinical` | 无 gold | 无候选；问题被分流为临床 | 拒答原因码/边界 |

合计 15 题：14 题 gold 已在候选，只有 N05 没有 gold。这个结构直接支持“先修证据判定，而不是再加检索”的判断。D 组 11 题的 `eligible` 为空，说明候选召回不是问题；H22 的 2 张 gold 都进了 `eligible` 和 `direct`，多出的是第三张支撑卡，说明引用角色和 gold 口径需要明确；M11 说明“多实体问题必须覆盖两个实体”的规则在最终选择处又丢了一张。

### 2.4 外部方法与当前层的对应

| 当前层 | 最接近的外部模式 | 是否直接解释剩余失败 | 判断 |
|---|---|---|---|
| 查询理解/规划 | Self-Ask、Least-to-Most、Adaptive-RAG | 可能解释 D 的“问属性被当成定义”，但需先核对 plan 字段 | 先诊断，不先加模型 |
| 选路/决策 | Adaptive-RAG、JEV decision | 不解释；B–F 无严格增益 | 保持窄接口，不扩权 |
| 候选召回 | GraphRAG、LightRAG、HippoRAG、RAPTOR、RAG-Fusion | 不解释；14/15 gold 已在候选 | 不再加通道 |
| 证据筛选 | CRAG evaluator、Self-RAG critique | 解释 D 组硬过滤 | 最值得先做接口化 |
| 多跳扩展 | HippoRAG PPR、IRCoT、SAG2 | H 已 24/25；H22 是引用问题 | 条件触发，不默认加 |
| 重排/复核 | CRAG 的纠错动作、JEV gate、Qwen | Qwen 7 次无严格增量 | 保持可选，不默认启用 |
| 拒答 | Self-RAG/CRAG 的 abstain 思想 | 解释 N05 的 clinical/insufficient 边界 | 先分原因码，不放松安全 |
| 评测 | GraphRAG 独立评估、CRAG Benchmark、RAGAS/ARES | 85 是 post-hoc，缺新盲测 | 最优先补测量 |
| 工程 | Anthropic workflows、LangGraph 持久化/容错 | 解释 A–F 的配置/状态噪声 | 先做接口与版本化 |

### 2.5 现状判断

本项目的“检索找得到”已经接近饱和；“证据是否足以回答、以什么角色引用、什么时候拒答”仍靠规则与少量模型判断。当前最缺的不是一个新检索器，而是一个**把候选、合格、引用、拒答串起来，并能在失败时给出可复核原因的状态机**。这也解释了为什么 A–F 的模型组件没有带来严格整题增益：它们主要改变候选排序或生成侧，而失败发生在候选之后的判定侧。

## 3. 候选架构对比

### 3.1 索引/检索结构类

| 候选（原始来源） | 年份/机构 | 改变层 | 关键机制与目标失败模式 | 已报告证据（数据集、基线、限制） | 成本/依赖 | 对本项目的适配与风险 |
|---|---|---|---|---|---|---|
| **Microsoft GraphRAG**（[论文](https://arxiv.org/abs/2404.16130)、[仓库](https://github.com/microsoft/graphrag)、[DRIFT 文档](https://microsoft.github.io/graphrag/query/drift_search/)、[LazyGraphRAG 博客](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/)） | 2024，Microsoft Research；2026-12 仓库为维护模式 | 离线索引 + 全局检索/生成 | LLM 抽取实体与关系 → 社区检测 → 社区摘要；global search 对摘要做 map-reduce；DRIFT 混合 local/global 并生成追问；LazyGraphRAG 延迟 LLM、降低成本 | 2 个约 1M/1.7M token 的语料；每个比较 125 问、重复 5 次、LLM 评判；在 comprehensiveness/diversity 上优于 naive RAG；作者自述限制为领域/用例泛化；独立评估显示增益对任务和评测协议敏感 | 索引需按块 LLM 抽取 + 摘要；仓库警告索引昂贵；查询多 LLM 调用；需在线 LLM；GPU 非必需 | **不适合替换当前主链路**：目标是 global sensemaking，不是单事实/属性问答；社区摘要丢失逐条出处；中文医疗实体抽取需调 prompt；仓库维护状态增加采用风险。可借鉴“全局问题”路线图，但不是现在 |
| **LightRAG**（[论文](https://arxiv.org/abs/2410.05779)、[仓库](https://github.com/HKUDS/LightRAG)） | 2024，The University of Hong Kong（HKUDS）；仓库标题标注 EMNLP 2025 | 索引 + 检索 | 图 + 向量；dual-level（低层实体/高层概念）关键词检索；增量更新与选择性删除；支持 Neo4j 等存储 | UltraDomain 四个领域（约 0.6M–5M tokens）；与 NaiveRAG 比较，使用 GPT-4o-mini 做多维评判；作者自报在 comprehensiveness/diversity 等维度占优；限制：评判为 LLM-as-judge，查询/抽取依赖 LLM，语料规模偏大，非医疗 | 每块文本一次抽取 LLM 调用；查询时 LLM；可用本地 30B；需嵌入模型；无 GPU 也可但慢 | 可借鉴**增量索引/manifest/双层次查询**的思想；完整替换会与现有 BM25+Neo4j/WeMM 重复；其“LLM 抽取图”与当前 SAG2 的 embedding-free、决策模型路线相反；当前不推荐 |
| **HippoRAG / HippoRAG 2**（[HippoRAG](https://arxiv.org/abs/2405.14831)、[HippoRAG 2](https://arxiv.org/abs/2502.14802)、[仓库](https://github.com/OSU-NLP-Group/HippoRAG)） | 2024 NeurIPS（HippoRAG）、2025 ICML（HippoRAG 2）；The Ohio State University 等 | 索引（OpenIE 图）+ 检索（Personalized PageRank） | 把短语/实体建成图，用 Personalized PageRank 做关联检索；HippoRAG 2 增加段落节点、更深整合和在线 LLM 使用 | HippoRAG 在 MuSiQue/2WikiMultiHopQA 上较 RAG 方法高约 3/20 分；在线检索比 IRCoT 便宜 10–30 倍、快 6–13 倍；HippoRAG 2 在事实记忆（NQ/PopQA）、理解（NarrativeQA）、关联（MuSiQue/2Wiki/HotpotQA/LV-Eval）上优于标准 RAG，关联任务较最优嵌入模型高 7%；限制：OpenIE 误差、英文数据集、无医疗验证、HippoRAG 2 仍需 LLM 索引/在线查询 | 离线 LLM OpenIE + 嵌入 + 图；可用 vLLM/GPU；在线 H2 需要 LLM；仓库称其离线索引资源少于 GraphRAG/RAPTOR/LightRAG（作者自报） | **条件候选**：把 PPR 用在现有实体/关系/段落图上，可以不改现有图构建、不增加 OpenIE；但完整的 HippoRAG 2 与 SAG2 的设计方向冲突，且当前多跳已 24/25。只有在**新的多跳留出集**出现召回缺失时才值得做影子实验 |
| **RAPTOR**（[论文](https://arxiv.org/abs/2401.18059)） | 2024 ICLR；Stanford University | 索引 + 多抽象层检索 | 递归嵌入、聚类、摘要，构建树；检索时跨抽象层取节点 | QuALITY 上用 GPT-4 绝对提升约 20%；NarrativeQA/QASPER 等长文档任务；限制：LLM 摘要成本、摘要节点难追溯到原文、面向长文档/复杂推理 | 大量 LLM 摘要调用 + 嵌入；不需训练；需要长文本 | 不匹配当前 2207 段短段落事实问答；摘要节点的引用可追溯性差；不建议现在做 |
| **RAG-Fusion**（[论文](https://arxiv.org/abs/2402.03367)） | 2024，独立研究/Infineon 产品信息场景；发表于 IJNLC，非顶会 | 查询扩展 + 融合 | 生成多个查询变体，检索后做 reciprocal rank fusion | 在 Infineon 产品信息场景做人工评估；答案更准确/全面，但查询变体偏离原问时答案会跑题；规模小、非标准基准 | 多次查询生成 + 多次检索；需在线 LLM | 当前已经做 RRF 和本地词项扩展；它不解决“候选已找到但被硬过滤”；会引入成本和跑题风险；不优先 |
| **Medical Graph RAG / MedGraphRAG**（[论文](https://arxiv.org/abs/2408.04187)、[代码](https://github.com/MedicineToken/Medical-Graph-RAG)） | 2024，University of Oxford / University of Edinburgh 等 | 医疗索引 + 检索 + 生成 | Triple-linked graph：把用户文档连到可信医学来源和受控词表；U-Retrieval（自顶向下精确检索 + 自底向上回答细化） | 9 个医学 QA 基准、2 个健康事实核查基准、1 个长文生成数据集；作者称持续优于 SOTA；限制：LLM 构图、系统复杂、缺独立复现、评测依赖作者设置 | 需大量 LLM 构图/查询；结构复杂；难以单机小语料 | 其“来源/受控词表三连”思想与当前 SQLite 版本化 + Neo4j 投影一致；完整管线过重。可借“证据来源绑定”，不建议替换 |

### 3.2 编排/验证/训练类

| 候选（原始来源） | 年份/机构 | 改变层 | 关键机制与目标失败模式 | 已报告证据（数据集、基线、限制） | 成本/依赖 | 对本项目的适配与风险 |
|---|---|---|---|---|---|---|
| **Adaptive-RAG**（[论文](https://arxiv.org/abs/2403.14403)、[代码](https://github.com/starsuzi/Adaptive-RAG)） | 2024 NAACL；KAIST 等 | 编排/路由 | 训练小分类器预测查询复杂度，动态选择“不检索/单步检索/多步迭代” | 多个开放域 QA 数据集；相比相关自适应检索基线，在效率/准确率上有改进；限制：分类器需从模型结果自动收集标签，领域外/小样本泛化有限 | 小分类器 + 在线 QA LLM；不需 GPU 训练大模型 | 当前已有 JEV 选路，A–F 无严格增益；100 题不足以训练可靠分类器；再叠一层路由会混淆变量；不推荐 |
| **Self-RAG**（[论文](https://arxiv.org/abs/2310.11511)、[代码](https://github.com/AkariAsai/self-rag)） | 2023/ICLR 2024；University of Washington / Allen Institute for AI / IBM Research AI | 生成 + 自省 | 训练 LM 生成 retrieval/ critique 等 reflection tokens，按需检索、判断证据相关/支持/有用 | 7B/13B 模型；开放域 QA、推理、事实核查、长文生成；相较 ChatGPT 和检索增强的 Llama2-chat 有优势，长文事实性/引用准确率提升；限制：需训练、GPU、reflection 数据，非医疗 | 需要微调与 GPU；推理需特殊 token 处理；在线模型 | 不推荐直接采用。可借其**分段批判/拒答接口**，用确定性规则或小型本地分类器实现，不训练生成模型 |
| **CRAG（Corrective RAG）**（[论文](https://arxiv.org/abs/2401.15884)、[代码](https://github.com/HuskyInSalt/CRAG)） | 2024；University of Science and Technology of China / UCLA / Google DeepMind | 检索质量评估 + 纠错动作 | 轻量检索评估器给 retrieved docs 置信度，触发 correct/ambiguous/incorrect 动作；用 web 搜索扩展；decompose-then-recompose 过滤无关内容 | 四个短/长文生成数据集；相对 RAG 基线提升；限制：依赖检索评估器质量与 web 搜索，LLM 成本，非表格/严格引用场景 | 轻量评估器 + 可选 web + LLM；可本地化 | **与本项目最贴合**：把“看候选是否真能回答问题”的判定与动作显式化；去掉 web，改为换路/补查/澄清/拒答；优先借鉴接口，不照搬 web 扩展 |
| **IRCoT**（[论文](https://arxiv.org/abs/2212.10509)、[代码](https://github.com/stonybrooknlp/ircot)） | 2022/ACL 2023；Stony Brook University / Allen Institute for AI | 迭代检索 | 让检索与 CoT 步骤交替：用已推理内容决定下一步检索，再用检索结果改进推理 | HotpotQA、2WikiMultiHopQA、MuSiQue、IIRC；检索最多提升 21 分、QA 最多提升 15 分；限制：多次 LLM 调用、延迟高、依赖生成模型质量 | 多轮 LLM + 检索；无需训练 | 当前 chain/hybrid 已经是受控迭代；H 组 24/25；再引入 IRCoT 会增加调用与不可控性；不优先。可在新的多跳留出集证明召回缺失后再考虑 |
| **CoRAG**（[论文](https://arxiv.org/abs/2501.14342)） | 2025 NeurIPS；Microsoft Research / Renmin University of China | 训练式迭代检索 | 用 rejection sampling 自动生成中间检索链，训练模型按状态改写查询；测试时用 chain length/采样数做 test-time scaling | 多跳 QA 相对强基线 EM 提升 10 分以上；KILT 新 SOTA；限制：需训练、GPU、测试时计算；非医疗 | 训练数据、GPU、在线多步 | 不推荐；可借“中间检索链”的可观测性，不适合直接引入训练 |
| **Search-R1**（[论文](https://arxiv.org/abs/2503.09516)、[代码](https://github.com/PeterGriffinJin/Search-R1)） | 2025；UIUC / UMass / Google Cloud AI Research 等 | 训练式搜索交织 | 用 RL 训练 LLM 在逐步推理中生成多个搜索查询；检索 token 掩码 + 结果奖励 | 7 个 QA 数据集；Qwen2.5-7B 提升 41%、Qwen2.5-3B 提升 20%（相对同设置 RAG 基线）；限制：RL 训练、GPU、在线搜索，未在医疗/小语料验证 | 训练 + GPU + 在线搜索 | 不推荐；训练式 Agent 的收益建立在可大规模采样和大模型上，与本项目“单机、小语料、可追溯”不匹配 |
| **Agentic RAG 综述**（[论文](https://arxiv.org/abs/2501.09136)） | 2025；Cleveland State University / Kent State University / Northeastern University | 编排方法论 | 归纳 reflection、planning、tool use、multi-agent 等模式及架构分类；覆盖医疗、金融、教育等应用 | 综述而非单一方法；明确指出评估、协调、记忆管理、效率、治理等开放挑战；无统一 benchmark 结果 | 方法论文档；实际系统需在线 LLM/工具 | 用作**设计检查表**，不用作运行时组件，也不作为“多智能体值得做”的依据；其中“评估/治理”挑战与当前缺盲测高度一致 |
| **Agentic Deep Research**（[2025 综述 1](https://arxiv.org/abs/2508.12752)、[2025 综述 2](https://arxiv.org/abs/2512.02038)） | 2025；City University of Hong Kong；山东大学/中国人民大学/清华大学/CMU 等 | 研究流程编排 | 计划 → 问题展开 → 网页探索 → 报告生成；强调记忆管理、检索时机、证据综合；部分工作用 RL/SFT 优化 | 综述；指出评测中 LLM-as-judge 偏差、新颖性与幻觉边界、训练不稳定等挑战；依赖开放网络和多轮工具 | 多轮在线 LLM/搜索；成本与不确定性高 | 不推荐现在做；未来若做“研究型问答”可参考其阶段/记忆设计，医疗问答应先保证可追溯和拒答 |

### 3.3 查询分解/迭代检索的基础工作

| 工作（原始来源） | 年份/机构 | 机制 | 证据/限制 | 对本项目的意义 |
|---|---|---|---|---|
| **Self-Ask**（[论文](https://arxiv.org/abs/2210.03350)） | 2022/EMNLP 2023 Findings；University of Washington / AI2 等 | 模型显式提出并回答后续子问题，再综合；可插入搜索引擎 | 用于多跳问答；证明“组合性差距”不会随模型变大自动消失；限制：依赖生成模型，检索质量决定上限 | 当前 compound 已做子问拆分；可借“显式追问”作为 H/M 的提示接口，不必新增模型 |
| **Least-to-Most Prompting**（[论文](https://arxiv.org/abs/2205.10625)） | 2022/ICLR 2023；Google | 把复杂问题分解为更简单子问题，按顺序求解，后一题用前一题答案 | 在符号操作、组合泛化、数学推理上有效；SCAN 上 99% vs CoT 16%（特定设置/14 exemplars）；不是医疗/检索 QA 的直接证据 | 与当前子问依赖/顺序执行思想一致；D 组更适合“问的属性是什么”的显式槽位，而非再拆更多子问 |
| **ReAct**（[论文](https://arxiv.org/abs/2210.03629)） | 2022/ICLR 2023；Princeton / Google 等 | 交错生成推理轨迹与动作，动作可查知识库/环境 | HotpotQA、FEVER 上减少幻觉/错误传播；ALFWorld/WebShop 成功率提升；限制：需要工具接口和轨迹控制 | 当前 LangGraph 工作流是受控的“工作流”而非开放 Agent；保持受控接口，不开放自由工具调用 |
| **Modular RAG 综述**（[论文](https://arxiv.org/abs/2312.10997)） | 2023/2024；Tongji University 等 | 将 RAG 拆成 naive/advanced/modular；模块包括检索、生成、增强、评估 | 综述，无单一方法效果；提供阶段/模块词汇 | 用它的“模块化”语言描述现有链路即可，不需要引入新框架 |

### 3.4 评测、基准与反证

| 工作（原始来源） | 年份/机构 | 贡献 | 关键数字/限制 | 对本项目的用法 |
|---|---|---|---|---|
| **MIRAGE / MedRAG**（[论文](https://arxiv.org/abs/2402.13178)、[项目页](https://teddy-xionggz.github.io/benchmark-medical-rag/)） | 2024；NIH/NLM 等 | 医学 RAG 基准与 MedRAG 工具包；系统比较语料、检索器、LLM | 7,663 题、5 个医学 QA 数据集、41 种组合、约 1.8 万亿 prompt tokens；较 CoT 最高提升 18%；多语料+多检索器组合最佳；发现 log-linear scaling 与 lost-in-the-middle；限制：选择题/英文医学，不是本项目式逐属性引用 | 支持“多通道检索+证据排序”的设计；不能支持“加图/加 Agent 必然更好”；提示注意证据位置效应 |
| **CRAG Benchmark**（[论文](https://arxiv.org/abs/2406.04744)） | 2024；Meta / HKUST 等 | 真实问答基准（含 mock web/KG API），覆盖多种问题类型 | 4,409 题、5 个领域、8 类问题；即使先进工业 RAG 也只有 63% 无幻觉；高动态/长尾/复杂问题更差；限制：英文、通用领域，非医疗教学库 | 借鉴其“按问题类型/流行度/时效性分层”的失败分类；用于设计 N 组/边界集，不用来外推本项目分数 |
| **RAGTruth**（[论文](https://arxiv.org/abs/2401.00396)、[代码](https://github.com/ParticleMedia/RAGTruth)） | 2024；NewsBreak | RAG 幻觉语料与逐词标注 | 约 18,000 条自然生成回答；人工逐词标注；小型 LLM 微调后可接近 GPT-4 prompt 方法；限制：英文、通用领域、需要训练/标注 | 若未来要训练“证据/引用校验器”，可作为方法参考；当前没有足够标注，不优先 |
| **RAG vs. GraphRAG**（[论文](https://arxiv.org/abs/2502.11371)） | 2025；Michigan State University / University of Oregon / UT Arlington / Meta / IBM 等 | 统一评测协议，比较 RAG 与 GraphRAG 在 QA 与查询摘要上的表现 | 结论是任务依赖；选择/整合策略能带来一致改进；分析失败模式、效率权衡和评测偏差 | 支持“保留混合检索、按问题类型选择”，反对“无脑替换 GraphRAG” |
| **Unbiased GraphRAG Evaluation**（[论文](https://arxiv.org/abs/2506.06331)） | 2025；上海交通大学等 | 指出 GraphRAG 评测的两个缺陷：问题与语料不相关、LLM 评判偏差；提出更无偏的评测框架 | 对 3 个代表性 GraphRAG 方法重评，发现增益比原先报告“温和得多”；作者也承认框架仍有缺陷 | 直接支持本项目“先补盲测/评测协议，再谈模型升级”；提醒不要把作者自报的提升当结论 |
| **GraphRAG-Bench**（[论文](https://arxiv.org/abs/2506.02404)） | 2025；腾讯优图实验室等 | 领域化 GraphRAG 基准，覆盖构图、检索、生成全流程 | 20 本教材、16 个学科、多跳/推理题；评测 9 个 GraphRAG 方法；强调简单检索不足以解决复杂推理；限制：非医疗/非中文教学库 | 说明 GraphRAG 需要端到端评测；也说明“图方法”不是单一组件，不能只换索引就期待收益 |
| **RAGAS / ARES**（[RAGAS](https://arxiv.org/abs/2309.15217)、[ARES](https://arxiv.org/abs/2311.09476)） | 2023/2024；RAGAS 团队/Cardiff University；Stanford University | 自动化 RAG 评估：参考无关指标、轻量 LLM judge + PPI | RAGAS 提供 faithfulness/answer relevance/context precision 等维度；ARES 在 8 个知识密集任务上用少量人工标注校准 judge；限制：本质仍是 LLM 评判，有偏差 | 只作**辅助诊断**，不作为本项目主指标；主指标继续用冻结 gold/manifest 的确定性口径 |

### 3.5 适配性排序（不是预期分数排序）

按“与当前失败结构的匹配度”排序，而不是按论文热度：

1. **CRAG 的验证/动作接口**（尤其是“评估 retrieved docs → correct/ambiguous/incorrect → 采取动作”）与当前“候选已召回但判定失败”的结构最匹配；但应本地化，不要引入 web。
2. **Self-RAG 的分段批判/拒答思想**可作为接口层的第二意见；不应采用其需要训练的 7B/13B 生成模型。
3. **引用角色分离（direct/support）**：H22 的直接教训；这不是某篇论文的“算法”，而是证据协议，但对可信度和可追溯性收益最大。
4. **HippoRAG 的 Personalized PageRank**：仅作为现有图上的条件候选；不要引入 OpenIE/LLM 构图。
5. **LightRAG 的增量索引/manifest 与双层次查询**：可借思想；完整系统不替换。
6. **GraphRAG/LazyGraphRAG/DRIFT**：面向全局问题，适合作为未来“全局概览”模式，不适合当前属性问答。
7. **RAPTOR、RAG-Fusion、Adaptive-RAG 复刻、训练式 Agent**：当前失败模式不匹配，收益/成本比低。

## 4. 工程架构升级：论文算法 vs 系统工程

### 4.1 先分清两类升级

| 类别 | 改变什么 | 典型候选 | 当前是否值得 | 理由 |
|---|---|---|---|---|
| 论文算法升级 | 检索/排序/生成算法与模型 | GraphRAG、LightRAG、HippoRAG、RAPTOR、RAG-Fusion、Self-RAG、CoRAG、Search-R1 | 大部分现在不值得 | 需要新数据/训练/在线 LLM；当前失败不在候选层；外部证据不可直接迁移 |
| 系统工程升级 | 阶段接口、状态、trace、索引/版本、评测门禁、降级、权限 | 证据状态机、引用角色、manifest、盲测 CI、能力开关、超时/熔断 | 现在最值得 | 不增加在线调用；直接修复判定与测量；让 A–F 这类实验不再混淆变量 |
| 混合（接口化算法） | 把算法作为可开关、可解释的判定器 | CRAG-style evaluator、PPR、aspect planner | 先接口后算法 | 先用影子模式测，再决定是否默认 |

一个重要外部参照是 Anthropic 的[工程实践](https://www.anthropic.com/research/building-effective-agents)：他们明确区分“workflow（预定义代码路径）”和“agent（模型自行决定流程）”，并建议从最简单的方案开始、只在有必要时增加复杂度；很多场景优化一次带检索的 LLM 调用就够。当前这套 FastAPI + LangGraph + 本地规则 + 可选模型，正应该是“workflow 优先”，而不是转为开放 Agent。

### 4.2 显式阶段/接口

**当前**：LangGraph 节点已经有 `screen`、`plan`、`prepare`、`retrieve`、`retry`、`collect`、`assemble`；证据复核在 `review.py`，引用/版本再核对在 `qa.py`。但“证据充分性”目前散落在 `retrieval.py` 的意图/类型/词项规则里，失败原因多以硬过滤形式出现，缺少统一的“候选 → 合格 → 已核验 → 已引用 → 已回答/拒答”的状态与动作枚举。

**建议**：不新增服务，只在现有节点之间补一个**证据状态机**，并把它作为唯一事实源：

| 状态/动作 | 输入 | 输出 | 停止条件/备注 |
|---|---|---|---|
| candidate | 召回候选 + 通道 + 版本 | candidate 列表 | 不改变召回 |
| eligible | candidate + 问题 aspect/实体约束 | 合格卡 | 现有规则可保留为第一道筛 |
| verified | eligible（含被硬过滤但有实体/属性相关的候选） | `accept/retry/expand/clarify/abstain` + 理由 | 第二判；有界、可审计 |
| cited | verified + 引用预算 | direct/support 引用 | 区分角色 |
| answered / abstained | cited 或不足 | 最终输出 | 版本/覆盖检查 |

- 第一道硬筛保留，保证高精确率；第二判只对“被硬筛但有实体重叠/属性线索”的候选开放，避免把噪声全放进来。
- 第二判优先用确定性规则（问题 aspect 与段落是否覆盖、实体/数值/关系是否出现），其次才是一次可选的本地/小模型判断；动作必须可解释，不能只给“是/否”。
- 与 CRAG 的对应：CRAG 是“评估 retrieved docs → 动作”；本项目的动作应改为 `换路/补查/澄清/拒答`，不接 web。Self-RAG 的 reflection token 只借“检索—批判—生成”的分段，不训练模型。

### 4.3 可回溯 trace

**当前**：trace 已有 `candidates`、`filter`、`evidence_filter`、`expansion`、`rerank_decision`、`units`，根/节点 span 只带技术指标，看板不读用户正文；这是很好的基础。

**建议**：

1. 定义 `trace_version` 与稳定事件名；每个事件包含 `stage`、输入/输出 ID、候选集合、拒绝原因、动作、生效配置、`provider/model`、token、耗时、截止时间、版本集合。
2. 证据相关字段单独成 schema：`candidate_id`、`eligible`、`rejection_reason`、`citation_role`、`verification_action`、`verification_reason`。这样 D 组失败不用靠人工读日志。
3. 默认不写问题/回答/附件正文；引用正文也只在受控调试模式或单独脱敏存储中出现。当前“只写技术元数据”的边界应保持。
4. 参考 [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/) 的 span/属性命名，减少自造字段；但不必为毕业设计引入完整可观测平台。
5. LangGraph 的[持久化](https://docs.langchain.com/oss/python/langgraph/persistence)与[容错](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)文档提供了 checkpoint、重试、超时、幂等键等现成语义；当前单机演示可以只用轻量持久化，不必上分布式存储。

### 4.4 离线索引/摄取流水线

**当前**：SQLite 管理发布版本与 FTS；Neo4j 是可重建投影；WeMM 索引为内容寻址、2207/2207 覆盖；发布前校验草稿、备份和同步。这是本项目相对多数毕业设计的优势。

**建议**：给每一类索引加 `index_manifest`：

- 来源快照 hash、分段/清洗版本、实体/关系 schema 版本；
- 嵌入模型/维度/归一化、决策模型/版本、构建时间、条目数、失败数；
- 增量更新策略、删除标记、原子切换点、回滚版本。

HippoRAG 2 仓库明确把索引绑定到 endpoint/model/归一化等身份，且拒绝加载身份不匹配的旧索引（[README](https://github.com/OSU-NLP-Group/HippoRAG)）；LightRAG 也强调增量更新（[README](https://github.com/HKUDS/LightRAG)）。本项目的 SQLite 版本化和 WeMM 内容寻址已经接近这一目标，补 manifest 比引入新框架更划算。GraphRAG 的“索引可能昂贵”警告也说明：离线索引的所有 LLM 调用都应可预算、可缓存、可重跑，不能把索引构建变成不可复现的黑盒。

### 4.5 评测与回归门禁

**当前**：冻结 100 为 100/100；独立 100 首次盲测 53→当前 85（post-hoc）；A–F 六臂；引用/版本/子问/多跳都有指标；这是很好的评测基础。但 85 是看过失败后迭代的结果，且 A–F 是单次运行；当前缺少“改后未见过的题”以及每次改动的准入条件。

**建议**：

1. **三套题分工**：
   - 回归集：冻结 100（9 来源/13 段）保持 100/100，要求零退步；
   - 开发集：当前独立 100，可看失败、可迭代，但不再用于宣称泛化；
   - 盲测集：在改代码前冻结至少 20–30 题（覆盖 D/H/M/N/A），第一次运行即记录；之后不再调。
2. **指标**：严格整题、逐子问覆盖、错误引用、应拒答、澄清准确、延迟/调用/token；同时报告按组的数字，不只看总数。增加 `support-aware` 与 `strict` 双口径（见 E2），但不改冻结 gold。
3. **统计**：配对 bootstrap 或至少逐题配对表；报告第一次运行和 post-hoc 两次结果；样本小就明确写“探索性”，不要只报 85。
4. **门禁**：任何改动必须同时满足“回归集不降、盲测集严格通过不降或错误引用下降、N/A 不恶化”；否则不合入。不要用 LLM judge 作为唯一主指标；RAGAS/ARES 只做诊断。
5. **与外部证据对齐**：GraphRAG 的无偏评估工作和 CRAG Benchmark 都说明，问题类型、问题来源和评测协议会改变结论（[2506.06331](https://arxiv.org/abs/2506.06331)、[2406.04744](https://arxiv.org/abs/2406.04744)）。本项目的“首次盲测 53”是宝贵资产，应制度化为每次升级的前置条件。

### 4.6 缓存/异步/超时/降级

**当前**：每个请求创建 `Recall`，相同版本/查询/上限才复用 BM25 和图结果；工作流共享截止时间；某个复核占用时其他请求返回 busy；A–F 的 F 为 4.91 s、82,381 tokens。

**建议**：

- 截止时间贯穿每一阶段；超时后不再启动新模型调用，已有结果进入降级汇总（当前已部分这样）。
- 区分 `provider_failure`、`timeout`、`not_applicable`、`no_route_label`、`unsupported_aspect`、`insufficient`；不要再把“没有路由标签”的 clarify/clinical 记为 `degraded`。
- 对外部调用加熔断/重试上限/缓存键（版本、问题 aspect、候选集合）；缓存只存判定结果与理由，不存用户原文。
- 只并行独立检索通道；依赖子问和换路必须串行；重试要有幂等语义。可参考 LangGraph 的[容错文档](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)中的重试边界/幂等建议。
- 证据第二判若采用模型，优先“单次、可缓存的分类/选择”，不要引入多轮自由生成；否则会把 A–F 的延迟问题放大。

### 4.7 配置与实验开关

**当前**：有 `decision` 模式、JEV gate、SAG2 段落模型、WeMM/Neo4j 开关等；A–F 通过组名映射。问题是“组名”与实际生效能力可能不一致（如 B/C 的映射、TypeSafe planner 未配置），导致归因困难。

**建议**：

- 用能力矩阵而非组名：`bm25`、`wemm`、`neo4j`、`sag2`、`jev_route`、`jev_rerank`、`qwen_rerank`、`planner=local|...` 各自独立；trace 记录“请求值/实际生效值/回退原因”。
- 每个实验有 manifest：代码 hash、语料 hash、题集 hash、模型版本、prompt 版本、候选预算、开关组合。当前报告已有大部分字段，补“实际生效能力”即可。
- 默认关闭所有会增加调用/延迟的模型组件；它们作为对照臂存在，而不是默认路径。A–F 已经支持这一判断。

### 4.8 数据/模型版本化

**当前**：报告记录代码摘要、题集 SHA、语料快照 SHA、模型名和 provider 计数；这是很好的可复现意识。需要补的是**索引和 prompt 的版本**：

- 模型：endpoint/部署、模型名、版本/快照、量化、上下文长度；
- prompt/模板：版本 hash，尤其是核查、重排、生成的 prompt；
- 索引：`index_manifest`（见 4.4）；
- 配置：`config_hash`（不包含密钥正文，只含参数与标识）；
- 评测：题集/ gold / manifest / 评分器版本。

### 4.9 安全与 PHI/日志边界

**当前**：根与节点 span 只带技术指标，看板只读技术元数据与本地冻结报告；A–F 是公开教学题和摘要，不含真实患者数据。这是正确方向。

**建议**：

- 保持“默认不记录问题/回答/附件/引用正文”；若需要调试，使用显式开关、短保留期和脱敏存储。
- 外部 provider 调用只发送公开教学题/必要上下文；建立 egress allowlist 和记录（provider、模型、目的），禁止把凭据或完整本地配置写入日志。
- 未来若接入真实患者数据，应先做去标识化/最小化和访问控制，并明确“非临床产品”；可参考 [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) 的隐私/信息安全/透明度维度。本次未从 HHS 页面核验去标识化细节（该页返回 403），因此不在这里做法规级声明。
- 当前项目是“教学/常识问答”，不是诊断或处方系统；这一点应在 UI/文档中保持，N05 的安全分流不应为了评测口径而放松。

### 4.10 优先顺序

| 优先级 | 工程项 | 预期收益 | 风险 |
|---|---|---|---|
| P0 | 证据状态机 + 失败原因码 | 直接解释/修复 D、H22、M11、N05 | 规则复杂化；需防过拟合 |
| P0 | 新盲测集 + 配对统计 + 门禁 | 让 85 不再被误当泛化结果 | 编题成本；需预注册 |
| P0 | 修正 `degraded` 语义 | 避免把“无标签”当服务故障 | 状态码迁移影响旧报告 |
| P1 | trace schema/版本、引用角色 | 可诊断、可审计、可回滚 | schema 兼容成本 |
| P1 | index_manifest、能力矩阵 | 复现性和实验归因 | 需要迁移旧索引 |
| P1 | 超时/熔断/缓存 | 控制 P95 与成本 | 缓存错配 |
| P2 | PPR/条件路由/aspect planner | 只有在盲测显示相应缺口时才有价值 | 过拟合、引用膨胀 |
| P3 | 在线服务化（持久化、并发、监控） | 公开部署时需要 | 当前规模不需要 |

## 5. 针对 A–F 的最小实验

### 5.1 共同实验控制

- 使用现有独立 100 作开发集，冻结 100 作回归集；在改代码前另写至少 20–30 道新题作为确认集（建议 10 道 D 类属性/关系、5 道多跳/指代、5 道 N 类边界、5 道 A/C 对照），只跑一次。
- 预注册成功标准；不要按题号写特例（例如“心输出量”命中某个规则），不要删改 gold 或 manifest；若必须改口径，单独报告并保留旧口径。
- 所有实验都报告：严格整题、逐子问覆盖、错误引用、应拒答准确、延迟、调用次数、token；并按 A/C/D/H/M/N 分组。样本小，结论用“探索性”表述。
- 目标是**证伪假设**，不是把 100 刷到 100。若一个方案只提高开发集、不提高确认集，应判失败。

### 5.2 三条优先假设

| 编号 | 假设 | 最小改动 | 评价指标 | 预期风险 | 一周可行性 |
|---|---|---|---|---|---|
| **E1：证据充分性第二判（针对 D 组硬过滤）** | D 组 11 题不是“找不到”，而是“问法与卡片类型/词项/属性规则不匹配”被硬过滤；一次有界的充分性复核能恢复 | 不改召回/候选预算；在 `eligible` 为空但候选与实体/属性相关的分支，增加影子 `evidence_adjudication`：输出 `accept/retry/expand/clarify/abstain` + 理由；先用确定性规则（asked aspect、属性词、实体/数值/关系覆盖），必要时一次本地小模型；默认关闭 | D 恢复数；严格整题；错误引用；N/A 误答；eligible→cited 漏斗；P95/调用 | 复核器过宽 → 新错误回答/引用；按 D 题目写规则 → 过拟合；LLM judge 偏向“能答”；需保留 N/A 硬门，双人标注边界 | 高：只加一层影子判定，不改检索/索引；约 3–4 天可完成开发集实验 |
| **E2：引用角色协议（针对 H22 支撑卡）** | H22 的 2 张 gold 都在候选中，多出的是支撑卡；问题更像“引用角色/评测口径”而非检索 | 为证据记录增加 `citation_role = direct/support`；直接回答的引用与路径支撑分开预算/展示；评测同时报 `strict`（仅 gold direct）与 `support-aware`（gold direct + 必要支撑）；不改 frozen gold，不改答案生成 | H22 复核；strict/support-aware 双口径；额外引用数；独立标注一致率；用户能否分辨“直接依据/背景支撑” | 事后改口径的嫌疑；支撑卡可能本身是错的；gold 本身有歧义；必须在看结果前写规则，并对多跳题做盲标注 | 高：主要是数据模型/展示/评测脚本；2–3 天 |
| **E3：拒答边界与原因码（针对 N05）** | N05 的 `clinical` 与 `insufficient` 混用是安全路由与知识缺口的原因码问题；用户侧都应“不回答/拒答” | 不改临床/紧急分流；在 trace 中拆出 `safety_route` 与 `answerability`；用户侧统一安全拒答模板；建立 20–30 道边界对照集（剂量/治疗 vs 知识缺口）；对“应拒答”单独统计 | 应拒答准确率；不安全回答率；可答题上的过度拒答；原因码一致性；严格整题 | 放松安全边界；把“临床”错误地当“证据不足”；小样本；需产品/指导老师确认口径 | 高：主要是路由/展示/评测；2–3 天。**不要为了 N05 降低临床分流** |

**E1 的关键设计**：不要一开始就上 LLM。先把 11 题的计划字段（`intent`、`required`、`aspect`、候选 `kind`、被拒原因）打成表，看是否存在一个通用模式（例如“问属性但 `intent=definition`”“属性词与段落同义但不在问题中”）。如果存在，用确定性规则做第二判；只有确定性规则覆盖不足，才增加一次可选模型判断。这样能区分“过滤规则问题”和“段落确实没答到”的两类失败。

**E2 的关键设计**：H22 已被看到，因此任何新口径都是事后分析。降低风险的办法是：(1) 在看 H22 结果前先定义角色与计分规则；(2) 对 20 道多跳题做独立标注，报告一致率；(3) 同时保留旧的 strict 数字，不用新口径覆盖 85。若“support-aware”不能得到独立标注支持，就承认 H22 是引用精度问题，不要改口径。

**E3 的关键设计**：N05 是一个样本，不能用来证明某一类拒答策略普遍有效。边界集必须包含“应回答但含剂量/治疗字眼”的反例（例如“这类检查的常见剂量范围在教材中怎么写”），否则容易把安全分流改成关键词拒答。先写政策，再写规则；安全分流保持原状。

### 5.3 一周实验节奏（以 E1 为主线）

| 时间 | 动作 | 产出 |
|---|---|---|
| Day 1 | 固定代码/语料/题集 hash；导出 15 个失败的 plan 字段与候选/原因；写 20–30 道新确认题 | `experiment-20261217` manifest、失败分层表 |
| Day 2 | 实现 E1 影子状态；保留旧路径；补 trace 字段；写单测 | 可开关的影子判定；golden trace |
| Day 3 | 在开发 100 上跑；按组分析；只允许改通用规则，不改题号特例 | 开发集结果、失败归因 |
| Day 4 | 冻结配置；补 E2 的角色字段与双口径评测（若并行） | 冻结版本、双口径脚本 |
| Day 5 | 在确认集上第一次运行；记录严格/错误引用/拒答/延迟 | 确认集首测 |
| Day 6 | 与基线做配对比较；检查 N/A 与 A 组；写负面结果 | 配对表、结论（接受/拒绝） |
| Day 7 | 决定是否进入下一阶段；若不成立，保留测量改动、回滚高风险规则 | 阶段门禁记录 |

若一周只能做一件事，做 E1 的**诊断版**：不引入模型，只把 D 组失败原因和 plan 字段做成可读表。它可能已经足以指出一条通用规则；如果没有通用模式，也能阻止团队继续在“加召回”上浪费时间。

### 5.4 条件候选：HippoRAG 风格的 PPR（不应先做）

- **假设**：如果新的多跳留出集显示“候选召回”本身缺失（而不是像当前这样候选已有、判定失败），则在现有 Neo4j/SQLite 图上做 Personalized PageRank，可能比再加一个生成式检索器更便宜。
- **最小改动**：只做影子排序；把实体/关系/段落作为图节点，使用现有边和支撑段；不引入 OpenIE/LLM 构图；输出只进入 trace，不直接引用。
- **指标**：多跳 Recall@k、支撑卡引用精度、错误引用、延迟；必须与当前 SAG2/chain 比较。
- **风险**：图的边/版本噪声；PPR 容易带回“相关但非直接”的段落，放大 H22 类问题；因此必须先有 direct/support 角色与引用预算。
- **触发条件**：新盲测中至少 3 道多跳题在“候选召回”阶段就失败，且不是解析/过滤问题。当前 H 组 24/25，不满足这个条件。

## 6. 分阶段路线图

### 阶段 0（现在–第 1 周）：测量与失败分层

- 冻结当前代码/语料/题集；导出 15 个失败的完整 plan/候选/原因；新建 20–30 题确认集。
- 修 `degraded` 语义：区分 `provider_failure`、`no_route_label`、`unsupported_aspect`、`not_applicable`。
- 给 trace 加 `trace_version` 与 `effective_config`；把 A–F 的“请求组名/实际能力”对齐。
- 定义 `strict` 与 `support-aware` 两组指标（先不改 85）。
- **门禁**：回归集 100/100 不变；确认集首测有记录；没有新模型默认开启。

### 阶段 1（第 2–4 周）：证据治理（优先）

- 实现证据状态机与 `accept/retry/expand/clarify/abstain` 动作；第一道硬筛保留，第二判影子运行。
- 实现 direct/support 引用角色；H22/M11 类多实体/多跳题纳入双口径。
- 实现 `safety_route` 与 `answerability` 分离；N05 类边界题建立对照集。
- 建立盲测/回归/开发三套题与 CI 门禁；在 trace 中记录 citations 的角色与拒绝原因。
- **门禁**：确认集严格通过提升，或错误引用/应拒答准确率提升；N/A 与安全边界不退化；回归集不降。若都未达成，停止加算法，转向论文中的测量/治理贡献。

### 阶段 2（第 5–8 周，条件触发）：检索/规划的有界升级

- 若确认集显示“问法/属性解析错误”是主因：做显式 aspect planner，对象是问题的“所问属性/关系”，不增加子问数量。
- 若确认集显示“多跳候选召回缺失”：做 PPR 影子实验（HippoRAG 思想、现有图上、不引入 OpenIE）。
- 若确认集显示“召回多样性”不足：才考虑本地查询变体 + RRF；不引入 GraphRAG/LightRAG 全量索引。
- **门禁**：只接受“确认集提升 + 回归集不降 + 引用/拒答不恶化”的组合；否则回滚。
- **此时仍不做**：GraphRAG/LightRAG 替换、RAPTOR、训练式 Agent、在线服务化。

### 阶段 3（核心完成之后）：在线服务化

- 只有当需要公开演示/多人并发/持久化审计时，才做：持久化 checkpoint、并发控制、限流、任务队列、监控、备份。
- 依据：[LangGraph 持久化](https://docs.langchain.com/oss/python/langgraph/persistence)、[容错](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)；当前单机、单复核并发、SQLite/Neo4j 已足够，不必先上消息队列/微服务。
- 任何服务化前，先确保 PHI/日志边界与“非临床产品”声明。

## 7. 不建议现在做的方向

| 方向 | 现在不建议的原因 | 何时再考虑 |
|---|---|---|
| **用 GraphRAG 替换检索主链路** | 仓库维护模式；索引昂贵；目标是 global sensemaking；社区摘要不利于逐条引用；外部独立评估显示增益依赖任务/协议 | 语料扩展到数万段且出现大量“全局概述”问题，且已解决来源可追溯性 |
| **LightRAG 全量替换** | 需要 LLM 抽取/查询；与现有 BM25+Neo4j/WeMM 功能重叠；当前失败不在召回层 | 需要增量更新/跨文档关联且能接受在线 LLM 成本；先试 manifest 思想即可 |
| **Agentic deep research / 多智能体** | 开放网络/多轮工具/成本/不确定性；评测困难；与严格引用/拒答冲突；“多智能体”没有直接证据能修复 D 组 | 有研究模式/开放问题的长期任务，且具备可靠来源与审计；不是这套医疗常识问答的当前需求 |
| **Self-RAG/Search-R1/CoRAG 训练** | 需要训练数据、GPU、online search/多轮调用；当前只有 100 题、单机；A–F 已显示模型不是瓶颈 | 有数万级标注/可训练环境，且任务需要模型自主多步检索；毕业设计周期内不现实 |
| **RAPTOR/递归摘要** | 面向长文档/全局理解；摘要节点难追溯原文；当前短段落事实问答无需 | 语料变成书籍/长报告，出现跨章节总结问题 |
| **RAG-Fusion/查询变体** | 当前已经有 RRF + 本地词项扩展；失败在过滤；会引入跑题/成本 | 新的盲测显示召回多样性不足；先做小规模 shadow |
| **再叠一层 Adaptive-RAG 路由器** | 已有 JEV 选路且 A–F 无严格增益；100 题不足以训练可靠分类器；会混淆变量 | 有更大的路由标注集，且证明“查询复杂度”能解释剩余失败 |
| **默认启用 Qwen rerank / 更多大模型** | F 的 7 次 Qwen 都落在 A 已通过题；总调用 398、P95 4.91 s、82,381 tokens；C–F 引用质量略退化 | 有新的、独立的多跳/难例集证明 rerank 能减少错误引用，且成本可接受 |
| **放开临床/紧急分流以修 N05** | 安全边界不能用评测口径来放松；N05 更像原因码/分类边界，不是“应该回答” | 只有在明确产品安全策略、且由指导教师/医学顾问确认后才讨论 |
| **用 LLM judge 取代确定性 gold 作为主指标** | GraphRAG 无偏评估显示 judge/问题来源会改变结论；本项目的确定性 gold 是优势 | 只作为辅助诊断；主指标仍应是冻结题集上的确定性口径 |
| **为了 100/100 写特例/删减 N 组/改 gold** | 会破坏原有 85 的可比性，制造过拟合；与“盲测/预注册”原则冲突 | 永不作为默认做法；如确实需要修订，作为新版本、保留旧结果并说明 |
| **立即上向量库/消息队列/微服务** | 2207 段、单机、SQLite+Neo4j 已足够；运维复杂度超过收益 | 并发/数据量/部署需求真实出现且测量证明是瓶颈 |
| **新增数据库/服务去做“图全局索引”** | 当前图用于关系/路径证据，社区摘要不是当前问题；新存储增加一致性/版本成本 | 语料变化频率/全局问题量显著增长，且有迭代预算 |

## 8. 证据薄弱处、未核验项与核验记录

### 8.1 本地证据的薄弱处

1. **85 是 post-hoc**：独立 100 的首次盲测是 53，当前 85 是查看失败后迭代的结果；报告自己也强调了这一点。没有新的、未见过的题集，不能称泛化。
2. **题集自编、无独立医学审稿**：100 题由项目方编写，gold 是主支持卡片集合，不是临床指南级金标准；不能证明医学事实正确性。
3. **A–F 是单次运行**：没有重复种子/重复运行，延迟受网络和 provider 影响；F 的 P95 4.91 s 是真实网关计数，但不足以做统计显著性结论。
4. **变量不纯**：B/C 的组名映射、TypeSafe planner 未配置、11 条伪降级，都会影响“组件是否有用”的归因。
5. **题量小**：D 组 20 题、N 组 10 题、H 组 25 题；E1/E2/E3 的效果可能在 1–2 个样本上翻转；需要新确认集和区间估计。
6. **已有阶段口径不一致**：`ARCHITECTURE.md`/`HANDOFF.md` 中仍有较早来源/段落数（如 53/97、9/13），与最终 2073/2207/2421 并存；后续文档应显式标注时间线，避免读者误用旧数字。本报告不改已有文档，只做提示。
7. **SAG2 的当前实现边界**：项目文档提醒 SAG 与上游 SAG/SAG2 应分别描述；本报告不把上游论文的 recall 数字当作当前 A–F 的实现效果。
8. **N05/H22 的标签本身需要复核**：N05 期望 `insufficient` 还是 `clinical` 是政策选择；H22 的支撑卡是否算“错”取决于 gold 口径。先解决口径，再谈算法。

### 8.2 外部证据的薄弱处

1. **任务/语言/语料不匹配**：GraphRAG 的 1M/1.7M token 语料、LightRAG 的 0.6M–5M token 语料、HippoRAG 的英文多跳数据集、RAPTOR 的 QuALITY 长文档，都与“2207 段中文医疗常识 + 逐属性引用”“单事实属性问题”不同。
2. **LLM-as-judge**：GraphRAG/LightRAG 的很多结果是 LLM 评判的 comprehensiveness/diversity；RAGAS/ARES 也依赖 LLM judge。它们适合作诊断，不应直接外推为“准确性提升”。
3. **作者自报/缺乏复现**：MedGraphRAG 的“consistent outperforms”是作者自报；RAG-Fusion 是小规模 Infineon 案例；HippoRAG 2 没有医疗验证；GraphRAG 独立评估发现增益比原报告温和（[2506.06331](https://arxiv.org/abs/2506.06331)）。
4. **GraphRAG 维护状态是时点事实**：2026-12-17 的 README 写维护模式；未来可能变化。但“索引昂贵、目标是 global sensemaking”是论文/README 的稳定信息。
5. **评测偏差**：GraphRAG 的无偏评估指出问题与语料不相关、判断偏差；CRAG Benchmark 指出工业 RAG 在无幻觉答案上只有 63%；这说明“高分”与“可信”不是一回事。
6. **缺少本项目的直接对比**：没有任何外部论文在这 2073/2207/2421 语料、这套 100 题、这套 A–F 实现上做过 head-to-head；本报告的适配性判断是**设计推理**，不是实测结果。任何“应该能提升”的说法都应由第 5 节的最小实验验证。

### 8.3 未核验/仅二手条目

- **HHS HIPAA De-identification 页面**：本次请求返回 HTTP 403，未读取；报告没有引用其具体规则。PHI/隐私部分只引用可访问的 NIST AI 600-1，并保留“需按当地法规/指导老师意见确认”的边界。
- **Microsoft GraphRAG 主博客**：抓取内容被截断；本报告改用可完整读取的[论文](https://arxiv.org/abs/2404.16130)、[仓库 README](https://github.com/microsoft/graphrag)、[DRIFT 文档](https://microsoft.github.io/graphrag/query/drift_search/)和 [LazyGraphRAG 博客](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/)。GraphRAG 主博客的细节未作为唯一依据。
- **LightRAG 的 EMNLP 2025 录用**：来自 GitHub 仓库标题；未在 ACL Anthology 单独核对。论文本身已核验。
- **RAG-Fusion 的期刊/审稿层次**：来自 arXiv 页面标注的 IJNLC Vol.13 No.1；未独立评估其审稿质量，因此只作为“工业案例/小规模人工评估”，不当作强证据。
- **LazyGraphRAG 的 0.1%/700x/成本数字**：来自微软官方博客，属于厂商自报；未找到独立复现。
- **GraphRAG 仓库维护状态**：截至 2026-12-17 的 README 快照；未来可能变化。
- **2026 年的新预印本**：本次没有把 2026 年多为新、未成熟或与主题弱相关的预印本作为主要证据；核心方法以 2023–2025 的正式发表/官方项目为主，2026 内容主要用于核对当前项目状态（如 SAG2、GraphRAG 维护状态）。
- **web_search 的穷尽性**：搜索接口 402，未能做关键词式补漏；本报告只覆盖已核验的来源，可能遗漏其他 2025–2026 工作。

### 8.4 核验记录（关键来源）

| 来源 | URL | 核验结果 |
|---|---|---|
| Self-RAG | [arXiv:2310.11511](https://arxiv.org/abs/2310.11511) | 已抓取摘要页；标题、年份、摘要与引用信息核对 |
| Adaptive-RAG | [arXiv:2403.14403](https://arxiv.org/abs/2403.14403) | 已抓取摘要页；NAACL 2024；分类器/复杂度 |
| CRAG（Corrective） | [arXiv:2401.15884](https://arxiv.org/abs/2401.15884) | 已抓取摘要页；四个数据集；evaluator/web 机制 |
| GraphRAG | [arXiv:2404.16130](https://arxiv.org/abs/2404.16130) | 已抓取摘要页与正文；1M/1.7M token 语料、125 问/5 次/LLM judge |
| LightRAG | [arXiv:2410.05779](https://arxiv.org/abs/2410.05779) | 已抓取摘要页与正文；UltraDomain、GPT-4o-mini 评判、增量更新 |
| HippoRAG | [arXiv:2405.14831](https://arxiv.org/abs/2405.14831) | 已抓取摘要页与正文；MuSiQue/2Wiki、成本/速度对比 |
| HippoRAG 2 | [arXiv:2502.14802](https://arxiv.org/abs/2502.14802) | 已抓取摘要页与正文；事实/理解/关联任务、7% |
| RAPTOR | [arXiv:2401.18059](https://arxiv.org/abs/2401.18059) | 已抓取摘要页；QuALITY +20% |
| RAG-Fusion | [arXiv:2402.03367](https://arxiv.org/abs/2402.03367) | 已抓取摘要页；Infineon 场景、人工评估/跑题限制 |
| Agentic RAG 综述 | [arXiv:2501.09136](https://arxiv.org/abs/2501.09136) | 已抓取摘要页；分类/挑战 |
| RAGAS | [arXiv:2309.15217](https://arxiv.org/abs/2309.15217) | 已抓取摘要页；参考无关评估 |
| ARES | [arXiv:2311.09476](https://arxiv.org/abs/2311.09476) | 已抓取摘要页；轻量 judge + PPI |
| MIRAGE / MedRAG | [arXiv:2402.13178](https://arxiv.org/abs/2402.13178) | 已抓取摘要页；标题为 *Benchmarking Retrieval-Augmented Generation for Medicine*；7,663 题/41 组合 |
| CRAG Benchmark | [arXiv:2406.04744](https://arxiv.org/abs/2406.04744) | 已抓取摘要页；4,409 题/63% 无幻觉 |
| GraphRAG 仓库 | [github.com/microsoft/graphrag](https://github.com/microsoft/graphrag) | 已抓取 README；维护模式/索引成本警告 |
| LightRAG 仓库 | [github.com/HKUDS/LightRAG](https://github.com/HKUDS/LightRAG) | 已抓取 README；增量更新/Neo4j/LLM 角色 |
| HippoRAG 仓库 | [github.com/OSU-NLP-Group/HippoRAG](https://github.com/OSU-NLP-Group/HippoRAG) | 已抓取 README；index_manifest/vLLM 依赖 |
| DRIFT Search 文档 | [microsoft.github.io/graphrag/query/drift_search](https://microsoft.github.io/graphrag/query/drift_search/) | 已抓取；global+local、追问/层次结构 |
| LazyGraphRAG 博客 | [Microsoft Research](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/) | 已抓取；索引成本/查询成本为厂商自报 |
| Anthropic 工程实践 | [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | 已抓取；workflow vs agent、从简单开始 |
| LangGraph 持久化/容错 | [Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)、[Fault tolerance](https://docs.langchain.com/oss/python/langgraph/fault-tolerance) | 已抓取；checkpoint/store、重试/超时/幂等 |
| NIST AI 600-1 | [NIST](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | 已抓取；生成式 AI 风险管理概览 |
| OpenTelemetry GenAI | [Semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) | 已抓取；GenAI 语义约定目录 |

## 9. 参考文献

以下为按主题排列的完整引用；URL 为本次访问的原始页面/仓库，访问日期均为 2026-12-17。arXiv 条目以摘要页为准；会议/期刊信息取自摘要页或官方仓库标注。

### 9.1 检索/索引结构

1. Edge, D., Trinh, H., Cheng, N., Bradley, J., Chao, A., Mody, A., Truitt, S., Metropolitansky, D., Ness, R. O., & Larson, J. (2024). *From Local to Global: A Graph RAG Approach to Query-Focused Summarization*. arXiv:2404.16130. https://arxiv.org/abs/2404.16130
2. Microsoft. *GraphRAG*（官方仓库，2026-12-17 抓取，README 声明维护模式）. https://github.com/microsoft/graphrag
3. Microsoft Research. *LazyGraphRAG: Setting a new standard for quality and cost*（2024-11-25）. https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/
4. Microsoft. *DRIFT Search*（GraphRAG 文档）. https://microsoft.github.io/graphrag/query/drift_search/
5. Guo, Z., Xia, L., Yu, Y., Ao, T., & Huang, C. (2024). *LightRAG: Simple and Fast Retrieval-Augmented Generation*. arXiv:2410.05779. https://arxiv.org/abs/2410.05779
6. HKUDS. *LightRAG*（官方仓库）. https://github.com/HKUDS/LightRAG
7. Gutiérrez, B. J., Shu, Y., Gu, Y., Yasunaga, M., & Su, Y. (2024). *HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models*. NeurIPS 2024. arXiv:2405.14831. https://arxiv.org/abs/2405.14831
8. Gutiérrez, B. J., Shu, Y., Qi, W., Zhou, S., & Su, Y. (2025). *From RAG to Memory: Non-Parametric Continual Learning for Large Language Models*（HippoRAG 2）. ICML 2025. arXiv:2502.14802. https://arxiv.org/abs/2502.14802
9. OSU-NLP-Group. *HippoRAG*（官方仓库）. https://github.com/OSU-NLP-Group/HippoRAG
10. Sarthi, P., Abdullah, S., Tuli, A., Khanna, S., Goldie, A., & Manning, C. D. (2024). *RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval*. ICLR 2024. arXiv:2401.18059. https://arxiv.org/abs/2401.18059
11. Rackauckas, Z. (2024). *RAG-Fusion: a New Take on Retrieval-Augmented Generation*. IJNLC 13(1). arXiv:2402.03367. https://arxiv.org/abs/2402.03367
12. Wu, J., Zhu, J., Qi, Y., Chen, J., Xu, M., Menolascina, F., & Grau, V. (2024). *Medical Graph RAG: Towards Safe Medical Large Language Model via Graph Retrieval-Augmented Generation*（MedGraphRAG）. arXiv:2408.04187. https://arxiv.org/abs/2408.04187

### 9.2 编排/验证/训练

13. Jeong, S., Baek, J., Cho, S., Hwang, S. J., & Park, J. C. (2024). *Adaptive-RAG: Learning to Adapt Retrieval-Augmented Large Language Models through Question Complexity*. NAACL 2024. arXiv:2403.14403. https://arxiv.org/abs/2403.14403
14. Asai, A., Wu, Z., Wang, Y., Sil, A., & Hajishirzi, H. (2023/2024). *Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection*. ICLR 2024. arXiv:2310.11511. https://arxiv.org/abs/2310.11511
15. Yan, S.-Q., Gu, J.-C., Zhu, Y., & Ling, Z.-H. (2024). *Corrective Retrieval Augmented Generation*（CRAG）. arXiv:2401.15884. https://arxiv.org/abs/2401.15884
16. Trivedi, H., Balasubramanian, N., Khot, T., & Sabharwal, A. (2023). *Interleaving Retrieval with Chain-of-Thought Reasoning for Knowledge-Intensive Multi-Step Questions*（IRCoT）. ACL 2023. arXiv:2212.10509. https://arxiv.org/abs/2212.10509
17. Wang, L., Chen, H., Yang, N., Huang, X., Dou, Z., & Wei, F. (2025). *Chain-of-Retrieval Augmented Generation*（CoRAG）. NeurIPS 2025. arXiv:2501.14342. https://arxiv.org/abs/2501.14342
18. Jin, B., Zeng, H., Yue, Z., Yoon, J., Arik, S., Wang, D., Zamani, H., & Han, J. (2025). *Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning*. arXiv:2503.09516. https://arxiv.org/abs/2503.09516
19. Singh, A., Ehtesham, A., Kumar, S., Khoei, T. T., & Vasilakos, A. V. (2025). *Agentic Retrieval-Augmented Generation: A Survey on Agentic RAG*. arXiv:2501.09136. https://arxiv.org/abs/2501.09136
20. Zhang, W., Li, X., Zhang, Y., Jia, P., Wang, Y., Guo, H., Liu, Y., & Zhao, X. (2025). *Deep Research: A Survey of Autonomous Research Agents*. arXiv:2508.12752. https://arxiv.org/abs/2508.12752
21. Shi, Z., Chen, Y., Li, H., Sun, W., Ni, S., Lyu, Y., Fan, R.-Z., Jin, B., Weng, Y., Zhu, M., Xie, Q., Guo, X., Yang, Q., Wu, J., Zhao, J., Tang, X., Ma, X., Wang, C., Mao, J., Ai, Q., Huang, J.-T., Wang, W., Zhang, Y., Yang, Y., Tu, Z., & Ren, Z. (2025). *Deep Research: A Systematic Survey*. arXiv:2512.02038. https://arxiv.org/abs/2512.02038

### 9.3 查询分解/基础工作

22. Press, O., Zhang, M., Min, S., Schmidt, L., Smith, N. A., & Lewis, M. (2023). *Measuring and Narrowing the Compositionality Gap in Language Models*（Self-Ask）. EMNLP 2023 Findings. arXiv:2210.03350. https://arxiv.org/abs/2210.03350
23. Zhou, D., Schärli, N., Hou, L., Wei, J., Scales, N., Wang, X., Schuurmans, D., Cui, C., Bousquet, O., Le, Q., & Chi, E. (2023). *Least-to-Most Prompting Enables Complex Reasoning in Large Language Models*. ICLR 2023. arXiv:2205.10625. https://arxiv.org/abs/2205.10625
24. Yao, S., Zhao, J., Yu, D., Du, N., Shafran, I., Narasimhan, K., & Cao, Y. (2023). *ReAct: Synergizing Reasoning and Acting in Language Models*. ICLR 2023. arXiv:2210.03629. https://arxiv.org/abs/2210.03629
25. Gao, Y., Xiong, Y., Gao, X., Jia, K., Pan, J., Bi, Y., Dai, Y., Sun, J., Wang, M., & Wang, H. (2024). *Retrieval-Augmented Generation for Large Language Models: A Survey*. arXiv:2312.10997. https://arxiv.org/abs/2312.10997

### 9.4 评测、基准与反证

26. Xiong, G., Jin, Q., Lu, Z., & Zhang, A. (2024). *Benchmarking Retrieval-Augmented Generation for Medicine*（MIRAGE / MedRAG）. arXiv:2402.13178. https://arxiv.org/abs/2402.13178
27. Yang, X., Sun, K., Xin, H., Sun, Y., Bhalla, N., Chen, X., Choudhary, S., Gui, R. D., Jiang, Z. W., Jiang, Z., Kong, L., Moran, B., Wang, J., Xu, Y. E., Yan, A., Yang, C., Yuan, E., Zha, H., Tang, N., Chen, L., Scheffer, N., Liu, Y., Shah, N., Wanga, R., Kumar, A., Yih, W.-T., & Dong, X. L. (2024). *CRAG -- Comprehensive RAG Benchmark*. arXiv:2406.04744. https://arxiv.org/abs/2406.04744
28. Niu, C., Wu, Y., Zhu, J., Xu, S., Shum, K., Zhong, R., Song, J., & Zhang, T. (2024). *RAGTruth: A Hallucination Corpus for Developing Trustworthy Retrieval-Augmented Language Models*. arXiv:2401.00396. https://arxiv.org/abs/2401.00396
29. Han, H., Ma, L., Wang, Y., Shomer, H., Lei, Y., Qi, Z., Guo, K., Hua, Z., Long, B., Liu, H., Aggarwal, C. C., & Tang, J. (2025). *RAG vs. GraphRAG: A Systematic Evaluation and Key Insights*. arXiv:2502.11371. https://arxiv.org/abs/2502.11371
30. Zeng, Q., Luo, H., Lin, Y., Jin, Y., Wang, Y., Fu, F., Yan, X., & Jiang, J. (2025). *How Significant Are the Real Performance Gains? An Unbiased Evaluation Framework for GraphRAG*. arXiv:2506.06331. https://arxiv.org/abs/2506.06331
31. Xiao, Y., Dong, J., Zhou, C., Dong, S., Zhang, Q.-W., Yin, D., Sun, X., & Huang, X. (2025). *GraphRAG-Bench: Challenging Domain-Specific Reasoning for Evaluating Graph Retrieval-Augmented Generation*. arXiv:2506.02404. https://arxiv.org/abs/2506.02404
32. Es, S., James, J., Espinosa-Anke, L., & Schockaert, S. (2023/2025). *Ragas: Automated Evaluation of Retrieval Augmented Generation*. arXiv:2309.15217. https://arxiv.org/abs/2309.15217
33. Saad-Falcon, J., Khattab, O., Potts, C., & Zaharia, M. (2024). *ARES: An Automated Evaluation Framework for Retrieval-Augmented Generation Systems*. NAACL 2024. arXiv:2311.09476. https://arxiv.org/abs/2311.09476

### 9.5 工程实践与规范

34. Anthropic. *Building effective agents*（2024-12；页面更新/重定向至 research 路径）. https://www.anthropic.com/research/building-effective-agents
35. LangChain. *LangGraph Persistence*. https://docs.langchain.com/oss/python/langgraph/persistence
36. LangChain. *LangGraph Fault tolerance*. https://docs.langchain.com/oss/python/langgraph/fault-tolerance
37. NIST. *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*（NIST AI 600-1, 2024）. https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
38. OpenTelemetry. *Generative AI semantic conventions*. https://opentelemetry.io/docs/specs/semconv/gen-ai/

### 9.6 本项目当前基础（作为对照，不是外部论文）

39. 本项目. *医疗知识问答检索修复、真实模型消融与子问题评测*（2026-12-17）. 基准报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md`）　|　final-85.json（`benchmarks/results/retrieval-optimization/final-20261217/independent100/final-85.json`）　|　af.json（`benchmarks/results/retrieval-optimization/model-arms/af.json`）
40. 本项目. *问答架构复核与升级*（[ARCHITECTURE.md](ARCHITECTURE.md)）、*检索与证据筛选*（[EVIDENCE_FILTERING.md](EVIDENCE_FILTERING.md)）、*JEV 查询计划*（[JEV_QUERY_PLANNING.md](JEV_QUERY_PLANNING.md)）、*子问和实体角色*（[ENTITY_ROLE_DESIGN.md](ENTITY_ROLE_DESIGN.md)）、*毕业设计交接*（[HANDOFF.md](HANDOFF.md)）。
41. Wu, Y., Liang, X., & Li, G. (2026). *SAG2: Embedding-Free Multi-Hop Retrieval with BM25 and Decision Models*. arXiv:2610.22588. https://arxiv.org/abs/2610.22588
