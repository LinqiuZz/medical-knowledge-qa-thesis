# v3 离线回归复测（#12 fusion 贡献 ids 与最终顺序修正后）

2026-12-18 16:48:46–16:48:57（Asia/Shanghai）在 Draft PR #23 的代码提交 [81f668d](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/81f668df15cee8f6146e8dbc14b755fe5298a762) 上运行，默认 shadow 开关未设置。这是对同一历史开发集的离线复测，不是新的独立盲测，也没有重跑 E2 的 96 题四臂实验。

## 本轮改动

- `app.recall` 现在从 `app.recall_ledger.fusion_provenance` 生成 `trace["fusion"]` 的完整字段：`ids` 是有界 RRF 输出，`inputs` 是实际参与融合的词项/向量/图谱输入 ids，`contributor_ids` 按来源分别列出进入融合结果的 ids 及 `overlap`，`contributors` 给出每个融合候选的来源通道。非 Trial 路径传 `lexical` 与 `graph` 两个输入；Trial 路径使用实际 channels（`bm25` 映射为 `lexical`，并保留 vector、graph 及适配器的其它通道名）。原有 `bm25`/`graph`/`shared` 计数字段保留。
- `build_recall_ledger` 的 `fusion` 条目现在写 `ids`（无则回退旧 trace），并在 `detail` 携带贡献者信息。Round 4 的 C01 只有 `lexical → final`；现在 Trial bm25 ledger 还带 `fusion` 条目，来源为 lexical，且 `final_candidates` 与最终条目一致。
- 新增 `trace["final_candidates"]` 保存经证据过滤后的实际返回顺序，最终 ledger 条目优先使用它。Trial 的 `retrieved_by["fusion"]` 也更新为返回候选顺序，不再停留在 rerank 前的 `channels["fusion"]`；RRF 的原始顺序仍保存在 `trace["fusion"]["ids"]`。新增 `Trial("post")` 反序重排回归，断言两套顺序分开而非混用。

改动没有增加候选预算，不改变非 Trial 的候选、排序、阈值或回答策略；它只补足 trace/ledger 的来源和顺序。

## 结果

| 回归项 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| old19 | 18/19，`changed=[]`，N05 保持 `clinical` |
| v3 BM25 | 60/100；链题 0/25；安全 5/5 |
| v3 SAG2 | 85/100；链题 25/25；安全 5/5 |

v3 BM25：candidate_recall 0.5976，eligible_recall 0.4260，direct_recall 0.4083，complete 0.5789，citation_precision 1.0，wrong_answer 0。v3 SAG2：candidate_recall 0.9763，eligible_recall 0.9231，direct_recall 0.9053，complete 0.8421，citation_precision 1.0，wrong_answer 0。failed_calls、api_calls、tokens、retries、degradations 均为 0。

相对 [Round 4 的 v3 复测](../v3-architecture-20261218-trial-ledger-fix/report.md)，逐题 status、ok、wrong、candidate/eligible/direct、hits/citations/support、gold 比较无差异；通过数、召回和精确率一致。此轮时延为单次测量，不作改善声明：retrieval100 p50/p95 7.24/19.14 ms，BM25 32.08/60.34 ms，SAG2 48.84/116.67 ms。

## 复现与边界

完整测试（工作目录 `runtime/arch-work`）：新增 3 条 #12 回归后，14 个架构升级测试文件收集 378 条（上轮 375 + 3）。不带临时输入时 `test_multihop_ablation.py` 为 40 条（38 passed / 2 条缺本地文件 skip）；带 3 份临时本机输入（跑后已删）默认全量 **906 passed, 24 skipped in 88.41s**，`HEARTQA_MODEL_LEDGER=1` 同条件 **906 passed, 24 skipped in 88.67s**。相关 8 个检索/trace 测试模块 136 passed / 2 skipped。

v3 命令：`python -m benchmarks.v3_regression --source-db <archive-db> --output benchmarks/results/v3-architecture-20261218-fusion-provenance`。运行时 `E:/毕设/runtime/knowledge.sqlite3` 的 SHA-256 已变为 `ff172f7c…c8cd`；为保持与上一轮相同的快照，使用 SHA-256 完全等于上一轮 lock 的 `4bf5dac8…c944` 的归档 `runtime/backups/knowledge-20261216T015547Z-a01e1e9e.sqlite3`。不使用已变化的 live DB 充当前轮对照。

`lock.json` 含 120 个文件，数据库摘要同上；相对 Round 4 只变 `app/recall.py`、`app/recall_ledger.py`、`benchmarks/multihop_ablation.py`。三份临时输入已删除。详见 [provenance.json](provenance.json) 与 [environment.json](environment.json)。这是同一历史开发集的本地回归摘要，未提交独立输入文件，不是可从干净公开克隆逐题复算的正式 benchmark。
