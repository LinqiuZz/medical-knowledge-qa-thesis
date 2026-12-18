# 100 题检索消融实验

已合并版本的基线与当前工作区分开复跑，见 [37 条目标证据的逐题诊断](results/retrieval100/diagnosis/report.md)。新版项目的日常种子库已扩充，离线评测从 `benchmarks/fixtures/retrieval100/` 读取原始两份种子，沿用原始 SHA-256。下面的基线数字对应合并版本，直接运行当前代码时结果可能变化。

题集在本地提交 95bb49d 冻结。[题目和段落标注](retrieval100.jsonl)与两份种子语料在启动时校验 SHA-256，统一换行符。每次运行都重建临时 SQLite 库，固定版本编号以稳定同分排序。不要在服务进程中调用评测入口。

## 本机 BM25 基线

[逐题记录](results/retrieval100/bm25.json)采用 Python 3.12、抽取式回答、每个子问每路最多 4 段、每个问题最多 4 个直接引用。沿用原有分句、实体别名扩展、意图筛选和安全检查。这里的 BM25 指唯一初始召回通道。

| 分组 | 符合预期 | 主要观察 |
|---|---:|---|
| C 口语、简称、错字 | 7/20 | C06 召回了目标段落，未通过筛选 |
| H 跨来源多跳 | 8/25 | H01 第二问的波群指代未得到有效证据 |
| D 高相似干扰 | 13/20 | D04 同时保留两段，选中了用户排除的主题 |
| M 复合问题 | 11/15 | M14 缺少第二个目标段落 |
| A 需要澄清 | 9/10 | A10 在比较对象不明确时给出回答 |
| N 库内无依据 | 10/10 | 全部返回证据不足 |

129 个逐题去重的目标段落中，候选命中 122 个，意图与实体筛选后剩 85 个，最终直接引用命中 80 个。下一轮应先在开发集验证指代解析与否定范围识别，再对比重排时机。仅调整排序无法恢复未通过硬性证据检查的段落。

- 完整回答率为 39/80，要求状态为 answered，直接引用集合与标注相等且每条文字与被引摘要一致。另计澄清和拒答后共通过 58/100。
- 直接引用准确率为 80/86。错误回答率为 6/100，统计含错误直接引用的题，单纯漏答另计。图路径的附加依据存入 support，单独核查。
- P95 使用 100 题工作流墙钟耗时的第 95 个顺序统计量，本次为 33.12 ms。模型 HTTP 调用、重试、降级均为 0。数据库访问不计入模型调用。
- 各阶段对同题子问取证据并集，无法识别子问间引用互换，也无法证明实际沿正确路径推理。题集沿用 9 个来源共 13 段资料，已检查与现有 JSON 题集无整题重复。语义和事实有重叠，标注未经独立专家复审。后续若据此调参，应另留盲测集。

## 复现与扩展

在项目根目录使用装有 requirements.txt 的环境。第一条命令离线执行，默认写到 runtime/retrieval100。第二条仅用于已配置且允许向对应服务发送题目、摘要和实体的测试环境。

~~~powershell
.\.venv\Scripts\python -m benchmarks.retrieval
.\.venv\Scripts\python -m benchmarks.retrieval --methods bm25 wemm hybrid graph post adaptive pre
~~~

| 标识 | 策略 |
|---|---|
| bm25 | SQLite FTS5 |
| wemm | 仅向量余弦相似度 |
| hybrid | BM25 与向量按 RRF 融合，常数 60 |
| graph | 融合再加入 Neo4j 结果 |
| post | 三路融合，关系扩展后全量 Qwen |
| adaptive | JEV 选择双路或加入图谱，并按证据决定回答、重排、补查或澄清 |
| pre | 与 post 共用扩展逻辑，全量 Qwen 移至扩展前，新增段落追加到末尾 |

融合阶段保留每路候选的并集。关系扩展是本分支的实验实现，检查路径关系是否在已发布段落中，补入支撑段落，再按缺失端点定义向 Neo4j 最多补查两轮。JEV 不能跳过原有硬性证据检查。候选排序完成后仍可能因实体或意图不匹配而漏答。默认应用不启用这些实验。

## 服务接口约定

Moark 用户可仅设置环境变量 `MOARK_API_KEY`，然后运行 `python -m benchmarks.moark_check`。该命令发送合成文本，分别验证 WeMM-Embedding-9B 向量维度、Qwen3-Reranker-8B 排序和 Lingshu-32B 流式正文，可能产生 API 费用。三个接口共用 `https://api.moark.com/v1` 和故障转移请求头。需要切换规格时可设置 `WEMM_MODEL`、`QWEN_RERANK_MODEL`、`LINGSHU_MODEL`。显式设置单项服务 URL 后只使用其独立密钥。JEV 仍使用 TypeSafe。连通检查独立于下列评测，100 题实验仍使用抽取式回答。

- WEMM_URL 填完整 embedding 地址，WEMM_MODEL 指定模型，可选 WEMM_KEY。请求传 model 和 input 文本数组，响应 data 每项含 index 和 embedding。每组首次使用时批量编码文档，计入首题调用和耗时，后续复用。
- QWEN_RERANK_URL 填完整重排地址，可选 QWEN_RERANK_KEY、QWEN_RERANK_MODEL。默认模型 Qwen/Qwen3-Reranker-8B。请求传 model、query、documents、top_n，响应 results 按相关度降序返回所有零基 index，缺失或重复会终止该组。
- 图谱组要求专用测试实例 NEO4J_URI、NEO4J_USER、NEO4J_PASSWORD 和 NEO4J_DATABASE。显式设置 ECG_BENCH_GRAPH_WRITE=1 后会建约束并同步临时命名空间，结束时清理该空间的节点，约束保留。异常中断可能留下临时节点。
- 自适应组沿用 TYPESAFE_API_KEY、JEV_MODEL。初始路由沿用已有本地回退并记录原因，证据决策低于 0.70 时澄清。向量、重排和证据决策遇到连接错误、超时或指定临时 HTTP 错误最多重试一次。失败时停止并写入对应的 .failure.json，比较前检查异常文件与降级次数，建议每轮指定不同的 --output 目录。
- 扩展组目前仅通过本地接口模拟测试。还需核对实际网关协议、模型名称和图服务配置后实测。未接入 Lingshu 或 Langfuse，所有组固定抽取生成，避免生成器差异干扰检索对比。
