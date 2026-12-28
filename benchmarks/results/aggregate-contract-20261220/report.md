# 聚合响应契约收严离线配对复测（#26，修复后复测）

2026-12-20 03:48:32–03:48:36（Asia/Shanghai），在 PR #48 修复分支 `r3-fix-48` 的代码提交
`95cc03d31c064092555ea65c1da4e062df588f6c`（基于 `80c3faf802d1dba7988464b2a1b796968ef6d901`）上运行。
运行时工作树干净（`worktree_clean=true`，tracked diff 为空），基线为 `80c3faf`。

这是 [docs/AGGREGATE-RESPONSE-CONTRACT.md](../../../docs/AGGREGATE-RESPONSE-CONTRACT.md)
所述 `aggregate-extractive-response 1.0` 评分口径收严后的**离线结构复测**，
不是正式模型/Neo4j 基准重跑，也不是新的独立盲测；样本只有冻结的 11 道 `dsh_cases.json`
题和 #2 的 HM1，没有新增题集或调整金标。

## 方法

- 在同一进程用 FastAPI TestClient 起本地离线应用：`ECG_SEED_PROFILE=full`、隔离临时
  SQLite、`ECG_DSH_TIMEOUT=10`；清空 `NEO4J_URI` 与所有模型/云密钥（见 `retest.json`
  的 `provenance.environment`）。没有真实 Neo4j、Ollama、DSH SDK 或外网请求。
- 冻结输入：`benchmarks/dsh_cases.json` 的 11 题（LF SHA-256
  `8f4e946447fba94ed69c2db405d1d5a205afd850505ccaabc614df69c4332fb4`）加 #2 的 HM1
  （`tests/test_dsh.py` 同题）。对每题取一条 `mode=rag`、`reviewer=none` 的 `/api/qa`
  真实响应，共 12 条。
- 成对评分：同一份响应的深拷贝分别交给旧 `80c3faf:benchmarks/dsh.py::check`（冻结副本
  [legacy_dsh_80c3faf.py](legacy_dsh_80c3faf.py)，LF SHA-256
  `17c426624dcb5d72bd54b3f206fae4fbe997fa5207fa7465ee63026ccd8561f0`）与当前
  `benchmarks/dsh.py::check`。逐样本的 baseline/candidate 行在 `retest.json` 的 `items`。
- 结构校验：每条样本（含变异）都调用 `benchmarks.aggregate_contract.validate`；记录
  `response_contract.ok/failed_fields`，并与 candidate 行的 `contract_*` 字段对照。
- 变异对照：对 S4/M1/HM1 真实响应的深拷贝做 31 条变异（5 空行、8 复合正文、
  9 顶层引用/子问支持、9 失败行），不改冻结题、不改原始响应、不写旧成绩。
- 入口：`benchmarks/aggregate_contract_retest.py`；命令：
  `python -m benchmarks.aggregate_contract_retest --output benchmarks/results/aggregate-contract-20261220`。

## 结果

分母：12 条原始真实响应 + 31 条变异 = 43 条样本，每条各跑旧/新评分器，共 86 次评分。

| 组 | 样本数 | 旧评分 ok | 旧评分抛异常 | 新评分 ok | 新评分抛异常 | 新契约通过 |
|---|---:|---:|---:|---:|---:|---:|
| 原始真实响应（11 冻结题 + HM1） | 12 | 10 | 0 | 10 | 0 | 12 |
| 空行 | 5 | 3 | 0 | 0 | 0 | 0 |
| 复合正文（追加/前缀/去编号/改题名/重复/重排） | 8 | 7 | 0 | 0 | 0 | 0 |
| 顶层引用与子问支持不一致 | 9 | 6 | 3 | 0 | 0 | 0 |
| 失败行（trace/card/review 字段缺失或类型错） | 9 | 0 | 8 | 0 | 0 | 7 |
| **变异合计** | **31** | **16** | **11** | **0** | **0** | **7** |
| **总计** | **43** | **26** | **11** | **10** | **0** | **19** |

- 原始真实响应：旧/新均为 **10/12 ok**，无收缩、无新增异常。S1/S2 在无 Neo4j 的离线
  环境旧/新都失败（状态/证据不足，非本 PR 回归），其余 S3、S4、G1–G3、M1、M2、B1、
  B2、HM1 共 10 条两边都通过；12/12 原始响应通过结构契约。
- 31 条变异：旧口径 **16/31 ok**（另有 11 次 `AttributeError`/`KeyError`/`ValueError`），
  新口径 **0/31 ok、0 异常**。通过率 51.6% → 0%，全部源于结构门禁与评分字段预检，
  不是样本或环境变化。
- 旧 11 次异常全部转为可定位失败行：`trace.review` 空/列表（`AttributeError`）、缺
  `trace`/`selected`/`summary`/`source`（`KeyError`）、引用被删/`citation_ids` 为空
  （`KeyError`/`ValueError`）。新行保留 `ok=False`、`contract_ok`、
  `contract_failed_fields` 或 `scoring_failed_fields`，不再让评分循环崩溃。
- `reviewer=dsh` 注入 `trace.review={"decision":"accept"}` 的正例对照旧/新均 `ok=True`；
  只把第一条子问的 `trace.review` 改成 `None` 后，旧抛 `AttributeError`，新返回
  `scoring_failed_fields=["subanswers[0].trace.review"]` 且 `contract_ok=True`。
  这是结构夹具（非真实 DSH 复核回执），仅用于覆盖 reviewer=dsh 的评分分支。

代表性逐样本证据（详见 `retest.json` 的 `items`）：

| 样本 | 旧评分 | 新评分 | 新失败字段 |
|---|---|---|---|
| S4（原始） | ok=True | ok=True | — |
| S4_append_conclusion | ok=True | ok=False | `answer` |
| S4_clear_top_claims | ok=True | ok=False | `claims` |
| HM1_append_conclusion | ok=True | ok=False | `answer` |
| S4_sub_citation_ids_empty | `ValueError` | ok=False | `subanswers[0].citation_ids` |
| S4_review_null_none | `AttributeError` | ok=False | `subanswers[0].trace.review`（scoring） |

结论：在本地可公开复算的样本上，新口径只拒绝结构/评分字段不放的响应；对 12 条真实
响应没有引入回归。该结论限于本目录的离线材料，不能外推为真实模型/Neo4j 上的新成绩。

## 限制与未完成项

- **不是正式基准**：没有真实 DSH SDK/Ollama/Neo4j 参与，没有重跑 `benchmarks/dsh.py`
  的 rag/sag × none/dsh 四臂，也没有重跑 #25 的 R3 离线配对验收（`benchmarks/r3_acceptance.py`
  在 PR #51，不在本树）。因此不能把本目录计作正式 DSH 成绩，也不能用旧
  `benchmarks/results/dsh-review/`（最后提交 `12d0043`，2026-12-12）的旧口径结果代替
  新口径正式复跑。
- **旧成绩不可回放**：旧 `dsh-review/sdk-2026-12-13.json` 与 `acceptance` 历史结果没有
  保存原始回答正文，无法用新契约重新计算；旧 `tests/test_acceptance_answers.py` 样本
  已在本 PR 内补齐合同字段（不是对旧结果的回放）。
- **S1/S2** 在无图环境旧/新同败，不能用来评价修复；它们计入分母但不计为回归。
- **HM1** 来自 #2（`dsh_holdout.json`）而不是 `dsh_cases.json`；它是已知回归题，
  非新独立题。
- **需要环境才能补完的正式复测**：DSH 11 题（真实 Ollama + DSH SDK + Neo4j）、
  #25 R3 5 题 × plain/stream/workflow × 阶段的完整验收（依赖 #51 合并后运行）。

## 来源、环境与复现

- 机器可读：同目录 `retest.json`（43 条 paired 行、分组汇总、`provenance`、`controls`、
  `limitations`）与 `environment.json`（Python 3.12.7、Windows-11-10.0.26200-SP0 及已装包）。
- `provenance`：`code_commit=95cc03d…`、`baseline_commit=80c3faf…`、`branch=r3-fix-48`、
  `worktree_clean=true`、执行时间、命令、corpus 四文件 SHA-256、`dsh_cases.json` 摘要、
  旧评分器与 `aggregate_contract.py` 的 LF SHA-256。
- 复跑（仓库根目录、项目 Python 3.12 环境）：
  `python -m benchmarks.aggregate_contract_retest --output benchmarks/results/aggregate-contract-20261220`。
  脚本依赖的旧评分器就是本目录的 `legacy_dsh_80c3faf.py`（无需访问其他分支或私有文件）。
- 相关依赖与合并顺序：#48 提供契约与 DSH 接入；完整 #25 R3 验收器在 PR #51，
  已调用同一 `validate_aggregate`。详见
  [AGGREGATE-RESPONSE-CONTRACT.md](../../../docs/AGGREGATE-RESPONSE-CONTRACT.md) 的「接入点」与
  「评分口径收严的复测证据」两节。
