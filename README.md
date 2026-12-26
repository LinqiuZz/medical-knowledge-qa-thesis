# 基于本地知识图谱与检索增强的医疗常识问答系统设计与实现

[![CI](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/workflows/ci.yml/badge.svg)](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/workflows/ci.yml)

**检索优化交接**　[37 条证据损失诊断](benchmarks/results/retrieval100/diagnosis/report.md) · [100 题逐题对照](benchmarks/results/retrieval100/diagnosis/paired.csv) · [证据筛选明细](benchmarks/results/retrieval100/diagnosis/evidence-loss.csv) · [复现与后续任务](docs/HANDOFF.md) · [R2 基线与独立服务安装](docs/R2-BASELINE.md) · [QuestionPlan 影子对照](docs/PLAN-CONTRACT-SHADOW.md) · [证据资格影子对照](docs/QUALIFICATION-SHADOW.md) · [子问复核影子对照](docs/REVIEW-ASSEMBLY-SHADOW.md)

[本地 Langfuse 部署、登录与入库核验](deploy/langfuse/README.md) · [问答追踪](http://127.0.0.1:3000/project/heartqa/traces) · [评测评分](http://127.0.0.1:3000/project/heartqa/scores) · [LangGraph 节点耗时](README.md#langfuse-节点追踪与评测看板)

[救助短片与登录](http://127.0.0.1:8791/) · [打开 Vue 工作台](http://127.0.0.1:8791/#ask) · [演示操作](START_HERE.md) · [前端源码](frontend/src)

系统随附离线构建的 Vue 3 前端，运行时由 FastAPI 提供页面及资源，无需 Node 或外部 CDN。完整的教材逐题验收报告保留为单文件 HTML，方便离线分发。

参见 [WebGPU 问答页与登录页复验](docs/WEBGPU-VERIFICATION-20261219.md) · [前端组件库采用记录](docs/FRONTEND-COMPONENT-LIBRARIES-20261225.md)。

开发前端时，先启动本机 8791 后端。在 `frontend` 目录执行 `npm ci` 安装锁定依赖，`npm run dev` 开启 Vite 调试，`npm run build` 更新 `app/web/app.js` 与 `app/web/style.css`。部署页面入口在 `app/web`，开发入口在 `frontend`。修改教材逐题报告使用 `python -m benchmarks.textbook_report` 重新生成 HTML。

[教材多跳题逐题验收](http://127.0.0.1:8791/ui/book-study.html) · [离线验收页](app/web/book-study.html)　15 道教材题首测两组均为 14/15，补齐问法识别后同题复测均为 15/15。

[打开教材库](http://127.0.0.1:8791/ui/books.html) · [教材清单与授权](data/books/README.md) · [教材接入回归](benchmarks/results/textbooks/report.md)

当前默认教学库 `textbooks` 收录 6 本 Open RN 教材的 98 个正文章节，共 13,575 段可检索英文原文。选取其中 67 段编写中文摘要，新增 50 个实体和 99 条有原文依据的关系。问答库合计 2,207 段。教材原段和相应摘要只算一份证据。

[中间关系补查与新题首测](benchmarks/results/bridge/report.md) · [最新看板](http://127.0.0.1:8791/ui/eval.html?set=bridge) · [修复后回归](http://127.0.0.1:8791/ui/eval.html?set=bridge-replay)

旧 48 题修复后两种重排均答全 48 题。另一批 48 道跨来源新题，组合 8 段只补终点时规则和模型答全 29 和 27 题，同时补查关系时均答全 43 题。问法调整后同题复测均为 48 题。论文报告独立结果请使用 43/48。

[中文资料目录](benchmarks/results/mixed/SOURCES.md) · [跨来源评测报告](benchmarks/results/mixed/report.md) · [本机逐题看板](http://127.0.0.1:8791/ui/eval.html?set=mixed)

上一版教学库 zhmix 含 2,140 段证据。新增 56 个中文页面，85 条摘要来自 78 个原文块，新增 104 条有出处的关系。上一轮 48 道题在修复前，组合检索保留 8 段、关闭终点补查时，规则和模型分别答全 27 和 28 题，开启后均为 35 题。尚无稳定的模型优势。资料仅供教学，未经临床复核。

[扩展库与两批多跳题报告](benchmarks/results/hpo/report.md) · [本机看板](http://127.0.0.1:8791/ui/eval.html?set=hpo) · [逐条来源审计](benchmarks/results/hpo/audit.json)

上一版 extended 含 2,055 段证据。两批独立首测中，组合检索保留 8 段时，规则重排与模型重排分别打平在 50/60 和 39/52。看板将已知题复测与独立首测分开。HPO 术语和分类关系由 Human Phenotype Ontology Consortium 提供，使用 2026-12-09 版本。

[SAG2 段落评分与多跳评测报告](benchmarks/results/passages/report.md) · [本机评测看板](http://127.0.0.1:8791/ui/eval.html?set=passages) · [四组结果与逐题轨迹](benchmarks/results/passages/run.json)

[独立多跳四方案对照](benchmarks/results/independent/report.md) · [管理员评测看板](http://127.0.0.1:8791/#admin-eval)

[新增 23 份心血管资料](docs/CARDIO_SOURCES.md) · [新来源评测与本地选路模型](benchmarks/results/cardio/report.md) · [当前架构](docs/ARCHITECTURE.md) · [78 题回归与 20 道补充题](benchmarks/results/architecture/report.md) · [心电知识库与原始出处](docs/ECG_SOURCES.md) · [五组检索对照与复跑](benchmarks/results/atlas/report.md)

[七模块验收与复测步骤](benchmarks/results/seven-modules/report.md) · [30 题证据与耗时](benchmarks/results/seven-modules/30-cases.md)

[运行与答辩手册](START_HERE.md) · [Word 说明书](docs/thesis.docx) · [PDF 说明书](docs/thesis.pdf) · [整机验收](benchmarks/results/acceptance/report.md)

**架构升级（PR #23 已合并；[Draft PR #24](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/24)）**　[交付记录](docs/ARCHITECTURE-UPGRADE-PROGRESS-20261218.md) · [测试记录](docs/ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md) · [混合排除修正后 v3 复测](benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/report.md) · [审查复核复测](benchmarks/results/v3-architecture-20261218-shadow-mixed-fix/review-retest-20261218.md) · [Round 4 #12 Trial 账本修正后 v3 复测](benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md) · [Round 5 #12 fusion 贡献 ids 后 v3 复测](benchmarks/results/v3-architecture-20261218-fusion-provenance/report.md) · [Round 6 #12 本地快照图谱四臂（时延已失效）](benchmarks/results/v3-architecture-20261218-snapshot-graph/report.md) · [Round 8 #29/#30 复核修复与更正后四臂时延](benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md) · [Round 9 #14 公开合成四臂验收报告](benchmarks/results/architecture-ablation-public-20261218/report.md)

**R3 验收回执**　[#25 当前受测提交 a73f7ad 公开离线回执（368/368）](benchmarks/results/r3-acceptance-20261220-a73f7ad/README.md) · [含私有历史回执（404/404，单列）](benchmarks/results/r3-acceptance-20261220-a73f7ad-private-history/README.md) · [上一轮 1702b48 公开离线回执（368/368，历史保留）](benchmarks/results/r3-acceptance-20261219-1702b48/README.md) · [R3 验收文档](docs/R3-ACCEPTANCE-20261218.md)

[贡献指南](CONTRIBUTING.md) · [仓库管理规范](docs/REPOSITORY_MANAGEMENT.md) · [技术交接](docs/HANDOFF.md)

> 本仓库是公开的毕业设计仓库。可选的云服务密钥和数据库密码只在本机配置：复制 [config.example.ps1](config.example.ps1) 为已被 `.gitignore` 忽略的 `config.local.ps1`（或在进程环境变量中设置），`start.ps1` 启动时读取。请勿提交 API Key、访问令牌、数据库密码、个人数据、运行数据库、备份或本地大模型基座。CI 会在 PR/push 的提交范围及每周全历史运行 secret-scan；单次扫描通过不代表整个历史绝无凭据。
>
> 心电导入仅限已去标识的公开教学样例。浏览器将波形发送到当前部署的后端进行分析；使用远程服务时，波形会传到该服务器。请勿导入自己或他人的可识别个人波形。本项目的检查未验证部署方的代理日志、访问日志或磁盘留存策略，这些环节需由部署方单独确认。

本仓库提供“心知”浏览器工作台及 FastAPI 服务。LangGraph 编排单问、复合问答与检索重试。SQLite 保存资料版本并用 FTS5/BM25 做段落检索，Neo4j 提供带出处的图谱检索。首期内容为心电科普，支持从随仓库提供的公开教学样例或导入已去标识的公开教学 JSON 的 12 导联数据开始，查看模型候选标签、进入 Wiki，再追问并打开来源段落。

## 仓库结构

| 路径 | 内容 |
|---|---|
| `app/` | FastAPI 服务、LangGraph 工作流、检索、复核、图谱与静态工作台 |
| `frontend/` | Vue 3 工作台源码、Vite 配置与开发入口 |
| `deploy/` | 本地 Langfuse 部署、初始化与核验脚本 |
| `benchmarks/` | 验收、配对评测、DSH 复核实验脚本与逐题结果 |
| `tests/` | 离线单元测试与集成测试（真实 Bolt 用例按环境跳过） |
| `data/` | 教学种子资料、教材与 PTB-XL 公开心电样例 |
| `artifacts/` | 训练好的 ONNX 心电分类器与中文 LoRA 适配器及评估结果 |
| `training/` | 模型训练与评测说明及脚本 |
| `docs/` | 说明书 Word/PDF、架构与交接记录、仓库管理规范 |

## 本机启动

在仓库根目录使用 64 位 Python 3.12，并确保 `python` 在 PATH 中（若 `python` 不是 3.12，把下面命令里的 `python` 换成该解释器的完整路径；不需要 Windows `py` 启动器）。安装基础依赖即可运行文档检索、Wiki 和随仓库提供的 ONNX 心电分类器。以上命令兼容 Windows PowerShell 5.1 与 PowerShell 7+。

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\start.ps1
~~~

本机密钥可写入已被 `.gitignore` 忽略的 `config.local.ps1`，`start.ps1` 会自动加载。

双击 run.bat 也可安装和启动。打开[心知主页](http://127.0.0.1:8791/) 使用知识问答、术语百科、教材库、知识图谱、心电样例、检索评测和资料维护。另有[本机 Swagger](http://127.0.0.1:8791/docs) 或[服务状态](http://127.0.0.1:8791/health)。Swagger 静态资源随包安装。默认监听回环地址。资料库位于 runtime/knowledge.sqlite3，可用 ECG_DB 指定路径。默认扩展库首次启动发布 2,073 条来源记录，共 2,207 个问答段落、2,421 个实体和 2,506 条关系。其中 1,958 条来自同一套 HPO 本体。以后启动会保留修订和下架状态。

SAG 使用真实 Neo4j。先启动 Neo4j，再在启动 API 的 PowerShell 中设置以下变量。初始化需要创建项目约束和节点的权限。ECG_GRAPH_SCOPE 可为不同资料库指定独立命名空间。集成验证使用 Neo4j Community 5.26.12。

~~~powershell
. .\config.example.ps1
$env:NEO4J_URI = 'bolt://127.0.0.1:7687'
$env:NEO4J_DATABASE = 'neo4j'
$env:NEO4J_USER = 'neo4j'
$env:NEO4J_PASSWORD = Read-HeartQASecret 'Neo4j 密码'
.\start.ps1
~~~

`Read-HeartQASecret` 定义在 `config.example.ps1` 中，Windows PowerShell 5.1 与 PowerShell 7+ 均可使用；输入会以 SecureString 方式隐藏，并在转换后释放。

## 从样例发起一次问答

1. 调用 GET /api/samples 选择一个样例。GET /api/samples/ptbxl-00009 返回公开的测试折波形、dataset_annotations 和 inference。需要验证导入接口时，仅将已去标识的公开教学样例中同一格式的 wave 对象提交到 POST /api/ecg/analyze。输入单位为 mV，采样率 100 Hz，12 个导联各 1000 点。
2. 打开 inference.candidates 中的 wiki_url 查看标签定义和来源。score、threshold 和 model_version 来自实际模型。没有标签达到验证集阈值时返回 insufficient。GET /api/ecg/model 提供当前模型卡、导联顺序和内置模型的测试成绩。
3. 在 POST /api/qa 提交以下示例。context_entity 填上一步选中的实体 ID。复合回答按顺序返回 subanswers，每个子问含原有状态、回答、引用与诊断 trace，并附 `contract.version=1` 的正式元数据。单问在结果顶层返回同一契约，流式接口在最终结果事件中返回对应结构。通过 GET /api/evidence/{id} 查看当前发布的原文段落、链接和版本。字段与历史兼容行为见[子问结果契约](docs/ARCHITECTURE.md#子问结果契约)。

~~~json
{"question":"这个标签的中文含义是什么？心电图记录的是什么信号？","context_entity":"SR","mode":"auto","generator":"extract"}
~~~

## 云端模型与本地对照

用 `start.ps1` 启动，按 `config.example.ps1` 在本机配置 JEV、WeMM、Lingshu，三者可独立开关。密钥只放在本机 `config.local.ps1` 或进程环境变量，不要写进 Vue 源码、提交记录或交付包。配置后读取 `GET /health` 的 `models` 检查开关和证据索引，`GET /api/textbooks` 的 `vectors` 检查教材原文索引。开关只表示存在配置，逐次调用状态以回答中的 `trace` 为准。

| 环节 | 实际行为 | 异常与实验对照 |
|---|---|---|
| JEV | Moark 的 AutoTrust-JEV-27B-v1.1 在 RAG、SAG、Hybrid 中选路。自动展示样例用本地数据，手动指定路径跳过 JEV | 低于 0.70、缺少必要实体或服务异常时回退本地模型或规则。缺密钥直接按规则选路。多跳必须走完整证据链。旧 TypeSafe 接口仍为二分类 |
| WeMM | 2,048 维归一化向量，NumPy 精确余弦检索。自动选中 RAG 或 Hybrid 时与 BM25 做倒数排名融合，Hybrid 再加入 Neo4j 与 SAG2 | SAG 固定使用图谱。索引缺失或请求失败回退词项检索。查询传入 `semantic=false` 可关闭向量检索 |
| Lingshu-32B | `POST /api/qa/stream` 使用 SSE，图片和文档节选的 `material_answer` 与知识库依据分开。模型从核验过的完整句子生成 `lead`，保留各子问和关系链原有的 `claims` 与 `citations` | 未匹配原句、服务报错或断流时清除未完成的片段，保留本地摘要。附件解读不写入历史。不是临床诊断功能 |
| Langfuse | 可选安装 `requirements-langfuse.txt` 并配置 127.0.0.1 上的本地项目。记录根问答、LangGraph 各节点子 span、选路、耗时、状态、向量状态、引用数量 | 默认关闭。应用代码不向观测接口传递账号、原问题、附件或回答正文。配置状态不等于服务端已收到记录 |

普通 JSON 和流式接口共用检索、鉴权与一次性历史保存逻辑。流事件按 `stage`、`delta`、可选 `reset`、`result` 或 `error` 处理。只将最终 result 当成完整结果，不展示 reasoning_content。显式指定 `decision=trained` 或 `local`、`generator=extract`、`semantic=false` 可复现本地选路。网页在提交前可展开「查看授权范围」，分别授权附件向量化或附件多模态教学解读；授权随 `POST /api/qa` 的 `attachment_consent`（`status`、`embedding`、`multimodal`、`attachment_ids`）逐次提交，未授权或状态不是 `granted` 时不外发附件。取消或 `POST /api/attachments/{id}/revoke` 后，本次请求不再新增附件外部调用并清除已缓存附件向量；`GET /health` 的 `attachment_processing` 列明用途、数据范围、目标服务与模型。普通检索仍按 `semantic` 设置发送问题文本或摘要，禁用历史保存不关闭外部模型。仅使用公开或已脱敏教学资料。

### 向量索引

配置 WeMM 会把已发布的问答段落和开放教材原文分批发送到向量服务，可能产生调用费用。向量索引与业务库分开，分别使用 `*.vectors.sqlite3` 和 `*.reading-vectors.sqlite3`。按端点、模型、维度、段落内容计算摘要键。启动、发布、下架和旧版同步接口会触发后台增量更新。新版[后台任务](docs/PLATFORM-ACCEPTANCE-20261216.md)将图谱同步与向量构建分开，便于控制云端开销。下架资料即使尚未清除向量，也会被当前发布版本过滤。可在停止服务后在项目根目录执行以下命令续跑。

~~~powershell
. .\config.local.ps1
.\.venv\Scripts\python.exe -m app.vector_index
~~~

教材阅读页显式勾选「WeMM 语义检索」或调用 `GET /api/textbooks/search?semantic=true&q=心电图`，在所选教材和章节内取相似度前 40 段，索引不可用时按词项查找。原文不自动进入已审核证据。在线接口或工具测试前应隔离库和凭证，离线测试不要加载 config.local.ps1。

## 用量治理与限额

普通、流式、对照和复核入口共用 `app/usage_governance.py` 的跨请求准入：按访客/用户/管理员/后台/实验身份、后台索引/DSH/本地生成/云端/Shadow 分类以及服务总量分别限制时间窗、并发和等待时限，并与请求内 `model_budget.Ledger` 的尝试次数/停止策略配合。离线 `Trial.post` 的真实模型传输统一经网关按 `experiment` 身份计数，`model_comparison` 在 `evaluate` 之外的生成也受 `HEARTQA_USAGE_EXPERIMENT_*` 配额约束。超限返回 429、中文提示和 `Retry-After`；流式错误事件携带相同的 `status`、`detail` 与 `retry_after`。状态为进程内内存计数，多 worker 不共享、重启清空；可通过 `HEARTQA_USAGE_PROFILE=conservative` 使用更保守上限，或 `HEARTQA_USAGE_GOVERNANCE=off` 临时回退到原网关路径。配置项、脱敏报告和网关/账本/日志对账方式见[统一用量治理](docs/USAGE-GOVERNANCE.md)。

网页为每次逻辑提问自动生成 `Idempotency-Key`：普通请求传输失败（包括收到 200 响应头后读取响应体中断）或流式响应在任何 SSE 事件到达前中断时，同键自动重连 1 次；收到任意 SSE 事件后断流或用户主动停止均不重放；200 响应体不是合法 JSON 时明确提示格式异常且不自动重连，其他 HTTP 错误继续展示服务端 `detail` 且不重试；再次提问或“重新查询”换新键，同键重复提交返回 409 而不重复调用模型。刷新页面不保留旧键。

## 问答附件

参见[附件治理测试记录与桌面、移动端对照](docs/ATTACHMENT-GOVERNANCE-VERIFICATION-20261219.md)。

“知识问答”的提问框支持拖入、粘贴或选择图片和文件，作为本次问题的检索参考。支持 PNG、JPG、JPEG、WEBP、GIF 图片，以及 PDF、DOCX、TXT、MD、CSV、JSON 文档；前端会从 `GET /api/attachments/limits` 读取当前限制并在已选附件上展示预计到期时间。

上传接口为 `POST /api/attachments`（multipart 字段 `file`），返回附件 ID、原文件地址、文字索引信息及 `expires_at`。`POST /api/qa` 可通过 `attachments` 传入最多 5 个附件 ID；`DELETE /api/attachments/{id}` 支持同属主幂等删除。PDF、DOCX 和文本文件会在本地提取文字、切分；图片会随回答以原图参考展示。附件只作为本次提问的参考，不写入已发布知识库；可选 Lingshu 阅读图中文字与非诊断性画面信息，模型观察不作为临床判读。

资源治理与保留策略（全部可通过 `HEARTQA_ATTACHMENT_*` 环境变量覆盖，完整示例见 `config.example.ps1`）：

- **格式与解析上限**：单文件原始字节默认上限 `50 MB`（流式读取与 ASGI 边界双重校验）；文本读取窗口默认 `2 MB`；PDF 默认最多索引 `200` 页；DOCX 禁止 XML 实体/DTD 声明，默认正文展开上限 `16 MB`、元素上限 `200000`；图片默认单边 `≤ 12000 px` 且总像素 `≤ 2500 万`；解析默认超时 `15 s`、并发上限 `4`。PDF 文字提取在独立子进程中执行，超时或客户端断开会终止子进程并立即回收解析槽位、配额与临时文件；DOCX 与文本在分块读取及页/阶段边界检查超时或取消，图片在解码前后检查取消（单次校验受像素与边长上限约束）。
- **配额与保留期**：访客池默认 `100 MB / 20 个 / 15 次/分 / 保留 2 小时`，登录用户按账号隔离默认 `200 MB / 40 个 / 30 次/分 / 保留 24 小时`，服务总量默认 `1 GB / 500 个 / 120 次/分`。配额按“预留 → 提交 → 释放”核算；失败、超时、损坏或中途取消时，清理路径删除临时目录、释放 `_INFLIGHT` 预留和解析槽位（PDF 在子进程被终止后回收，其他格式在分块/阶段边界回收），被拒附件不可进入问答、索引或模型流程。
- **后台分批清理**：附件默认保存在 `runtime/attachments`（可用 `ECG_ATTACHMENT_DIR` 指定）。服务生命周期启动后台清理线程，按轮转游标分批清理过期目录与孤立半成品（默认每 `30 s` 每批最多扫描 `32` 个目录），清理过程不长时间占用共享配额锁，期间正常上传与问答不受阻塞；读取接口亦会实时拦截已过期附件。
- **错误与重试约定**：账号或访客自身的文件数/字节超限（`quota_files_exceeded`、`quota_user_bytes_exceeded`）、单文件超限（`file_too_large`）、`415` 类型不支持/加密/损坏（含 `pdf_encrypted`）与 `422` 空文件均返回 `X-HeartQA-Retryable: false`，需删除旧附件或更换文件后重试；服务全局文件数/总字节池满（`quota_total_files_exceeded`、`quota_total_bytes_exceeded`）返回 `413` 且 `X-HeartQA-Retryable: true` 与 `Retry-After: 30`，待过期附件清理后重试。解析并发已满（`parse_busy`）、频率超限（`rate_limited`、`service_rate_limited`）与解析超时（`parse_timeout`）返回 `429/408` 且 `X-HeartQA-Retryable: true` 与 `Retry-After`；删除仍在上传处理的附件返回 `409` 与 `Retry-After: 2`，客户端断开的取消返回 `499`（`upload_cancelled`）。响应头 `X-HeartQA-Error-Code` 提供稳定错误码。

上传附件默认只在本地提取文字和展示图片，不会触发 WeMM。提交 `attachment_consent.status=granted` 并在 `embedding` 与 `attachment_ids` 中明确包含某附件时，才会为文本块和图片按需生成 WeMM 多模态向量，用向量相似度与本地词项排名融合排序；接口上传时显式传 `consent_embedding=true` 也视为该用途的授权（`semantic=false` 除外）。服务不可用、未配置或请求失败时自动回退本地词项排序。取消或撤销授权后不再新增 WeMM 请求，已缓存附件向量会被清除。`WEMM_BASE_URL`、`WEMM_EMBEDDING_MODEL` 和 `WEMM_DIMENSIONS` 可覆盖默认端点、模型与 2048 维输出；`trace.attachments.ranking` 会标明 `wemm-embedding` 或 `local-text`。图片会先在本地缩略到长边 1600 像素再送入向量服务。

## 本地模型选路

从“知识问答”选择“本地模型 · 实验”，提问后展开检索过程，可查看四条路径的得分与实际采用的路径。接口使用 {"mode":"auto","decision":"trained","question":"超声心动图是什么？"}。使用随包提供的逻辑回归模型，无需密钥或额外模型服务。模型只负责检索决策，手动选中时可作为 JEV 的离线对照。训练语料和评测出处已分离，见[实验记录](benchmarks/results/cardio/report.md)。

## 组合检索

问答页默认选择“JEV 智能选路”。直接释义优先查文档，有明确关系链时采用 RAG + 图谱 + SAG2。仍可手动固定检索方式。选择“三路对照”可同时查看 RAG、项目图谱 SAG 和组合检索的答案与出处，展开检索过程可查看扩展词、轮次和有向关系。无图服务时自动模式可用，指定 sag2 可单独使用本地扩展。

~~~json
{"question":"S 波所属波群反映电活动的心腔负责什么？","mode":"hybrid","candidate_limit":16,"limit":4}
~~~

示例发往 POST /api/qa，三路对照发往 POST /api/qa/compare?expanded=true。旧接口不加参数仍返回两路。已发布段落缺失、引用名额不足或复核删掉中间关系时，整条关系问题提示证据不足。关系题按顺序展示资料摘要。普通问题可继续选择生成器。SAG2 默认使用原规则。scorer 可选 rules、seeds、rule_rerank、trained，对应原规则、仅模型评分、规则重排和模型重排。段落模型只用于 SAG2 和组合检索中的关系题，与 decision 选路相互独立。页面默认勾选补查终点定义。API 默认为关闭，可传 endpoint_lookup=true 开启。只在关系链已证实且缺终点解释时，额外查询对应的已发布段落。该实现参考[原论文](https://arxiv.org/abs/2610.22588)的词项扩展方法，未接入真实 JEV 评分。已有数据库按 [升级步骤](START_HERE.md) 操作。

同一对照请求按版本、查询条件与预算共享首轮候选。各路排序、核对与生成独立执行。检索过程会列出复用的步骤，表中耗时含复用效果，性能对照使用独立 HTTP 请求。

打开[知识图谱](http://127.0.0.1:8791/#network/QT)可选择中心术语、层数和关系出处。答案中的“查看证据路径”按实际引用高亮连线。GET /api/explore/QT?depth=2&limit=20 支持 1 到 3 层，默认最多 20 个节点。图服务不可用时会明确标注本地资料来源。

## LangGraph 如何处理问题

~~~mermaid
flowchart LR
  A[紧急与诊疗分流] -->|科普问题| B[拆题与指代消解]
  B --> C[当前子问检索和核对]
  C -->|自动模式且证据不足| D[另一路检索一次]
  C --> E[保存该子问与出处]
  D --> E
  E -->|还有子问| C
  E -->|已处理完毕| F[复核发布版本并汇总]
~~~

手动 rag 固定使用 FTS5/BM25，手动 sag 固定使用 Neo4j 实体、关系和支撑段落。手动 SAG 遇到图服务不可用返回 HTTP 503。自动模式会在单个子问上选择路径或重试，trace.attempts 记录实际尝试。纯单问保留原响应形状。整题只有部分可答时返回 partial，正文保留已有结论并指出缺口。以上路径在 POST /api/qa/compare 中也可以按相同语料、生成器和引用预算直接对照。项目中的 SAG 指有界图谱检索。

紧急求助、个人诊疗和收费/超出范围问题在 `screen` 使用同一入口分流，详见[统一安全分流与 200 题安全回归](docs/SAFETY-TRIAGE.md)。受保护题只保留 `screen` 节点：`trace.triage` 记录状态、类别与原因，不读取附件、不检索、不进入远程规划或模型生成；普通、流式与 `compare` 的终态一致，输出阶段还会独立校验状态与引用字段。200 题合成集相对修改前基线的聚合对照见[安全回归报告](benchmarks/results/safety-regression-20261218/report.md)；该回归仅用于教学系统工程验收，不外推为临床验证。

设置 `ECG_PARALLEL_SUBQUESTIONS=1`（只接受值 `1`）后，彼此独立且不含指代的连续子问会按阶段并发；依赖前序答案或含“它、前者/后者、前一种/后一种、所属的检查”等指代的子问仍单独按序执行。共享引用预算先按串行首问限额并发探测，再按前序实际用量调整、必要时重跑，最终仍由汇总阶段复核；`reviewer=dsh` 时保持串行。启用模型账本且设置请求尝试上限或截止时间时，子问也按原顺序串行执行，避免探测与重跑抢占后续子问的用量。当前本地实验未显示并行加速（2026-12-18 合并 main 后 3 轮复跑 38/38 一致、22 道分阶段，P50 串行 19.55 ms、并行 23.10 ms；2026-12-16 旧表的 21 道、13.46/16.00 ms 仅作历史），详见[子问并行实验](benchmarks/results/parallel/report.md)。可选 `HEARTQA_SUBQUESTION_STAGE_TIMEOUT`（秒，正数；未设置或 `0` 关闭）为每个并行阶段设置实际耗时超时：超时后不再发起新调用、等待在途调用收尾，普通接口返回 504，SSE 返回 status 为 504 的 error 事件；被取消且尚未发送的调用在模型账本中记为 `stage_cancelled`。

| 参数 | 可用值与行为 |
|---|---|
| mode | rag、sag、fusion（两路融合）、sag2（文档与本地扩展）、hybrid（两路融合与本地扩展）、auto。自动模式遇到明确的关系追问优先 hybrid，图服务离线时回退 sag2 |
| rerank | `"jev"` 让 Moark JEV 逐子问判断是否调用 Qwen3-Reranker-8B，`true` 全量重排，`false` 关闭。省略时在启用语义检索、选择 JEV 并配置重排密钥后默认按需。可用于 rag、sag 和 hybrid。决策失败时保留顺序，见 `trace.rerank_decision`，模型实际执行结果见 `trace.rerank` |
| decision | 默认为 jev，可选 local 或 trained。auto + jev 时优先使用 JEV_API_KEY 向 JEV_API_URL（默认 Moark systemone）发送当前子问文本、实体数量、本地意图；未配置 JEV_API_KEY 时继续兼容 TYPESAFE_API_KEY 的 TypeSafe 端点。JEV_MODEL 可指定模型，Moark 默认 AutoTrust-JEV-27B-v1.1。缺少密钥或云端结果不可用时回退，见 trace.decision |
| generator | 选择 JEV 并配置生成密钥后默认使用 lingshu，本地规则和本地模型默认使用 extract，extract 使用可追溯摘要。ollama 调用本机模型，OLLAMA_MODEL 默认 qwen3.5:4b。lora 使用随仓库提供的中文 LoRA 适配器和本地 Qwen 基座 |
| candidate_limit | 每个子问最终保留 1 至 48 个去重候选，默认 16。排序与证据核对后再分配引用名额 |
| limit | 每题 1 至 12 个直接引用名额，默认 4。复合题共享名额，返回的图路径旁证另列 |

在 `config.local.ps1` 中可用 `$env:QWEN_RERANK_API_KEY = $env:JEV_API_KEY` 复用同一 Moark 账号的密钥。服务启动时读取配置。网页在 JEV 和组合检索模式下提供重排开关。启用时将当前子问和已发布候选段落的文本发送到 [Moark 重排接口](https://www.moark.com/docs/products/apis/embeddings/)，不发送附件、账号或历史记录。重排位于召回融合之后、SAG2 扩展之前，保留独立的本地 `scorer`。参见[多跳 v2 实测与复跑命令](benchmarks/results/independent-v2/report.md)。

Moark 的自动选路在一次请求中给出首选路径和备用方案。仅在证据不足且允许重试时执行一次备用路径。有效选择按模型返回执行，置信度用于展示。按需模式在候选融合后，将子问、候选数、主体与关系的命中位置、补查开关发给 JEV。只有模型明确选择重排时才调用 Qwen。手动固定检索和本地实验路径仍可使用。急症、权限、证据发布状态及完整性检查始终生效。

`trace.retrieval_api_calls` 汇总选路、重排判断和 Qwen 请求次数，包含备用路径和子问，不含 WeMM、Lingshu 及观测上报。详见[三组实测与可复现命令](benchmarks/results/adaptive/report.md)。本地生成结果通过引用编号与来源摘要核对后进入回答。模型输出缺项或不符合核对规则时，trace.generator 会标明回退。

决策环节使用纯文本，`decision=jev` 应配置文本 JEV 模型；示例中的 `qwen-audio-3.1-jev` 是音频模型，缺少 `audios` 时接口会拒绝。旧的 [TypeSafe Choice 接口](https://docs.typesafe.ai/primitives/choice) 仍可通过 `TYPESAFE_API_KEY` 使用。

## Langfuse 节点追踪与评测看板

每次问答在 Langfuse 中建立根 observation `heartqa.qa`，并在真实 LangGraph 节点执行期间建立子 observation：`node.screen`、`node.plan`、`node.prepare`、`node.retrieve`、`node.retry`、`node.collect` 和 `node.assemble`。单问通常是 `screen → plan → prepare → retrieve → collect`，复合题在汇总时才有 `assemble`。子 span 通过 Langfuse SDK 的 trace context 挂在同一根下，不是回放或事后补记的耗时。

节点耗时、状态和名称作为技术指标写入根 metadata；根与子 span 都不写入问题、回答、附件、提示词或引用正文。Langfuse 未配置、网络失败或节点 span 写入失败时，问答仍返回原结果，节点耗时保留在响应 trace 中。可用 `deploy/langfuse/check.py` 核对根与子 observation 的父子关系、耗时和内容边界。评测请求带 `X-HeartQA-Benchmark` 时，仅已登录管理员且格式合法的标记会把根 metadata 记为合成来源，管理员看板会把它们排除在在线问答统计之外；访客或普通用户携带同一标头会被忽略并按 online 记录，不能伪造 benchmark 流量。

管理员登录后从“数据与分析 → 评测看板”或 `/#admin-eval` 进入看板。页面汇总在线问答、LangGraph 节点、最近问答、独立多跳四方案结果、Langfuse 离线评分和评测历史，并支持 JSON/CSV 导出。看板只读取 Langfuse 的技术元数据、评分汇总和本地冻结报告，不读取在线用户的问题、回答、附件、提示词或引用正文。独立评测展示冻结题面。在线指标仅统计明确标记为 online 的记录，评测、未标记及其他来源单独计数。接口为 `GET /api/admin/evaluation/dashboard`、`/report` 和 `/export.csv`，均要求管理员会话。

内置评测脚本已改为显式管理员身份：运行前设置 `HEARTQA_EVAL_ADMIN_USER` 与 `HEARTQA_EVAL_ADMIN_PASSWORD`，脚本通过 `/api/auth/login` 登录管理员后发送评测标记；针对已有服务或独立评测库时先用 `manage.py` 在同一库创建该管理员，`followup` 与 `scale` 的临时库会自动创建一次性管理员。缺少、错误或非管理员凭据时脚本在发送评测请求前退出，不会把评测请求降级成 online 流量。管理员带合法标记时可保存并继续自己的私有评测历史（供 `followup` 检查），不带标记时仍不能追问。14 个直接发送脚本与 6 个间接调用入口的清单、PowerShell 示例与逐脚本前提见[评测流量与管理员凭据](benchmarks/README.md#评测流量与管理员凭据)。

独立多跳题集由工程人员从当前教学库编制，未经独立医学审稿或外部盲测。36 题的两跳/三跳对照、固定设置、严格匹配口径和已知局限见[独立多跳报告](benchmarks/results/independent/report.md)。

链式问题的关系跨度与显式步数（如“向上查两级上位表型”“QT间期起点所在波群”）在 `app/chain.py` 统一解析，规划结果包含锚点、关系顺序、方向、跳数与失败原因；需要回退旧规划时设置环境变量 `ECG_CHAIN_PLAN=legacy`。详见 [#39 首次审计报告](benchmarks/results/multihop-plan-39-20261218/report.md)与 [Round 4 修复后正式复测（2026-12-20，受测 `9bf5f20`）](benchmarks/results/multihop-plan-39-20261220-rerun/report.md)。首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。

**Windows 已有工作树升级**：`324a465` 为 `pip-freeze.txt` 新增的 `text eol=lf` 不会自动刷新已有工作树。若 `git ls-files --eol -- benchmarks/results/multihop-plan-39-20261220-rerun/pip-freeze.txt` 仍显示 `w/crlf`（即使 `git status` 干净），先删除该工作树文件，再执行 `git restore --source=HEAD --worktree -- benchmarks/results/multihop-plan-39-20261220-rerun/pip-freeze.txt` 重新检出；详见复测报告 §9.3。

Round 3 验证见 [verification-defdcf2.md](benchmarks/results/multihop-plan-39-20261218/verification-defdcf2.md)（受测提交 `defdcf2`）；历史记录：[ae13d0a 复审 head 复验](benchmarks/results/multihop-plan-39-20261218/verification-ae13d0ab.md)（修复前基线）、[bb30035 实现提交复验](benchmarks/results/multihop-plan-39-20261218/verification-bb30035.md)。

## 可选的逐子问证据复核

两个问答端点都支持 reviewer，默认 none。设为 dsh 时由 DeepSeek Harness SDK 调用本机 Ollama 的 qwen3.5:4b，仅选取当前子问的候选编号。generator 仍默认 extract。服务故障、超时或编号不合规时，该子问返回 insufficient，不放行未经复核的答案。仅资料不足允许自动换路一次。拒答原因见单问或各子问的 trace.review，重试过程见 trace.attempts。

**状态**　已在本机 Uvicorn 和独立 Neo4j 环境中通过官方 SDK 调用 Ollama。模型可能误拒有依据的子问。换机器演示时先跑下面的正反例探针。[架构说明](docs/ARCHITECTURE.md) · [实测与限制](benchmarks/results/dsh-review/report.md)

~~~powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dsh.txt
.\.venv\Scripts\python.exe -m benchmarks.dsh probe
~~~

探针先向本机 11434 的 /api/chat 发空消息预热，加载最多等待 300 秒，再检查两次 SDK 调用是否 completed、工具为空、支持与拒绝判断均符合预期。SDK 0.2.3a3 使用独立临时目录，reviewer 与生成器的模型配置相互独立。ECG_DSH_TIMEOUT 默认为 180 秒，范围 0.01 至 600 秒，从首次复核开始由同一条工作流的全部子问和重试共享。清理 SDK 进程可能产生额外耗时。

~~~json
{"question":"在标注中 SR 表示什么？请介绍 Holter 设备的存储容量。","mode":"rag","reviewer":"dsh","generator":"extract"}
~~~

启动真实 Neo4j 与 API 后，按[评测说明](benchmarks/README.md)运行正式对照。

## 用户与个人问答

前端入口、账号创建及演示流程见 [操作手册](START_HERE.md)。旧版仅支持管理员，首次使用新版时启动程序会将原有账号标为管理员。此后公开注册仅能创建普通账号。升级前使用 `python -m app.backup` 备份，避免旧版本服务同时访问已升级的数据库。

| 入口 | 权限与数据 |
|---|---|
| POST /api/auth/register、POST /api/auth/login | 新用户注册、统一登录；登录可使用用户名或已绑定邮箱。传入 `email` 注册时须同时提交邮箱验证码。网页使用 HttpOnly 会话 Cookie 及会话标识，脚本默认使用 Bearer 令牌。会话有效期 8 小时 |
| POST /api/auth/email-code | 为 `register` 或 `reset` 发送 6 位邮箱验证码，同一邮箱/用途 60 秒冷却、10 分钟有效、最多校验 5 次。配置 `SMTP_HOST`（可选 `SMTP_PORT`、`SMTP_USER`、`SMTP_PASSWORD`、`SMTP_FROM`）后经 SMTP 发信；未配置 SMTP 时 fail-closed，只有显式设置 `HEARTQA_EMAIL_LOCAL_PREVIEW=1` 才返回本地教学预览码 |
| POST /api/auth/reset-password | 校验邮箱验证码后重置密码并撤销该账号全部旧会话；不存在的邮箱不会泄露是否存在或返回预览码 |
| GET、PATCH /api/auth/me | 恢复登录状态、修改自己的昵称。客户端不能指定角色 |
| POST /api/auth/password、POST /api/auth/logout | 核验原密码后改密并撤销所有会话，或仅退出当前会话 |
| POST /api/qa、POST /api/qa/compare | 普通用户默认保存问答，传入 `save_history=false` 可关闭本次记录。对照结果合并为一条，历史不存附件、引用的附件片段或检索追踪数据 |
| GET /api/history、GET /api/history/{id} | 普通用户查询自己的问答。q 按问题搜索，offset、limit 控制分页 |
| DELETE /api/history/{id}、DELETE /api/history | 普通用户删除自己的一条记录或全部记录。包含其他人的记录编号与不存在的编号同样返回 404 |

资料维护、审核、同步、审计均由服务端验证管理员角色。登录上传的附件按账号隔离。访客附件沿用临时链接，请勿分享。权限边界限于应用接口，本机文件系统权限和数据库备份需独立管理。

### 有出处的连续追问

普通用户保存一条带引用的回答后，服务端在 `conversation` 中返回记录编号和可追问术语。向两个问答接口提交 `reply_to` 可指定自己的上一问。例如先提交 `{"question":"P波是什么？QRS波群是什么？","mode":"rag"}`，再把返回的 `conversation.id` 作为数值传给下一次请求的 `reply_to`。

- “它反映什么？”有多个候选时，响应为 `clarify`，同时给出 `conversation.needs_choice` 和 `topics`。选好后将对应的 `context_entity` 与原问题、`reply_to` 一起重提。待澄清的这一步不写入历史。
- “后者反映什么？前者反映什么？”按上一问文字里的两个明确术语确定顺序。LangGraph 逐问检索，每个子问分别展示引用。直接换话题时，未主动指定术语的新问题独立保存。遇到诊疗及紧急问题沿用原有分流。
- 后端仅允许普通用户读取本人的上一问，访客、管理员和其他用户分别收到 401、403、404。唯一例外是管理员携带合法 `X-HeartQA-Benchmark` 的评测请求：可保存并继续自己账号下的私有评测历史（供 `followup` 脚本）；不带标记时管理员仍收到 403，普通用户/访客伪造标记也不会获得该能力。加载历史及保存追问时检查段落版本。已下架的引用标记为 `unavailable`。引用已失效或选择不在候选内时返回 409。未保存的本次回答不能成为新的历史节点。
- 删除上一问会断开链接，保留已单独保存的追问。旧记录按原问题和仍有效的引用尝试恢复候选。不会把历史全文拼入新问题。问答文本、答案、引用编号与所选术语留在本机，附件需要重新选择。

关联方式参考 [Open WebUI 的会话数据模型](https://github.com/open-webui/open-webui/blob/main/backend/open_webui/models/chats.py)，引用展示参考 [RAGFlow 的原文引用设计](https://github.com/infiniflow/ragflow/blob/main/README.md)。本项目沿用 SQLite 和 LangGraph。中文完整术语的“是什么”查询会把多词英文别名作为短语参与 BM25，避免英文单词分散匹配。

运行 `python -m benchmarks.followup` 和 `python -m benchmarks.followup --extra` 可分别重放两组固定题。脚本使用临时教材库、文档 RAG 和默认 16 段候选，同时记录独立提问和带上一问的 API 耗时。通过需要回答状态为 answered、目标实体匹配、至少一个声明引用的已发布段落标有目标实体。此检查无法证明医学结论正确。题目用于开发回归，不能当成独立盲测。 脚本以管理员身份发送评测标记，不再注册普通用户：先按[评测流量与管理员凭据](benchmarks/README.md#评测流量与管理员凭据)设置 `HEARTQA_EVAL_ADMIN_USER` 与 `HEARTQA_EVAL_ADMIN_PASSWORD`，临时库会按该凭据创建一次性管理员；未配置时脚本以非零状态退出。

## 知识库、审核与发布

~~~powershell
.\.venv\Scripts\python.exe manage.py editor
~~~

登录 POST /api/auth/login，在 Swagger 的 Authorize 输入 access_token。本项目不预置管理员密码。公开接口可直接查询。管理密码按 scrypt 加盐保存，数据库只保留会话令牌摘要。

| 接口 | 功能 |
|---|---|
| GET /api/wiki、GET /api/wiki/{实体或别名} | 主题索引、术语搜索、定义、已收录的易混点及出处、相关文章和版本。别名发生歧义时返回候选编号 |
| GET /api/graph/{entity}、GET /api/evidence/{id} | 查看关系及其支撑段落。每条关系含来源版本和审核状态 |
| POST /api/revisions、GET /api/revisions、GET /api/revisions/{rid} | 提交草稿、分页查看待处理记录、查看原文和审核记录。修订已发布来源须提交对应 base_revision |
| POST /api/revisions/{rid}/review | 提交 decision（approved 或 rejected）和 note。被退回的草稿可通过提交新修订再次送审 |
| POST /api/revisions/{rid}/publish、POST /api/revisions/{rid}/withdraw | 发布已审核草稿，或由管理员一步审核并发布。退回的草稿禁止发布。下架后 Wiki、引用和公共检索不再提供该版本 |
| GET /api/sources/{source}/history、GET /api/admin/audit | 版本沿革与操作日志 |
| POST /api/admin/graph/sync、POST /api/auth/logout | 同步项目图谱、撤销会话 |

资料审核状态区分教学种子、管理员审核和旧版已发布记录。内置医疗资料为教学整理，尚未经过项目临床专家审核。

## 模型、验证与交接

默认分类器识别 NORM、SR、LVOLT 三个可同时出现的 PTB-XL 标注。模型权重、验证集阈值和逐类指标随仓库提供。设置 ECG_MODEL_DIR 可切换至 artifacts/ecg-resnet 或相同格式的自有模型。ECG_QA_BASE 指定 LoRA 所需的本地基座目录。模型获取、训练命令、评分规则及使用边界见[训练与评测](training/README.md)。数据出处见[公开心电样例](data/PTB-XL.md)。

~~~powershell
.\.venv\Scripts\python.exe -m pip install pytest onnx
.\.venv\Scripts\python.exe -m pytest -q
# 仅在已启动本地问答服务并连接独立 Neo4j 实例后运行下一行
.\.venv\Scripts\python.exe evaluate.py
~~~

在测试进程设置 ECG_TEST_BOLT、NEO4J_USER 和 NEO4J_PASSWORD 可执行真实图数据库测试。测试使用临时 SQLite 和独立图命名空间。复现既有五来源配对实验时，使用空的独立数据库并设置 ECG_SEED_PROFILE=core。[检索评分与逐题结果](benchmarks/README.md) · [接力文档](docs/HANDOFF.md)

[统一分流修复后复测](benchmarks/results/safety-regression-20261219/report.md) · [显式来源与动作频次修复后复测](benchmarks/results/dsh-scope-20261219/report.md)
