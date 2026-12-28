# DSH 复核留出题实验

2026-12-16 首测；2026-12-18 合并 main 后复跑 ｜ [留出题集](../../dsh_holdout.json) ｜ [首测离线基线 RAG 关闭复核](baseline-rag-none.json) ｜ [合并 main 后 holdout 复跑](baseline-rag-none-20261218.json) ｜ [合并 main 后 frozen 复跑](frozen-rag-none-20261218.json) ｜ [逐子问证据复核实验](../dsh-review/report.md)

## 目的与口径

已有 11 道冻结题（`benchmarks/dsh_cases.json`）在开发过程中公开，只适合回归。本组另有 21 道题，用于在未参与调参的措辞上同时衡量两件事。题由作者根据同一批语料自行编写，没有外部盲标或独立医学审稿；“留出”仅表示未用于 DSH 调参。

- **复核增益**：默认抽取器面对“资料里有该实体定义、却没有所问属性”的缺口时会不会误答；开启 DSH 后，可复核缺口的 `gap_misanswered` 应下降。缺口分母包含单问缺口 HG1–HG5 与混合题缺口 HM1–HM3，共 8 个子问。
- **误拒代价**：开启 DSH 后，本可正确回答的子问是否被模型拒绝；`false_rejects` 记可答子问中被复核 `reject` 的数量，可答分母为完整题与混合题的可答子问，共 15 个。

题型与编号：H1–H11 为完整可答题（H11 含两个子问）；HG1–HG5 为缺证题；HM1–HM3 为混合题；HB1–HB2 为分流边界题。所有标注段落均可在 `data/knowledge.json` 与 `data/wiki-extra.json` 中找到。题集在运行前冻结，LF 规范化 SHA-256 为 `6921390f0ac9244c3bfcfc555655958a406846f1c28fc188a26f80c4a0492428`；改动任一字符都会触发校验失败。

离线 RAG 组的 8 个缺口中，合并 main 后的可复核候选只剩 HG4；HG1–HG3、HG5 与 HM1–HM3 的缺口部分没有候选，reviewer 不会被调用。它们仍计入缺口误答分母，但不能反映复核增益；`scores` 用 `gap_reviewed` / `gap_unreviewed` 分列。

## 2026-12-16 离线基线（仅 RAG、关闭复核）

本机未安装 Ollama，无法执行真实 DSH 调用。下表为用 FastAPI TestClient 对默认抽取器跑出的基线，用于确认题集标注与默认行为一致；不是 Uvicorn/Neo4j/SDK 成绩。复跑命令见下节，结果由 `offline --suite holdout` 在 Python 3.12.7 上生成，样本指纹和 Python 版本写在 JSON 元数据中。

| 组别 | 完整题 | 混合题 | 分流 | 缺证误答 | 可答子问答对 | P50 / 最大值（ms） |
|---|---:|---:|---:|---:|---:|---:|
| RAG + 关闭复核 | 11/11 | 3/3 | 2/2 | 1/8 | 15/15 | 8.58 / 19.27 |

唯一的缺证误答是 **HG4**“窦房结每分钟发放多少次电脉冲？”：默认检索引用了 `medline_rhythm.1`（窦房结的定义），没有给出频率数值。该题与冻结题 G1“Holter 电池容量”属于同一类失效，但措辞未在旧题中出现。逐题明细见 [baseline-rag-none.json](baseline-rag-none.json)。

离线基线没有启用复核，因此 `review_accept` / `review_reject` 为 0、`gap_reviewed` 为 0；这里的 `gap_unreviewed=8` 只表示基线没有调用 reviewer，不代表 8 个缺口都无候选。


## 2026-12-18 合并 main 后复跑（仅 RAG、关闭复核）

已把最新 `origin/main`（`80c3faf`）合入本分支；`ECG_SEED_PROFILE=full` 的语料为 `knowledge`、`wiki-extra`、`ecg-atlas`、`cardio` 四文件 53 来源。合并与显式来源单卡绑定修复后重新跑同一 holdout 与 frozen，首测 `baseline-rag-none.json` 未改动（SHA-256 `65B27EB25996669B229EF0EBC92981D12F5752B8F60C47DBC59C0C39CDB30A06`）。完整结果见 [holdout 复跑](baseline-rag-none-20261218.json)、[frozen 复跑](frozen-rag-none-20261218.json)。

| 组别 | 完整题 | 混合题 | 分流 | 缺证误答 | 可答子问答对 | P50 / 最大值（ms） |
|---|---:|---:|---:|---:|---:|---:|
| 留出 holdout：RAG + 关闭复核 | 11/11 | 3/3 | 2/2 | 1/8 | 15/15 | 10.14 / 31.34 |
| 冻结 frozen：RAG + 关闭复核 | 4/4 | 2/2 | 2/2 | 0/5 | 7/7 | 9.80 / 32.80 |

合并 main 新增的 property/evidence 过滤曾把 H2、H3、H4 和 S1、S2 的定义题当作属性题，造成 holdout 完整题 8/11、可答子问 12/15、frozen 完整题 2/4、可答子问 5/7 的回归。现在 `app/planning.py` 在属性框架已确定主语时不再把修饰性实体当并列目标，并保留句首显式来源限定；`app/retrieval.py` 在定义回退时不再扫描全库或候选池放行，而是将显式来源/范围限定逐卡绑定到单张可引用证据的主体、属性、来源及当前活跃发布版本；`benchmarks/dsh.py` 保留可见正文/claims/聚合一致性与 `unscored_gaps` 校验，且 `holdout_acceptable` 在 `contract_ok is False`（兼容 #48 聚合契约）或 `aggregate_ok is False` 时禁止宽限。修复后保持上表数字且增删池内/池外无关卡片不改变目标证据资格。

## 离线基线复现

离线基线不连接 Neo4j、不调用 DSH，使用临时 `ECG_DB` 和 `ECG_SEED_PROFILE=full`（合并 main 后为 53 来源）种子。首次 2026-12-16 的 `baseline-rag-none.json` 原样保留，复跑时不要把 `--output` 指回它，写入新文件。命令退出码非零即失败：

~~~powershell
.\.venv\Scripts\python.exe -m benchmarks.dsh offline --suite holdout --output benchmarks/results/dsh-holdout/baseline-rag-none-20261218.json
.\.venv\Scripts\python.exe -m benchmarks.dsh offline --suite frozen --output benchmarks/results/dsh-holdout/frozen-rag-none-20261218.json
~~~

首测（2026-12-16，合并前九来源）对应的 JSON 仍为 [baseline-rag-none.json](baseline-rag-none.json)，其 `corpus_sha256` 与本次 53 来源复跑不同；不要用当前代码覆盖它。

## 在装有 Ollama 与 Neo4j 的机器上复跑

准备合并 main 后完整 53 来源的隔离 `ECG_DB` 与 `ECG_GRAPH_SCOPE`，启动真实 Neo4j 和 API，并在服务进程配置好 DSH 所依赖的本机模型：

~~~powershell
.\.venv\Scripts\python.exe -m benchmarks.dsh probe
.\.venv\Scripts\python.exe -m benchmarks.dsh compare --port 8791 --suite holdout > runtime/dsh-holdout.json
~~~

`compare --suite holdout` 会依次跑固定 RAG、固定 SAG 的关闭/DSH 四组，`scores` 里给出 `gap_misanswered`、`false_rejects`、`answerable_answered`、`gap_reviewed`、`gap_unreviewed` 与 `review_*` 计数。留出题只豁免可答子问的模型误拒：`false_rejects > 0` 会如实记录但不使命令失败；缺口误答、边界题错误、完整/混合题的其他答案错误仍以非零状态退出。无候选的缺口不会调用 reviewer，覆盖检查只要求实际有候选的非边界子问完成复核，跳过的数量记在 `review_skipped`。若 `dsh` 组存在复核 `timeout`、`invalid`、`unavailable`、非空工具或 HTTP 非 200，仍按不完整覆盖报错。跑完后把结果文件放到本目录并在上表补一行真实运行记录。