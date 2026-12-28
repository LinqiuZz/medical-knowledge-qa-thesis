# #38 实验可信度审计与纠偏报告（修复后复测）

- 日期：2026-12-18
- 脚本版本：`eval-integrity/v1.0.0`（`benchmarks/eval_integrity.py` SHA-256: `cc4419dc36a8a46f...`）
- 预注册隔离维度：`sample_id, normalized_question, template, evidence_passages, source_family`（近重复模板阈值 `0.80`）
- 执行时间（UTC）及执行人：2026-12-19T07:46:16.038954+00:00，Codex
- 代码基线：[ceea65004651](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/ceea65004651b047dfbe222d7d1c3d27857faaff)，工作树干净：`False`。
- 环境：Python 3.12.7 · Windows-11-10.0.26200-SP0 · 标准库（Unicode 15.0.0）。
- 执行命令：`python -m benchmarks.eval_integrity --out benchmarks/results/eval-integrity-20261219-retest --executor Codex`
- [实测源码补丁压缩包](source.patch.gz)，解压后 SHA-256：`2a665319bc11962b923d28c5aaa7704bf2bc0db9dca5a9922625ca1ec59fa035`
- 本次输出的[数据清单及留出预注册](eval_manifests.json)。
- 历史文件策略：所有旧 `benchmarks/results/*` 文件保持只读不变，本报告另存独立目录。

## 1. 四任务训练/测试交集与核验状态总览

> 严格区分「知识库可检索原文（KB corpus）」与「参与训练/调参的标注样本（labeled training samples）」。缺少原始材料的历史结果明确标为**未核验**。

### 1.1 路由（`router`：`benchmarks/train_router.py` → `data/route-model.json`）

- 核验状态：`verified_inputs_observations_unverified`（训练题与语料摘要已核验；`route-model.observations.json` 未入库，仅存 `outcomes_digest`，原始逐臂观测**未核验**）。
- 训练 KB 语料：30 来源 / 51 段落；标注训练样本：80 题（`atlas-cases` 40 + `atlas-holdout` 24 + `architecture-probes` 16，合计 192 子问-预算样本）。

| 评测集 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 | 归类 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `benchmarks/atlas-cases.json` | 48(40) | 40/48 | 40/48 | 40/48 (40+0) | 40/40 | 40/40 | 40/40 | development_regression |
| `benchmarks/atlas-holdout.json` | 30(24) | 24/30 | 24/30 | 24/30 (24+0) | 24/24 | 24/24 | 24/24 | development_regression |
| `benchmarks/architecture-probes.json` | 20(16) | 16/20 | 16/20 | 16/20 (16+0) | 16/16 | 16/16 | 16/16 | development_regression |
| `benchmarks/cardio-heldout.json` | 40(32) | 0/40 | 0/40 | 7/40 (1+6) | 0/32 | 0/32 | 0/0 | development_regression |

### 1.2 段落评分（`passage_scoring`：`benchmarks/train_passage.py` → `data/sag2-scorer.json`）

- 核验状态：`verified_offline_reproducible`（38 道训练题 × 51 段训练语料 = 1,938 对 / 90 正例，离线可完全复现）。
- 注意：`train_passage.fit()` 将 38 道训练题与训练语料全部 51 段配对，因此 30 来源 51 段均参与了训练特征与负例构造。

| 评测集 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 | 归类 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `benchmarks/passage-heldout.json` | 36(36) | 0/36 | 0/36 | 1/36 (0+1) | 29/36 | 36/36 | 36/36 | development_regression |
| `benchmarks/bridge-hard.json` | 48(48) | 0/48 | 0/48 | 0/48 (0+0) | 15/48 | 16/48 | 17/17 | development_regression |
| `benchmarks/mixed-zh.json` | 48(48) | 0/48 | 0/48 | 0/48 (0+0) | 12/48 | 14/48 | 14/14 | development_regression |
| `benchmarks/textbook-hard.json` | 15(15) | 0/15 | 0/15 | 0/15 (0+0) | 1/15 | 1/15 | 1/1 | development_regression |
| `benchmarks/hpo-hard.json` | 60(60) | 0/60 | 0/60 | 0/60 (0+0) | 0/60 | 0/60 | 0/0 | development_regression |
| `benchmarks/independent-20261216.json` | 36(36) | 0/36 | 0/36 | 0/36 (0+0) | 12/36 | 14/36 | 14/14 | development_regression |
| `benchmarks/independent-v2-20261216.json` | 36(36) | 0/36 | 0/36 | 0/36 (0+0) | 5/36 | 8/36 | 8/8 | development_regression |

### 1.3 JEV 校准（`jev_calibration`：`benchmarks/jev_calibration_e2.py`）

- 核验状态：**未核验**（`unverified_missing_raw_artifacts`）。公开仓库不含 `runtime/e2-r2-1218/rescue.jsonl`、`runtime/e2-blind-1217/sealed/gold.jsonl.enc`、`private/gold.key` 及 `questions.jsonl.enc`，历史 E2 原始记录与跨库交集无法在公开仓库复核。
- 已核实的旧版代码缺陷（`jev-calibration-e2/v1`，提交 `b0be9c8` L129-145）：
  1. 用 `gold_unit['text']` 构造 `has_reference`、`reference_cue` 与 `query`；
  2. 用 `bool(gold_unit.get('direct_options'))` 构造 `direct_evidence`；
  3. 用 `len(gold_units)` 耦合输入切分与构造。
- 抽样与外推缺陷：74 题是 96 题中本地 A 失败的**错题子集**（排除 22 道 A 通过题），并在同一 74 题上事后挑选阈值，**不得以错题子集估计全量净收益**。
- 已完成的代码修复（`jev-calibration-e2/v2`）：移除所有 `gold_unit` 输入读取；规划输入仅由非金标运行字段构造；缺失运行分句文本或运行证据的记录显式标为 `not_replayable`；执行阶段与评分阶段隔离（支持独立子进程评分）；强制拦截错题子集全量净收益外推。

### 1.4 LoRA 问答（`lora_qa`：`training/train_qa.py` → `artifacts/qa-lora/`）

- 核验状态：`verified_dataset_overlap_live_inference_unverified`（159 条训练样本与 12 条测试样本可离线精确重建并审计交集；外部基座模型 `Qwen/Qwen2.5-0.5B-Instruct` 权重不在公开仓库，在线推理复现**未核验**）。
- 语料漂移发现：`data/knowledge.json` 的 `xmu:1` 摘要与 `artifacts/qa-lora/evaluation.json` 记录不一致（共检出 4 处摘要漂移），说明历史 `evaluation.json` 对应更早版本摘要。

| 口径 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `artifacts/qa-lora/evaluation.json (target gold evidence)` | 12(7) | 0/12 | 0/12 | 0/12 (0+0) | 7/7 | 7/7 | 7/7 |
| `artifacts/qa-lora/evaluation.json (all candidate evidence)` | 12(12) | 0/12 | 0/12 | 0/12 (0+0) | 12/12 | 12/12 | 12/12 |

## 2. 历史分数适用范围纠偏表

| 历史结果 | 原称谓 | 纠偏后定位 | 可报告适用范围与禁止结论 |
|---|---|---|---|
| `results/atlas/`, `results/architecture/` | 第一批/第二批（`atlas-holdout`）/补充题 | `development_regression` | 仅可作为同库开发回归；`atlas-holdout` 24/24 可答题已进入路由与段落训练，不得声称留出。 |
| `results/cardio/` | 新来源独立评测（40 题） | 首测有限适用；修复后为 `development_regression` | 来源与段落 0 重叠，但存在 1 精确 + 6 近重复模板；首测 30/32 仅作同模板新来源参考，修复后 32/32 为开发回归。 |
| `results/passages/` | 36 道新题（`passage-heldout`） | `development_regression` | 29/36 共享训练证据段、36/36 共享训练来源族；仅支持同库重排阶段对比，不可作为独立泛化留出；模型重排相对规则重排无完整率优势。 |
| `results/hpo/` | 60 道 HPO 难题 | 历史首测来源互斥；后续改动为 `development_regression` | 与 `train_passage` 5 维均 0 重叠，但历史含修复后工程复测，不可重复用于后续盲测声明。 |
| `results/jev-calibration-20261218/` | 74 题离线校准（`v1`） | **未核验 + 存在金标泄漏 + 错题开发子集** | 严禁作为留出或全量净收益依据；默认策略保持 `baseline-0.80`。 |
| `artifacts/qa-lora/evaluation.json` | 12 道留出题（Base 1/12 vs LoRA 9/12） | `development_regression`（同源格式回归，实测未核验） | 7/7 可答目标与 12/12 候选池 100% 来自训练用 9 段 5 来源，且 `xmu:1` 摘要已漂移；仅衡量同库引用格式，不可声称跨来源泛化。 |

## 3. 开发回归与分组留出清单

- 清单文件：`benchmarks/manifests/eval_manifests.json`（含 13 份 `development_regression` 登记项与 `grouped_holdout` 预注册协议）。
- 铁律：已接触的样本禁止通过改名重新获得独立性；新留出集必须在推理前按 `source_family` 与 `template` 分组冻结并通过 5 维交叉污染拦截。

## 4. 关键输入摘要（SHA-256，LF 规范化）

| 文件 | SHA-256 (前 16 位) |
|---|---|
| `artifacts/qa-lora/adapter_config.json` | `57249638bce8f9e4` |
| `artifacts/qa-lora/adapter_model.safetensors` | `9cde622be055f8a6` |
| `artifacts/qa-lora/evaluation.json` | `bbc43bd0e8fd32fd` |
| `benchmarks/architecture-probes.json` | `8d42a4bffa734307` |
| `benchmarks/atlas-cases.json` | `5b50725a3203b5f6` |
| `benchmarks/atlas-holdout.json` | `db4693f7c84f5a28` |
| `benchmarks/bridge-hard.json` | `e8f0413019f5df26` |
| `benchmarks/cardio-heldout.json` | `dbe04ea2dcd49e90` |
| `benchmarks/hpo-hard.json` | `4e04d6a95d8341be` |
| `benchmarks/independent-20261216.json` | `287383c93ee5b82f` |
| `benchmarks/independent-v2-20261216.json` | `609329a2665a97dd` |
| `benchmarks/jev_calibration_e2.py` | `cbea9ab703add835` |
| `benchmarks/mixed-zh.json` | `4ee5e679b1622ea5` |
| `benchmarks/passage-heldout.json` | `06ccdff9eebdba18` |
| `benchmarks/results/e2-r2-20261218/audit.json` | `99971e14d4c5a3e3` |
| `benchmarks/results/jev-calibration-20261218/report.md` | `e928401b4e34a8cf` |
| `benchmarks/results/jev-calibration-20261218/summary.json` | `bc27fe3e86ed352b` |
| `benchmarks/textbook-hard.json` | `3a40119394a400c1` |
| `data/ecg-atlas.json` | `3fd6290fc548fa0a` |
| `data/knowledge.json` | `52f3da4657d86b8f` |
| `data/route-model.json` | `524977af8b1ee26e` |
| `data/sag2-scorer.json` | `6dfa1ba5fe0500cd` |
| `data/wiki-extra.json` | `90f335d9f12913a5` |
| `training/train_qa.py` | `8e5ba137fee96512` |

## 5. 可复算命令

~~~powershell
python -m benchmarks.eval_integrity --out runtime/eval-integrity --executor EXECUTOR
python -m pytest -q -rs tests/test_eval_integrity.py tests/test_jev_calibration_e2.py tests/test_jev_calibration.py
~~~
