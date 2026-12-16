# 基于本地知识图谱与检索增强的医疗常识问答系统设计与实现

[![tests](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/workflows/ci.yml/badge.svg)](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/workflows/ci.yml)

[运行与答辩手册](START_HERE.md) · [Word 说明书](docs/thesis.docx) · [PDF 说明书](docs/thesis.pdf) · [整机验收](benchmarks/results/acceptance/report.md) · [技术交接](docs/HANDOFF.md)

> 本仓库为公开的毕业设计仓库。仓库中不含任何 API Key、数据库密码或运行凭据；需要联网或登录的可选项均从本机环境变量读取，示例见 [config.example.ps1](config.example.ps1)。运行数据库、备份与本地大模型基座由 `.gitignore` 排除，不会提交；个人波形只在内存中分析，不落盘、不上传。

本仓库提供“心知”浏览器工作台及 FastAPI 服务。LangGraph 编排单问、复合问答与检索重试。SQLite 保存资料版本并用 FTS5/BM25 做段落检索，Neo4j 提供带出处的图谱检索。首期内容为心电科普，支持从公开波形或自行导入的 12 导联数据开始，查看模型候选标签、进入 Wiki，再追问并打开来源段落。

## 仓库结构

| 路径 | 内容 |
|---|---|
| `app/` | FastAPI 服务、LangGraph 工作流、检索、复核、图谱与静态工作台 |
| `benchmarks/` | 验收、配对评测、DSH 复核实验脚本与逐题结果 |
| `tests/` | 离线单元测试与集成测试（真实 Bolt 用例按环境跳过） |
| `data/` | 教学种子资料与 PTB-XL 公开心电样例 |
| `artifacts/` | 训练好的 ONNX 心电分类器与中文 LoRA 适配器及评估结果 |
| `training/` | 模型训练与评测说明及脚本 |
| `docs/` | 说明书 Word/PDF、架构说明与交接记录 |

## 本机启动

在仓库根目录使用 Python 3.12。安装基础依赖即可运行文档检索、Wiki 和随仓库提供的 ONNX 心电分类器。

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\start.ps1
~~~

双击 run.bat 也可安装和启动。打开[心知主页](http://127.0.0.1:8791/) 使用知识问答、术语图谱、心电样例和资料维护。另有[本机 Swagger](http://127.0.0.1:8791/docs) 或[服务状态](http://127.0.0.1:8791/health)。Swagger 静态资源随包安装。默认监听回环地址。资料库位于 runtime/knowledge.sqlite3，可用 ECG_DB 指定路径。首次启动发布 9 份教学种子资料，共 13 个段落。以后启动会保留修订和下架状态。

SAG 使用真实 Neo4j。先启动 Neo4j，再在启动 API 的 PowerShell 中设置以下变量。初始化需要创建项目约束和节点的权限。ECG_GRAPH_SCOPE 可为不同资料库指定独立命名空间。集成验证使用 Neo4j Community 5.26.12。

~~~powershell
$env:NEO4J_URI = 'bolt://127.0.0.1:7687'
$env:NEO4J_DATABASE = 'neo4j'
$env:NEO4J_USER = 'neo4j'
$env:NEO4J_PASSWORD = Read-Host -MaskInput 'Neo4j 密码'
.\start.ps1
~~~

## 从样例发起一次问答

1. 调用 GET /api/samples 选择一个样例。GET /api/samples/ptbxl-00009 返回公开的测试折波形、dataset_annotations 和 inference。分析自己的波形时，把同一格式的 wave 对象提交到 POST /api/ecg/analyze。输入单位为 mV，采样率 100 Hz，12 个导联各 1000 点。
2. 打开 inference.candidates 中的 wiki_url 查看标签定义和来源。score、threshold 和 model_version 来自实际模型。没有标签达到验证集阈值时返回 insufficient。GET /api/ecg/model 提供当前模型卡、导联顺序和内置模型的测试成绩。
3. 在 POST /api/qa 提交以下示例。context_entity 填上一步选中的实体 ID。复合回答按顺序返回 subanswers，每个子问附有状态、直接引用和 trace。GET /api/evidence/{id} 可以打开当前发布的原文段落、链接和版本。

~~~json
{"question":"这个标签的中文含义是什么？心电图记录的是什么信号？","context_entity":"SR","mode":"auto","generator":"extract"}
~~~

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

| 参数 | 可用值与行为 |
|---|---|
| mode | rag、sag、auto。auto 默认做本地检索决策 |
| decision | local 或 jev。auto + jev 且配置 TYPESAFE_API_KEY 时，向 TypeSafe 发送当前子问文本、实体数量、本地意图。JEV_MODEL 可指定版本。缺少密钥或云端结果不可用时回退，见 trace.decision |
| generator | extract 使用可追溯摘要。ollama 调用本机模型，OLLAMA_MODEL 默认 qwen3.5:4b。lora 使用随仓库提供的中文 LoRA 适配器和本地 Qwen 基座 |
| candidate_limit | 每次检索 1 至 48 个候选，默认 16。排序与证据核对后再分配引用名额 |
| limit | 每题 1 至 12 个直接引用名额，默认 4。复合题共享名额，返回的图路径旁证另列 |

本地生成结果通过引用编号与来源摘要核对后进入回答。模型输出缺项或不符合核对规则时，trace.generator 会标明回退。真实 Jev 路由的正确率仍待有密钥时测量。[TypeSafe Choice 接口](https://docs.typesafe.ai/primitives/choice)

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
.\.venv\Scripts\python.exe evaluate.py
~~~

在测试进程设置 ECG_TEST_BOLT、NEO4J_USER 和 NEO4J_PASSWORD 可执行真实图数据库测试。测试使用临时 SQLite 和独立图命名空间。复现既有五来源配对实验时，使用空的独立数据库并设置 ECG_SEED_PROFILE=core。[检索评分与逐题结果](benchmarks/README.md) · [接力文档](docs/HANDOFF.md)
