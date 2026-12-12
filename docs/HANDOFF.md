# 毕设后端交接

题目固定为《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。心电科普是首批领域和答辩演示场景。

交接日期为 2026-12-12。以 GitHub 私有仓库 LinqiuZz/medical-knowledge-qa-thesis 的 main 为准，已验收的后端代码基线是 4a95a20e9b6699e4e29e1eb4feae95a2c4365156。当前工作区在 Windows 的 C:\Users\30703\Documents\Codex\2026-12-11\new-chat\outputs\ecg-qa-backend。用有访问权限的 GitHub 账号打开仓库。[GitHub 仓库](https://github.com/LinqiuZz/medical-knowledge-qa-thesis)

## 当前交付

| 模块 | 可直接使用的功能 | 交接状态 |
|---|---|---|
| 心电分析 | 3 条公开 PTB-XL 波形、12 导联原始波形上传 API、CPU ONNX 推理、候选标签跳 Wiki | 已训练 1D CNN 与 1D ResNet，当前任务覆盖 NORM、SR、LVOLT 三个标签。浏览器波形界面待开发 |
| Wiki、图谱、资料 | 术语与别名、关联条目、有出处的关系、原文段落与版本、管理员审核发布及下架 | 完整种子语料 9 份来源、13 个段落，带审计记录。教学资料待临床专业复核 |
| 问答与对照 | FastAPI + LangGraph，先分流、再拆题，逐项检索与引用核验，自动模式在条件满足时尝试另一路，汇总部分回答 | 固定 RAG、固定 SAG、本地自动三组已跑通。Jev 接口已实现，真实服务调用和选路准确率待测 |
| 本地问答模型 | 默认 extract，可选 Ollama 或仓库已有的中文 LoRA 适配器 | 基座需本地准备。LoRA 追加训练暂缓 |
| DSH | 官方 DeepSeek Harness Python SDK 的独立探针 | 已安装 SDK 与原生运行时，已观察到 Ollama Messages 请求中工具列表为空。问答 API 集成、完成态及正反样例验收待做 |
| 毕设材料 | 说明书 Word 初稿、电子附录、模型评估、检索逐题证据与耗时 | Word 与电子附录是历史快照，答辩材料须按当前实现更新。完整前端尚待开发 |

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

- 当前代码在本次交接重新跑得 47 项通过、1 项 Neo4j 集成用例跳过。此前启用真实 Neo4j 时 48 项通过，并以 HTTP 串测了波形、候选标签、Wiki、两路复合问答及原文回读。交接检查时本机 API 和 Bolt 两个端口均未监听，开演示前按上节启动。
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

## DSH 续做说明

上游为 deepseek-ai/deepseek-harness。本机核对上游源码提交 741a7ae1a55f760398cf93ae3fd9dbd97cb07e90。使用 deepseek-harness-sdk==0.2.3a3，它安装同版本原生运行时。Windows 的 Python SDK 已能启动本地 DSH 进程，通过 Anthropic 兼容的 /v1/messages 向本机 Ollama 发送 qwen3.5:4b 请求。该探针的转发器在发现工具列表非空时会拒绝请求，已观察到工具列表为空。最新一轮请求在 65 秒截止前未收到模型响应。探针关闭运行时后，SDK 报 TransportClosedError。交给下一位先核对 Ollama 的 Messages 流式响应和模型冷启动耗时，再确认真实完成态。

同一 Codex 工作区的临时文件在 work/backend/probe_dsh_medical.py、work/backend/dsh-medical-probe.yml 和 work/backend/dsh-probe.log。SDK 探针设置 profile 为 sdk-minimal，使用每次独立的临时 DSH home 与工作目录。配置禁用了 persistent-bash、persistent-pwsh、tool-fs、mcp-resources、session-title 和 llm-retry。换机器时先按官方 Python SDK 安装同版本，用 curl 或 httpx 确认 Ollama 本机地址可响应，再复现上述配置。探针采用本地占位符 API key，实际业务请求限定在回环地址。[官方 DSH 仓库](https://github.com/deepseek-ai/deepseek-harness) · [Python SDK 指南](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/python-sdk.md)

建议把 DSH 作为可选的逐子问证据复核。LangGraph 继续承担编排。先排除分流请求，再由既有路径检索，将当前子问和已发布候选段落交给 DSH，只接收结构化的证据编号。接入点为 app/models.py 的 Question、app/qa.py 的 _answer_one 和 app/workflow.py 的 retry/answer。候选证据不足时保留该子问缺口，auto 可沿现有逻辑尝试另一路一次。输出发布前仍核对当前证据版本。在 trace 记录实际 SDK、模型、复核决定及耗时。

DSH 接入验收应在真实后端进程完成，覆盖有证据答对、术语相关但原文无法支持、复合题部分可答、诊疗与紧急分流、手动路径固定、超时及模型输出不合规。先用独立探针确认真实模型返回与完成原因，再绑定 API；同时确认 Tools 为空，进程、临时会话和超时均能清理。对同一批冻结新题记录 DSH 开关前后完整回答率、无证据时的误答率与耗时。Jev 的另行验收使用各路径相同的 DSH 设置。

## 可复制的接力 Prompt

> 继续我的毕设《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。GitHub 私有仓库为 LinqiuZz/medical-knowledge-qa-thesis，从 main 最新提交开始。先读 docs/HANDOFF.md 和 README.md，核对工作区，用 Python 3.12 跑 pytest，并检查 /health、/api/samples、/api/ecg/model、/api/qa/compare。用现有 FastAPI + LangGraph、SQLite FTS5/BM25 和 Neo4j 路径，保留逐子问状态与出处格式。
>
> 优先完成官方 DeepSeek Harness 嵌入，先用 SDK 0.2.3a3 和本机 Ollama 复现 Messages 输出及无工具，再在 LangGraph 的每个可答子问接入可选证据复核。验收要有真实 API 的支持样例、证据缺口、部分回答和超时证据，固定 RAG/SAG 和默认 extract 都要回归。先冻结新题再评估。对照 E 盘 MVP 的子问证据归属、官方 SAG/SAG2 和 RAGFlow 的不同实现，论文如实描述。优先完成后端和答辩闭环。LoRA 额外训练暂缓。无 TypeSafe 密钥时记录 Jev 有效样本为 0，有密钥时单独测真实选择及回退。做好后更新 README、实际验收记录和本交接，先拉取远端再正常推送，私有配置和运行数据留本机。
