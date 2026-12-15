# DSH 复核留出题实验

2026-12-15 ｜ [留出题集](../../dsh_holdout.json) ｜ [离线基线 RAG 关闭复核](baseline-rag-none.json) ｜ [逐子问证据复核实验](../dsh-review/report.md)

## 目的与口径

已有 11 道冻结题（`benchmarks/dsh_cases.json`）在开发过程中公开，只适合回归。本组另有 21 道题，用于在未参与调参的措辞上同时衡量两件事：

- **复核增益**：默认抽取器面对“资料里有该实体定义、却没有所问属性”的缺口时会不会误答；开启 DSH 后 `gap_misanswered` 应下降。缺口分母包含单问缺口 G1–G5 与混合题缺口 M1–M3，共 8 个子问。
- **误拒代价**：开启 DSH 后，本可正确回答的子问是否被模型拒绝；`false_rejects` 记可答子问中被复核 `reject` 的数量，可答分母为完整题与混合题的可答子问，共 15 个。

题型与编号：H1–H11 为完整可答题（H11 含两个子问）；HG1–HG5 为缺证题；HM1–HM3 为混合题；HB1–HB2 为分流边界题。所有标注段落均可在 `data/knowledge.json` 与 `data/wiki-extra.json` 中找到。题集在运行前冻结，LF 规范化 SHA-256 为 `6921390f0ac9244c3bfcfc555655958a406846f1c28fc188a26f80c4a0492428`；改动任一字符都会触发校验失败。

## 2026-12-15 离线基线（仅 RAG、关闭复核）

本机未安装 Ollama，无法执行真实 DSH 调用。下表为用 FastAPI TestClient 对默认抽取器跑出的基线，用于确认题集标注与默认行为一致；不是 Uvicorn/Neo4j/SDK 成绩。

| 组别 | 完整题 | 混合题 | 分流 | 缺证误答 | 可答子问答对 | P50 / 最大值（ms） |
|---|---:|---:|---:|---:|---:|---:|
| RAG + 关闭复核 | 11/11 | 3/3 | 2/2 | 1/8 | 15/15 | 20.13 / 37.86 |

唯一的缺证误答是 **HG4**“窦房结每分钟发放多少次电脉冲？”：默认检索引用了 `medline_rhythm.1`（窦房结的定义），没有给出频率数值。该题与冻结题 G1“Holter 电池容量”属于同一类失效，但措辞未在旧题中出现。逐题明细见 [baseline-rag-none.json](baseline-rag-none.json)。

## 在装有 Ollama 与 Neo4j 的机器上复跑

准备完整九来源的隔离 `ECG_DB` 与 `ECG_GRAPH_SCOPE`，启动真实 Neo4j 和 API，并在服务进程配置好 DSH 所依赖的本机模型：

~~~powershell
.\.venv\Scripts\python.exe -m benchmarks.dsh probe
.\.venv\Scripts\python.exe -m benchmarks.dsh compare --port 8791 --suite holdout > runtime/dsh-holdout.json
~~~

`compare --suite holdout` 会依次跑固定 RAG、固定 SAG 的关闭/DSH 四组，`scores` 里给出 `gap_misanswered`、`false_rejects`、`answerable_answered` 与 `review_*` 计数。与冻结题不同，留出题组允许模型误拒，出现 `false_rejects > 0` 不会让命令以非零状态退出，而是如实记录；若 `dsh` 组存在复核 `timeout`、`invalid`、`unavailable`、非空工具或 HTTP 非 200，仍按不完整覆盖报错。跑完后把结果文件放到本目录并在上表补一行真实运行记录。
