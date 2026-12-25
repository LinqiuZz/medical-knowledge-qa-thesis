# 论文图表与实验结果对应关系核查（Issue #42）

| 项目 | 内容 |
|---|---|
| 核查基线 | `origin/main` `80c3faf802d1dba7988464b2a1b796968ef6d901` |
| 随仓论文现状 | [docs/thesis.docx](thesis.docx) 与 [docs/thesis.pdf](thesis.pdf) 均为 **2026-12-14 七模块旧稿** |
| 交付边界 | 按 #42 要求，**工程验收与论文校订分别提交**；本 PR 不改动 Word/PDF 正文，而是精确列出旧稿有效范围、同分母复算校验结论与待更新缺口 |

---

## 1. 随仓论文（2026-12-14 旧稿）全部图表与事实源对应表

经逐段解析 `docs/thesis.docx`（正文 242 个非空段、8 张图、13 张表），核对每一张图、表的原始出处、分母与可复算状态如下：

### 1.1 论文插图对照（图 4-1 至 图 7-1）

| 图号 | 论文图题 | 对应代码 / 实测来源 | 与当前 `main`（`80c3faf`）一致性与缺口 |
|---|---|---|---|
| 图 4-1 | 系统组件及主要数据流 | [ARCHITECTURE.md](ARCHITECTURE.md) | **已滞后**：旧图基于 2026-12-14 单体 4 页面、9 来源架构；未体现 Vue 3 独立构建、Open RN 教材库、普通用户历史与附件、后台任务及可选观测层 |
| 图 4-2 | 逐子问处理、换路和整题汇总 | `app/workflow.py`、[ARCHITECTURE.md](ARCHITECTURE.md) | 基本流程仍适用（`screen → plan → prepare → retrieve → retry → collect → assemble`），但未涵盖可选并行子问分阶段及 #7/#8/#11 shadow 契约 |
| 图 5-1 | 知识问答与直接引用入口 | 2026-12-14 旧版静态页截图 | **已过时**：当前前端已迁移至 Vue 3 工作台（`frontend/src/Ask.vue`），需在最终集成版重新截桌面与 390px 窄屏图 |
| 图 5-2 | 从具体回答打开证据窗口 | 2026-12-14 旧版静态页截图 | **已过时**：同上；新版增加教材原文中英对照弹窗 |
| 图 5-3 | 公开波形、模型得分与候选标签 | 2026-12-14 旧版静态页截图 | **已过时**：新版支持波形扫描指针读数（`frontend/src/Ecg.vue`） |
| 图 5-4 | 从 SR 词条进入上下文问答 | 2026-12-14 旧版静态页截图 | **已过时**：新版分为 `/#wiki` 与独立 `/#network` 图谱探索页 |
| 图 5-5 | 维护页中的来源、修订及审核入口 | 2026-12-14 旧版静态页截图 | **已过时**：新版含后台任务队列、批量导入与 `/#admin-eval` 评测看板 |
| 图 7-1 | 固定 RAG 与固定 SAG 的同题对照 | 2026-12-14 旧版双路对照截图 | **已过时**：新版支持三路对照（`expanded=true` 加入组合检索） |

### 1.2 论文表格对照与同分母复算核验（全部 13 张表）

| 论文表号 | 论文表题 | 论文关键数字 / 口径 | 随仓原始数据文件 | 同分母复算校验结论 |
|---|---|---|---|---|
| 表 3-1 | 功能要求与验收依据（F01–F06） | 6 项功能要求 | 任务书七模块与 [seven-modules/report.md](../benchmarks/results/seven-modules/report.md) | 概念映射成立；建议论文修订时按任务书原 T01–T07 编号一一对齐 |
| 表 3-2 | 性能与可靠性目标 | 1,000 段 300 实体 5 并发 100 次检索 P95 <= 1s；模型短回答 P95 <= 15s；恢复后会话失效 | [acceptance/scale.json](../benchmarks/results/acceptance/scale.json) 与本次实测 | 检索 P95 与恢复目标**均已实测通过**（本次干净实测 5 并发检索 P95 = 16.681 ms）；“模型短回答 <= 15s”依赖外部/本地大模型，**未在本轮离线验收实测** |
| 表 4-1 | SQLite 核心表与用途 | 7 张核心表（`revision`/`review`/`passage`/`lex`/`account`/`session`/`audit`） | `app/store.py` | **部分滞后**：当前 `main` 已新增用户历史、附件、教材原文与来源契约等表，修订论文需补齐 |
| 表 4-2 | 关键故障与处理原则 | 409/503/备份失败中止/超时拒答/换版不复用 | `app/api/errors.py`、`app/publication.py`、`tests/test_operations.py` | **一致**，已在干净环境验证 503 与离线回归 |
| 表 5-1 | 主要接口及返回内容 | 8 个核心接口 | `app/api/*.py`（当前已分层为 50+ 路由） | **部分滞后**：基础 8 接口仍兼容，但未涵盖流式 `/api/qa/stream`、`/api/explore/{entity}`、教材/历史/附件/后台任务/评测看板接口 |
| 表 6-1 | 主要工程测试及结果 | 自动化测试 **79 项通过**、旧题 30/30、复核题 11/11、浏览器与恢复通过、独立 Bolt 通过 | [acceptance/report.md](../benchmarks/results/acceptance/report.md)（2026-12-12/13 历史快照） | **历史快照有效，但严重滞后**：12-14 七模块验收已升至 141 项，当前 `origin/main` 已升至 950+ 项；且无 Neo4j 时 21 项 Bolt 测试为 skipped，不得混同通过 |
| 表 6-2 | 十四道冻结题的逐组成绩 | 基线 RAG/SAG 10/14（缺口误答 4/6、混合 0/2）；升级 RAG/SAG **14/14**（完整 6/6、误答 0/6、混合 2/2） | [benchmarks/acceptance.json](../benchmarks/acceptance.json)（SHA-256 `be8cbac9…`）与 [acceptance/report.md](../benchmarks/results/acceptance/report.md) | **RAG 项已由本次干净环境同分母复测确认 14/14**（complete=6, unsupported=0, mixed=2, boundary=2）；**SAG 14/14 需真实 Neo4j，本轮未复测**；属已知语料开发回归，非独立盲测 |
| 表 6-3 | 新题集耗时对比（毫秒） | 14 题：基线/升级 RAG P50 7.225 / 8.730 ms；SAG P50 13.320 / 16.180 ms | [acceptance/report.md](../benchmarks/results/acceptance/report.md) | 可追溯至 2026-12-12 嵌入式/TestClient 历史运行；本次干净回环 HTTP 实测 RAG P50 = `11.86 ms`、max = `30.47 ms`（环境与 HTTP 形态不同，单列不替换旧表） |
| 表 6-4 | 合成定义题的并发测试（毫秒） | 1 并发 30 次（检索 P95 2.613 / 全程 P95 63.398 ms）；5 并发 100 次（检索 P95 65.605 / 全程 P95 242.204 ms，错误 0） | [acceptance/scale.json](../benchmarks/results/acceptance/scale.json)（SHA-256 `f41d319f…`） | **逐字一致，可完全复算**；本次干净环境重跑 `benchmarks.scale` 复验：5 并发 100 次检索 P95 `16.681 ms`、全程 P95 `355.572 ms`、错误 `0` |
| 表 6-5 | 已有模型在测试折的宏平均指标 | 1D CNN：AP `0.692` / AUROC `0.917` / F1 `0.648`；1D ResNet：AP `0.660` / AUROC `0.917` / F1 `0.652` | [artifacts/ecg/evaluation.json](../artifacts/ecg/evaluation.json)（SHA-256 `8ca3cdb8…`）、[artifacts/ecg-resnet/evaluation.json](../artifacts/ecg-resnet/evaluation.json)（SHA-256 `e80ad29f…`） | **经 `repro_acceptance.py` 按三类（NORM/SR/LVOLT）同分母复算完全一致**（CNN AP `(0.905013+0.944932+0.224599)/3 = 0.6915 ≈ 0.692`）；测试集 PTB-XL 折 10 共 2,198 条，LVOLT 仅 18 正例 |
| 表 7-1 | 常用启动与复测命令 | 8 条常用命令 | `README.md` / `START_HERE.md` | 基本有效；需补充 `start.ps1`、`--no-index` 离线安装、`benchmarks/repro_acceptance.py` 及 `evaluate.py` 前置条件 |
| 表 A-1 | 主要交付文件 | 旧版 12 组文件说明 | 仓库目录 | **部分滞后**：需按本交付手册第 1 节更新四类分类（含 `app/api/`、`frontend/`、`deploy/` 与私有排除项） |
| 附录 B 表 | 十四道冻结题与预期出处（S1–S6, G1–G4, M1–M2, B1–B2） | 14 题清单 | [benchmarks/acceptance.json](../benchmarks/acceptance.json) | **逐题一致**（14 题数量与 SHA-256 已校验） |

---

## 2. 全仓库实验报告三分类账本（严格区分回归、补救复测与独立首测）

按 Issue #42 与仓库规范第 9 节要求，绝不将开发回归、错题补救后的同题复测与独立首测混算准确率。以下将 `benchmarks/results/` 下主要随仓实验按证据性质分为三类：

### 2.1 历史开发回归（已知语料 / 曾用于开发调参）

| 实验主题 | 语料与分母 | 随仓报告 | 关键结果（原文口径） | 本轮干净复算状态 |
|---|---|---|---|---|
| 七模块 14 题 + 30 题 6 轮 | `full`（14 题；30 题 = 24 可答 + 6 边界） | [seven-modules/report.md](../benchmarks/results/seven-modules/report.md)、[30-cases.md](../benchmarks/results/seven-modules/30-cases.md) | 14 题两路 14/14；30 题三路 24/24 + 6/6 | **14 题 RAG 已实测 14/14**；SAG 与 30 题 6 轮（需 Neo4j）未实测 |
| 合成负载压力测试 | 临时合成 1,000 段 / 300 实体 | [acceptance/scale.json](../benchmarks/results/acceptance/scale.json) | 5 并发 100 次检索 P95 65.605 ms，错误 0 | **已实测复现**（5 并发检索 P95 16.681 ms，错误 0） |
| retrieval100 BM25 基线 | 冻结 100 题（9 来源 13 段） | [retrieval100/diagnosis/report.md](../benchmarks/results/retrieval100/diagnosis/report.md) | 历史对比 58/100 vs 49/100；当前 `main` 优化后 | **已实测复跑 `benchmarks.retrieval`：100/100**（P50 9.21 ms，api_calls=0） |
| 连续追问回归 | `textbooks`（10 题 + `--extra` 10 题 + 4 对照） | `benchmarks/followup.py` | 仅带 `reply_to` 联结组通过 | **已实测复跑**：默认组 `linked 10/10, standalone 0/10`；`--extra` 组 `linked 10/10, standalone 0/10` |
| 子问并行对比 | 38 道既有复合题（3 轮 90 样本） | [parallel/report.md](../benchmarks/results/parallel/report.md) | 38/38 一致，22 道分阶段；P50 串行 19.55 ms / 并行 23.10 ms（未加速） | 仅引用随仓报告（本轮未重跑） |
| #12 本地快照图谱四臂（时延更正版） | 25 条 v3 链题，budget=4，本地 `SnapshotGraph` | [v3-architecture-20261218-snapshot-graph-latency-fix/report.md](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md) | BM25 0/25、本地快照图谱 0/25（候选 26/84）、SAG2 1/25、SAG2 补查 25/25；**Round 6 旧时延已作废，须引用 Round 8 更正表** | 依赖未入仓的归档 DB 与 v3 题集（`test_multihop_ablation.py` 对应 2 项 skip），**无法仅凭公开仓库重跑，且非真实 Neo4j 验证** |
| #14 公开合成 12 题四臂（Round 9） | 公开合成夹具 12 题（`evidence_class=development`） | [architecture-ablation-public-20261218/report.md](../benchmarks/results/architecture-ablation-public-20261218/report.md) | A 7/12、B 10/12、C 9/12、D 12/12；B−A McNemar p=0.375；`actual_cost=null` | **已实测校验 `verify_report` 与 `report_digest` 完全一致**；属开发夹具，非留出证据 |
| R2 基线开发集复核 | 历史开发集 + 96 题 E2 本地教学样例 | [e2-r2-20261218/report.md](../benchmarks/results/e2-r2-20261218/report.md)、[R2-BASELINE.md](R2-BASELINE.md) | retrieval100 100/100、chain 25/25、safety 5/5；本地 R2 22/96 | E2 四臂未重跑；#38 数据重叠与金标隔离 PR (#59) 尚未合入 |

### 2.2 错题补救与同题复测（修复后重跑，不得冒充独立首测）

| 实验主题 | 首测基线（参考） | 修复后同题复测结果 | 随仓报告 | 论文引用口径要求 |
|---|---|---|---|---|
| 七模块审查题 / 模块补充题 | 12d0043：4/12、1/12 | RAG/SAG 均为 12/12、12/12 | [seven-modules/report.md](../benchmarks/results/seven-modules/report.md) | 仅作缺陷回归证据；本次干净实测 RAG 均 12/12 |
| 跨来源 48 题（`bridge`） | 独立首测同时补查 **43/48** | 修复问法后同题复测 **48/48** | [bridge/report.md](../benchmarks/results/bridge/report.md) | **论文主结果必须引用 43/48**，48/48 仅标为同题复测 |
| 教材多跳 15 题（`textbooks`） | 首测两组均为 **14/15** | 补齐问法识别后同题复测 **15/15** | [textbooks/report.md](../benchmarks/results/textbooks/report.md) | 论文必须分开报告首测 14/15 与复测 15/15 |
| 心血管新来源 40 题（`cardio`） | 首测 **30/32**（边界 8/8） | 修复后回归 **32/32** | [cardio/report.md](../benchmarks/results/cardio/report.md) | 论文必须分开报告 30/32 与 32/32 |
| JEV 按需重排 24 题（`adaptive`） | 关闭 22/24、全量 23/24、按需 23/24 | 修关系补查缺陷后本地无 Qwen 复测 **24/24** | [adaptive/report.md](../benchmarks/results/adaptive/report.md) | 原改善与代码缺陷混淆，不得把旧 23/24 当作按需重排净增益 |
| #10 JEV 事后校准（74 条） | E2 开发错题 74 条 | `evidence_class=development_post_hoc`，门禁 `blocked` | [jev-calibration-20261218/](../benchmarks/results/jev-calibration-20261218/) | 事后开发拟合，绝不作为独立留出或切换默认阈值依据 |

### 2.3 独立首测 / 留出测试（冻结后首跑，仍须注明非外部临床盲测）

| 实验主题 | 数据集与划分 | 随仓报告 | 首测结果（固定分母） | 局限与阻塞状态 |
|---|---|---|---|---|
| 心电 1D CNN / 1D ResNet | PTB-XL 1.0.3 官方患者互斥折 10（2,198 条记录） | [training/README.md](../training/README.md)、[artifacts/ecg/evaluation.json](../artifacts/ecg/evaluation.json) | CNN 宏平均 AP 0.692 / AUROC 0.917 / F1 0.648；ResNet 0.660 / 0.917 / 0.652 | **已同分母复算校验通过**；LVOLT 仅 18 个测试正例（AP 0.225、F1 0.192），仅作教学候选 |
| 中文 LoRA 12 题留出 | 12 道留出题（固定贪心解码） | [training/README.md](../training/README.md)、[artifacts/qa-lora/evaluation.json](../artifacts/qa-lora/evaluation.json) | 未微调基座 1/12 → LoRA 9/12 | 小样本格式与取证核验；本轮未加载 Hugging Face 基座复跑 |
| 独立多跳四方案对照（36 题） | 24 两跳 + 12 三跳（SHA-256 `287383c9…`） | [independent/report.md](../benchmarks/results/independent/report.md) | BM25 4/36、向量 RAG 4/36、Neo4j SAG 3/36、RAG + 图谱 **24/36**（三跳 5/12；替代终点口径 26/36 单列） | 工程人员自编且依赖真实 Neo4j + WeMM 索引，未独立复核；本轮离线未重跑 |
| HPO 两批独立首测（60 + 52 题） | `extended` 语料，组合检索 8 段 | [hpo/report.md](../benchmarks/results/hpo/report.md) | 规则与模型重排打平：第一批 **50/60**、第二批 **39/52** | 需独立 Neo4j 与 `extended` 空库，本轮未重跑 |
| 跨来源独立首测（48 题） | `zhmix` 语料，组合检索 8 段 | [bridge/report.md](../benchmarks/results/bridge/report.md) | 仅补终点 29/48（规则）/ 27/48（模型）；同时补查 **43/48**（两者打平，McNemar p=1.00） | 需 `538c0b3` 历史快照 + Neo4j，本轮仅做报告复核 |
| 架构升级独立留出四臂（#14） | — | **尚无独立留出集** | 仅有公开合成 12 题开发夹具（见 2.1） | **受 #38（PR #59）与 #14/#25（PR #31/#51）阻塞，待合入并建立独立留出后补测** |

---

## 3. 旧稿论文（`docs/thesis.docx` / `docs/thesis.pdf`）范围与待校订缺口

1. **当前随仓论文有效范围**：仅准确对应 **2026-12-14 七模块验收快照**（9 来源 / 13 段 / 13 实体、旧 4 页面静态前端、79–141 项测试、14 题验收表、合成负载表与 PTB-XL 折 10 模型表）。
2. **尚待在独立“论文校订 PR”中成对更新 Word + PDF 的缺口**：
   - 语料与架构规模升级（9 来源 13 段 → 2,073 来源 2,207 段 + 6 教材 13,575 段；FastAPI 分层与 Vue 3 工作台）；
   - 第 5 章系统实现全部 5 张界面截图（图 5-1 至 图 5-5）与图 7-1 需基于最终集成版重新截取并确保脱敏；
   - 第 6 章表 6-1 自动化测试数量与跳过口径（真实 Neo4j vs 离线环境严格分列）、以及后续多跳/独立评测结果按 2.1–2.3 三分类补入并核对分母；
   - 等待 #38（PR #59 隔离 JEV 金标与四任务重叠审计）、#25（PR #51 架构收敛）与 #12/#14 最终结果合入 `main` 后，再统一锁死最终提交 SHA、重跑全套实测、成对导出 `docs/thesis.docx` 与 `docs/thesis.pdf` 并核对目录页码、图号、表号与参考文献引用。
