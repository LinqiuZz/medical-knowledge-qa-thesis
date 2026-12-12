# 毕设后端接力说明

## 最新接力点 · 2026-12-12 框架后端

FastAPI 的问答和同题对照入口已接入 LangGraph。默认生成器 extract 在本地运行，配合 SQLite FTS5/BM25 和可选的 Neo4j。后端包含分项检索、一次自动换路、回答与关系出处复核、Wiki 别名、资料审核退回、版本发布和撤回。9 份教学资料共 13 个段落。三个公开波形和两个已训练的 ONNX 模型随仓库提供。默认启动只需安装根目录依赖。中文 LoRA 是可选实验，基座单独在本地准备，按需再训。

本机正式服务已用 HTTP 串测三条公开波形、按同一波形提交分析、由模型候选跳 Wiki、双路复合追问及直接引文回读。在启用真实 Neo4j 的环境通过 48 项工程测试，无 Neo4j 时通过 47 项、跳过 1 项。对 Git 归档和干净基础环境也已验证默认心电分类、抽取式问答及手动 SAG 缺服务时的 503。

优先看 [README](../README.md)、[复合题回归](../benchmarks/results/langgraph/compound-v2/report.md)、[新增题集](../benchmarks/results/langgraph/workflow-v3/report.md) 和[完整语料回归](../benchmarks/results/langgraph/full-corpus/report.md)。心电指标与训练复现见[模型说明](../training/README.md)。本轮没有 TypeSafe 密钥，真实 Jev 路由效果待独立验收。

## 上一版 · 复合问答

后端已支持按子问检索、归属直接证据、逐项说明缺口。固定新题 26 道。18 道库内可完整回答的复合题，旧 RAG 和 SAG 各通过 0 道，新 RAG 通过 16 道，新 SAG 通过 15 道。4 道混合题的新接口均能同时保留已有结论并指出缺口。完整结果见[逐题对照](../benchmarks/results/compound-v2/report.md)，复现方式见[评测说明](../benchmarks/README.md)。

本轮采用 Python 显式编排。Neo4j 负责 SAG 的实体、关系和段落查询。两路均在 C10、C15 上因口语表达缺少要点，SAG 另在 C18 的编号子句中缺少术语释义。继续优化时可用这三题开发，另冻结新题验收。真实 Jev 选路仍待有密钥后单独测试。

## 上一轮 · 独立检索题集

先读 [30 题检索评测与方法](../benchmarks/README.md) 和 [逐题证据与耗时](../benchmarks/results/2026-12-12/report.md)。题单已在验收前冻结，RAG 完整覆盖 10/24 道可答题，SAG 为 11/24；边界题两路均为 6/6。TypeSafe 密钥仍缺，真实 Jev 路由正确率尚无样本。本地自动路由符合预先标注的 15/20 道单一路径偏好题。

有密钥时，可执行 `python benchmarks/run.py --jev --output benchmarks/results/my-jev-run` 复用首轮题集评估 Jev。以下保留建仓时的初始交接说明。

## 可直接复制到新聊天

> 接手《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。以 GitHub 仓库 LinqiuZz/medical-knowledge-qa-thesis 的 main 为准。先读 README.md 和 docs/HANDOFF.md，并用默认 extract 模式验 /health、/api/samples、/api/ecg/model 和 /api/qa/compare。前端可先串联“选择波形 → 查看候选标签 → 打开 Wiki → 复合追问 → 核对原文”。LoRA 可以后续在本地继续训练，默认演示无需语言模型。有真实 TypeSafe 密钥时再测 Jev。论文把工程回归、冻结题集结果和患者级留出测试分别报告。

## 初始交接记录

> 接手我的毕业设计《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。仓库是 https://github.com/LinqiuZz/medical-knowledge-qa-thesis ，从 main 的最新提交继续。本机如已有这个仓库，先检查工作区和远端。先读 README.md 和 docs/HANDOFF.md，再运行测试。本轮先做后端，保留现有 API 和来源引用格式。
>
> 当前 RAG 是 SQLite FTS5/BM25 文档检索，SAG 是基于 Neo4j 的实体、关系与支撑段落检索。两条路径和同题对照接口已在真实 Neo4j 上跑通。Jev 已按 TypeSafe Choice 协议实现可选自动路由，真实云端调用仍待验证。本地 Ollama 已接入。心电接口可以读取公开的 PTB-XL 波形，当前仓库没有训练好的分类器。
>
> 优先把检索决策做出可复核的结果。先复现 /health、/api/qa/compare、evaluate.py 和 pytest，再建立一组未参与规则编写的中文题，标注期望路由及所需证据段落，对比手动 RAG、手动 SAG 和自动路由。如果服务器已有 TYPESAFE_API_KEY，用公开题验证真实 Jev，记录实际使用的模型、回退原因、证据覆盖及耗时；缺密钥时继续做本地工作。验证资料下架后两条路径均不再返回旧证据。同步区分本机实测、模拟协议测试与尚未验证的目标。
>
> 检索验收后，按说明书推进 PTB-XL 患者级划分、一维 CNN 训练、阈值验证和 ONNX 导出，再补全模型测试和说明书第 5、6 章。已经有的后端直接复用。正常提交和推送；密钥、运行库及患者私有资料不提交。

## 这个版本的验证依据

- 2026-12-12 本地 Python 3.12、Neo4j Community 5.26.12。测试在启用真实 Neo4j 和未配置图数据库两种环境各通过 27 项。包含草稿竞争、撤回、投影失败回滚、引用、会话、Jev 协议模拟和 ONNX 合成输入输出。该数字指工程用例。
- 6 道公开回归题的固定 RAG、固定 SAG、自动模式各有 6/6 符合预期状态和来源。它们用于回归，不能据此推断开放问答准确率。自动模式当时缺 TypeSafe 密钥，记录为本地决策；边界题在路由前分流。
- 真实 Ollama 的术语题曾返回带引用的生成回答；也观察到比较题的支撑摘录校验失败后自动回退到来源摘要。以 trace.generator 判别。
- 数据含 5 份公开来源、9 个证据段落和 1 条带原始标注的公开十二导联波形。学术对照仍需增加独立题、扩充证据并进行专业复核。
- docs 中的 Word 和电子附录是上一阶段说明书与小样例的历史快照。按当前后端进度更新论文时，以源码、实际运行和新的测试记录为依据。
