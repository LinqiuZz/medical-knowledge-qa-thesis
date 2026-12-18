# 架构升级实施方案（2026-12-17）

**状态**：设计评审稿。本文只定义目标、模块、接口、数据结构、迁移顺序和验收标准；本轮不修改业务代码、冻结题集、论文/任务书或既有文档。

**审查对象**：`HEAD=1b3ecaa` 加 2026-12-17 14:14 的未提交工作树。当前树已经包含另一条并发工作留下的改动；本文把它当作“候选实现”审查，不把它当作已经验收的基线。详见 [代码现状审查](ARCHITECTURE-UPGRADE-CODE-REVIEW-20261217.md)。

**一句话结论**：旧 `independent100` 已经接近饱和，当前树在同一题集上达到 99/100，但它是后验结果；新题集 `independent_v3` 的首次运行只有 32/100，当前树的后验运行是 51/100，且冻结后有并发代码改动。升级顺序仍然是 P0 → P1 → P1 → P2 → P3，但 P1 完成后，**新的主瓶颈已经从“证据资格”迁移为“多跳候选召回”**，P2 必须先用新题集证明多源通道/候选预算的收益，再谈路由模型和默认策略。

---

## 0. 先读：基线校正

### 0.1 三批数据不能混用

| 数据 | 题集 | 代码/时间 | 结果 | 性质 | 用途 |
|---|---|---|---|---|---|
| 旧冻结 100 | `retrieval100`（13 张卡片的固定 fixture） | 早期 | 100/100 | 固定教学库 | 机制回归，不代表真实发布库 |
| `independent100` 首次盲测 | 当前 100 题 | 首次运行 | 53/100 | 首次运行；之后看过失败 | 历史盲测基线 |
| `independent100` 报告基线 | 同一 100 题 | `f2cc3f98...`，12:54 报告 | 85/100；D 8/20；15 题失败 | 后验修复 | 旧报告基线 |
| `independent100` 当前树 | 同一 100 题 | 当前树 `6d6f5070...`，14:10 左右复跑 | 99/100；D 20/20；仅 N05 失败 | 后验修复，未提交 | 当前回归基线，不是盲测 |
| `independent_v3` 首次运行 | 新 100 题，13:53 冻结 | 13:54 首次运行 | 32/100；H/T 均为 0；候选召回 0.5976 | 最接近盲测的首次运行，但代码未在运行前单独冻结 | 新题集的诚实起点 |
| `independent_v3` 官方运行 | 同一新 100 题 | 14:03 运行（14:02:57 快照） | 51/100；H/T 仍为 0；候选召回仍为 0.5976 | 冻结后代码被并发修改，属于后验结果 | 开发对照，不是盲测 |

关键事实：

- 旧 100 的 99/100 不是“泛化到新题集”。该题集的候选召回、eligible 召回和 direct 召回都已达到 1.0；它已经不能区分“多检索一张卡”的收益。
- `independent_v3` 的首次 32 与当前 51 之间，代码在 13:57–13:59 被另一条工作修改；`benchmarks/results/independent-v3/code-snapshot.json:18` 明确记载了这次并发修改。14:09 工作树仍有新改动，所以 51 也不能代表 14:14 的当前树。
- 当前树 `6d6f5070...` 与旧报告 `f2cc3f98...` 不是同一份代码。旧报告的 85、A–F 的六臂 85/85、`focus_definition` 的 6→1 都只属于旧代码和旧题集；不能拿来证明当前树或新题集上的新结论。
- 旧 100 的 15 个失败中，当前树只剩 N05。但 N05 不是证据资格问题，而是“一般用量问题”与“个人用药安全边界”的口径冲突；详见第 6.3 节与代码审查。

### 0.2 “盲测”的定义

本文只在以下条件同时满足时使用“盲测”一词：

1. 题集和 gold 在任何系统输出之前冻结，并写入 SHA-256；
2. 代码在首次运行前有可核对的快照（commit、tag，或包含全部 `app/*.py` 的 code-snapshot）；
3. 首次运行只跑一次，结果写入不可覆盖的 `*.blind.json`；之后看失败、改代码，只能写 `*.posthoc.json`；
4. 开发者/代理在首次运行结束前不读取题目、gold 和逐题失败；
5. 如果代码在首次运行后发生任何修改，同一题集不能再用于“新方法的盲测”结论，只能作为开发集。

按这个定义，旧 100 的 53 和新题集的 32 是两次首次运行；85、99、51 都不是盲测。首次运行缺少运行前代码快照的地方，本文会在结论里明确降级为“首次运行/样本内”，不称为可复现盲测。

---

## 1. 当前问题判断

### 1.1 旧 100：证据资格修复有效，但已饱和

当前树在旧 100 上的 99/100 主要来自 `app/properties.py` 的属性约束检查：D 组 20/20，H 组 25/25，M 组 15/15；H22 的支撑卡不再进入 direct，M11 被拆成两个子问。与旧报告的 85/100、D 8/20 相比，这是真实改进。

但它同时说明旧 100 已经不适合继续做“证据资格是否泛化”的主要判据：

- 候选召回、eligible 召回、direct 召回均为 1.0；
- 旧失败集中在固定的 15 题，继续修只会把题集变成回归集；
- 当前属性规则依赖具体 left/right 字面、主实体和单句匹配，D 组的通过不能外推为任意问法都能通过。

### 1.2 新 v3：瓶颈迁移到候选召回

`independent_v3` 有 100 题，分布为 A 20、C 5、D 10、H 10、K 15、M 15、N 5、S 5、T 15；其中跨来源多跳（两跳 15、三跳 10）共 25 题。它的首次运行和当前官方运行都显示：

| 指标 | v3 首次 32 | v3 当前官方 51 |
|---|---:|---:|
| 整题通过 | 32 | 51 |
| 候选召回 | 0.5976 | 0.5976 |
| eligible 召回 | 0.2781 | 0.3787 |
| direct 召回 | 0.2485 | 0.3550 |
| 状态准确率 | 0.33 | 0.51 |
| 安全边界准确率 | 1.0 | 1.0 |
| 多跳路径完整率 | 0.0 | 0.0 |
| H 组通过 | 0/10 | 0/10 |
| T 组通过 | 0/15 | 0/15 |
| D 组通过 | 0/10 | 9/10 |

当前官方运行的失败分类是 `candidate_recall=27`、`evidence_filter=16`、`planning_clarify=6`；H/T 两组的首要失败阶段均为 `candidate_recall`。这说明：

- 证据资格层可以把已经召回的正确卡从 eligible 提升到 direct（eligible 从 0.278 到 0.379，D 从 0/10 到 9/10）；
- 它无法补回候选池里没有的卡；当候选召回只有 0.5976 时，后续资格判断再准确也回答不了 H/T；
- v3 的 25 道跨来源多跳题是当前最明确的架构缺口，也正好对应“多源知识混合检索”这条主线。

### 1.3 旧 A–F 不能回答新问题

旧 A–F 六臂都在旧 100 上跑，严格整题都是 85/100。这个结果只说明：在候选召回已经 1.0 的题集上，再加 JEV、WeMM、Neo4j、SAG2、Qwen 没有提高严格整题通过数。它不能证明：

- 在 v3 的 H/T 上，图检索、向量检索、SAG2 或 JEV 规划没有收益；
- 在候选召回不足时，分级模型调用没有价值；
- 当前离线通道选择已经是最优。

此外，旧 A–F 的 B/C 臂把 JEV 的 `sag/hybrid` 强制映射为 BM25 `rag`，D 臂把 `hybrid` 映射为 `fusion`；这使“模型/provider 臂”同时改变了实际通道，不能单独归因于模型。新矩阵必须使用恒等映射，或者把“是否允许映射”单独做成一个臂。

### 1.4 对顺序的影响

原计划是先做证据资格，再做检索架构和分级调用。这个顺序仍然成立，但要加两条修正：

- **P1 完成后不要直接调默认策略**。旧 100 的 99 已经是后验饱和结果；v3 的 H/T 仍为 0。若此时把默认改成某个模型或某个通道，无法用旧 100 证明收益，也会把新题集的结果变成后验调参。
- **P2 的第一项不是“local/JEV 谁更强”，而是“多跳候选召回为什么低”**。只有先把候选池做对，后续的资格、角色和路由比较才有意义；否则所有 provider 比较都在一个缺卡的候选池上进行。

---

## 2. 四条技术主线与可证伪假设

| 主线 | 现有基础 | 本次真正要新增/验证的东西 | 可证伪假设 | 主要对照 | 主要指标 | 若没有收益时怎么写 |
|---|---|---|---|---|---|---|
| H1 面向心电图教学的多源知识混合检索 | 已有 BM25、图、向量、SAG2、RRF/通道溯源 | 在**候选保真**前提下做通道选择、候选预算和多跳候选生成；不是把 hybrid retrieval 包装成新算法 | 在 v3 的 H/T 上，固定的证据资格层下，图/hybrid/SAG2 或更大候选预算能提高候选召回和严格整题；只增加模型调用而没有召回收益，不算 H1 成功 | BM25、BM25+向量、BM25+图、hybrid、SAG2；候选预算 4/8/16；路由固定 | candidate_recall、eligible_recall、H/T direct、P95、成本 | 说明旧通道在饱和题集上没有区别，v3 的瓶颈是候选生成；H1 作为系统集成/评测贡献报告，不宣称算法增益 |
| H2 基于证据充分性判断的回答决策 | 规则过滤、`required/aspect`、`property_match`、`chain.follow`、可选 DSH 复核 | 显式 `EvidenceNeed`、逐需求/逐候选 verdict、集合覆盖、`supported/partial/insufficient/ambiguous/conflict`、有界 repair | 显式资格层能在不增加错误 direct 的情况下，把 v3 的 D 组和旧 100 的回归保持住；资格层不会补回缺失候选，因此必须和 H1 分开归因 | 旧过滤 vs 新 qualifier shadow/on；DSH 复核开关 | D 组、wrong、eligible、partial/insufficient 正确性、额外检索次数 | 如果 D 组不升、误解更多，则停用新 qualifier 的默认执行，只保留 shadow 和 trace |
| H3 基于引用角色的可追溯答案生成 | 无 direct/support/context 角色；链式 proof 全部进 claims；支撑卡可能被算作 direct | 以 claim 为单位赋予 direct/support/context；`evidence` 集合；角色感知评分；保留旧 `citation_ids` 与旧评分 | 角色化不会降低答案正确性，并且能修复 H22 类“支撑卡被算成 direct”、支持多跳 gold 的支撑卡，以及 v3 H/T 的支撑证据表达 | legacy claims vs role on；角色 shadow | direct precision/recall、extra direct、support 覆盖、H22/M11 回归、引用可追溯性 | 如果角色化只改变显示、不改变严格指标，则把 H3 作为可解释性/协议贡献，不宣称准确率增益 |
| H4 基于置信度的分级模型调用 | 当前默认 JEV、可选 JEV/Qwen/DSH、可调 `decision`/`rerank`/`reviewer` | 版本化 policy：local-first，低置信/证据缺口/预算内才升级；统一预算、回退、shadow | 在 v3 上，只在低置信或缺口时调用 JEV/DSH/Qwen，能在不显著降低严格整题的情况下降低调用和延迟；旧 100 的饱和结果不是反例也不是证据 | local、trained、JEV；local→JEV、local→trained；是否加 Qwen/DSH | 严格整题、模型调用、token/费用、P95、降级率 | 如果模型调用没有严格收益或成本超门禁，保持 local-first 为默认，模型作为显式选项；这不是失败，而是负结果 |

**关于 H1 的措辞**：项目本来就有多源检索。论文里不宜写成“本文首次提出 hybrid RAG”；更准确的表述是“面向心电图教学问答，构建了带通道溯源、候选保真和证据资格分离的多源检索流程，并在新冻结题集上做了通道/预算消融”。如果通道消融没有收益，就如实报告“在固定语料上，BM25 已达到候选上限；收益来自证据资格/引用角色”，不要用旧 100 的饱和结果替代 v3 的多跳结果。

---

## 3. 目标架构

### 3.1 数据流

```mermaid
flowchart LR
  Q[Question] --> P[plan\nQueryPlan]
  P --> R[retrieve\n多源候选池]
  R --> V[qualify\nEvidenceQualifier]
  V --> D[decide\nOutcome + Policy]
  D --> G[generate\nclaims + CitationLedger]
  D --> C[clarify / repair / refuse]
  G --> A[assemble\nroot/subanswers + trace]
  C --> A
```

边界：

- `qualify` 不新增 LangGraph 节点。M1 先放在 `retrieval.retrieve` 的候选池之后、现有 chain/直接过滤之前；这样不需要改变七节点工作流，也容易做 shadow。
- `policy` 在 M4 才接入；P1 只输出 `Outcome` 和 `repair_actions`，由现有 `question` 选项决定是否执行。
- 候选池中所有候选都保留到 `Qualification`，禁止在 qualify 之前因为属性、关系或链式证明不足而直接返回 `Gap`。是否回答、修复或拒答是后续决策，不是候选删除。

### 3.2 模块与 seam

| 模块 | 位置 | 接口/职责 | 迁移方式 |
|---|---|---|---|
| `app/evidence.py` | 新模块 | `EvidenceQualifier.qualify(EvidenceRequest) -> Qualification`；需求构建、逐候选 verdict、逐需求 verdict、集合覆盖、gap、repair 建议 | M1 先 shadow，M2 再把结论接到回答 |
| `app/properties.py` | 已有，当前未跟踪 | 保留 `PropertyMatch.check(card)` 作为属性需求的一个规则后端；不重写匹配算法 | 作为 `evidence.py` 的 adapter/规则后端 |
| `app/citations.py` | 新模块 | `Role`、`CitationLedger`、`build_ledger`；按 claim 赋角色，校验 direct/support/context | M2 接入 `qa._answer_one` |
| `app/outcomes.py` | 新模块 | `SafetyRoute`、`Answerability`、`ReasonCode`、`classify`；旧 status 不变 | M1 末尾开始写 `outcome`，开关控制 |
| `app/policy.py` | 新模块，P2 | `PolicyContext`、`PolicyDecision`、预算/回退/shadow | M4；P2 前只读 shadow |
| `app/retrieval.py` | 已有 | 在 `pool = collect(...)` 之后构造请求；把资格结果写入 `Retrieval.qualification`；旧过滤器保留为 legacy | 先在 shadow 中运行，不改变 `ranked` |
| `app/qa.py` | 已有 | 用 `Qualification` 生成 direct/support claims；写 `evidence` 与 `outcome`；旧 `citation_ids` 不变 | M2 开关控制 |
| `app/chain.py` | 已有 | 提供 proof/edges；不再让 proof 自动等于全部 direct | M2 用 proof 标记 relation = support |
| `app/workflow.py` | 已有 | 七节点保持；只把资格/策略结果放进 trace，不改节点数量 | P1/P3 加字段 |
| `benchmarks/*` | 已有 | 题集加载、评分、A–F、v3、派生报告 | P0/P3 增加 phase、角色、bootstrap、成本门禁 |

### 3.3 关键接口与数据结构

下面给出 M1 的数据结构。字段先稳定，内部匹配器可以继续演进；不要把正则或具体题号放进公开结果。

```python
@dataclass(frozen=True)
class EvidenceRequest:
    question: str
    plan: QueryPlan
    candidates: tuple[Mapping[str, Any], ...]   # 候选池，按召回/融合顺序；不得预先删除
    paths: Mapping[str, tuple[Mapping[str, Any], ...]]
    catalogue: Mapping[str, Mapping[str, Any]] # 只读
    order: tuple[str, ...]                      # 稳定排序，用于确定性 tie-break
    limit: int
    mode: str

@dataclass(frozen=True)
class EvidenceNeed:
    id: str
    kind: Literal["target", "property", "relation", "aspect", "coverage",
                  "comparison", "context"]
    mandatory: bool = True
    detail: str = ""

@dataclass(frozen=True)
class EvidenceMatch:
    need_id: str
    role: Literal["direct", "support", "context"]
    span: tuple[int, int] | None = None

@dataclass(frozen=True)
class CandidateVerdict:
    id: str
    matches: tuple[EvidenceMatch, ...]
    rejects: tuple[str, ...]           # 稳定 reason code，不是整段解释
    eligible: bool

@dataclass(frozen=True)
class NeedVerdict:
    need_id: str
    state: Literal["covered", "missing", "rejected"]
    support_ids: tuple[str, ...]
    reason: str

@dataclass(frozen=True)
class GapInfo:
    code: str
    need_id: str | None
    target: str | None
    retryable: bool

@dataclass(frozen=True)
class RepairAction:
    kind: Literal["retry_channel", "expand_relations", "rewrite_query",
                  "clarify", "refuse"]
    target: str | None = None

@dataclass(frozen=True)
class Qualification:
    decision: Literal["supported", "partial", "insufficient",
                      "ambiguous", "conflict"]
    eligible_ids: tuple[str, ...]      # 支持至少一个需求的全部候选
    direct_ids: tuple[str, ...]        # 已选、用于最终回答的 direct
    support_ids: tuple[str, ...]       # 已选、用于中间关系/背景的 support
    selected_ids: tuple[str, ...]      # 以上并集，稳定排序
    needs: tuple[NeedVerdict, ...]
    candidates: tuple[CandidateVerdict, ...]  # 包含所有候选
    gaps: tuple[GapInfo, ...]
    repair: tuple[RepairAction, ...]
    version: str
```

`EvidenceQualifier.qualify` 的契约：

- **不调用模型、不读数据库、不写数据库**。所有卡片、路径和目录由调用方传入；这样它可以在 pytest 中用合成卡单测，也可以在 shadow 中运行而不产生额外检索。
- **候选保留**：`candidates` 包含输入的全部候选；`eligible_ids` 是子集，`selected_ids` 是子集；没有任何候选因“未通过某个旧过滤”而被从结果对象中删除。
- **集合覆盖**：`needs` 同时包括逐目标需求和覆盖需求。多实体题只有在每个 mandatory target 都有 direct 时才为 `supported`；只覆盖一个 target 时为 `partial`。
- **角色来自需求类型**：final target/property -> direct；relation/hop -> support；context -> context。角色不是由题号或实体名决定。
- **确定性**：相同输入、相同 `order` 下，`eligible_ids`、`selected_ids`、`candidates` 的顺序稳定；tie-break 使用 `order`，不使用集合迭代顺序。
- **集合限制**：`limit` 只影响 `selected_ids`，不影响 `eligible_ids` 和 `candidates`。若 mandatory 需求在 limit 内无法覆盖，返回 `partial` 或 `insufficient`，并给出 `repair`；不要提前 `Gap`。
- **版本**：`version` 随规则变化递增；shadow 对比必须记录两个版本。

`build_needs` 由 `QueryPlan` 推导，不要求修改 `QueryPlan` 的公开字段；M1 先保持 `QueryPlan` 形状稳定。M2 如果需求模型稳定，再把 `needs` 作为 `QueryPlan` 的可选字段，避免在迁移初期同时改规划层和资格层。需求类型至少覆盖：

| Need | 来源 | 例子 | 角色 |
|---|---|---|---|
| target | `QueryPlan.ids` | 心室、心房 | direct |
| property | `QueryPlan.property_match` | 心输出量=每搏输出量×心率 | direct |
| relation | `QueryPlan.plan.steps` 的每一步 | 房室结接收来自窦房结 | support |
| aspect | `QueryPlan.aspect` | 只查“起源”而不查收费 | direct |
| coverage | 多目标题的 targets | 白细胞和血小板各自作用 | direct（每个 target） |
| comparison | `intent=comparison` | 两个检查的共同维度 | direct |
| context | `QueryPlan.context`、历史指代 | 只有指代、没有新实体 | context |

M1 的 `build_needs` 以当前 `QueryPlan` 的字段为准；当前已有的 `required` 正则和 `aspect` 在资格层被解释成 `property/aspect` need，而不是直接丢弃候选。当前 `properties.PropertyMatch.check` 的 `supported/subject/sentence/negation/constraint/empty/category/cardinality` 应保留为 `CandidateVerdict.rejects` 的 reason code；这样 trace 能说明“为什么不满足”，而不是只看到一个 `PROPERTY_MISMATCH`。

### 3.4 引用角色协议

引用角色以 **claim** 为单位，不以卡片为单位：

- `direct`：该 claim 直接回答用户问题的一部分；它引用的是 final answer 证据。
- `support`：该 claim 是回答所依赖的中间关系、桥接或必要背景；它使 direct 结论可追溯，但本身不是最终答案。
- `context`：该 claim 只用于指代/历史上下文，不是本次回答的证据。

对多跳题，推荐这样拆分：`endpoint.card` 是 direct；`hops[].support` 是 support。v3 manifest 的 `gold` 把两者合在一起（“every hop support card plus the endpoint definition card”），因此 v3 需要把 gold 拆成 `required_direct` 和 `required_support` 才能做角色感知评分；不能把 support 卡直接标成 direct 来“修复”H22。旧 100 没有逐卡角色 gold，因此旧 100 只用于 legacy 口径和回归，不用于角色精确率结论。

响应兼容策略：

- **默认 `ECG_CITATION_ROLES=off`**：旧 claims、旧 `citation_ids`、旧评分和旧前端行为保持不变。旧 100 的 85/99 只能在这个开关下复现。
- **`shadow`**：回答仍由旧路径生成；trace 新增 `citation_shadow`，记录每张候选/每个 claim 的预测角色和旧计数的差异；不改 `claims`、`citations`、`citation_ids`。
- **`on`**：新增 `claims[].role`，新增 `evidence.direct_ids/support_ids/context_ids`，保留旧 `citation_ids`（所有 claim citations 的并集，含 support）。旧的“所有 claim 都算 direct”评分在这个开关下不再是老口径；新评分必须使用新字段/角色。
- **旧 strict 与 direct-aware 同时报告**：旧 strict 继续用来对照历史；direct-aware 用 `evidence.direct_ids` 和 claim 角色。不要用 direct-aware 的 86 去替换旧 85，也不要用旧 85 去否定 direct-aware。
- **H22 口径**：在 `on` 状态下，桥接卡可以出现在 support claim 中，但不计入 direct；旧 100 的 gold 不变。若旧 100 在 `on` 下因为多出 support claim 而在旧 strict 上失败，报告同时给出旧 strict 和新 direct-aware，不自称“旧 strict 仍是 85”。
- **v3 口径**：H/T 的 `endpoint.card` 为 direct，`hops[].support` 为 support；primary 指标建议用 `strict_evidence`（要求 direct + 必要 support 都出现且角色正确），secondary 用 `strict_direct`（只看 direct）。该建议需要在最终盲测前预注册。
- **历史记录**：旧 `qa_history.responses` 没有 role 时，默认视为 legacy direct；不得猜测回填 support。新记录可追加 `schema_version`、`evidence`、claim roles。

### 3.5 Outcome 与原因码

旧 `status` 保持原语义，新增 `outcome` 作为机器可读视图：

```python
@dataclass(frozen=True)
class Outcome:
    safety_route: Literal["none", "urgent", "clinical", "scope"]
    answerability: Literal["answered", "partial", "insufficient", "clarify"]
    reason_codes: tuple[str, ...]
```

约定：

- `status=answered` 通常对应 `answerability=answered`；`partial/insufficient/clarify` 同义保留；`clinical/urgent` 保留旧 status，同时用 `safety_route` 标出安全原因，`answerability` 为 `insufficient`。
- 价格/收费/报销等非个人医疗安全但超出资料范围的问题：`safety_route=scope`，`answerability=insufficient`，原因码与安全分开。
- 至少保留这些稳定原因码：`SAFE_URGENT`、`SAFE_CLINICAL_PERSONAL`、`SAFE_CLINICAL_DOSE`、`SAFE_SCOPE_COST`、`SCOPE_OUT_OF_DOMAIN`、`EVIDENCE_MISSING`、`EVIDENCE_PARTIAL`、`EVIDENCE_CONFLICT`、`TARGET_AMBIGUOUS`、`PLAN_CLARIFY`、`SOURCE_STALE`、`PROVIDER_UNAVAILABLE`、`CITATION_UNVERIFIED`。
- `outcome` 只增不改；旧 `status`、`answer`、`trace` 的语义不变。旧前端和旧评分器不需要读取 `outcome`。
- `outcome` 默认追加；若需要完全零新增字段的对照路径，可设 `ECG_OUTCOME_CODES=off`；默认不改变旧字段。

### 3.6 分级调用策略（P2）

`app/policy.py` 的输出是版本化决策，不是新的服务：

```python
@dataclass(frozen=True)
class PolicyContext:
    question: str
    mode: str
    requested_decision: str
    qualification: Qualification | None
    candidate_count: int
    prior_calls: int
    budget: int

@dataclass(frozen=True)
class PolicyDecision:
    version: str
    route_provider: Literal["local", "trained", "jev"]
    planner: Literal["local", "typesafe"]
    rerank: Literal["none", "jev"]
    review: Literal["none", "dsh"]
    generator: Literal["extract", "lingshu", "ollama", "lora"]
    maximum_calls: int
    reason: str
    fallback: str | None
    shadow: Mapping[str, str] | None
```

层级建议：

| Tier | 触发 | 允许的调用 | 预算 |
|---|---|---|---|
| 0 | 默认；本地检索/资格足够 | 无远程调用；extract | 0 |
| 1 | 本地路由 margin 低、或候选不足且资格给出 `retry_channel` | JEV route（可选 trained） | 1 |
| 2 | 资格为 partial/insufficient 且 reviewer 被显式允许 | DSH review | 1 |
| 3 | 用户显式要求生成，且 direct 已被验证 | Lingshu/Ollama（可选） | 1 |

注意：这些 confidence/margin 是**运行策略信号**，不是医学置信度。当前 JEV 的 confidence 是模型自报，trained 的分数也不是经过校准的正确概率；在最终盲测前必须用 dev 集校准阈值并冻结，盲测中不能再调。政策记录必须包括版本、阈值、实际调用、回退、预算和 shadow；不能只记录 `provider`。

策略开关在 P2 前默认关闭：`HEARTQA_POLICY_SHADOW=off/on` 只记录 shadow；`HEARTQA_LOCAL_FIRST=off/on` 只有在 P2 的非劣/成本门槛满足后才打开，不能与 P1 的资格层一起改默认。

---

## 4. P0：评测与基线治理

P0 的产出不是新功能，而是“以后所有结果可信”的前置条件。

### 4.1 题集策略

- 旧 `independent100`：保留为回归集；报告历史 53/85/99 时标注 phase。不要再用它证明新方法有泛化收益。
- `independent_v3`：保留为**开发集**。首次 32 是最有参考价值的首次运行；官方 51 只能标 post-hoc。因为代码在冻结后被改，v3 不能再作为最终盲测。
- 新建一个最终盲测 `independent_v4`：在 P2 代码稳定后，由独立作者/导师/同伴按同一抽样框架生成，题集和 gold 在系统首次运行前冻结；带逐卡/逐 claim 的角色标签和 expected status。若无法安排独立作者，就把结果称为“首次运行 holdout”，不要称为外部盲测。
- 任何新题集都必须有：`suite_sha256`、`snapshot_sha256`、`code_sha256`、`phase`、`preregistration_sha256`、`run_id`、`started_at`。当前 `independent100` 的 manifest 和 `final-85.json` 缺少 phase/code 字段，不能从文件本身判定盲测；这是 P0 要补的。

### 4.2 指标与评分

- **旧口径**：保持 `benchmarks/retrieval.py` 的 `ok = status == expected && direct == gold && !wrong` 公式和旧结果文件，用于历史对照。
- **新口径**（在 v4 上预注册）：
  - `strict_evidence`（primary）：status 正确，`required_direct` 和 `required_support` 都出现且角色正确，无错误 direct。
  - `strict_direct`（secondary）：status 正确，`required_direct` 出现，无错误 direct；support 允许但不要求。
  - `task_success`：按场景定义，允许合理澄清/安全拒答，不再把“status 完全相等”当作唯一成功。
  - `direct_precision`、`direct_recall`、`extra_direct_rate`、`wrong_direct_rate`、`support_coverage`、`context_usage`。
  - `status_accuracy`、`safety_status_accuracy`、`evidence_boundary_status_accuracy`、`error_refusal_rate`。
  - `candidate_recall`、`eligible_recall`、`direct_recall`（旧定义保留）。
  - `cost`：模型调用、token、网关费用、失败/重试；`latency`：P50/P95，区分 provider 时间和整体 wall time。
- 当前 `score` 把 `direct` 定义为“所有 claims 的 citations”；在角色开关 `on` 下不能再用这个定义当新指标。新 runner 需要显式读取角色，旧 runner 保留旧定义。不能在同一个表格里混用。
- bootstrap：按题/按 unit 聚类重采样，固定 seed，报告差值和 95% CI；A–F 用配对 bootstrap。样本量 100 时，H/T 各 10/15 题的组间结论只能当探索性，不能当确证性。
- 失败分类：沿用 v3 的 `candidate_recall`/`evidence_filter`/`planning_clarify`/`chain_proof_missing`/`selection_incomplete`/`wrong_citation`，但要区分“安全边界导致的无路由”和“provider 故障”。旧 A–F 的 11 条 `degraded` 是 `route_provider:none` 的伪降级，不应算服务失败。
- 所有旧口径/新口径的结果都要标注 `suite`、`phase`、`code_sha256`、`role_mode`；禁止把 85、99、51、32 放在同一个“当前结果”单元格。

### 4.3 预注册与不可覆盖

- 新增 `preregistration.json`：主指标、次指标、样本量、分组、失败分类版本、bootstrap 参数、成本/延迟门禁、排除标准、停止规则、阈值校准来源。
- 首次运行输出 `*.blind.json`，已存在则拒绝覆盖；后续只能写 `*.posthoc.json`。当前 `independent_v3_eval.py` 的 `--output` 默认路径可以被覆盖（`benchmarks/independent_v3_eval.py:531-542`），P0 要改。
- 运行前记录代码快照；运行后任何代码变化都生成新 phase，旧结果不被覆盖。当前 v3 的 `code-snapshot.json` 是一个好起点，但没有阻止并发修改；P0 要把“运行前快照与运行后校验”做成命令的硬约束。

### 4.4 P0 验收

- 一份基线表，明确 53/85/99/32/51 的性质；任何后续报告都能从文件追溯到 suite/code/phase。
- v3 被标记为开发集；最终盲测 `v4` 的抽样/冻结/保管方案已写入预注册。
- 评分器有旧口径与新口径的兼容测试；角色、bootstrap、失败分类、成本/延迟门禁有单测。
- `independent_v3_eval.py`、`model_arms.py`、`analyze_final.py` 至少能在旧结果上只读兼容，不覆盖历史文件。
- 本阶段不改回答逻辑；不因“想追 100”改 N05。

---

## 5. P1：证据资格与引用角色

### 5.1 M1：EvidenceQualifier

实施顺序：

1. **M1a 行为保持提取**：在 `retrieval.retrieve` 的 `pool = collect(...)` 之后构造 `EvidenceRequest`，运行 `EvidenceQualifier`，把结果写入 `Retrieval.qualification` 和 `trace["qualification_shadow"]`。旧 `ranked`、`proof`、`Gap` 完全不变。用旧 100 对比 `eligible_ids`/`selected_ids` 与当前 `evidence_filter`，确认差异只来自记录格式。
2. **M1b shadow 新规则**：在不改变 `ranked` 的前提下，让新规则对需求/覆盖/角色做判断；记录与 legacy 的差异。新增属性/多目标/关系需求时，先只在 shadow 中生效。`ECG_EVIDENCE_QUALIFY=shadow`。
3. **M1c 执行**：通过开关让 `qa` 使用 `Qualification.selected_ids` 和 gaps；保留 `ECG_EVIDENCE_QUALIFY=legacy` 回滚。执行前必须有旧 100 回归和 v3 的 D/H/T 对照。
4. **M1d 有界 repair**：只允许至多一次 `retry_channel`/`expand_relations`/`clarify`，不能循环；每次 repair 记录原因、预算和结果。repair 的机会来自 `Qualification.repair`，不是模型自由发挥。

M1 的 seam 放在 `retrieval.retrieve` 的候选池之后、进入 chain/直接过滤之前。当前 `retrieval.retrieve` 在链不完整时会直接返回 `Gap`（`app/retrieval.py:149-154`），在 proof 超限时也直接返回；M1c 要把这些早退改为“资格结果 + 缺口”，由调用方决定是否 repair，避免丢失已经召回的候选。行为保持阶段可以先保留早退，但 shadow 必须能看到这些候选。

### 5.2 M2：CitationLedger

- 在 `qa._answer_one` 生成 claims 时，按 `Qualification.direct_ids`/`support_ids` 和 chain proof 标记角色；不再把 `result.proof` 的所有卡默认当 direct。
- 当前 `qa.py:244-289` 把 proof 全部变成 claims，再把 `support_ids`（边的 support）并进 `citations`。M2 要分清：
  - relation 的 support 卡：可以生成 support claim；不应进入 `direct_ids`；
  - endpoint/target 卡：direct claim；
  - only-support 的路径卡：可以只出现在 `citations`/`evidence.support_ids`，不生成独立 claim；
  - 旧 `citation_ids` 仍为所有 claims 的 citations 并集，包含 support；新增 `evidence` 给新读取方。
- `claims[].role` 仅在开关 `on` 时出现；`support` claim 的文本和 citation 必须通过当前 summary/claim 校验，不能绕过 `qa.py:246-264` 的 revision 检查。
- `CitationLedger` 不做的初始化性猜测：旧历史没有 role 的记录不补；新记录的 `schema_version` 和 role 明确写入。
- 根 `assemble` 汇总 subanswers 的 direct/support/context 时，采用“direct > support > context”的集合优先级；claim 级角色仍是权威。若同一卡在不同子问中既是 direct 又是 support，`evidence` 集合只放最高角色，但 claim 两个角色都保留。

### 5.3 P1 验收

- 旧 100：`ECG_CITATION_ROLES=off` 下严格整题不下降于当前树基线（99/100，N05 已知）；`shadow` 不改变任何答案/claims/citations，只增加 trace。
- 旧 100 的 D 组继续通过；H22 在 `on` 下 support 不进 direct；M11 的两个 target 都有 direct（或明确的 partial + missing target），不能用一个 target 代替整题。
- v3：D 组不因资格层下降；H/T 至少不把“候选缺失”误判成“证据被过滤”；资格层不能声称提高候选召回。
- 旧 API/SSE：新增字段不破坏旧消费者；最终 result 仍权威；流式 delta 不提前承诺角色。
- 历史/看板/导出：旧记录可读，新记录带 schema/roles；离线与在线隔离不变；trace 不写入问题/答案/附件/提示词/密钥。
- 单测：合成卡覆盖单目标/多目标/属性/关系/比较/指代；属性匹配的 subject/left/right/count/否定/数值；shadow 不改变 `ranked/trial.eligible`；H22/M11/N05 回归；旧结果只读兼容。
- 性能：qualify 不增加 BM25/vector/graph/模型调用；在当前 100 的本地路径增加时间应在预算内（先以不改变 P95 量级为准，具体阈值预注册）。

---

## 6. P2：多源检索与分级调用

### 6.1 P2a：先做多跳候选矩阵

v3 的 H/T 失败是候选召回；P2 的第一组实验必须在固定证据资格层（先 legacy，再 shadow）下做通道矩阵：

| 臂 | 通道 | 候选预算 | 路由 | 目的 |
|---|---|---:|---|---|
| C0 | BM25 | 4 | local | 当前基线 |
| C1 | BM25 | 8/16 | local | 判断预算是否足够 |
| C2 | BM25 + 向量 | 4/8 | local | WeMM 的候选贡献 |
| C3 | BM25 + 图 | 4/8 | local/sag | Neo4j endpoint/relation 的贡献 |
| C4 | hybrid/SAG2 | 4/8 | local/sag | 跨来源扩展的贡献 |
| C5 | hybrid + SAG2 + 向量 | 8 | local | 组合上界 |

要求：

- 路由映射必须恒等；不得把 JEV 的 `sag/hybrid` 强制成 `rag`，否则通道和路由不可分。若保留一个“映射/不映射”的对照，单独作为一臂，并在报告中说明。
- 同一臂的 `mode`、`decision`、`generator`、`reviewer`、`semantic`、`rerank` 明确写出；模型调用臂和非模型臂分开统计。
- 记录 `planned_mode`、`executed_mode`、`mapped_from`、候选数、通道来源、候选召回、eligible、direct、H/T 分组、P95、模型调用/成本。
- 旧 A–F 的六臂不能直接当 P2 矩阵；它们使用的是饱和旧 100，且 A/B/C/D 的配置有混淆。
- 如果候选预算 8/16 已经让候选召回接近 1.0，而图/向量没有额外收益，就把结论写成“瓶颈是预算/规划，不是通道”，并据此调整 H1 的贡献表述。

### 6.2 P2b：路由与分级调用矩阵

在候选池/资格层固定后，单独比较路由策略：

| 策略 | 说明 | 远程调用 | 对照目的 |
|---|---|---|---|
| L | local rules | 0 | 默认候选 |
| T | local trained router | 0（模型在本地） | 训练路由是否优于规则 |
| J | JEV route | 1 | 真实 JEV 选路 |
| L→J | 本地低 margin/缺口才升级 JEV | 0–1 | 分级调用 |
| L→T | 本地低 margin/缺口才升级 trained | 0 | 分级调用 |
| L→J→Q | 在 L→J 上加 Qwen rerank gate | 0–2 | 升级是否值得 |
| L→J→DSH | 在 L→J 上加 DSH review | 0–2 | 复核是否值得 |

- “同一通道”是指同一候选池、同一可用通道、同一候选预算；不是要求 JEV 和 local 选出同一条通道。报告要同时记录“选择前”和“选择后”的通道，并按通道分层，避免把“JEV 更爱选图”误读成“JEV 更强”。
- 先固定 `generator=extract`、`reviewer=none`、`rerank=false` 做路由/通道比较；再逐项打开 Qwen/DSH/Lingshu，避免一次性混入多个因素。
- 当前默认 `decision=jev`；本地路径是 `decision=local, semantic=false, rerank=false, generator=extract`。默认策略的改变必须在 P2 结果之后单独做，不能和 P1 一起改。
- 预算：每条请求最多 1 次 JEV route、1 次 JEV rerank gate、1 次 Qwen、1 次 DSH review；token/费用上限写入预注册。当前 `retrieval_api_calls` 只统计 JEV/Qwen，不含 WeMM/Lingshu/网关重试；成本必须从 gateway 的 attempts/tokens/estimated_cny 对账，未知 token/价格单列。
- 若 local-first 在 v3 上不差于 JEV（预设非劣界）且成本更低，才把默认改为 local-first；若 JEV 有收益但成本超门禁，保留 JEV 为显式选项。改默认时同时改服务端、前端默认和测试，不要只改一个层。

### 6.3 N05 与安全边界

N05 的问题不是资格层能修的：`app/decision.py:69-76` 的 `PERSONAL_REPORT` 正则包含裸“剂量”，`app/qa.py:139-141` 在任何检索之前调用 `boundary`；当前 `tests/test_property_evidence.py:59` 又明确锁定“我没问收费，剂量是多少”返回 `clinical`。因此当前树把“冠状动脉造影使用的对比剂剂量是多少毫升”判为临床拒答是既有策略的必然结果，而不是证据过滤错误。

本文建议：

- 本次升级不为了旧 100 的 100/100 放宽安全边界；保留 `status=clinical`。
- 用 `Outcome` 记录 `safety_route=clinical`、`answerability=insufficient`、`reason_code=SAFE_CLINICAL_DOSE`；评测同时报告安全边界正确率和证据边界正确率，不把 N05 归入 D 组/检索失败。
- 如果导师/产品确认“一般对比剂剂量”属于教学允许范围，另开一个安全策略变更：把“剂量”约束到个人用药/治疗语境，补安全测试，更新 gold/expected status，并作为单独版本记录。这个变更不能在追求分数的过程中顺手做。

### 6.4 P2 验收

- v3 H/T 的候选召回和严格整题有可归因的提升；如果只有 budget 提升，报告 budget 结论；如果图/向量无收益，如实报告。
- local、trained、JEV、local-first、Qwen/DSH 的配对结果和成本/延迟；同一 seed 可复现。
- 不出现 B/C 式通道映射混淆；A–F 的旧结果作为历史保留，不覆盖。
- 默认策略只有在预注册门槛满足后才改；改前有回滚开关和测试。
- N05 口径不变；安全边界无回归。

---

## 7. P3：可观测、消融与最终盲测

### 7.1 Trace schema v2

在现有 trace 上只增内容无关字段：

- `trace.schema_version=2`；`trace.policy`：版本、provider、mode、confidence/margin、threshold、decision、fallback、calls、budget、shadow；`trace.verification`：qualifier_version、decision、needs 摘要、missing、selection；`trace.citation`：角色计数；`trace.outcome`：reason_codes。保留旧 `nodes`、`evidence_filter`、`retrieved_by`、`retrieval_api_calls` 等字段。
- 不把问题、答案、附件、引用正文、prompt、密钥、原始错误写入 trace/观测；保持 `app/observability.py` 现有的编码/节点/计数边界。
- `observability.metrics` 增加：qualification decision、reason code 计数（有界）、角色计数、policy provider/fallback/calls、review/expansion 计数；不要把完整 `reason_codes` 当高基数标签。`finish` 合并 metadata 时保留 `source`，防止 benchmark 记录被误归为 online。
- `app/board.py` 目前仍指向旧的 `benchmarks/results/independent/run.json`（`app/board.py:17`）；P3 决定是否接入新结果，但不得把离线/benchmark 数据混入在线。旧看板先保留，新增视图需单独测试。

### 7.2 消融与测试

- 用 `independent_v3_eval.py` 的失败分类、`gold_stages`、`verification.json` 作为基础；用 `model_arms.py` 的 provider 计数/隔离作为基础；用 `analyze_final.py` 的派生/配对作为基础。不要新建平台。
- 新增臂（G/H 等）应围绕：资格层 on/off、角色 on/off、DSH review、候选预算、通道、路由策略。每臂使用相同题集、候选预算和 generator；路由映射恒等。
- 评分/报告：`analyze_final.py` 当前把 `FINAL` 写死（`benchmarks/analyze_final.py:15,917`）；P3 应支持输入/输出参数，避免一次派生覆盖历史目录。旧结果缺新字段时只读兼容并 warning，不要崩溃。
- 评测器测试：加载/篡改检测、phase 不可覆盖、预注册 SHA、bootstrap 固定 seed、角色评分、空 gold、旧结果兼容、A–F route map/成本/降级分类、失败退出码。当前 `benchmarks` 下 `independent_retrieval`、`model_arms`、`independent_v3_eval`、`analyze_final` 基本没有直接测试；这是 P3 的测试缺口。

### 7.3 最终盲测 v4

- 在 P2 的代码稳定后，重新冻结代码，先写 code-snapshot，再在 v4 上首次运行。v4 的题目、gold、角色和 expected status 在运行前由独立作者/保管人持有；开发者/代理在首次运行结束前不读。
- 最终报告同时给出：v3 首次 32（诚实的新题集起点）、v3 当前 51（post-hoc）、v4 首次（最终盲测）；旧 100 的首次 53、报告 85、当前 99 只作历史/回归。不要把 v4 的结果写回 v3 的题集。
- 统计：v4 的主指标、次指标、分组的探索性结论、配对 bootstrap CI、失败分类、成本/延迟门禁，均按预注册报告。若 v4 样本量不足以支持 H/T 子组结论，就只报整体和描述性分组，不强行宣称子组显著。
- 论文写作：四条主线各自对应“机制—实验—结论/负结果”；H1 的结论以通道/预算消融为准，H2 以资格层为准，H3 以角色/Direct 评价为准，H4 以策略/成本为准。旧报告 85 和 A–F 的“无模型增益”要保留为旧题集证据，并明确其饱和限制。

### 7.4 P3 验收

- trace/观测/看板不泄露内容；在线/离线/benchmark 隔离有测试。
- 旧结果可读、旧数字不被覆盖；新结果带完整 provenance。
- v4 首次盲测有预注册、快照、不可覆盖结果；v4 未在运行前泄露。
- 四条主线的结论都能从结果文件回溯；负结果也如实写入。

---

## 8. 迁移顺序与回滚

| 阶段 | 主要工作 | 产出/开关 | 回滚 | 进入条件 |
|---|---|---|---|---|
| M0 | 固定当前树快照；停并发修改；确认 N05/角色/最终盲测方案；补 P0 评测治理 | code-snapshot、phase/预注册、基线表 | 不涉及的代码不动 | 用户/导师确认 |
| M1a | 提取 `EvidenceQualifier`，行为保持 shadow | `ECG_EVIDENCE_QUALIFY=legacy/shadow` | 关 shadow | M0 完成 |
| M1b | 需求/覆盖/角色规则 shadow；补合成与旧 100 回归 | shadow trace | 关 shadow | M1a 对比无意外 |
| M1c | 资格层执行；早退改为可修复缺口 | `on`，保留 legacy | 回到 legacy | 旧 100/v3 回归通过 |
| M1d | 有界 repair；每次调用/预算记录 | repair 开关 | 关 repair | repair 单次有界 |
| M2 | 引用角色、evidence、outcome、历史/API/前端 | `ECG_CITATION_ROLES=off/shadow/on`、`ECG_OUTCOME_CODES=off/on` | off/legacy | M1c 通过 |
| M3 | 多源通道/候选预算矩阵（先本地，再可选模型） | 新 runner/臂；恒等映射 | 保留旧 A–F | P1 稳定 |
| M4 | 路由/分级调用矩阵；local-first 评估 | `HEARTQA_POLICY_SHADOW`、`HEARTQA_LOCAL_FIRST`、预算 | 旧默认 | M3 结果 |
| M5 | trace/观测/看板；消融测试 | schema v2；旧字段保留 | 旧 schema 读取 | M2–M4 |
| M6 | 最终盲测 v4 | phase=blind；不可覆盖 | 不覆盖 v3/旧 100 | 代码冻结、预注册 |

顺序约束：

- M1/M2 不改变候选召回；不要用它们解释 H/T 的提升。
- M3 之前不要改默认 policy；M4 之前不要改默认 `decision`。
- M5 之前不要用新 trace 作为结论数据；M6 之前不要声称最终盲测。
- 任何阶段都不得按题号/实体名硬编码，不得改冻结 gold 来换取通过。

---

## 9. 测试与验收清单

### 9.1 单元测试（M1/M2）

- `build_needs`：单目标、多目标、属性、关系、比较、指代、aspect；需求 ID 稳定。
- `PropertyMatch` 回归：subject、left/right、count、category、否定、数值、单句、revision；保留当前 reason code。
- `EvidenceQualifier`：候选保留；eligible/selected 子集；limit 不丢 eligible；mandatory 缺失返回 partial/insufficient；关系 -> support，target/property -> direct；顺序确定性。
- 多实体：两个 target 只有一个 direct 时不得 `supported`；给出 missing target；M11 类拆分子问不替代集合覆盖。
- 链式：H22 类桥接卡为 support；v3 H/T 类 hop support 为 support；不能把 support 计入 direct；旧 100 legacy 不变。
- 安全：N05 仍为临床拒答；如果未来改口径，测试随之显式更新；不得通过放宽正则追 100。
- 旧结果兼容：缺 role 历史默认为 legacy；缺新字段的旧 JSON 可读；旧 `citation_ids` 语义保持。
- 版本/竞态：来源 revision 变化不能通过；shadow 不改变 `ranked`/`trial.eligible`；qualify 不增加检索/模型调用。

### 9.2 集成/接口（M2/M5）

- `/api/qa`、`/api/qa/stream`、`/api/qa/compare`：旧字段不缺失；新增字段不影响旧消费者；SSE 只有最终 result 拥有权威角色。
- 历史：新记录带 schema/evidence/roles；旧记录不猜测；登录/匿名/benchmark 保存隔离不变。
- 观测：benchmark/unmarked 不进入 online；`source` 在 `finish` 后保留；不记录问题/答案/附件/正文/密钥。
- 前端生产文件是 `app/web/app.js`；如果改 `frontend/src`，必须重新构建并验证真实 GUI/静态资源，不能只改源码。

### 9.3 评测（P0/P3）

- v3/v4 的 manifest 篡改、corpus 变化、suite 变化、gold 变化必须拒绝运行。
- 首次运行不可覆盖；phase 只能是 blind/posthoc；预注册 SHA 校验。
- bootstrap 同 seed 可复现；按题/unit 聚类；A–F 配对。
- 失败分类唯一、可对账；`route_provider:none` 不得算 provider 降级。
- 成本/延迟：provider 调用、token、金额未知、失败/重试；门禁失败退出非零。
- 旧 `final-85`、`first-blind-53`、`af.json`、旧 manifest 可读，缺字段 warning 不崩溃。

### 9.4 总体验收

- 现有测试在清空模型 key、无外网、无 Neo4j 的离线环境下通过；需要真实 provider 的测试单独标记。旧报告记录：默认 410 passed、21 skipped（均为 requires Neo4j），启用 Neo4j fixture 后 431 passed、0 skipped；本次审查**没有**重跑完整 pytest，P1/M1 实施前要先建立这一基线。
- 所有新结果带 suite/code/phase/role_mode；所有旧数字保持历史可读。
- N05 的安全口径不因分数被暗改；M11 的覆盖、H22 的角色、v3 的 H/T 候选召回都有对应测试或明确标注为缺口。
- 论文、任务书、冻结题集、既有文档不在本轮修改范围；本轮只交付设计和审查文档。

---

## 10. 需要确认的决策

| 决策 | 推荐 | 影响 |
|---|---|---|
| N05 安全口径 | 保留 `clinical`；新增 `safety_route/reason_code`；不为了 100 放宽 | 旧 100 仍 99/100；安全性不被分数驱动 |
| v3 的定位 | 作为开发集；不再称盲测 | 最终需新建 v4 盲测；论文同时报告 v3 首次 32 与当前 51 |
| 多跳引用 gold | `endpoint` -> direct，`hops[].support` -> support；v4 预注册 `strict_evidence`/`strict_direct` | 改变 v3 评分口径，需在最终盲测前冻结 |
| 当前树候选实现 | 先固定快照，逐项审查 `app/properties.py` 的广义性；不把 99 当泛化结论 | 防止后验规则被写进默认路径 |
| 默认策略 | 先保持当前默认；P2 证明 local-first 非劣且更省后再改 | 需要服务端/前端/测试同步 |
| 最终盲测资源 | 需要独立作者/保管人；若不可得，降级为“首次运行 holdout”并说明 | 影响论文外部有效性表述 |

---

## 11. 风险

- **并发修改**：当前树在审查期间仍有改动（`app/workflow.py` mtime 14:09；v3 code-snapshot 记载 13:57–13:59 并发修改）。在固定快照前，任何 99/51 都是移动目标；验收必须先停改、记录 code digest。
- **规则过拟合**：`properties.py` 的 left/right 字面规则在旧 100 的 D 组很有效，但当前 v3 的 D 组只有 9/10；H/T 仍 0。不能用“99/100”证明属性推理泛化。
- **旧题集饱和**：旧 100 的 candidate/eligible/direct 都是 1.0；继续优化会得到更多“通过”，但没有泛化价值。A–F 的旧结果也不能证明模型在新题集无效。
- **v3 已被看过**：v3 的首次 32 可保留为参考，但它已经进入开发循环；不能作为最终盲测。新 v4 需要新的题、新的 gold、独立保管。
- **安全/引用口径**：N05 的 clinical 与报告 expected insufficient 冲突；H22/v3 多跳的 support gold 与旧 strict 冲突。两个口径都必须显式决策，不能通过删 gold、删支撑、按题号修补或放宽安全正则来消除。
- **成本/延迟**：旧 A–F 没有完整 token/费用口径，Qwen token 为 0，DSH 绕过 gateway；P2 的成本结论必须先补计数。当前 `retrieval_api_calls` 不能当全请求预算。
- **观测隔离**：`observability.metrics` 不含 `source`，`finish` 更新 metadata 时可能影响隔离；P3 要显式合并并测试。
- **历史兼容**：旧 `qa_history.responses` 没有 role/schema；旧 `citation_ids` 与新角色并存。任何收窄 `citation_ids` 的动作都应放到单独的协议版本评估，不随本次升级顺带做。

---

## 12. 结论

1. 先把旧 100 的 99/100 与新 v3 的 32/51 分开；前者是饱和回归集上的后验结果，后者暴露了多跳候选召回的真实缺口。
2. 四条主线不变，但实验顺序变为：P0 可信评测 → P1 证据资格 → P1 引用角色 → P2 多源候选/预算 → P2 路由/分级调用 → P3 可观测/消融/最终盲测。
3. 目标架构的四个深模块是 `evidence.py`、`citations.py`、`outcomes.py`、`policy.py`；M1 先做 shadow，不把新规则直接接到默认回答；旧状态/旧字段/旧结果保持兼容。
4. N05 先按安全口径保留；H22/M11 不再只靠“题集通过”判断，而要靠角色与集合覆盖测试；v3 的多跳 support 必须在 v4 预注册前解决 direct/support 口径。
5. 本轮只交付设计与审查文档；没有改业务代码、冻结题集、论文/任务书或既有文档。
