# 问答架构复核与升级

HTTP 入口、模块职责、账号与附件边界及回归结果见 [FastAPI 分层改造与验收](API-ACCEPTANCE-20261216.md)。

默认种子 `textbooks` 含 2,073 个来源、2,207 段问答证据、2,421 个实体和 2,506 条关系。6 本开放教材的 98 个章节另有 13,575 段英文原文。

历史扩展实验使用 [HPO 2026-12-09 教学库](../benchmarks/results/hpo/report.md)。app.phenotypes 将一条定义及所有直接父级投影为一个段落，SQLite 保留发布版本、原文与主实体索引。Neo4j 批量写入版本、段落及带支撑关系。benchmarks.audit_hpo 与 benchmarks.hpo_eval 核对原始词条、FTS 和图谱。只作父级关联的索引节点不计入段落。

混合检索和 SAG2 可启用 endpoint_lookup。两轮扩展与重排之后，chain.follow 先验证每步关系，只有缺少末端解释且未耗尽支撑名额时，才查询终点直接段落。补入前后均核对关系，保留支撑段落并重新打分。页面默认打开该选项，接口为兼容历史基线默认关闭。复合问答会将没有新主语的终点定义请求附在关系问句上。

新增的 [SAG2 段落模型与四组评测](../benchmarks/results/passages/report.md) 在路径选择之后生效。recall.collect 将 scorer 传给 sag2.search。原规则与仅模型评分保留扩展顺序，两种重排先为有上限的备选列表评分，再按本轮剩余名额选入。检索完成后仍由 chain.follow 在实际保留段落中验证方向和终点。导出评测的进程与在线问答隔离。

2026-12-15 ｜ 基于本地知识图谱与检索增强的医疗常识问答系统设计与实现

## 结论

保留 FastAPI、LangGraph、SQLite 和 Neo4j 的单体部署，优先拆开检索、证据充分性判断和最终发布校验。旧版 full 教学库 53 份来源共 97 段，暂时没有性能证据支持引入独立向量库、消息队列或拆分服务。说明书初稿第 4 章的分层仍适用。[说明书](thesis.docx)记录七模块验收基线。后续扩充见[组合检索对照](../benchmarks/results/atlas/report.md)。

app/terms.py 统一识别全角、半角和别名，并保留原问题中的字符位置。app/planning.py 解析目标术语、属性和关系步骤。app/recall.py 在单个请求内取得候选。app/retrieval.py 核对候选是否能支持问题。app/chain.py 从问题识别有向关系和所问属性，逐步在已召回的证据中核对。app/sag2.py 对文档和图谱排名进行融合，按需要从种子正文中激活新词，执行最多两轮检索。关系声明须来自已发布段落，词项本身不能充当证据。只有中间关系和最终解释都有直接出处，才按顺序输出摘要。app/qa.py 复核引用、发布状态和名额。图谱失效时手动模式明确报错，自动关系查询在本地继续词项扩展。

交接基线 d5f2115 的 30 题工程回归已覆盖常见问答。但“请介绍 Holter 记录器的电池容量”会被识别为定义题，两路均可找到 Holter 的定义。定义有真实出处，仍然缺少电池容量信息。加大召回数或更换选路器无法从现有资料中补出该属性。[冻结题对照](../benchmarks/results/dsh-review/report.md)单独衡量此类误答。

## 当前实现

### 问答交付与版本一致性

普通和流式问答在附件处理、可选生成和输出校验完成后，通过 `personal.finalize` 复核引用与子问依赖版本。默认复用请求连接，每次读都开启短事务。启用历史时，最终复核和历史写入在同一写事务中完成。若组装后到交付前来源失效，普通请求返回 409，已开启的 SSE 以状态为 409 的 error 事件结束，不再返回成功结果。

两路和三路对照还会核对数据库标识、发布计数和有效版本集合。即使中间发布又回滚到了原版本，对照仍须重试。未发布草稿不改变发布计数。

教材语义搜索在模型关闭或阅读索引缺失时按当前可见书章统计范围，直接执行全文检索并返回降级状态。索引可用时，只取可见书章范围内的段落参与向量排序。

### 审核队列分页

`GET /api/revisions` 的响应体仍是草稿数组。响应头 `X-HeartQA-Draft-Version` 取同一读事务中最近一次建草稿、通过、退回或发布的审计序号。后台每次取 200 条，展示前 199 条，保留下一条 ID 校验分页边界。继续加载时若版本变化或边界 ID 不符，重新读取首页与所选修订，保留未提交的表单。旧后端没有该响应头时仍检查边界 ID，无法识别顺序不变的审核变化。

### 工作流

~~~mermaid
flowchart TD
    A["FastAPI 接收问题"] --> B{"紧急或诊疗请求？"}
    B -->|是| Z["分流并结束"]
    B -->|否| C["拆题、消解指代、分配引用名额"]
    C --> D{"当前子问选路"}
    D -->|RAG| E["SQLite FTS5 / BM25"]
    D -->|SAG| F["Neo4j 实体与有出处的关系"]
    D -->|连续关系| R["BM25 和 Neo4j 分别召回"]
    R --> T["RRF 融合 → 本地评分与词项扩展，最多两轮"]
    T --> G
    E --> G["候选排序与逐步核对出处"]
    F --> G
    G --> H["按配置复核当前子问的候选编号"]
    H -->|支持或关闭复核| I["核对覆盖范围、生成、检查发布版本"]
    H -->|证据不足| J{"自动模式且尚未换路？"}
    J -->|是| D
    J -->|否| K["记录该项缺口"]
    H -->|超时、无效输出或服务故障| K
    K --> L["收集子问结果"]
    I --> L
    L -->|还有子问| C
    L -->|完成| M["复核引用预算与版本，汇总结果"]
~~~

图示为业务分工。LangGraph 的 retrieve 和 retry 节点都调用同一条子问处理链。复核服务由运行上下文注入，未单独增加图节点。单问完成校验后直接返回，复合题在汇总时复查较早的引用。SAG 以图谱候选为准，同分时仍使用词法排名，不能称为纯图消融。项目的 SAG 与上游 SAG/SAG2 应分别描述。

### 子问结果契约

`contract.version=1` 附在单子问响应顶层或复合响应的每个 `subanswers[i]` 上。业务汇总、追问、历史投影与影子复核从该契约读取元数据。展示回答继续使用原有字段 `status`、`answer`、`claims` 和 `citations`，诊断信息继续从 `trace` 查看。

| v1 字段 | 写入方 | 读取方 | 缺省行为 |
|---|---|---|---|
| `version` | `subquestion_result.blank()`（新契约恒为 1） | `get()`、`view()`、`ensure()` | 缺失或不为 1 时按无契约处理，由 `legacy()` 从旧字段推导 |
| `id`、`question`、`status` | QA 收口、工作流编号 | 汇总与历史 | 未赋值为 null，展示使用响应字段 |
| `intent`、`entities` | 检索解析成功后立即写入，包括随后要求澄清的分支 | 工作流追问与证据复核 | 解析失败时意图为 null、实体为空列表 |
| `target_entities`、`excluded_entities` | 工作流角色计划 | 汇总与影子复核 | 空列表 |
| `depends_on`、`reference`、`reference_failed`、`context_sources` | 工作流依赖解析 | 追问与引用校验 | 依赖、来源为空列表，指代为 null，失败标记默认 false |
| `source_revisions`、`citation_ids`、`support_paths`、`candidate_ids` | QA 证据组装 | 版本复核与引用汇总 | 版本映射为空对象，其余为空列表 |
| `chain`、`chain_endpoint`、`chain_complete` | QA 检索结果 | 证据复核、追问与灵枢摘录 | 标记为 false，终点为 null。仅完整链限定摘录末句 |
| `gap`、`selected`、`route_provider`、`route_backup`、`review_decision`、`fallback` | QA 返回时保存本次路由和复核决定 | 工作流重试；历史 `method`（复合结果先按各子问 `selected` 汇总） | 回退标记为 false，其他值为 null；`selected` 缺失时历史 `method` 仅在无有效契约的旧响应中回退 `trace`，再回退保存键。没有可用路径时不重试 |

历史 `method` 的复合结果投影先读取各 `subanswers[i]` 契约（无契约时由 `legacy()` 从该子问 `trace` 推导）的 `selected`，按与 `qa.assemble` 相同的 common 规则汇总：唯一值取该值，多个不同值记 `mixed`，均为空则为空并回退保存键；只要存在有效 v1 契约，就不再读取顶层诊断 `trace.selected`。旧版兼容层还会从 `trace.roles` 中 `role=="excluded"` 的提及恢复 `excluded_entities`。实现与缺省字段见 [subquestion_result.py](../app/subquestion_result.py)。

分阶段迁移的调用点：

- 本 PR（阶段 A）：`app/qa.py` 的 `_answer_one.done`/`_gap`/`assemble`，`app/workflow.py` 的 `collect`/`batch`/`_write_contract`/`_attach_plan_trace`/`_needs_retry`/`_retry_result`，`app/entity_roles.py::follow`，`app/personal.py::save`，`app/lingshu.py::grounded`。
- #18 规划契约影子：`app/plan_adapter.py::trace_shadow` 的 `actual.entities` 与 `legacy.target_entities` 改读 `subquestion_result.view(row)`；无契约旧响应走 `legacy()`。
- #19 证据资格影子：`app/retrieval.py::retrieve` 同时写入公开投影 `trace["qualification_shadow"]` 与侧信道 `shadow["qualification"]`；`app/workflow.py` 的 `collect`/`batch` 把 `_shadow_inputs` 收集到 `State.qualification_shadows`，不进入响应。
- #20 子问复核影子：`app/qa.py::subquestion_review_shadow` 接收显式 `shadow_inputs` 参数，`_subquestion_shadow_record` 从契约视图读取 `target_entities`、`excluded_entities`、`intent`、`depends_on`、`reference_failed`、`support_paths`、`chain`、`gap` 与候选顺序；`app/workflow.py::_answer` 传入 State 的 `qualification_shadows`，不再从 `trace.qualification_shadow` 反推资格结果。

| 职责 | 代码 | 约束 |
|---|---|---|
| 拆题与选路 | workflow.py、compound.py、decision.py | 紧急和诊疗先分流。手动路径固定。Jev 只参与自动选路 |
| 术语与问题规划 | terms.py、planning.py、focus.py | 拆题及检索共用标准化逻辑。保留已下架术语的名称，防止回退到更短的有效别名 |
| 证据候选 | recall.py、retrieval.py、store.py、graph.py | SQLite 管理发布版本。Neo4j 投影提供关系支撑。默认先召回 16 条候选，复核后再分配直接引用名额 |
| 复核策略 | review.py | 每次工作流创建一个 EvidenceReview。只传当前子问、所指实体名及候选摘要和摘录，只接受范围内不重复的整数编号 |
| 运行时 | dsh.py、dsh.yml | SDK 承担一次本地调用。隔离临时目录，限制模型与目的地址，拒绝工具，完成态和 HTTP 响应均需核验 |
| 发布与回读 | qa.py、main.py | 核对所选段落、路径旁证及版本，保留已答子问。复核通过也不能覆盖已下架版本 |
| 观测与评测 | workflow.py、observability.py、board.py | 根与节点子 span 只带技术指标；看板隔离合成评测并只读技术元数据与本地冻结报告 |

一次工作流从首次复核开始计时，后续子问和换路共用截止时间。超时后不再启动新模型调用，已有答案仍进入汇总。两路对照各自拥有相同预算。该预算不包含首次复核前的检索、进程关闭等待和其他生成器耗时。每进程同一时间只运行一个复核，忙时返回 busy。当前逐项启动 SDK 以隔离会话，吞吐量有待实测。

LangGraph 节点在真实执行期间分别建立 `node.screen`、`node.plan`、`node.prepare`、`node.retrieve`、`node.retry`、`node.collect` 和 `node.assemble` 子 span，并挂在根 `heartqa.qa` 下；观测失败不改变问答结果。管理员看板通过受保护的接口汇总在线 metadata、离线 Scores 和本地独立多跳报告，不读取用户问题、回答、附件或引用全文。独立题集与四方案结果见[本轮报告](../benchmarks/results/independent/report.md)。

## 离线决策模型

显式传入 decision=trained 且 mode=auto 时，app/router.py 读取 data/route-model.json。模型用四个逻辑回归估计器分别预测各路的证据覆盖表现。app/decision.py 在安全分流、问题规划之后和首轮检索之前调用模型。模型失败、没有锚点或不在训练预算内时明确记录规则回退。模型输出只决定第一步检索，后续证据门槛、换路条件和引用预算仍由原有工作流执行。原有 Jev 可选接口独立保留。

[训练脚本](../benchmarks/train_router.py)只接收匹配旧库指纹的服务。[评测脚本](../benchmarks/cardio.py)校验题集、模型和语料，核对新增出处与训练来源相互独立。详细指标和局限见[留出评测](../benchmarks/results/cardio/report.md)。

## 请求内复用与证据边界

1. 每个问答或对照请求创建一个 Recall。相同发布版本集合、扩展后的查询文本和候选上限才能复用 BM25 结果。图谱使用版本集合、有序实体编号及候选上限。只有原始候选可复用，各路复核器、排序、证据链和回答分开处理。请求结束后释放。跨请求保留的是目录投影、别名匹配规则和语料统计。
2. 自动模式优先让直接问题走文档检索，有明确关联的比较题走项目图谱 SAG，连续关系题走组合检索。若所有已发布摘要都缺少指定属性，记录 unsupported_aspect 并停止换路。复合问题仍逐项核对，汇总时移除已经下架的引用及其路径。
3. 对应 [SAG2 论文](https://arxiv.org/abs/2610.22588)的候选评分与词项扩展，本项目默认使用本地规则，另提供针对关系题训练的段落评分器。第一轮获取一半名额作为初始池，目标关系已确定时优先检索能支持所问属性的目标段落。每次扩展后重新核对关系和属性，缺失时不给出残缺的关系链。候选上限约束进入核验的去重段落数，底层索引可能读到更多行。
4. GET /api/explore/{entity} 从当前术语按层读取相邻关系，最多三层，节点数限制为 5 至 50，关系条数不超过节点上限的四倍。每条关系的起点、谓词、终点和支撑段落必须符合 SQLite 已发布记录。图服务中途失败时从起点按本地关系重查，版本变更返回 409。达到展示上限时标注截断，切换中心可继续探索。原有 /api/graph/{entity} 仍依赖 Neo4j。
5. 网页使用内置 SVG 绘制图谱。链接只携带实体和版本化关系键，当前查询匹配成功才高亮。关系引用与最终解释的直接引用分开展示，最终解释在问答页核对。详见[验证口径及结果](../benchmarks/results/architecture/report.md)。
6. 设置 `HEARTQA_MODEL_LEDGER=1` 后，一次问答的普通请求与流式生成共用一个脱敏模型调用账本，终态统计在 `trace.model_budget`；默认关闭时仍走原路径。生命周期、计数、取消语义与 trace 字段见 [R3 模型预算账本](R3-MODEL-LEDGER.md)。

## 2026-12-18 架构收敛：R3 唯一集成版本（#25）

2026-12-18 的权威集成分支为 `codex/architecture-convergence-20261218`：以 main 的 #23（`e74361d`，已含安全终止、混合排除、fusion 贡献与最终顺序修复）为主干，在 #25 的 merge `2676de0` 上依次合入 #26、#28、#27，合并 R3 候选 `a113218`（#16–#21）的增量能力。候选分支、`feat/r3-integration` 与中间的 `codex/conv25-20261218` 自此只作为能力来源和历史证据，不再作为第二套集成目标；线上默认开关和策略没有切换。

### 调用顺序与模块职责

1. `screen`：`workflow.boundary` 先判紧急/诊疗请求，命中即终止图，不进入 planning、检索、附件或模型调用。
2. `plan`：沿用 `compound.split_question` / `jev.propose` 的本地规划；规划完成后、`prepare` 之前，仅当 `HEARTQA_PLAN_CONTRACT=shadow` 才调用 [plan_adapter.py](../app/plan_adapter.py) 的 `build_shadow`。它基于 [plan_contract.py](../app/plan_contract.py) 生成只读的 `trace.plan_contract`（原始/校验后/实际目标及稳定子问 ID），不回写正式目标，不检索、不外呼。
3. `prepare`：写入 1-based 稳定 `subquestion_id`，供后续资格、claim 和复核共用。
4. `retrieve`：`app.recall.collect` 产出候选和 [recall_ledger.py](../app/recall_ledger.py) 的有序账本（运行时的逐跳/阶段账本已移出 `benchmarks`，评测侧只复用同一份实现）。若 `HEARTQA_EVIDENCE_QUALIFY=shadow`，[qualification_adapter.py](../app/qualification_adapter.py) 在同一有序候选和已加载发布快照上逐子问做资格影子判定，写 `trace.qualification_shadow`；`aggregate` 另写脱敏的 `trace.qualification_shadow_summary`。影子不筛选、不重排、不增加检索。
5. `answer` 模型预算：`model_budget.answer_ledger(q)` 在 `workflow.answer` 建立一次问答账本，HTTP 的 `_events`、`/api/qa/stream` 每一步 `next()`、`/api/qa/compare` 以及 `lingshu.generate` 都共用同一个账本，终态写 `trace.model_budget`。只有打开 `HEARTQA_MODEL_LEDGER` 才创建。
6. 图结束后：仅当 `HEARTQA_SUBQUESTION_REVIEW=shadow`，才由 [review_assembly.py](../app/review_assembly.py) 的 `run_shadow` 基于 `plan_contract` + `qualification_shadow` + [subquestion_review.py](../app/subquestion_review.py) 装配 `trace.subquestion_review`。它是 #11/#20 的唯一正式影子入口；旧的 `qa.subquestion_review_shadow` 包装已删除。
7. 安全终止（保留 #23）：紧急/诊疗请求只剩 `screen` 节点。若复核影子开关打开也不读库、不建库、不外呼；`trace.subquestion_review` 为 `status=skipped, stage=safety, reason=safety_screen, safety=<urgent|clinical>`，`node_counts` 全 0、`applied=false`、无 `projected_status`，账本 attempts 为 0（有 `HEARTQA_MODEL_LEDGER` 时 `halted_by=safety_blocked`）。

| 能力 | 正式模块与入口 | trace |
|---|---|---|
| #16 逐跳/阶段账本 | `app/recall_ledger.py`，`app/recall.py` 直接调用；`benchmarks/multihop_ablation.py` 仅 re-export | `trace.recall_ledger` |
| #17 请求级模型预算 | `app/model_budget.py`、`app/api/questions.py`、`app/workflow.py` | `trace.model_budget` |
| #18 QuestionPlan 影子 | `app/plan_contract.py`、`app/plan_adapter.py`、`workflow.plan` | `trace.plan_contract` |
| #19 证据资格影子 | `app/qualification.py`、`app/qualification_adapter.py`、`retrieval.retrieve` | `trace.qualification_shadow`、`trace.qualification_shadow_summary` |
| #20 复核装配影子 | `app/subquestion_review.py`、`app/review_assembly.py`、`workflow._answer` | `trace.subquestion_review` |
| #21 离线配对验收 | `benchmarks/r3_acceptance.py`、`benchmarks/r3_budget_probe.py`（仅评测，运行时从不导入） | 无 |

### 开关、默认路径与关闭方式

未设置任何 `HEARTQA_*` 阴影开关时走原路径：不导入/不调用影子适配器，不新增上述 shadow trace 字段，响应、SSE 事件顺序、引用与默认选路不变。开关按请求读取环境变量，无需重启；撤销对应环境变量或设置为其非启用值即回到旧路径。没有 enforce 模式，任何开关都不会把影子结果应用为正式答案。

| 环境变量 | 唯一启用值 | 默认/关闭 | 说明 |
|---|---|---|---|
| `HEARTQA_PLAN_CONTRACT` | 精确小写 `shadow` | 未设或其它值不启用 | 只写 `trace.plan_contract`；`1`/`enforce`/`SHADOW`/带宽空格都不启用 |
| `HEARTQA_EVIDENCE_QUALIFY` | 精确小写 `shadow` | 未设或其它值不启用 | 只写资格影子 trace；旧过滤仍负责实际候选 |
| `HEARTQA_SUBQUESTION_REVIEW` | 精确小写 `shadow` | 未设或其它值不启用 | 只走 `review_assembly.run_shadow`（唯一入口）；不再调用旧 #11 包装 |
| `HEARTQA_MODEL_LEDGER` | 真值 `1`/`true`/`yes`/`on`（strip 后小写） | 未设/假值不启用 | 一次问答共用一个账本；未启用时 gateway 走原路径 |
| `HEARTQA_MODEL_MAX_ATTEMPTS` | 整数 | 未设不设总额 | 普通与流式真实传输尝试合计上限 |
| `HEARTQA_MODEL_DEADLINE_MS` | 正整数毫秒 | 未设不设问答级截止 | 每次发送前检查剩余时间 |
| `HEARTQA_MODEL_TRAFFIC` | `online`/`offline` | 缺省 `online` | 只用于分类汇总 |
| `HEARTQA_MODEL_CORPUS_VERSION` | 任意字符串 | 缺省 `unversioned` | 进入请求去重 key |

### 保留的 #23 回归与旧 R3 候选去留

- **保留 main 修正**：`plan_contract` 的 `attribute_excluded` / `exclusion_scope`（attribute、entity、mixed）及混合句“仍对整实体排除报错”；`architecture_ablation` 的外呼门与 receipt 对账；`recall.py` / `recall_ledger` 的 `fusion_provenance` 贡献者、`final_candidates` 实际返回顺序；`source_contract.gate_draft_import`；以及安全终止。
- **候选增量保留**：`review_assembly`（#20）、`benchmarks/r3_acceptance.py` 与 `r3_budget_probe.py`（#21）、#17 的共享账本/流式关闭/`usage_unknown`、#18 的脱敏稳定 ID 适配器、#19 的逐子问资格影子与损失归因、`app/recall_ledger.py` 的 `audit_multihop`/`build_hop_ledger`（#16）。
- **单一入口**：`HEARTQA_SUBQUESTION_REVIEW=shadow` 只由 `review_assembly` 处理；旧 `qa.subquestion_review_shadow` 及其 `test_qualification_adapter.py` 旧版接口测试已移除。`test_qualification_shadow.py` 保留并补上 #23 main 的 `dimension` 拒绝回归（`unsupported_dimension`，不再把带 dimension 的 QueryPlan 近似为 target_only）。
- **主线集成验收** 见 [81c8de4 → f402e1b](../benchmarks/results/r3-acceptance-20261222-f402e1b/README.md)，公开 368/368、含受控历史 404/404。
- **历史配对回执**：[#21 历史回执](../benchmarks/results/r3-acceptance-20261218/summary.json) 对应 `55d2ae7→ca2cd13`。[#25 前次受测提交回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad/README.md) 对应 `80c3faf→a73f7ad`（merge PR #50 / `af95e32`）：公开离线（`--skip-history`）368/368 通过；含私有历史回放 404/404 单列于[私有历史回执](../benchmarks/results/r3-acceptance-20261220-a73f7ad-private-history/README.md)。两份回执均 `worktree_clean=true`、`post_candidate_files=[]`；`execution_head` 记为受测提交 `a73f7ad`，回执提交只含证据/文档。上一轮 [#25 1702b48 回执](../benchmarks/results/r3-acceptance-20261219-1702b48/README.md)（`80c3faf→1702b48`，368/368；[私有历史](../benchmarks/results/r3-acceptance-20261219-1702b48-private-history/README.md) 404/404）与旧 [#25 候选回执](../benchmarks/results/r3-acceptance-20261219-398f4a5/README.md)（`80c3faf→398f4a5`，322/322，私有历史未核验）保留作历史。真实 Neo4j compare 默认/expanded 正常回答路径仍因本机无 Neo4j 环境未验证（answered 仅覆盖 503，见 [R3 验收文档](R3-ACCEPTANCE-20261218.md)）。
- **当前默认与 contract 视图**：`benchmarks/r3_acceptance.py` 的 `BASELINE_SHA=80c3faf…`，候选缺省取运行时 `git rev-parse HEAD`（`CANDIDATE_SHA=None`）。`formal_view` 默认保留 #28 additive `contract`；`baseline==off` 用 `legacy_formal_view`（`include_contract=False`）比对旧正式视图。候选的单问和每个子问均校验 contract 存在性及 off==on 相等。详见 [R3-ACCEPTANCE-20261218.md](R3-ACCEPTANCE-20261218.md) 文末补充。
- **无反向依赖**：`app/` 运行时代码不 import `benchmarks`；`benchmarks/multihop_ablation.py` 从 `app.recall_ledger` 导入共享实现（包含带 `settings=` 的 `build_hop_ledger`）。

### #26–#28 收尾：独立校验、共享执行、业务契约

- **#26 独立聚合校验**：`benchmarks/aggregate_contract.py`（`aggregate-extractive-response` v1.0）不导入 `app.*`，按抽取式响应格式独立校验总正文、子问顺序、顶层 claims 与子问展平、引用与 `subquestion_id`，失败返回 `contract_failed_fields`。`benchmarks/dsh.py::check` 与 `benchmarks/r3_acceptance.py::validate_paired` 复用同一 `validate`（后者新增 40 条 check），`summary_ok` 以 `contract_ok` 为前提。若 #2 的 holdout 误拒宽限以后合入，必须先加 `if not row.get("contract_ok"): return False`（当前 main 尚未合入 #2）。
- **#27 共享子问执行**：`app/subquestion_execution.py` 统一 `unit_scope`/`answer_attempt`/`retry_result`/`merge_part` 与阶段预算；串行与 `ECG_PARALLEL_SUBQUESTIONS=1` 的 `batch` 只差调度。并行任务用 `copy_context()` 绑定同一请求 ledger 与子问 ID，重试或试跑的真实 attempt 均入账，最终引用按原顺序结算。默认仍串行、原开关值不变，`trace.parallel_stages` 仅在并行时出现。已知限制：有限 `HEARTQA_MODEL_MAX_ATTEMPTS` 下，并行试跑可能比串行更早耗尽共享额度（可致第三问 insufficient），不能宣称该配置串并行等价。
- **#28 业务契约与 Trace 解耦**：`app/subquestion_result.py` v1 为每个子问/单问结果输出 additive `contract`；`qa.assemble` 的 context_sources/source_revisions/support_paths、`workflow.collect` 的 previous、`entity_roles.follow`、`personal.finalize`、`plan_adapter` 与 `review_assembly` 改读契约（无契约的旧输入用 legacy 视图），trace 只是业务判断后的投影。资格影子改走 State `qualification_shadows` 显式侧信道，`review_assembly.run_shadow(..., qualification_shadows=...)` 不再从公开 trace 反推。200 题三开对照：正式 status/answer/claims/citations 不变；仅 `trace.subquestion_review` 影子记录有 60 条差异（3 条 answered→insufficient，由链式 target 的契约视图迁移引起），这是已记录的影子迁移差异，不影响正式答案。
- **早期开发验证**：当轮 `pytest -q -rs` 1101 通过、25 跳过，#27 合并后默认、三开与并行加 ledger 各 1093 通过、25 跳过。`48af36d` 相对 `e74361d` 的 R3 配对通过 281/281。当前受测提交 a73f7ad 的公开离线 368/368、含私有历史 404/404 与全量 `pytest -q -rs` 1174 passed/25 skipped 见上方 #25 回执及 [R3 验收文档](R3-ACCEPTANCE-20261218.md)；上一轮 1702b48 的 368/404 与 1163 passed/25 skipped 保留为历史。

## 存储和运行约束

- 检索层返回候选、排序依据、路径及版本。属性类请求在分配引用前校验所问内容，定义不能自动满足具体属性。最终输出仍受独立的整题引用预算约束。
- 在 SQLite 短事务里获取已发布版本。每个进程根据库路径和非草稿版本状态缓存一份只读目录。JEV 决策和查询图谱前已释放检索阶段的 SQLite 事务。发布前先校验草稿，再在写事务外备份和同步图谱，最后取得写锁复核发布集合、版本及审核结果，提交全文索引和发布状态。汇总时重查可见版本。详见[模型网关与维护任务](PLATFORM-ACCEPTANCE-20261216.md)。
- 同一问答请求的多个子问、重试和 shadow 观察器共享一个请求级发布快照视图（一个连接、一份不可变 payload，active ids 与 withdrawn ids 复用）；每次使用前读 `publication_epoch`（附带库实例随机 `token` 防止同路径换库碰撞），epoch 由 revision 状态触发器维护，变化即整份重载，不跨请求复用；非请求快照与请求视图共享进程级缓存键并同步失效。`HEARTQA_REQUEST_SNAPSHOT=0` 关闭并回退逐次读库。发布版本仍以 `source_contract.publication_digest` 为准。详见[检索请求级快照复用](RETRIEVAL-SNAPSHOT.md)、[首测报告](../benchmarks/results/retrieval-snapshot-20261218/report.md)与[修复后复测报告](../benchmarks/results/retrieval-snapshot-20261219/report.md)。
- 同源浏览器页面复用 HTTP 合约。修改资料前保存 SQLite 快照，恢复时新建目标库、撤销会话、重建全文索引。Neo4j 是可重建投影。
- [14 题与合成负载](../benchmarks/results/acceptance/report.md)用于回归。检索规则仍受措辞影响，尤其需要未见属性、多候选冲突、关系缺边的盲测。独立 Bolt、Uvicorn 和 SDK 正例需单独验证。默认链式子问依赖与共享预算按序处理；只有显式 `ECG_PARALLEL_SUBQUESTIONS=1` 才走并行阶段，且子问依赖按阶段隔离、共享预算按串行语义收口（见上与[并行实验](../benchmarks/results/parallel/report.md)，2026-12-18 复跑 38/38 一致、22 道分阶段，P50 串行 19.55 ms、并行 23.10 ms，并行未加速）。


## 知识库统一发布一致性边界与恢复顺序（#36）

- **模块依赖方向（#82）**：`source_contract` 只保留声明、摘要、预检、审核规则与发布门禁（`enforce_publication`）；`store` 与 `vector_index` 可依赖它，但它不再反向导入两者。批量激活 `publication.apply_batch` 与索引可用性报告 `publication.index_availability` 属于上层协调层；`tests/test_import_cycles.py` 对 `app/` 的 AST 导入图（含函数内 import，排除 TYPE_CHECKING）做无环与可达性回归。
- **统一协调入口与严格执行顺序**：单篇发布（`publication.publish`）、批量来源契约导入（`publication.publish_batch`）、下架（`publication.withdraw`）与回滚（`publication.rollback`）共用进程互斥锁 `_changes`，其中单篇发布、批量导入和回滚按下列流程切换版本。下架只移除活跃版本，具体流程见下文。
  1. **只读校验预检**：校验来源契约审批、版本基线、实体目录冲突（批内冲突与输入顺序无关）、重复来源及相同内容摘要去重（已契约来源相同内容不递增有效版本；未通过项不触发备份与写库）。
  2. **发布前快照备份**：在写事务外执行 `backup.snapshot()`，生成经 `PRAGMA integrity_check` 校验且撤销 `session` 的独立 SQLite 快照；备份失败立即中止，旧版本完全不变。
  3. **新版本图谱预备与索引核对**：启用 Neo4j 时，在切换读路径前执行 `_stage_graph()`，同步本次目标版本及历史缺失的活跃版本，并调用 `synced_revisions` 核对预期活跃版本集完整落库；同步或核对失败返回 `503` 且不切换 SQLite。图谱核对能力判断统一使用 `graph.revision_sync_status()` / `graph.can_verify_revisions()`，由发布协调、图谱补齐任务与可用性查询共用同一谓词。
  4. **切换读路径（SQLite + FTS5 单事务原子提交）**：在 `BEGIN IMMEDIATE` 事务中复核活跃发布集合、内容与契约审核状态（冲突返回 `409`），同事务原子更新 `revision.state`、`passage` 与 `lex` 全文索引并写审计日志；任一写入失败整批回滚，未提交的图谱 staged revision 因不在 SQLite `published` 集合内对所有读路径不可见。单篇发布与回滚共用 `_single_transition()` 编排同一「校验预检 → 备份 → 图谱预备 → 写事务复核 → 状态切换」骨架，仅验证/提交动作与冲突提示不同。
  5. **异步向量刷新隔离**：SQLite 提交完成后在锁外调用 `trigger_refresh()` 入队后台 `Jobs` 向量刷新；入队或构建失败均保留已提交的版本。入队抛错时协调器尝试写入 `vector_refresh_failed` 审计日志。入队后构建失败记录在任务状态中，可另查向量索引可用性。
- **批次结果审计**：`publish_batch()` 把批次结果以未截断 JSON 写入 `batch_publish` 审计（`batch_id`、`created`、`skipped`、`rejected`、`publication_before`、`publication`）；无接受项时按是否有拒绝写 `batch_publish_rejected` 或 `batch_publish_skipped`，同样包含被拒/跳过来源与原因，请求结束后仍可按批次重建操作结果。
- **下架流程**：已下架的版本直接返回，其他非发布版本返回 409。对已发布版本，先记录活跃版本集合并备份，再在写事务内复核集合，变化时返回 409。通过后调用 `store.retire`。下架跳过图谱预备，读路径按 SQLite 活跃版本过滤旧图数据。下架成功后由维护接口在锁外触发向量刷新。
- **跨存储一致性保证边界**：
  - **SQLite + FTS5（强一致原子切换）**：`revision.state` 与 `lex` 始终在同一 SQLite 事务内切换，进程内 `store.snapshot` 按 `(库路径, 非草稿版本状态)` 缓存并即时失效，读写并发期间不会出现半发布或跨版本混读。
  - **Neo4j（可选，版本作用域硬过滤）**：所有图谱读路径（`retrieve`、`neighborhood`）均先验证 SQLite 当前 `published` 版本集合已全部同步并按 `rev IN $revs` 硬过滤，读后再次核对活跃版本集合（变更返回 `409`）。未配置 `NEO4J_URI` 时自动跳过图谱同步，`GET /api/admin/knowledge/availability` 返回 `neo4j.state="unavailable"`（`reason="not_configured"`），本地 RAG/SAG2、Wiki 与本地关系探索正常运行。
  - **向量索引（异步内容寻址，不跨版本混读）**：`vector_index` 以当前活跃 `cards` 的内容哈希集合过滤查询矩阵，旧版或已撤回段落即使暂存于磁盘也不会被召回；刷新未完成或失败期间，`/api/admin/knowledge/availability` 与问答 `trace.vectors` 显式报告 `partial`/`stale`（未配置向量模型时为 `disabled`）。
  - **撤回失效范围**：`POST /api/revisions/{rid}/withdraw` 提交后，被撤回来源的正文与 FTS、`GET /api/evidence/{pid}`、`GET /api/wiki` 与 `/api/wiki/{entity}`（含共享实体的段落/关系/关联项）、`GET /api/graph/{entity}`、`GET /api/explore/{entity}`、`source_contract.trace_citation`/`trace_relation`/`scoring_units`、问答（`rag`/`sag`/`semantic`/`compare`）、进程快照缓存、向量矩阵缓存及历史追问（`dialogue.topics`/`reply_to`）立即失效，不再被新回答使用。
- **失败恢复顺序**：
  1. 确认当前 SQLite 活跃版本与 `backups/` 快照完好（`GET /api/admin/sources`、`GET /api/admin/knowledge/availability`）。
  2. 若备份/图谱/SQLite 阶段失败或发布过程中断，旧版本保持可读；服务重启时 `lifespan` 自动执行 `store.init()`、图谱全量活跃版本补齐与异步向量刷新。
  3. 人工恢复按顺序执行：补齐图谱（`POST /api/admin/graph/sync` 或重放幂等导入 `POST /api/admin/source-contracts/import` / `POST /api/revisions/{rid}/publish`）→ 触发向量重建（`POST /api/admin/jobs {"kind":"vectors"}`）→ 核对 `GET /api/admin/knowledge/availability` 四类索引均恢复 `ready`（未启用 Neo4j/向量时为对应 `unavailable`/`disabled`）。
- **回退步骤**：
  - **在线版本回滚（优先）**：调用 `POST /api/revisions/{rid}/rollback`（经由 `publication.rollback`），复用相同的「校验 → 备份 → 图谱预备与核对 → SQLite+FTS 单事务切回旧版本 → 异步向量刷新」流程；重复回滚幂等且不重复触发备份与刷新。
  - **离线快照恢复（数据库异常时）**：停止服务 → 执行 `python -m app.backup --restore <BACKUP_SQLITE> <NEW_DB>`（校验完整性、撤销全部 `session`、按已发布版本重建 `lex` 全文索引并记录 `restore` 审计）→ 将 `ECG_DB` 指向 `<NEW_DB>` 启动服务（`lifespan` 自动同步 Neo4j 并刷新向量）→ 调用 `GET /api/admin/knowledge/availability` 验收。