# 毕业设计交接

题目固定为《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。心电科普是首批领域和答辩演示场景。

2026-12-12 更新。本地交付基于 [GitHub 私有仓库](https://github.com/LinqiuZz/medical-knowledge-qa-thesis) 的 main。上轮确认的交接提交为 d5f2115。本轮从该提交继续，远端同步状态请按实际分支核对。先看[架构复核](ARCHITECTURE.md)和[整机验收记录](../benchmarks/results/acceptance/report.md)。

## 当前交付

| 模块 | 可直接使用的功能 | 交接状态 |
|---|---|---|
| 心电分析 | 3 条公开 PTB-XL 波形、12 导联原始波形上传 API、CPU ONNX 推理、候选标签跳 Wiki | 已训练 1D CNN 与 1D ResNet，当前任务覆盖 NORM、SR、LVOLT 三个标签。浏览器支持切换导联、导出示例、导入教学 JSON 及追问 |
| Wiki、图谱、资料 | 术语与别名、关联条目、有出处的关系、原文段落与版本、管理员审核发布及下架 | 完整种子语料 9 份来源、13 个段落，带审计记录。教学资料待临床专业复核 |
| 问答与对照 | FastAPI + LangGraph，先分流、再拆题，逐项检索与引用核验，自动模式在条件满足时尝试另一路，汇总部分回答 | 固定 RAG、固定 SAG、本地自动三组已跑通。Jev 接口已实现，真实服务调用和选路准确率待测 |
| 本地问答模型 | 默认 extract，可选 Ollama 或仓库已有的中文 LoRA 适配器 | 基座需本地准备。LoRA 追加训练暂缓 |
| DSH | 已接入可选的 reviewer=dsh，逐子问复核，限定本机与空工具 | 已验证 SDK 故障和超时处理，同权重直推已完成对照。正式 SDK 经 Ollama 成功验收待做 |
| 毕设材料 | [说明书 Word](thesis.docx)、[PDF](thesis.pdf)、[运行手册](../START_HERE.md)、[整机验收](../benchmarks/results/acceptance/report.md) | 当前项目源码即电子附录。旧三来源说明书及小样例压缩包为历史资料 |

## 本轮完整交付

打开 [运行手册](../START_HERE.md)。静态页面和 API 同源部署。独立库启动可运行 init_db.py，服务启动也会初始化。发布和下架前自动快照，用 python -m app.backup 恢复到新文件。检索层已拆分，14 道冻结题两路各由 10/14 提升到 14/14。测试在进程内和嵌入式图数据库上执行，独立服务仍需联网环境复测。本轮 git pull --ff-only origin main 因网络解析失败未完成，GitHub 私有仓库接口返回 404，本地提交尚未推送。恢复访问后先拉取并核对远端，处理差异后正常推送。

## 启动与复测

1. 按 [README](../README.md) 用 Python 3.12 创建环境，安装 requirements.txt，运行 start.ps1。本机默认 API 端口 8791。没有外部服务时也可以走固定 RAG、Wiki、样例与 ONNX 推理。
2. 需要固定 SAG 或两路对照时，先启动 Neo4j 并设置 NEO4J_URI、NEO4J_DATABASE、NEO4J_USER 和 NEO4J_PASSWORD。本机此前使用 Neo4j Community 5.26.12，Bolt 端口 17687，换机器按实际配置填写。保证 ECG_GRAPH_SCOPE 与本次资料库对应。密钥从本机私有配置获取。
3. 用 Swagger 检查 /health 的 rag、neo4j、workflow 与 published_sources。固定 SAG 或 /api/qa/compare 要求 neo4j 为 ready。未配置或连不上时手动 SAG 返回 503。
4. 调用 GET /api/samples/ptbxl-00009，查看 inference.candidates 并沿 wiki_url 打开标签页。需要验证导入接口时，把样例的 wave 对象提交 POST /api/ecg/analyze。POST /api/qa/compare 提交下面的复合问题，逐个核对两路 subanswers 和各自直接引用，并打开 GET /api/evidence/{id}。
5. 在测试环境运行 python -m pytest -q。安装 pytest 和 onnx 后，基础测试可离线运行。要执行真实图数据库集成测试，在测试进程另设 ECG_TEST_BOLT 为实际 Bolt URI，并提供用户和密码。对照评测命令、固定题集和评分规则见 [检索评测](../benchmarks/README.md)。

~~~json
{
  "question": "这个标签的中文含义是什么？心电图记录的是什么信号？",
  "context_entity": "SR",
  "generator": "extract"
}
~~~

本机已有环境可用 start.ps1 的 -Python 参数指向同一工作区下 work/backend/env/Scripts/python.exe。临时实验用独立 ECG_DB 与 ECG_GRAPH_SCOPE。默认完整语料用于演示，历史五来源配对实验需在空测试库上设置 ECG_SEED_PROFILE=core。图谱密码、私有数据、运行数据库及完整训练基座均留在本机。

## 验收证据和口径

- 本轮基础测试为 78 通过、1 跳过，早期基线为 47 通过、1 跳过。回环 TCP 受限，跳过的是 Bolt 集成。另用真实嵌入式 Neo4j Community 5.26.12 运行现有 Cypher，复测两路同题与出处回读，30 题三路回归通过。上轮真实 Bolt 环境的 48 项通过保留为历史记录。

- 最早的复合题实验中，18 道可完整回答题由两路各 0/18 提升到 RAG 16/18、SAG 15/18。在五来源条件下，LangGraph 后续版本的同一批回归题两路均达到 18/18。在另一组预先固定的 12 道题上，新旧两版的两路均通过，完整题各 6/6，混合题各 2/2，分流各 2/2，单问各 2/2。[最初配对结果](../benchmarks/results/compound-v2/report.md) · [LangGraph 复合回归](../benchmarks/results/langgraph/compound-v2/report.md) · [12 道题配对](../benchmarks/results/langgraph/workflow-v3/report.md)
- 完整语料的既有 30 道工程题中，固定 RAG、固定 SAG、本地自动三组覆盖 24/24 道可答题的全部标注段落，边界题均为 6/6。回环 HTTP P50 / P95 依次为 6.09 / 11.68 ms、8.46 / 17.20 ms、8.07 / 15.51 ms。三组都用 extract。这批题参与过开发，成绩用于工程回归。[逐题证据与耗时](../benchmarks/results/langgraph/full-corpus/report.md)
- 首轮受限语料上，本地决策匹配 15/20 道预标单路偏好题。实际 Jev 返回有效选择的样本为 0。有 TYPESAFE_API_KEY 时，在服务进程加载密钥，再跑 python -m benchmarks.run --jev --output benchmarks/results/my-jev-run。分别报告有效选择覆盖率、路由匹配率、实际使用路径、完整证据与时延，计入回退原因。[首轮逐题记录](../benchmarks/results/2026-12-12/report.md)
- 心电模型使用 PTB-XL 官方患者折 1–8 训练，9 验证，10 测试。CNN 的测试宏平均 AP / AUROC / F1 为 0.692 / 0.917 / 0.648，ResNet 为 0.660 / 0.917 / 0.652。CNN 的 LVOLT 测试仅 18 个正例，AP 0.225，F1 0.192。答辩中按三个标签和留出测试折陈述结果。[模型训练与指标](../training/README.md)

## E 盘 MVP、SAG 和 RAGFlow 的参考结论

| 参考对象 | 已核对的做法 | 与毕设实现的关系 |
|---|---|---|
| E:\MVP，核对本地 e2a151e9 | 子问并行检索，结果携带子问标签，构造上下文时继续保留该标签 | 本项目已实现逐子问证据归属，当前按顺序推进以支持引用预算和前序指代。可在保留依赖顺序的前提下再实验独立子问并行 |
| SAG 与 SAG2 | SAG 以事件和实体索引组织检索，通过动态 SQL 连接证据。SAG2 另有 FTS5/BM25 候选和 JEV 参与证据选择、扩展的公开对照 | 本项目 API 的 sag 是 Neo4j 实体与有界关系检索。当前 Jev 接口选择 RAG 或 SAG。论文按项目实际算法表述，若需对照 SAG2，再固定语料、候选预算与生成器实现新组 |
| RAGFlow | 从文档解析、分块、关键词和向量混合检索到重排的完整流水线 | 本项目已有发布段落、BM25、图谱与版本引用。通用文档解析、向量混合和重排属于后续评测扩展 |

资料入口见 [SAG 官方仓库](https://github.com/Zleap-AI/SAG)、[SAG2 论文](https://arxiv.org/abs/2610.22588)、[SAG2 官方评测仓库](https://github.com/Zleap-AI/SAG-Benchmark)和 [RAGFlow 官方仓库](https://github.com/infiniflow/ragflow)。

## DSH 接入与待验收项

上轮核对 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 源码 741a7ae1a55f760398cf93ae3fd9dbd97cb07e90 与 [Python SDK 指南](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/python-sdk.md)。探针已观察到空工具列表。65 秒截止时 Ollama 仍在加载模型，服务日志记录客户端中断和 HTTP 499。本轮用同一份 qwen3.5:4b 权重直推已确认有真实输出。官方 SDK 本轮只能验证失败路径，未观察到成功的 Messages 完成态。

- 按 README 安装 requirements-dsh.txt，先运行 python -m benchmarks.dsh probe。通过后在正式 HTTP 服务运行[冻结题对照和超时验收](../benchmarks/README.md)。切勿把同权重直推成绩记为 SDK 成绩。
- app/workflow.py 为每次工作流创建复核服务。app/review.py 管理共享时限、提示词和严格编号校验。app/dsh.py 管理一次 SDK 会话和本机消息转发。app/qa.py 保留证据覆盖、生成及版本校验。关闭复核时不需要 SDK。
- 后续优先验证正式链路，随后请独立标注泛化题。默认属性校验、工作台与八章说明书已交付。TypeSafe 未配置，Jev 新增有效样本为 0。LoRA 追加训练继续暂缓。

## 可复制的接力 Prompt

> 继续《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。先核对 main、本地工作区和 docs/HANDOFF.md、docs/ARCHITECTURE.md、README.md、benchmarks/results/dsh-review/report.md。检查 reviewer=dsh 的改动是否已同步。复跑 pytest 和真实 Bolt 集成，预热 Ollama 后执行 python -m benchmarks.dsh probe，确认空工具、completed、正反例，再用正式 FastAPI 服务执行 compare 和 timeout。保留固定 RAG、固定 SAG、默认 extract，单列 SDK 和直推结果。按实测更新验收与交接，拉取远端后正常推送，私有配置和运行数据保留本机。有密钥再独立测 Jev，暂缓 LoRA 追加训练。
