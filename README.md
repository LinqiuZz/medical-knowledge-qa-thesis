# 本地医疗常识问答后端

同一句中的多项提问可以逐项查看回答和出处。调用 `POST /api/qa` 时，例如传入“心电图测的信号是什么，其中哪段波形反映心室活动？”，复合响应的 `subanswers` 按顺序给出子问、状态和直接引用。通过 `GET /api/evidence/{id}` 可打开原段落。仅部分子问有证据时，整题返回 `partial`。最新[复合问题对照实验](benchmarks/results/compound-v2/report.md)包含旧版与新版两条路径的逐题结果。

本项目对应《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。首期使用心电检查知识。后端提供文档检索、Neo4j 图谱检索、自动路由、资料发布与下架、Wiki、公开波形与本地模型适配接口。Swagger 资源随依赖本地提供。

## 在 Windows 上启动

在此目录打开 PowerShell，使用 Python 3.12。首次运行在 runtime/knowledge.sqlite3 建库并装入五份公开来源。后续启动保留已有资料和下架状态。

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\start.ps1
~~~

打开 [本机接口文档](http://127.0.0.1:8791/docs) 或 [服务状态](http://127.0.0.1:8791/health)。默认使用本地抽取式回答。若已有 Neo4j Desktop 实例，先启动它，在启动后端的同一 PowerShell 窗口运行以下命令。数据库名和端口按实例调整。集成测试使用过 Neo4j Community 5.26.12。

~~~powershell
$env:NEO4J_URI = 'bolt://127.0.0.1:7687'
$env:NEO4J_DATABASE = 'neo4j'
$env:NEO4J_USER = 'neo4j'
$env:NEO4J_PASSWORD = Read-Host -MaskInput 'Neo4j 密码'
.\start.ps1
~~~

后端建立 ECGEdu.key 唯一约束，需在目标库创建约束和写入项目节点的权限。ECG_GRAPH_SCOPE 指定项目图谱命名空间，默认 ecg-education-v1。资料版本在 SQLite 提交前先投影至 Neo4j，图查询只使用当前已发布的版本。断开 Neo4j 时显式 SAG 请求返回 HTTP 503，自动路由可以回退到 RAG。启动时会同步现有资料，也可以登录后调用同步接口。可用 ECG_DB 指定持久化 SQLite 路径，维护命令使用同一设置。

## 运行第一个对照

在 Swagger 的 POST /api/qa/compare 选择 Try it out，提交以下内容。两组固定相同语料和回答方式，返回独立的 answer、claims、citations 和 trace。引用卡含来源、小节、短摘和来源版本。同一来源可同时被两条路径命中。

~~~json
{"question":"Holter 和常规心电图有什么区别？","generator":"extract"}
~~~

| 方式 | API 参数 | 具体行为 |
| --- | --- | --- |
| RAG | mode=rag | 对问题和本地资料使用相同分词，使用 SQLite FTS5 BM25 召回段落，按实体和问题类型筛选证据。 |
| SAG | mode=sag | 先在本地消解术语别名，从 Neo4j 中检索直接证据及一条带出处的相邻医学关系，结合词项排名、实体覆盖与问题类型选择段落。trace.paths 标明方向和来源。 |
| 自动 | mode=auto | 在两条路径中选一路。默认使用本地规则。可另外启用 Jev。 |
| 回答 | generator=extract 或 ollama | 默认返回有引文的资料摘要。ollama 调用本机语言模型组织文字，并校验引用编号和支撑摘录。 |

SAG 是本项目给 Neo4j 结构化检索路径使用的名称。当前实现是有界邻接遍历与词项排序。HippoRAG 2 的个性化 PageRank、SAG2 的迭代候选打分均属于后续独立实验。

## Jev 检索决策

Jev 使用 TypeSafe 的 Choice 接口，根据问题选择 rag 或 sag。先执行本地的紧急求助、诊疗及价格类分流，手动指定模式也会跳过 Jev。只有服务器设置 TYPESAFE_API_KEY，且请求同时指定 auto 和 jev，才会向 TypeSafe 发送问题文本、识别到的实体个数和本地意图分类。仅在允许发送该问题时使用。不会发送波形、来源全文、账号或数据库凭据。

~~~powershell
$env:TYPESAFE_API_KEY = Read-Host -MaskInput 'TypeSafe API key'
# 可选：设置 JEV_MODEL 固定模型版本，默认 jev-latest。
~~~

重启后端，向 POST /api/qa 提交：

~~~json
{"question":"普通心电图与 Holter 有什么不同？","mode":"auto","decision":"jev"}
~~~

读取 trace.decision.provider、reason、confidence 和 trace.selected 可区别模型选择、手动指定和本地回退。缺少密钥、网络异常或返回格式异常时使用本地规则；当前置信阈值 0.70 是初始参数。论文实验应固定模型版本、另设校准集，再在留出的测试集上报告路由准确率、端到端证据覆盖和耗时。官方接口可查阅 [TypeSafe Quick start](https://docs.typesafe.ai/introduction/quickstart) 和 [Choice](https://docs.typesafe.ai/primitives/choice)。候选段落评分是另一种可评估的用法，本版仅对检索路径做 Jev 决策。[官方段落分类示例](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)

## 本机 Ollama

启动本机 Ollama，将 OLLAMA_MODEL 设置为已安装的模型名，默认 qwen3.5:4b。向 POST /api/qa 提交 generator=ollama。模型收到问题和候选中文摘要，返回带引用的断言。后端会核对段落编号、支撑摘录、数字以及比较题中的实体覆盖。校验失败时回退到来源摘要并在 trace.generator 标明原因。格式校验不能替代专业人员复核医学含义。[Ollama 结构化输出](https://docs.ollama.com/capabilities/structured-outputs)

## 资料维护与前端接口

创建本机管理员时需要在后端所在目录使用同一数据库路径。管理密码经 scrypt 加盐保存，令牌只保存摘要。本项目不预置管理员密码。

~~~powershell
.\.venv\Scripts\python.exe manage.py editor
~~~

使用 POST /api/auth/login 登录后，在 Swagger 的 Authorize 填入 access_token。编辑已有条目时，先从引用卡取得 revision，再用 GET /api/revisions/{rid} 读取完整资料。复用其 article 字段，修改所需段落、别名或关系，POST /api/revisions 提交新的草稿，并把原发布版本作为 base_revision。新来源传 null。维护者核对草稿后调用 publish。竞争发布时旧草稿得到 409，下架立即使公共入口中的引用失效。内置资料是教学种子，未经过本项目的临床专家审核。

| 接口 | 用途 |
| --- | --- |
| GET /api/wiki?q=Holter、GET /api/wiki/{entity} | 主题索引、别名搜索、术语解释、相关实体、证据和当前版本 |
| GET /api/graph/{entity}、GET /api/evidence/{id} | 取当前图谱节点／边、来源与原文定位 |
| POST /api/qa、POST /api/qa/compare | 单路回答、同题双路对照，context_entity 可携带上文或模型标签所指的实体 |
| POST /api/revisions、GET /api/revisions/{rid} | 录入新资料或提交修订、审阅草稿全文 |
| POST /api/revisions/{rid}/publish、.../withdraw | 发布、替换历史版本、下架 |
| GET /api/sources/{source}/history、GET /api/admin/audit | 历史修订与操作记录 |
| POST /api/admin/graph/sync、POST /api/auth/logout | 同步现有资料、注销会话 |
| GET /api/samples、GET /api/samples/ptbxl-00001 | 一条真实公开波形，按导联提供 12 × 1000 点，含原始标注及独立推理状态 |
| POST /api/ecg/analyze | 校验 100 Hz、mV、约定顺序的 12 导联输入并调用已配置的本地模型 |

## 心电推理与资料来源

公开样例的来源、授权、校验值在 [data/PTB-XL.md](data/PTB-XL.md)。返回的 dataset_annotations 是数据集自带标注。inference 单独返回本地模型推理。没有权重时返回 model_unavailable 和空候选集。

要接入已训练模型，在运行环境安装 numpy 和 onnxruntime，将 ECG_MODEL_DIR 指向含 model.onnx 和 model.json 的目录。模型须自行包含训练时的预处理，输入为 float32 [批次,12,1000] 的 mV 波形，第一路输出为 [批次,标签数] 的多标签概率。model.json 示例为 {"version":"my-validation-v1","labels":{"NORM":0.5,"SR":0.6}}，按标签键的声明顺序解释输出；阈值应由真实验证集决定。随附测试中的常量分数模型只检验接口契约。

## 验证

[独立题集、评分口径与实测结果](benchmarks/README.md)。可逐题查看 RAG、SAG 返回的段落和耗时，以及本地自动路由的实际选择。

~~~powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe evaluate.py
~~~

在专用测试库设置 ECG_TEST_BOLT 及 NEO4J_USER/NEO4J_PASSWORD 可执行真实 Neo4j 集成测试。每次测试使用独立命名空间和临时 SQLite。测试库中会保留独立命名空间的数据。安装 onnx、onnxruntime 和 numpy 后，测试会额外通过真实 ONNX Runtime 运行一次合成模型。

evaluate.py 对运行中的后端逐题输出所用路径、返回来源和耗时。增加 --jev 会对同一组公开题请求 Jev 路由，provider=local 的记录属于回退。内置问题用于回归，不能推算开放医疗问答准确率。后端对外提供教学科普，紧急与个人诊疗检测目前采用关键词规则。

