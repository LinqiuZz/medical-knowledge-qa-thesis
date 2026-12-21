# 问答架构复核与升级

HTTP 入口、模块职责、账号与附件边界及回归结果见 [FastAPI 分层改造与验收](API-ACCEPTANCE-20261216.md)。

默认种子扩展为 [HPO 2026-12-09 教学库](../benchmarks/results/hpo/report.md)。app.phenotypes 将一条定义及所有直接父级投影为一个段落，SQLite 保留发布版本、原文与主实体索引。Neo4j 批量写入版本、段落及带支撑关系。benchmarks.audit_hpo 与 benchmarks.hpo_eval 核对原始词条、FTS 和图谱。只作父级关联的索引节点不计入段落。

混合检索和 SAG2 可启用 endpoint_lookup。两轮扩展与重排之后，chain.follow 先验证每步关系，只有缺少末端解释且未耗尽支撑名额时，才查询终点直接段落。补入前后均核对关系，保留支撑段落并重新打分。页面默认打开该选项，接口为兼容历史基线默认关闭。复合问答会将没有新主语的终点定义请求附在关系问句上。

新增的 [SAG2 段落模型与四组评测](../benchmarks/results/passages/report.md) 在路径选择之后生效。recall.collect 将 scorer 传给 sag2.search。原规则与仅模型评分保留扩展顺序，两种重排先为有上限的备选列表评分，再按本轮剩余名额选入。检索完成后仍由 chain.follow 在实际保留段落中验证方向和终点。导出评测的进程与在线问答隔离。

2026-12-15 ｜ 基于本地知识图谱与检索增强的医疗常识问答系统设计与实现

## 结论

保留 FastAPI、LangGraph、SQLite 和 Neo4j 的单体部署，优先拆开检索、证据充分性判断和最终发布校验。当前教学库 53 份来源共 97 段，暂时没有性能证据支持引入独立向量库、消息队列或拆分服务。说明书初稿第 4 章的分层仍适用。[说明书](thesis.docx)记录七模块验收基线。后续扩充见[组合检索对照](../benchmarks/results/atlas/report.md)。

app/terms.py 统一识别全角、半角和别名，并保留原问题中的字符位置。app/planning.py 解析目标术语、属性和关系步骤。app/recall.py 在单个请求内取得候选。app/retrieval.py 核对候选是否能支持问题。app/chain.py 从问题识别有向关系和所问属性，逐步在已召回的证据中核对。app/sag2.py 对文档和图谱排名进行融合，按需要从种子正文中激活新词，执行最多两轮检索。关系声明须来自已发布段落，词项本身不能充当证据。只有中间关系和最终解释都有直接出处，才按顺序输出摘要。app/qa.py 复核引用、发布状态和名额。图谱失效时手动模式明确报错，自动关系查询在本地继续词项扩展。

交接基线 d5f2115 的 30 题工程回归已覆盖常见问答。但“请介绍 Holter 记录器的电池容量”会被识别为定义题，两路均可找到 Holter 的定义。定义有真实出处，仍然缺少电池容量信息。加大召回数或更换选路器无法从现有资料中补出该属性。[冻结题对照](../benchmarks/results/dsh-review/report.md)单独衡量此类误答。

## 当前实现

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

## 存储和运行约束

- 检索层返回候选、排序依据、路径及版本。属性类请求在分配引用前校验所问内容，定义不能自动满足具体属性。最终输出仍受独立的整题引用预算约束。
- 在 SQLite 短事务里获取已发布版本。每个进程根据库路径和非草稿版本状态缓存一份只读目录。JEV 决策和查询图谱前已释放检索阶段的 SQLite 事务。发布前先校验草稿，再在写事务外备份和同步图谱，最后取得写锁复核发布集合、版本及审核结果，提交全文索引和发布状态。汇总时重查可见版本。详见[模型网关与维护任务](PLATFORM-ACCEPTANCE-20261216.md)。
- 同源浏览器页面复用 HTTP 合约。修改资料前保存 SQLite 快照，恢复时新建目标库、撤销会话、重建全文索引。Neo4j 是可重建投影。
- [14 题与合成负载](../benchmarks/results/acceptance/report.md)用于回归。检索规则仍受措辞影响，尤其需要未见属性、多候选冲突、关系缺边的盲测。独立 Bolt、Uvicorn 和 SDK 正例需单独验证。子问依赖仍按阶段隔离；独立子问可并发，共享预算按串行语义收口。2026-12-18 合并 main 后 3 轮复跑 38/38 一致、22 道分阶段，P50 串行 19.55 ms、并行 23.10 ms（并行未加速），细节见[并行实验](../benchmarks/results/parallel/report.md)。


## 知识库统一发布一致性边界与恢复顺序（#36）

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
