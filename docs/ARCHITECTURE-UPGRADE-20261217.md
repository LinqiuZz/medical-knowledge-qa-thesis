# 架构升级调研：从“加组件”转向“证据优先的模块化 RAG”

- 日期：2026-12-17
- 对象：`E:\毕设` 医疗常识问答系统
- 性质：只读调研与架构建议；没有提交、推送、部署，没有修改业务代码、冻结题集、论文/任务书或既有报告
- 研究问题：在当前 A–F 负结果和独立 100 题 post-hoc 85 的背景下，下一阶段的 RAG/Agentic/GraphRAG 与工程架构应该升级什么、先升级什么、什么暂时不要做

> 文中的 2026-12-17 检索优化报告和 A–F 原始结果仅保存在本机。仓库保留当时的路径和段落位置，干净检出可参照[交付手册中的历史证据说明](DELIVERY-ACCEPTANCE-42.md#11-本地历史证据)。

---

## 0. 结论先行

**建议的升级方向不是“换一个更大的 RAG 框架”，也不是“默认叠加更多模型”，而是把现有系统从“多通道召回 + 规则硬过滤 + 可选模型”升级为“显式规划—候选保留—证据资格验证—有界修复—可追溯发布”的证据优先模块化单体。**

四个直接判断：

1. **当前主要矛盾是证据资格判断，不是候选召回。** 当前独立 100 题 `candidate_recall=1.0`、`eligible_recall=0.8934`、严格整题 85/100；15 个失败中 14 个 gold 已在候选，只有 N05 没有 gold；D 组 12 道失败中有 11 道是 gold 已在候选、却被实体/属性/关系过滤排除，而不是“没检索到”。当前最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L18`） 因此应优先升级“证据是否足以回答该子问”的判断，而不是继续增加召回通道。
2. **A–F 真实组件消融没有严格增益。** 六臂严格整题均为 85/100，B–F 没有新增严格通过题；同时 P95 从 0.24 s 升到 4.91 s，C–F 还因 D13 多出错误引用。A–F 报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L130`） 这支持 **local-first / model-on-demand**，不支持把 JEV、WeMM、Neo4j、SAG2、Qwen 全部默认化。
3. **当前工程架构不需要推倒重来。** 已经是 FastAPI + LangGraph + SQLite + Neo4j 的模块化单体，已有计划 IR、角色/关系、证据图与版本、trace、任务队列式后台任务、模型网关与配额，以及可关闭的复核器。[架构文档](ARCHITECTURE.md) 下一代应做“缝合线”和“可验证的阶段契约”，而不是微服务、消息队列或独立向量库。
4. **评测基础设施是升级的前置条件，不是附属工作。** 当前 85 是首次盲测 53 后看失败再修复得到的 post-hoc/样本内结果；A–F 每题一次、缺少逐子问 gold、缺少置信区间与预注册。当前最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L18`） 不先把测量做可信，就无法判断任何架构升级是否真正有效。

**建议立即启动的不是新 Agent，而是 P0 评测协议和 P1 证据资格层。** 一周内可做的最小实验见第 4 节；完整路线图见第 5 节。

---

## 1. 现状与瓶颈映射

### 1.1 当前逻辑架构

当前工作流是一个固定的 LangGraph 状态机：`screen → plan → prepare → retrieve → retry → collect → assemble`，加可选复核器和若干检索策略。[`app/workflow.py`](../app/workflow.py) 检索侧有本地 BM25、WeMM 向量、Neo4j 图/路径、链式多跳、SAG2 融合扩展、Qwen/JEV 重排门控；[`app/recall.py`](../app/recall.py) 证据侧由 `retrieval.py` 做实体/属性/关系/排除/覆盖过滤，[`app/qa.py`](../app/qa.py) 做生成、引用预算、版本校验和发布。[架构文档](ARCHITECTURE.md) 当前语料为 2073 来源 / 2207 段落 / 2421 实体；独立评测使用真实发布库的副本。当前最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L18`）

这已经具备“模块化 RAG”的基本零件，但有一个关键结构问题：**候选生成和证据资格判断没有分成两个可替换、可度量的阶段。** 目前 `recall` 负责生成候选，`retrieval.retrieve` 在同一流程里用规则做硬过滤；过滤失败后，`review` 是可选的，`retry` 主要是换路由，而不是针对“缺什么证据”做修复。这导致“候选内但不合格”的 D 组问题没有清晰的修复接口，也导致模型组件只能在通道层面叠加，难以针对证据缺口做增量。

### 1.2 最近实验告诉了我们什么

| 证据 | 事实 | 对架构的含义 |
|---|---|---|
| 独立 100 当前结果 | 首次盲测 53 → 当前 85；当前 85 是 post-hoc/样本内；15 道仍失败 | 先固定评测协议；不要把 85 当泛化指标 |
| 当前漏斗 | `candidate_recall=1.0`，`eligible_recall=0.8934`，`direct=0.8934`，`complete=0.825`，`citation_precision=0.982`，`wrong=0.02` | 损失主要发生在“候选→合格证据”；优先升级证据资格层 |
| D 组 | 8/20；12 道失败中 11 道是“候选有 gold、eligible 为空” | 规则硬过滤是最大残余缺口；不要再增加召回通道来“碰” |
| D13 | C–F 把 insufficient 变成 answered-but-wrong；wrong 0.02→0.03 | 召回扩展必须有验证门；否则会把拒答变成错误 |
| H22 | 答案基本正确，但合并引用中把关系支撑卡 `book_openrnas.5` 计入 direct；gold 只含直接回答卡 | 直接证据与支撑证据必须有协议区分 |
| M11 | 双实体只答一半，状态 partial | 多实体覆盖应成为显式证据契约，不是生成时自然发生 |
| N05 | 期望 insufficient，实际给出 clinical 回答 | 临床/拒答边界应与检索证据分离，单独校准 |
| A–F | 六臂严格 85；B–F 无新增；模型调用、token、延迟显著增加 | 默认策略应 local-first；模型作为有预算的升级路径 |
| A–F F | 130 个 JEV 门控中 123 keep / 7 rerank；Qwen 真实 7 次，且 7 题在 A 已通过；F 无严格增益 | 不能以“Qwen 跑过”当作收益；重排应按可验证的增量决定是否默认 |
| A–F 降级 | B–F 的 11 条 degraded 是 clarify/clinical 无路由标签，`provider_failures=0`、`retries=0` | 不要把 harness 标签误读为模型服务失败 |
| A–F 规划 | TypeSafe 多实体 planner 未启用；真实 JEV 只覆盖 route 和 rerank gate | 不能把 A–F 写成“JEV 完整规划” |
| 当前默认 | `Question.decision="jev"`，`semantic=None`，`rerank=None`；而本地 85 的 A 臂是 `mode=rag, decision=local` | 生产默认与本地基线不是同一策略；需要策略矩阵与生产/评测一致性 |
| A–F 的 focus | `focus_definition`（定义救援）的 6→1 是救援通道触发数变化，不是严格质量指标；C–F 的真正负向副作用是 D13 | 评测指标必须区分“救援触发”和“答案质量” |

### 1.3 瓶颈分层

把问题按“候选—合格—直接—回答—边界”分开看，升级优先级会很清楚：

1. **候选层**：当前独立 100 的 candidate_recall 已满；冻结 100 的 37 条筛选损失也已在当前代码恢复 37/37。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L20`） 这不是第一优先，除非新的盲测集显示候选层下降。
2. **证据资格层**：D 组 11 道“候选内但被过滤”是主瓶颈；D13 是“多召回后选错”的反例。这里需要可校准的资格判断、候选保留、角色与冲突处理，而不是更复杂的检索。
3. **证据协议层**：H22 的支撑卡口径、M11 的多实体覆盖、N05 的临床边界，分别属于引用协议、覆盖契约和范围策略；它们不能靠改 gold 或按题 ID 硬编码解决。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L250`）
4. **编排层**：当前只有一次换路重试和最多两轮 SAG2 扩展；没有显式的“验证—修复—再验证”循环。加入 agentic 必须有界、有预算、有停止条件，并且只在证据层稳定后做。
5. **模型层**：A–F 没有严格增益；当前证据支持把模型保留为可选项，而不是默认路径。未来的模型升级应绑定“高不确定性/需要生成”的窄用途，并做同通道、同预算的对照。
6. **工程与评测层**：默认策略、trace、版本、成本、预注册和盲测是整个升级的基础设施；不是最后补的“工程化”。

---

## 2. 外部原始来源：哪些经验可以迁移，哪些不能

以下来源均以 arXiv 摘要页或官方仓库核对（核对日期 2026-12-17）。本环境的 web_search 端点返回余额不足，因此没有做广泛检索；以下以已知原始论文/官方页面为准，且只对能直接从摘要页确认的主张作引用。本文件是面向本系统的综合判断；更完整的外部技术调研底稿见 [ARCHITECTURE-UPGRADE-RESEARCH-20261217.md](ARCHITECTURE-UPGRADE-RESEARCH-20261217.md)（含 41 条参考文献、逐条核验记录与未核验项清单）。

### 2.1 主要候选

| 工作 | 它改变了什么 | 对本系统的适配 | 现在是否建议作为主线 |
|---|---|---|---|
| Modular RAG 综述（[2312.10997](https://arxiv.org/abs/2312.10997)） | 把 RAG 从单次检索生成拆成可组合模块，讨论检索、生成、增强与评测 | 支持“模块化”语言；但模块数量本身不是收益 | 作为设计词汇，不是直接采用某个框架 |
| Adaptive-RAG（[2403.14403](https://arxiv.org/abs/2403.14403)） | 用小分类器按问题复杂度选择 no-retrieval/单步/迭代检索 | 与现有 `decision=trained` 路由和“local-first”高度一致 | **是**，优先做本地复杂度/不确定性门控 |
| Self-RAG（[2310.11511](https://arxiv.org/abs/2310.11511)） | 训练模型生成 reflection token，按需检索并自评证据和生成 | 思路适配“按需检索 + 验证”；但需要训练专用模型，当前不适合照搬 | 借鉴“自我批评/证据验证”，不直接训练 7B 模型 |
| CRAG（[2401.15884](https://arxiv.org/abs/2401.15884)） | 轻量检索评估器，按置信度触发纠正动作；论文使用网络搜索扩展 | 评估器思路可迁移；“失败就上网”不适用于医疗闭域，也不应默认启用 | 借鉴本地纠正动作，不引入网络搜索 |
| Agentic RAG 综述（[2501.09136](https://arxiv.org/abs/2501.09136)） | 以 reflection、planning、tool use、multi-agent 等维度组织 Agentic RAG；指出评测、协调、效率、治理等开放问题 | 当前系统已有部分 agentic 特征；应升级为有界循环，而不是开放多 Agent | 仅在证据层稳定后做“有界 plan-verify-repair” |
| GraphRAG（[2404.16130](https://arxiv.org/abs/2404.16130)；[官方仓库](https://github.com/microsoft/graphrag)） | 用 LLM 构建实体图/社区摘要，回答“整个语料的主要主题”这类全局问题；实验对象是约 1M token 的语料 | 当前是小的本地事实型问答，主要不是全局摘要；现有 Neo4j 已覆盖实体/关系 | **否**作为主线；全局问题出现前不做社区摘要 |
| LightRAG（[2410.05779](https://arxiv.org/abs/2410.05779)） | 图结构与向量结合，低层/高层双级检索，支持增量更新 | 增量索引和双级检索有参考价值；但仍需 LLM 构图，和当前已发布图/向量索引重叠 | 暂否；先看当前图的真实缺口 |
| HippoRAG（[2405.14831](https://arxiv.org/abs/2405.14831)）/ HippoRAG 2（[2502.14802](https://arxiv.org/abs/2502.14802)） | 用知识图 + Personalized PageRank 做多跳检索；HippoRAG 2 进一步处理事实型记忆退化 | 当前 H 组已 24/25；若新盲测暴露多跳缺口，可作为图检索候选 | 暂否；图路径优先做“验证/支撑”，而不是新通道堆叠 |
| RAPTOR（[2401.18059](https://arxiv.org/abs/2401.18059)） | 递归聚类摘要，构建检索树，适合长文档/长上下文 | 当前是短段落、局部问答；没有长文档层级问题 | 否 |
| RAG-Fusion（[2402.03367](https://arxiv.org/abs/2402.03367)） | 多查询生成 + RRF 融合；作者报告有效，但论文是单作者、小规模人工评估，且指出查询跑偏风险 | 当前已有本地查询扩展/RRF；可借鉴“扩展后验证”，不宜作为独立架构升级 | 否作为主线；保留为可测的查询扩展实验 |
| GraphRAG 综述（[2408.08921](https://arxiv.org/abs/2408.08921)） | 系统化 Graph-based indexing/retrieval/generation 与评测 | 支持“图是索引/检索/生成的一段”，不是银弹 | 作为术语和评价框架 |
| MIRAGE / MedRAG（[2402.13178](https://arxiv.org/abs/2402.13178)） | 医学 RAG 基准：5 个医学 QA 数据集、7,663 题、41 种语料/检索器/模型组合；报告组合检索和 lost-in-the-middle | 医学领域 RAG 评测需看语料、检索器、模型组合；当前 100 题规模和小语料不足 | 用于设计新盲测和分层指标，不直接搬结论 |
| RAGAS（[2309.15217](https://arxiv.org/abs/2309.15217)）/ ARES（[2311.09476](https://arxiv.org/abs/2311.09476)） | 自动/半自动评估 RAG 的相关性、忠实度、答案相关性 | 可作为补充指标；但 LLM 裁判不能替代当前严格 gold 的正确性判断 | 作为辅助，不作为主验收 |
| Lost in the Middle（[2307.03172](https://arxiv.org/abs/2307.03172)） | 长上下文中间位置的信息利用下降 | 当前候选预算 4，风险有限；未来扩大上下文/生成时需排序与位置测试 | 作为未来提示/上下文协议约束 |

### 2.2 对本系统最有用的四条

1. **“先判断需不需要更复杂的检索”，再决定是否升级。** Adaptive-RAG 的复杂度分类器与当前的本地/训练路由是同一类问题。[Adaptive-RAG](https://arxiv.org/abs/2403.14403) 当前 A–F 已经说明“每条都走 JEV/WeMM”不是收益；因此先做**本地不确定性门控**，把昂贵的模型/图/重排放在少数需要它的题上。
2. **“证据不足”要产出可执行的修复信号，而不是只产出 insufficient。** Self-RAG/CRAG 的核心不是“再加一个 reviewer”这个名词，而是让验证结果区分“需要检索、需要换证据、需要生成、需要拒答”。[Self-RAG](https://arxiv.org/abs/2310.11511) [CRAG](https://arxiv.org/abs/2401.15884) 这正对应 D 组的“候选有 gold、被过滤”和 N05 的“有相邻知识、无足够依据”。
3. **“Agentic”应是有界的“计划—执行—验证—修复”，不是开放式自治。** Agentic RAG 综述把 reflection、planning、tool use、multi-agent 分开看，也把评测、效率、治理列为开放问题。[Agentic RAG survey](https://arxiv.org/abs/2501.09136) 对医疗问答，开放式多 Agent/网络搜索会扩大而非缩小风险。
4. **图不是当前的第一优先；全局摘要更不是。** GraphRAG 的原始收益场景是全局 sensemaking（约 1M token 的语料），[GraphRAG](https://arxiv.org/abs/2404.16130) 当前系统是局部事实问答、已有实体/关系图；HippoRAG 的 PPR 多跳也与当前 H 组 24/25 的现状对应。[HippoRAG](https://arxiv.org/abs/2405.14831) 因此除非新的盲测暴露多跳缺口，否则不建议再建一套图检索。

### 2.3 不要直接照搬的结论

- **论文中的“有效”不等于本系统有效。** Self-RAG/CRAG/GraphRAG/HippoRAG 的收益依赖特定语料、模型、训练、检索器和评测集；当前小语料、闭域、抽取式回答、中文医学教学库与它们的实验设置不同。
- **医学 RAG 的评测要特别小心。** MIRAGE 说明“语料 × 检索器 × 模型”的组合会影响结论，且存在 lost-in-the-middle；[MIRAGE](https://arxiv.org/abs/2402.13178) 这支持建设分层、可复现的医学评测，而不是只看一个总分。
- **自动评估不能代替严格 gold。** RAGAS 是 reference-free 的，ARES 用合成数据训练轻量裁判并做 PPI；[RAGAS](https://arxiv.org/abs/2309.15217) [ARES](https://arxiv.org/abs/2311.09476) 它们适合做补充诊断，但当前 `wrong`/`citation_precision`/严格整题通过仍是更硬的验收口径。
- **GraphRAG 的“全局”目标要区分。** 如果后续题目变成“这套材料的主要主题是什么”，社区摘要才可能有位置；当前问“某实体/属性/关系是什么”是局部事实题，优先的是证据资格，不是全局摘要。

---

## 3. 建议的目标架构：证据优先的模块化单体

### 3.1 目标形态

逻辑上拆成显式阶段，物理上仍然是一个 FastAPI 进程 + SQLite + 现有 Neo4j 投影；LangGraph 只负责状态编排，不负责“把模型塞进每一步”。

```mermaid
flowchart TD
    Q[用户问题 / 上下文] --> S[Scope & Screen<br/>紧急/临床/范围/语言]
    S --> P[Plan<br/>typed query plan + evidence requirements]
    P --> R[Candidate Generation<br/>BM25 / vector / graph / chain]
    R --> V[Evidence Verification<br/>claim/attribute/relation support]
    V -->|支持的单元| C[Compose<br/>extract 或 grounded generation]
    V -->|缺失 / 冲突 / 歧义| B[Bounded Repair<br/>max 1-2 rounds]
    B --> V
    V -->|证据不足| A[Abstain / Clarify]
    S -->|临床 / 紧急| E[Escalate / Refuse]
    C --> F[Citation & Publication Check<br/>direct/support/context + version]
    F --> O[Response + Trace]
    V --> T[(Stage Trace & Evaluation)]
    P --> T
    R --> T
    B --> T
    F --> T
```

横切项：

- **Policy**：本地规则/训练路由优先，模型/图/重排按不确定性升级；每次决策写入 trace。
- **Budget**：每次请求有最大轮次、候选数、模型调用、token、截止时间；修复不能无限循环。
- **Version**：发布版本、索引版本、计划器/验证器/提示/模型版本可复现。
- **Evaluation**：同一套管道同时服务线上和离线；指标按阶段漏斗记录。

### 3.2 阶段契约（建议新增/强化的接口）

| 契约 | 最小字段 | 目的 | 对应现有代码 |
|---|---|---|---|
| `QueryPlan`（扩展） | targets、context、excluded、intent、required_slots、relation_path、evidence_requirements、uncertainty | 把“问什么、需要什么证据”显式化，支撑验证/修复 | 已有 `QueryPlan`（[`app/planning.py`](../app/planning.py)）；扩展字段，不重写 |
| `EvidenceCandidate` | id、revision、channel、source、text、entity、support_spans | 候选保留并保留来源/通道，不因规则提前丢失 | `recall.py` 的候选/`Evidence` 行 |
| `VerifiedEvidence` | claim/slot、evidence_id、role=`direct/support/context`、support_span、confidence、conflict/missing | 证据资格与引用角色分离 | 新增；可先由规则实现，模型作为后端 |
| `VerificationResult` | per-unit 状态、gap_reason、next_action=`retrieve/repair/clarify/refuse` | 把“差什么”变成可执行动作 | 新增；替代只返回 insufficient 的末端判断 |
| `PolicyDecision` | local/model、route、budget、reason、fallback | 记录“为什么升级到模型”；可回放 | 现有 `decision`/trace 扩展 |
| `Answer` | claims、direct_citations、support_citations、context_sources、refusal_reason | 响应层不再把支撑卡混入 direct | 现有 `qa.py` 引用/发布逻辑扩展 |
| `EvaluationRecord` | question_id、unit_id、stage、gold、predicted、cost、latency、version | 生产/离线同构；支持按阶段归因 | 现有 benchmark 结果扩展 |

### 3.3 三个最关键的改造点

1. **候选生成与资格验证解耦。** 检索先保留“候选 + 来源 + 通道”，验证器再判断“是否支持这个子问的某个要求”。不要继续用前置硬过滤把 gold 直接丢弃；D 组 11 道题正是这种损失。可以先做“影子验证”：旧硬过滤结果与候选保留结果都记录，对比可恢复率，再决定是否切换。
2. **引用协议显式化。** 直接回答证据、关系/路径支撑、上下文分别建模；H22 这种“支撑卡被合并进 direct”应在协议层解决，而不是删支撑或用题 ID 特判。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L250`） 这会影响 API schema、评测器和前端展示，但不需要微服务化。
3. **有界修复，不开放自治。** `VerificationResult.next_action` 只在有明确 gap 时触发：缺属性→结构化的属性查询；缺关系→路径/图补查；缺多实体覆盖→补齐未覆盖目标；答案歧义→澄清；无足够证据→拒答。每轮必须满足预算和停止条件（无新证据、达到轮数、超时），并把每轮的原因写入 trace。A–F 的 D13 说明“扩大召回但无验证门”会把拒答变成错答；修复必须在验证门内发生。

### 3.4 工程架构：保留形态，增强缝线

**保留：**

- FastAPI 单体、LangGraph 状态机、SQLite 发布库、Neo4j 可重建投影、WeMM 向量索引、现有后台任务/网关/配额/审计/版本机制。
- 当前“一次问答一条 trace、节点不写问题/回答/附件正文”的隐私边界。[架构文档](ARCHITECTURE.md)
- `review`、`DSH` 等模型能力作为可替换后端，而不是散落在各阶段的直接调用。

**增强：**

- `planning.py`：给 `QueryPlan` 增加证据要求/不确定性；保留本地/规则为主、模型为可选的规划。
- `recall.py`：候选保留与通道 trace；避免在检索内部做不可逆过滤。
- `retrieval.py`：拆出“资格验证”模块，规则/模型均可实现；输出 `VerifiedEvidence` 和 `VerificationResult`。
- `workflow.py`：增加显式 `verify` 与 `repair` 节点；把当前 `retry` 的一次换路保留为“路由备选”，与“证据修复”分开。
- `sag2.py`/`chain.py`：把扩展/多跳放到修复路径，而不是无条件默认扩展。
- `review.py`：升级为可选验证器后端；默认验证器先用本地规则，模型验证器按策略调用。
- `qa.py`：从“检索后直接生成/抽取”改为“基于已验证证据集 + 引用角色”合成；保留版本/发布校验。
- `observability.py`/`benchmarks/`：新增阶段漏斗、policy 决策、证据角色、成本与失败原因；线上与离线同构。
- `models.py`/配置：把默认策略从“固定 JEV”改为“可版本化的 policy”，并保留可回滚的本地基线。

**明确不引入：**

- 不新建微服务、消息队列、Kubernetes 或独立向量数据库。当前语料规模、单机部署、已有 SQLite/Neo4j/WeMM 足以支撑；没有性能证据支持新基础设施。
- 不将 GraphRAG 社区摘要、LightRAG 全量索引或 HippoRAG PPR 作为默认检索层。它们只在新的盲测显示出明确缺口后再试点。
- 不将 Qwen 重排或 LLM 生成默认化。A–F 的 7 次 Qwen 都落在已通过题上，没有严格增益；生成质量也尚未在当前盲测中单独验收。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L130`）
- 不做开放式多 Agent、网络搜索回退或自动工具调用。医疗闭域问答的主要风险是错误证据和越界回答，不是“工具不够多”；CRAG 的网络扩展只适合作对照，不适合作默认。

### 3.5 评测架构（升级的前置条件）

建议把评测做成“一等公民”，与线上管线同构：

- **数据分层**：开发/回归集与盲测集分开；盲测集只在运行前冻结，不能看失败后反复改。当前独立 100 的 85 是后验修正，需要在报告和论文中与首次 53 一起呈现。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L18`）
- **标注粒度**：至少对独立 100 补逐子问/逐要求 gold（当前没有逐子问 gold），并标记 direct/support/context。否则 H22 类问题无法被协议正确评分。最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L246`）
- **指标**：候选召回、合格证据召回、直接 gold 覆盖、多实体覆盖率、错误引用、错误拒答/过度拒答、严格整题、citation precision、P50/P95、API/token、每轮修复次数。`focus` 触发数只作为诊断量，不作质量指标。
- **统计**：预注册假设/指标/停止条件；配对比较与 bootstrap 置信区间；每题多次或至少记录 provider 波动。A–F 是每题一次，不足以说明显著性。
- **失败分类**：候选层、资格层、覆盖层、冲突/选错、拒答边界、引用协议、模型/服务、数据/标注；每类对应一个可执行修复责任。
- **人工复核**：医学安全边界需要临床背景的人复核“该答/不该答”与“证据是否足够”；LLM 裁判只能辅助。MIRAGE 的医学 RAG 评测设计可作为外部参照。[MIRAGE](https://arxiv.org/abs/2402.13178)

---

## 4. 一周内可验证的最小实验

在不动生产默认、不重写代码的前提下，建议按下面顺序做。实验的“成功”必须预先写清楚，且必须包含负向指标（错误引用、错误拒答、成本），不能只看严格通过数。

### E0（半天到一天）：把“当前默认”测清楚

- 目标：明确当前生产默认（`mode=auto` + `decision=jev` + 自适应语义/重排）与本地 85 基线（`mode=rag` + `decision=local`）不是同一策略；在同一 100 题上固定通道、固定预算，记录 policy、成本与 P95。
- 通过标准：能输出策略矩阵和逐题 trace；不改变用户默认。
- 风险：如果不做，后续任何“本地 vs 模型”比较都会被设置差异污染。

### E1（2–3 天）：证据资格影子验证（D 组为主）

- 改动：在旧过滤之外记录“候选保留 + 规则验证器”的结果，先只影子运行，不改变真实回答；把 D 组 11 道“候选有 gold、eligible 为空”的题作为重点，同时看 D13 错误卡和 H22 支撑卡。
- 指标：D 组合格召回/直接 gold、严格整题、错误引用、错误拒答、P95。
- 通过标准：D 组有净恢复，且 `wrong` 不上升；不能通过“把全部 insufficient 改成 answered”来通过。
- 失败/停止：只有恢复但错误引用上升；或仅对 D 题号有效、换成同类题不复现。

### E2（2–3 天）：引用角色协议小实验（H22 + M11）

- 改动：在评测器和响应结构中区分 `direct`、`support`、`context`；对 H22 的 `book_openrnas.5` 按支撑证据评分，对 M11 检查双实体覆盖。不要按题号硬编码，也不删除支撑引用。
- 指标：严格整题、direct gold 覆盖、support 记录正确性、H22/M11 的协议性错误是否消失。
- 通过标准：协议调整后，gold 覆盖不下降，且 old “错误 direct”不再错误计入。该实验会触及标注/API 协议，因此需要先和论文的评测定义对齐。

### E3（2–3 天）：本地-first 策略对照（A/B/训练路由）

- 改动：同一通道/预算下比较本地规则、现有训练路由、JEV 路由；不上新模型、不改生产默认。用独立 100 与一个未参与调参的新盲测分片做重复。
- 指标：严格整题、错误引用、P95、API 调用、token；同时记录“模型只在低置信度触发”的覆盖率。
- 通过标准：本地/训练路由在严格指标上不劣于 JEV，且成本更低；若 JEV 仅在少数题有稳定增益，才保留为升级路径。
- 注意：A–F 的 B/C 曾把 graph/hybrid 映射成 BM25 `rag`，最终报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md#L63`） 因此不能把 B 当作干净的“同通道加 JEV”实验；E3 必须避免该混淆。

### E4（建议同步启动，周期更长）：新盲测 v2

- 改动：从未参与调参的新问题（最好按 D/H/M/N 组分层）构建盲测，冻结 gold 与逐子问/逐槽位标注；运行前登记指标和停止条件。可由人工/临床复核“该答与不该答”的边界。
- 通过标准：在盲测上重现本地基线、D 组损失和模型增益（或没有增益）；如果无法复现，说明当前 85 不可作为泛化依据。
- 这一项决定后续架构是否值得做；没有它，E1–E3 可能只是继续拟合当前 100 题。

---

## 5. 分阶段路线图

| 阶段 | 时间（建议） | 内容 | 主要交付 | 退出门禁 |
|---|---|---|---|---|
| P0 测量与协议 | 1–2 周 | 冻结盲测 v2；逐子问 gold；策略/成本/trace 同构；预注册与统计；失败分类 | 可复现基线、策略矩阵、盲测协议 | 能在不调参的情况下复现当前基线；A–F 类的比较有明确设置 |
| P1 证据资格与引用协议 | 2–3 周 | 候选保留；默认规则验证器；`direct/support/context`；多实体覆盖；N05 范围/拒答校准；影子验证→小流量 | E1/E2 结果；验证器接口与测试 | D 组净恢复且 wrong 不升；H22/M11/N05 有协议性修复；无题号硬编码 |
| P2 有界修复与本地-first | 2–3 周 | 显式 `verify`/`repair` 节点；gap→动作；最多 1–2 轮；本地/训练路由作为默认候选；模型仅低置信度触发 | E3 结果；策略回滚开关 | 盲测有增益或至少不劣；延迟/成本在预算内；无“越修越错” |
| P3 可选 Agentic/图检索 | 视 P2 结果 | 有界 plan-verify-repair；若新盲测显示多跳缺口，再试点 HippoRAG/PPR 或路径补查；不默认 GraphRAG 社区摘要 | 针对性试点报告 | 只在能定位到具体失败类型时启动；必须有独立盲测支持 |
| P4 生产化与安全 | 持续 | 并发/缓存/回退、超时、预算、审计、版本、看板；保持单体 | 运行手册、监控、回滚预案 | 不牺牲证据角色；不默认外网/多 Agent；安全边界稳定 |

**不建议现在做的方向：**

- 推倒重写为微服务、消息队列、独立向量库或 Kubernetes；当前没有性能/组织约束支持。
- 默认启用 GraphRAG 社区摘要、LightRAG 全量索引、HippoRAG PPR、Qwen 重排、LLM 生成或网络搜索回退。
- 用多 Agent 辩论/开放工具调用替代当前闭域证据流程；这会把问题从“证据资格”转移到“评测与安全治理”。
- 在当前 100 题上微调模型或继续加规则到逐题通过；这会把 post-hoc 过拟合固化。
- 用 `focus` 触发数、`degraded` 标签、API 调用量单独作为“是否退化”的指标；它们是诊断量，不是质量结论。

---

## 6. 反方观点与何时应该改变建议

- **“多加模型总能带来一点增益。”** 不否认某些题可能有；但 A–F 的严格结果没有显示增益，且 C–F 产生了 D13 错误引用。当前证据不支持“默认加”，支持“按不确定性、可验证地加”。
- **“GraphRAG/Agentic 是热点，论文需要。”** 论文可以研究它们，但应当作为**有界、可对照的贡献**，而不是默认架构。更可信的贡献是“在小型医学闭域语料上，证据契约 + 验证/修复 + 预注册盲测”的架构，而不是“我们用了 GraphRAG/多 Agent”。
- **“当前 85 已不错，直接进入生成升级。”** 85 是 post-hoc，且缺少逐子问 gold、盲测和临床复核；生成升级会把错误证据进一步放大。先做 P0/P1。
- **“生产默认已经是 JEV，应继续保持。”** A–F 的本地 85 与生产默认并非同一设置；在拿到同通道、同预算的对照前，不宜把当前默认当作已验证最优。

**何时应该改变建议：**

- 新盲测显示 `candidate_recall` 明显下降：优先升级检索/索引，而不是证据验证。
- 新盲测显示多跳/关联问题成为主要失败：试点 HippoRAG/PPR 或图路径补查。
- 新盲测显示全局总结类问题出现：再评估 GraphRAG 社区摘要。
- 新盲测显示当前规则验证漏掉大量“语义支持”：再引入模型验证器，并保持本地-first。
- 新盲测显示答案生成质量（而非证据选择）是主要失败：再评估 grounded generation/claim verification。

---

## 7. 限制与证据边界

1. 本报告没有运行新的模型实验或改动代码；所有当前系统数字来自 2026-12-17 最终报告及其派生数据。
2. 当前 85 是 post-hoc；A–F 每题一次、没有重复测量/置信区间；不能把 A–F 的结果外推到新题集或生产流量。
3. 外部文献的结论来自其自身数据集/模型/指标；Self-RAG/CRAG 等涉及训练或网络搜索，不能直接视为本系统的收益。
4. 本环境 `web_search` 端点余额不足，外部来源以 arXiv 摘要页/官方仓库的 `web_fetch` 核对为主；未对所有二级综述/博客做系统检索。报告的推荐主要基于原始论文和当前系统证据，不基于营销性比较。
5. 医学安全边界（哪些问题应拒答、哪些需要临床复查）需要临床背景人员参与；本报告只提出架构与评测方法，不构成医学建议。
6. 当前 100 题的标注/引用协议仍存在 H22 类歧义；在协议冻结前，任何“严格通过”数字都应与首次盲测和口径说明一起报告。

---

## 8. 参考与证据索引

**内部证据：**

- 当前最终实验报告（`benchmarks/results/retrieval-optimization/final-20261217/report.md`）
- A–F 组件报告（`benchmarks/results/retrieval-optimization/final-20261217/model-arms/report.md`）
- A–F 原始数据（`benchmarks/results/retrieval-optimization/model-arms/af.json`）
- [外部技术调研底稿](ARCHITECTURE-UPGRADE-RESEARCH-20261217.md)
- [架构文档](ARCHITECTURE.md)
- [检索优化说明](RETRIEVAL_OPTIMIZATION.md)
- [JEV 规划说明](JEV_QUERY_PLANNING.md)
- [证据过滤说明](EVIDENCE_FILTERING.md)
- [实体角色设计](ENTITY_ROLE_DESIGN.md)
- [复核/多实体报告](REVIEW-MULTI-20261216.md)
- 代码：[`app/workflow.py`](../app/workflow.py)、[`app/recall.py`](../app/recall.py)、[`app/retrieval.py`](../app/retrieval.py)、[`app/planning.py`](../app/planning.py)、[`app/qa.py`](../app/qa.py)、[`app/review.py`](../app/review.py)、[`app/observability.py`](../app/observability.py)

**外部原始来源：**

- [Self-RAG (arXiv:2310.11511)](https://arxiv.org/abs/2310.11511)
- [Adaptive-RAG (arXiv:2403.14403)](https://arxiv.org/abs/2403.14403)
- [Corrective RAG (arXiv:2401.15884)](https://arxiv.org/abs/2401.15884)
- [Agentic RAG: A Survey (arXiv:2501.09136)](https://arxiv.org/abs/2501.09136)
- [GraphRAG (arXiv:2404.16130)](https://arxiv.org/abs/2404.16130)；[microsoft/graphrag](https://github.com/microsoft/graphrag)
- [Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)](https://arxiv.org/abs/2408.08921)
- [LightRAG (arXiv:2410.05779)](https://arxiv.org/abs/2410.05779)
- [HippoRAG (arXiv:2405.14831)](https://arxiv.org/abs/2405.14831)；[HippoRAG 2 (arXiv:2502.14802)](https://arxiv.org/abs/2502.14802)；[官方仓库](https://github.com/OSU-NLP-Group/HippoRAG)
- [RAPTOR (arXiv:2401.18059)](https://arxiv.org/abs/2401.18059)
- [RAG-Fusion (arXiv:2402.03367)](https://arxiv.org/abs/2402.03367)
- [MIRAGE / Benchmarking RAG for Medicine (arXiv:2402.13178)](https://arxiv.org/abs/2402.13178)
- [RAG for LLMs: A Survey (arXiv:2312.10997)](https://arxiv.org/abs/2312.10997)
- [RAGAS (arXiv:2309.15217)](https://arxiv.org/abs/2309.15217)；[ARES (arXiv:2311.09476)](https://arxiv.org/abs/2311.09476)
- [Lost in the Middle (arXiv:2307.03172)](https://arxiv.org/abs/2307.03172)
