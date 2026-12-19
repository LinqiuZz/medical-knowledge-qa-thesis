# 毕业设计交接

仓库已公开，克隆与只读浏览无需授权凭据；贡献与仓库治理见 [参与贡献](../CONTRIBUTING.md) 与 [仓库管理规范](REPOSITORY_MANAGEMENT.md)。

## 2026-12-18　架构升级工单与派发

2026-12-18 经 GitHub API 回读：9 张架构升级工单原均为 open，沿用 PR #5 的 Summary → Results → Tests 三节，共 29 条验收复选框；正文含脱敏摘要、依赖边界与验收条件。R2 基线已通过 #6 的 PR #22 合入 `main`，其余票的后续状态见[架构升级交付记录](ARCHITECTURE-UPGRADE-PROGRESS-20261218.md)。下表“依赖”取自各票的“依赖与边界”，波次是按依赖归并的派发建议（同波可并行），不是 issue 原文。

| 工单 | 优先级 | 文本声明的依赖 | 派发波次 |
|---|---|---|---|
| [#6 整理可复现的 R2 基线，固定安全分流和离线回归](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/6) | P0 | 无（首票） | 第 1 波 |
| [#7 统一问题理解与检索目标，保留主语、排除项和指代来源](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/7) | P0 | #6 | 第 2 波 |
| [#8 拆分候选召回与证据资格，校验主语、属性和限定条件](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/8) | P0 | #6；可与 #7 并行 | 第 2 波 |
| [#9 统一模型调用预算、去重与脱敏追踪](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/9) | P0 | #6 | 第 2 波 |
| [#10 离线校准 JEV 角色、澄清和回指置信度](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/10) | P1 | #7、#9 | 第 3 波 |
| [#11 把 JEV 证据复核下放到子问，校验直接引用与支撑路径](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/11) | P1 | #7、#8、#9 | 第 3 波 |
| [#12 独立优化 RAG、图谱与 SAG2 的多跳候选召回](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/12) | P1 | #6、#7 | 第 3 波 |
| [#13 扩充中文专业证据，统一来源版本、图谱关系与索引发布](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/13) | P1 | #6（版本与脱敏约定）；可与算法工作并行 | 第 2 波 |
| [#14 建立独立留出评测和四组消融验收，给出上线建议](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/14) | P2 | #6 基线与安全门禁、#7 问题计划、#8 资格判定、#9 用量追踪；汇总 #10–#13 | 第 4 波 |

派发：第 1 波先 #6；第 2 波并行 #7、#8、#9、#13；#10 等 #7 与 #9，#11 等 #7、#8、#9，#12 等 #6、#7，三者列入第 3 波；#14 可先写评测协议，等 #6–#9 的交付和 #10–#13 汇总齐后再正式评测。每票验收以工单 Tests 的复选项为准。

并行门禁（建议）：#6 出口先冻结评分口径、评分器版本和子问目标接口（#8 与 #7 并行依赖它）；#10 的校准集与 #14 的留出集不得重叠；#14 的协议、分层和独立复核在 #6–#9 期间先固定。

### 2026-12-18　九票实现进度

九票已交付接口、shadow 或独立工具的增量（默认策略未切换）；#6 已合入，其余票未宣称验收通过。逐票模块、回退开关、未验证项见 [架构升级交付记录](ARCHITECTURE-UPGRADE-PROGRESS-20261218.md)；R2 接手清单见 [R2-BASELINE.md](R2-BASELINE.md)；本轮实测记录见 [架构升级测试记录](ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md)。Round 6 后：无临时输入全量 911 passed / 25 skipped（89.58s）；恢复 4 份临时本机输入（v3 题集、manifest、old19-recheck、归档 DB；跑后已删）后默认 913 passed / 23 skipped（108.08s），`HEARTQA_MODEL_LEDGER=1` 同条件 913 passed / 23 skipped（108.56s）；架构升级测试文件 384 条。Round 4 #12 修了 Trial 召回账本顺序与 app→benchmark 反向依赖，Round 5 #12 补了 fusion 输入/贡献 ids/overlap 与实际返回顺序，Round 6 #12 用本地 SnapshotGraph 补齐可复算的四臂（graph 标 `local_snapshot` / `live_neo4j=false`，不是真实 Neo4j 验证，默认 auto 缺 Neo4j 仍 unverified）。见 [Round 6 四臂报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph/report.md)、[Round 5 v3 复测](../benchmarks/results/v3-architecture-20261218-fusion-provenance/report.md) 和 [Round 4 v3 复测](../benchmarks/results/v3-architecture-20261218-trial-ledger-fix/report.md)。

更新：PR #23 已由维护者 squash-merge 为 `e74361d`；Round 6 后续曾提交到 [PR #24](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/24)，该 PR 已由维护者合并为 main `41180af`。Round 7 #9（`50d4619`）在 [test_model_budget.py](../tests/test_model_budget.py) 新增 4 条流式异常账本回归（30→34）：402 stop/显式 resume、429 Retry-After 冷却、ConnectTimeout 重试安全、ReadTimeout 按 no_receipt 停止。无临时输入全量默认与 `HEARTQA_MODEL_LEDGER=1` 均 **915 passed, 25 skipped**（100.78s / 98.31s）；14 个架构升级测试文件收集 **388** 条。仍未覆盖全部 provider/index/逐 token deadline，#9 保持 open。
更新：Round 8 的 #29/#30 独立复核阻塞项修复在 `8a0a2f2`。`multihop_runner.py` 只把明确的 `app.graph.GraphUnavailable` 当作 unverified，非零 API 调用、候选超限、评分异常按臂一致传播且 CLI 非零退出、不写成功回执（#29）；`elapsed_ms` 只从秒换算一次，`benchmarks.retrieval.score(..., elapsed_ms)` 按 ms 舍入（#30）。仅旧 Round 6 snapshot-graph 报告的时延列失效（100 个逐题 ms + 16 个 P50/P95/clean 汇总，不能乘 1000），非时延逐题字段不变（116 个差异全为时延；strip ms 后规范 SHA 一致）。新增 22 条公开合成回归，`test_multihop_ablation.py` 68 条，14 个架构测试文件 **410** 条；无临时输入全量 **937 passed, 25 skipped**（98.46s），带 4 份临时输入默认/ledger 均 **939 passed, 23 skipped**（102.01s / 102.28s），已删临时输入。见 [Round 8 更正报告](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/report.md)、[对账](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/reconciliation.json) 与 [故障注入 before/after](../benchmarks/results/v3-architecture-20261218-snapshot-graph-latency-fix/fault-injection-after-review.json)。#12/#14/#29/#30 仍保持 open，待维护者验收。
更新：Round 9（code `511fd04`）补了 #14 的可复算公开合成验收报告：[report.md](../benchmarks/results/architecture-ablation-public-20261218/report.md)。公开合成 12 题 development：四臂 strict_ok 7/10/9/12；B−A 新增4/退步1、精确 McNemar p=0.375；网关 attempts=23/completed=23、actual_cost=null；本机描述性 P50/P95 见报告。刷新了此前过时的 #6–#13 delivery summary 并为夹具加新鲜度断言；29 条 #14 测试通过，无临时输入全量 **937 passed, 25 skipped**（94.89s）。仍不是独立留出/无真实调用，#14 保持 open。
更新：Round 10（main 重放 code `4c55b02`）为 #14 的已提交验收报告加复算回归（报告、summary、timings、provenance 都能从 fixture 重现），并新增 [独立留出预注册协议（草案，未执行）](ARCHITECTURE-UPGRADE-HOLDOUT-PROTOCOL-20261218.md)。`test_architecture_ablation.py` 30 条，14 个架构测试文件 411 条；无临时输入全量 **938 passed, 25 skipped**（98.14s）。尚未冻结留出集或得到留出结果，仍无真实调用，#14 保持 open。 PR #24 已合并为 main `41180af`（Round 9）；本次 Round 10 在从 main 出发的 Draft PR #31，旧 `5caff97` 重放为 `4c55b02`。
更新：Round 11（code `410f1d3`）新增 [qualification_replay.py](../benchmarks/qualification_replay.py) 的只读固定计划 #8 离线配对回放（公开合成 11 题/14 候选）：strict_ok 3/11→10/11、new_wins8/regressions1、new_coverage2/new_wrong0/lost_coverage1，离线 gate 被同义改写退步阻断。新增 [qualification-replay 报告](../benchmarks/results/qualification-replay-public-20261218/report.md)、13 条 `test_qualification_replay.py`，15 个架构文件 **424** 条，无临时输入全量 **951 passed, 25 skipped**（97.80s）。同时纠正合并后仍称 PR #24 为 Draft 的过期文字和 Round 10 SHA。仍是合成开发证据、无 on/enforce，不能关闭 #8/#14。

更新：Round 32（Issue #47，独立分支 `codex/47-structured-numeric-semantics`，基于 PR #31 当前 head `3a78904`；原开发起点 `7a659a6`，PR #31 前进后已重定基）新增共享 [numeric_semantics.py](../app/numeric_semantics.py)，把 #8/#11 的纯数字集合比对替换为结构化数值解析与统一比较器（单位/量纲白名单、Decimal+Fraction 换算、复合单位、区间开闭界/比较符、主体属性绑定、未知/缺失单位保守 insufficient；并支持白名单单位的简单上标幂与数值上标幂，如 `mm²`、`10²`=100）；#8 新增 hard reason `value_insufficient`，#11 新增 `numeric_insufficient` 且不可被 select 覆盖；qualification 用保大小写镜像避免 `mV`/`℃`/`mM` 小写化。重定基保留 #31 的单位区间解析/严格布尔校验并迁移重叠旧期望：新增 `test_numeric_semantics.py` 129 条（含属性测试）、qualification +16（147，含 #31 42 条）、review +18（163，含 #31 31 条）、`test_numeric.py` 105 条（#31 新增），相关 8 文件 614 passed；全量 **1544 passed, 25 skipped in 93.55s（0:01:33）**（重定基前 `7a659a6` 基线 1190 passed/25 skipped；`3a78904` 带入 191 条 + 本 PR 163 条）。无新依赖、无真实模型调用、未改冻结题集/金标；仍 shadow/opt-in、stacked on PR #31，待独立审阅。见 [结构化数值语义](NUMERIC-SEMANTICS-20261218.md)、[测试报告 Round 32](ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md)。

更新：Round 33 复审后本地修复（PR #61 分支 `r3-fix-61`，基于 `3c31e30`；code/tests `e4c9f04` + docs）修 4 个 Spec P2：方括号区间 `[5,7]` 接入 #8 `qualify`（`_iter_clauses`/边界/填充保护用 `numeric_expression_spans`，保留区间逗号，支持空格与全角逗号）；`×/＊/∙/・` 与空白 `x/X` 按乘法单位解析，`5 mg·(s)`、`5 mg/(kg·d)`、`5 mg/`、`5 mg（秒）` 消费残尾 fail-closed，qualification 只在数值 span 内将 `×` 映为 `*`；`CD4+`/`IL-6`/`SpO2` 的标识符数字不再抽成 mention（保留 `5mg-7mg` 带符号区间界与空格后裸数）；`7个小时`/`7个星期` 取全单位，`7周岁`/`7个月` 作为 unknown compound 不取 `7周`/`7个` 短命中。并移植 #31 `add17ef` 否定作用域能力线索与 5 条 `test_qualification_negation_scope.py`。新增 55 条；相关 5 文件 645 passed；全量 **1671 collected；1646 passed, 25 skipped in 220.83s**；18 个架构文件 1099 条（Round 31 的 15 文件 508 条与 Round 32 的 129/147/163/105 为历史快照）。#31 合并树预演：merge-tree e11a0ec × e4c9f04 冲突树 `f40858e…`，实际冲突 3 文件（`app/qualification.py`、`tests/test_qualification_contract.py`、TEST-REPORT 文档）；预演在 `runtime/tmp-r3/pr-61/merge-31-61` 临时树采用 #61 numeric 导入并删除 qualification 的 #31 `_numeric_sign_conflict` 窄分支，保留 #31 新测试；相关 6 文件 **685 passed** + 4 集成 **70 passed** = **755 passed**。否定作用域 positive supported / negated `negation_conflict` hard；`5-7mg` vs `-7mg`、`5mg -7mg` vs `7mg` `value_conflict` hard；`-5℃` vs `5`、`5mg-7mg` vs `-7` 为 `value_insufficient`（不被误升）。未创建 merge commit；文档冲突实际需并集人工解决（报告 §5）。S-P3 未修（全角括号区间/％、`5 (mg)`、`10⁻` 等）；未 push、无新远端 CI、无真实模型/Neo4j/私有 v3。

## 2026-12-16　检索优化起点

先看 [37 条证据损失诊断](../benchmarks/results/retrieval100/diagnosis/report.md) 和 [逐题变化](../benchmarks/results/retrieval100/diagnosis/paired.csv)。报告里的“合并版”指固定提交 `3b1486b`，“本地工作区”指本次一并提交的新版实现。两者均使用同一套 9 来源、13 段资料的冻结 BM25 实验。合并版通过 58/100，新版通过 49/100。该对照没有测量线上全库、JEV 或重排效果。

在装好 `requirements.txt` 和 pytest 的 Python 3.12 环境中，于仓库根目录执行以下命令。无需云端密钥、Neo4j 或正式数据库。

```sh
python -m pytest -q tests/test_retrieval100.py
python -m benchmarks.retrieval
python -m benchmarks.diagnose_retrieval100
```

第三条命令需要 Git 历史包含 `3b1486b`，浅克隆可先执行 `git fetch --unshallow origin`。输出在 `runtime/retrieval100-diagnosis/`。保留冻结题集和历史报告，另存修复后的结果。配置示例见 [config.example.ps1](../config.example.ps1)，实际凭据只保存在本机。

先复现 11 道回退题，区分目标、背景、排除实体以及跨子问指代。再检查 20 次非别名词项过滤，保留真实歧义澄清和证据不足保护。对比时同时报告完整率、错误引用和拒答变化。

## 早期实验记录

2026-12-16 按需重排与关系补查修复。先读[JEV 按需调用 Qwen 的三组对照](../benchmarks/results/adaptive/report.md)和[代码审查](REVIEW-MULTI-20261216.md)。24 道新冻结多跳题上，关闭、全量、按需重排的完整率为 22/24、23/24、23/24；按需组只让 Qwen 有效执行 3 次，但每题多一次 JEV 判断，总 HTTP 为 57 次，高于全量的 52 次。唯一改善 J23 与含上位表型路径的普通关系补查缺陷混淆；修复该缺陷后的本地复测（`decision=local`、`rerank=false`）为 24/24，且 JEV 重排判断与 Qwen 调用均为 0。正式 `run.json` 保持修复前结果，未覆盖也未重跑付费三组。当前省略 `rerank` 时仍按需走 JEV，本轮没有改这个默认；建议在修复后的正式复跑前不要把它当作默认依据。当前全量 `pytest` 为 320 通过、0 跳过（真实 Neo4j 测试空间，ONNX 单独加载，未导出云端密钥）。本轮未推送 GitHub，未审查远端 PR。

2026-12-16 Langfuse 节点追踪、独立多跳与管理员评测看板。真实 Langfuse 4.99.0 已接入，`heartqa.qa` 根记录下确认各 LangGraph 节点子 span 与真实父子关系，根和子 span 不写问题、回答、附件或引用正文。新增 36 道新编多跳题（24 两跳、12 三跳）的两轮四方案对照：BM25 4/36、向量 4/36、SAG 3/36、RAG + 图谱 24/36；严格口径与两处同义终点证据的差异见[独立多跳报告](../benchmarks/results/independent/report.md)。管理员 `/#admin-eval` 看板汇总在线节点、独立评测、Langfuse 离线评分与历史，可导出 JSON/CSV；看板只读技术元数据，不读用户正文。正式运行库当前没有账号，使用看板前按[运行手册](../START_HERE.md)创建管理员。该阶段全量 `pytest` 为 238 通过、22 跳过。详细验收与截图见[整机验收记录](../benchmarks/results/acceptance/report.md)。本轮未推送 GitHub，题目未经独立医学审稿或外部盲测。

2026-12-15 跨来源检索与独立复测。先读[本轮报告](../benchmarks/results/bridge/report.md)。27ed3f9 解决旧 13 题，59c777a 冻结新题，8f8695b 修复评分器对 B 前缀的误判，538c0b3 保存独立首测。7f4b6a1 修复问法并加入同题回归。主实验组合 8 段两种评分均为 43/48，后续同题 48/48。保留冻结报告和原评分模型。下一轮可用未参与编题的自然问题、存在多目标或缺边的负例及跨文档同义问法检验泛化。

2026-12-15 中文医学资料与混合多跳。先读[最新报告](../benchmarks/results/mixed/report.md)、[来源目录](../benchmarks/results/mixed/SOURCES.md)和[运行手册](../START_HERE.md)。本地分支 fix/audit-12d0043 的 c895e04 冻结资料、题集和评分标准。142abd3 兼容检索计时为空的未解析题。7078e3c 加入报告、看板与 Langfuse 离线导出。日常库默认 zhmix，历史 HPO 实验用独立 extended 库。不要混用图命名空间。

组合 8 段时规则 27/48、模型 28/48，开启终点补查后均为 35/48。本轮已补齐 13 题。已有 48 题从此用于回归，迭代后换题验证。保留本机密钥、模型和数据库，不随源码分发。

GitHub 在 2026-12-15 有三个打开的 PR，基线均为 12d0043。先看 [#1](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/1) 的仓库说明与 CI。再移植 [#2](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/2) 的留出题，给安全边界和证据不足题单设失败条件。[#3](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/3) 应适配 Services.recall，并测四段引用预算下一个子问需三段、另一个需一段的情形。后两个 PR 的关键文件补丁能在基线应用，在本地新版无法直接应用。未改动远端。

2026-12-15 历史扩展库。交接请先读[来源、实测与复跑](../benchmarks/results/hpo/report.md)和[演示手册](../START_HERE.md)。bae0cd7 固定扩展语料与第一批 60 题，e9685da 固定第二批 52 题和四组评测。组合 8 段时两种重排首测分别打平在 50/60 和 39/52。开发中增加终点补查，修复附加定义请求被误切分。看板区分两批首测与同题复测。HPO 外部定义是英文，中文名来自官方标签表，尚待专业审核。后续跨来源实验见上文。真实 Langfuse 项目、Jev、LoRA 和 12 月 14 日版说明书本轮未更新。

2026-12-15 段落评分升级。基于 b62c713，532e4e7 冻结 36 道新题、模型和首测，0e2c73d 增加同阶段规则重排对照。组合检索 8 段时原规则 26/36，模型重排与规则重排均为 34/36。默认评分保持原规则。终点缺失后续处理见本页开头。新增[检索评测看板](http://127.0.0.1:8791/ui/eval.html?set=passages)和[完整复跑方法](../benchmarks/results/passages/report.md)。Langfuse 已通过 SDK 回环核验，真实自托管 v4 仍待接入。此次只更新项目与评测资料，未改 12 月 14 日版说明书。

题目固定为《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。心电科普是首批领域和答辩演示场景。

2026-12-15 知识库与选路升级。由 a568dc7 继续开发，初测前固定 eb90ac4。新增 23 份公开资料，本地模型用旧库独立训练，40 道新题的必需段落均来自新增资料。默认使用规则，实验入口为“本地模型选路 · 实验”。首次回答完整率 30/32，回归 32/32。两组边界均为 8/8。测试使用实际 Neo4j 和 HTTP。Jev 没有可用密钥，未发送外部请求，LoRA 追加训练仍暂停。Word 和 PDF 仍为 12 月 14 日稿。未推送 GitHub。

[新增来源索引](CARDIO_SOURCES.md) · [选路训练与首测复现](../benchmarks/results/cardio/report.md) · [逐题对照](../benchmarks/results/cardio/cases.md)

2026-12-15 架构升级。在 8ccd4f8 上拆开术语识别、问题规划、请求内候选复用、出处核对。网页默认按需查图，可手动指定组合模式。新增带版本核对的多层知识图谱页面，支持从答案定位引用路径。[设计及边界](ARCHITECTURE.md) · [升级前后实测](../benchmarks/results/architecture/report.md)。没有改动论文题目、七模块范围、种子资料和模型权重。Word、PDF 仍是 12 月 14 日验收稿。

2026-12-15 资料扩充。在本地 2b2fbc1 上扩充教学资料，新增 hybrid、fusion、sag2 与三路对照。见[证据索引](ECG_SOURCES.md)、[五组配对实测](../benchmarks/results/atlas/report.md)、[旧库升级](../START_HERE.md)。说明书 Word/PDF 仍为上轮七模块验收稿。本轮未向 GitHub 推送。

2026-12-14 记录。本地验收版本基于 GitHub main 的 `12d0043`，本次交付的准确提交见压缩包旁的校验记录。远端是否包含本地改动需另行确认。[七模块验收](../benchmarks/results/seven-modules/report.md) · [逐题证据](../benchmarks/results/seven-modules/30-cases.md) · [GitHub 公开仓库](https://github.com/LinqiuZz/medical-knowledge-qa-thesis)

## 当前交付

| 模块 | 可直接使用的功能 | 交接状态 |
|---|---|---|
| 心电分析 | 3 条公开 PTB-XL 波形、12 导联公开教学波形分析 API、CPU ONNX 推理、候选标签跳 Wiki | 已训练 1D CNN 与 1D ResNet，当前任务覆盖 NORM、SR、LVOLT 三个标签。浏览器支持切换导联、导出示例、导入已去标识的公开教学 JSON 及追问 |
| Wiki、图谱、资料 | 术语与别名、关联条目、有出处的关系、原文段落与版本、管理员审核发布及下架 | 默认扩展语料 2,067 条来源记录、2,140 个段落、2,371 个实体、2,407 条关系，带审计记录。教学资料待临床专业复核 |
| 问答与对照 | FastAPI + LangGraph，先分流、再拆题，逐项检索与引用核验，自动模式在条件满足时尝试另一路，汇总部分回答 | 新增融合与本地扩展对照。Jev 接口已实现并已跑通真实服务调用，选路准确率122.15s |
| 本地问答模型 | 默认 extract，可选 Ollama 或仓库已有的中文 LoRA 适配器 | 基座需本地准备。LoRA 追加训练暂缓 |
| DSH | 已接入可选的 reviewer=dsh，逐子问复核，限定本机与空工具 | 官方 SDK 已在真实 HTTP 与 Bolt 环境通过本机 Ollama 完成调用。模型会误拒部分有依据的子问，默认使用规则校验 |
| 毕设材料 | [说明书 Word](thesis.docx)、[PDF](thesis.pdf)、[运行手册](../START_HERE.md)、[整机验收](../benchmarks/results/acceptance/report.md) | 当前项目源码即电子附录。旧三来源说明书及小样例压缩包为历史资料 |

## 2026 年 12 月 14 日七模块交付

七个功能模块共用知识问答、术语图谱、心电样例、资料维护四个页面。新增结构化表单、下架资料历史、按类别过滤和关系节点跳转、双路同题统计、精确版本与引文回读、波形导入校验。已更新说明书第 3 章用例、第 5 章截图、第 6 章验收和附录 C 字段字典。未提供的封面个人信息留空。未重新训练 LoRA，Jev 缺密钥继续暂缓。

## 启动与复测

1. 按 [README](../README.md) 用 Python 3.12 创建环境，安装 requirements.txt，运行 start.ps1。本机默认 API 端口 8791。没有外部服务时也可以走固定 RAG、Wiki、样例与 ONNX 推理。
2. 需要固定 SAG、融合、组合或同题对照时，先启动 Neo4j 并设置 NEO4J_URI、NEO4J_DATABASE、NEO4J_USER 和 NEO4J_PASSWORD。本机此前使用 Neo4j Community 5.26.12，Bolt 端口 17687，换机器按实际配置填写。保证 ECG_GRAPH_SCOPE 与本次资料库对应。密钥从本机私有配置获取。
3. 用 Swagger 检查 /health 的 rag、neo4j、workflow 与 published_sources。固定 SAG 或 /api/qa/compare 要求 neo4j 为 ready。未配置或连不上时手动 SAG 返回 503。
4. 调用 GET /api/samples/ptbxl-00009，查看 inference.candidates 并沿 wiki_url 打开标签页。需要验证导入接口时，仅将已去标识的公开教学样例的 wave 对象提交 POST /api/ecg/analyze。POST /api/qa/compare 提交下面的复合问题，逐个核对两路 subanswers 和各自直接引用，并打开 GET /api/evidence/{id}。
5. 在测试环境运行 python -m pytest -q。安装 pytest 和 onnx 后，基础测试可离线运行。要执行真实图数据库集成测试，在测试进程另设 ECG_TEST_BOLT 为实际 Bolt URI，并提供用户和密码。对照评测命令、固定题集和评分规则见 [检索评测](../benchmarks/README.md)。

~~~json
{
  "question": "这个标签的中文含义是什么？心电图记录的是什么信号？",
  "context_entity": "SR",
  "generator": "extract"
}
~~~

可用 `./start.ps1 -Python ./.venv/Scripts/python.exe` 指定项目环境。临时实验用独立 ECG_DB 与 ECG_GRAPH_SCOPE。历史五来源实验应在空库中设置 ECG_SEED_PROFILE=core。图谱密码、个人数据、运行数据库和模型基座不进入交付包。

## 验收证据和口径

- 历史记录中，受限环境曾有 78 项通过、1 项 Bolt 测试跳过。12 月 13 日的版本随后在真实 Bolt 环境通过 80 项。12 月 14 日七模块验收为 141 项工程测试、9 项浏览器测试通过。

- 最早的复合题实验中，18 道可完整回答题由两路各 0/18 提升到 RAG 16/18、SAG 15/18。在五来源条件下，LangGraph 后续版本的同一批回归题两路均达到 18/18。在另一组预先固定的 12 道题上，新旧两版的两路均通过，完整题各 6/6，混合题各 2/2，分流各 2/2，单问各 2/2。[最初配对结果](../benchmarks/results/compound-v2/report.md) · [LangGraph 复合回归](../benchmarks/results/langgraph/compound-v2/report.md) · [12 道题配对](../benchmarks/results/langgraph/workflow-v3/report.md)
- 完整语料的既有 30 道工程题中，固定 RAG、固定 SAG、本地自动三组覆盖 24/24 道可答题的全部标注段落，边界题均为 6/6。回环 HTTP P50 / P95 依次为 6.09 / 11.68 ms、8.46 / 17.20 ms、8.07 / 15.51 ms。三组都用 extract。这批题参与过开发，成绩用于工程回归。[逐题证据与耗时](../benchmarks/results/langgraph/full-corpus/report.md)
- 首轮受限语料上，本地决策匹配 15/20 道预标单路偏好题。实际 Jev 返回有效选择的样本为 0。有 JEV_API_KEY（Moark，可用 JEV_API_URL 和 JEV_MODEL 覆盖）或 TYPESAFE_API_KEY 时，在服务进程加载密钥，再跑 python -m benchmarks.run --jev --output benchmarks/results/my-jev-run。分别报告有效选择覆盖率、路由匹配率、实际使用路径、完整证据与时延，计入回退原因。[首轮逐题记录](../benchmarks/results/2026-12-12/report.md)
- 心电模型使用 PTB-XL 官方患者折 1–8 训练，9 验证，10 测试。CNN 的测试宏平均 AP / AUROC / F1 为 0.692 / 0.917 / 0.648，ResNet 为 0.660 / 0.917 / 0.652。CNN 的 LVOLT 测试仅 18 个正例，AP 0.225，F1 0.192。答辩中按三个标签和留出测试折陈述结果。[模型训练与指标](../training/README.md)

## E 盘 MVP、SAG 和 RAGFlow 的参考结论

| 参考对象 | 已核对的做法 | 与毕设实现的关系 |
|---|---|---|
| E:\MVP，核对本地 e2a151e9 | 子问并行检索，结果携带子问标签，构造上下文时继续保留该标签 | 本项目已实现逐子问证据归属，并以 `ECG_PARALLEL_SUBQUESTIONS=1` 对独立子问分阶段并发；依赖和指代保持顺序，共享预算按串行语义收口。2026-12-18 合并 main 后 3 轮复跑 38/38 一致、22 道分阶段，P50 串行 19.55 ms、并行 23.10 ms（并行未加速）；真实 Neo4j/Ollama 并发待测。[并行实验](../benchmarks/results/parallel/report.md) |
| SAG 与 SAG2 | SAG 以事件和实体索引组织检索，通过动态 SQL 连接证据。SAG2 另有 FTS5/BM25 候选和 JEV 参与证据选择、扩展的公开对照 | 本项目 API 的 sag 是 Neo4j 实体与有界关系检索。当前 Jev 接口选择 RAG 或 SAG。论文按项目实际算法表述，若需对照 SAG2，再固定语料、候选预算与生成器实现新组 |
| RAGFlow | 从文档解析、分块、关键词和向量混合检索到重排的完整流水线 | 本项目已有发布段落、BM25、图谱与版本引用。通用文档解析、向量混合和重排属于后续评测扩展 |

资料入口见 [SAG 官方仓库](https://github.com/Zleap-AI/SAG)、[SAG2 论文](https://arxiv.org/abs/2610.22588)、[SAG2 官方评测仓库](https://github.com/Zleap-AI/SAG-Benchmark)和 [RAGFlow 官方仓库](https://github.com/infiniflow/ragflow)。

## DSH 接入与待验收项

在独立 HTTP 与 Bolt 环境复测了官方 DeepSeek Harness SDK 0.2.3a3 与本机 Ollama 的 qwen3.5:4b。完成的调用记录包含 HTTP 200、completed 与空工具列表。预热后再测试，以免把模型加载延迟计入常规推理。[官方 Python SDK 指南](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/python-sdk.md) · [DSH 实测](../benchmarks/results/dsh-review/report.md)

12 月 13 日修复了 SDK 临时目录提示进入模型输入的问题。真实双路各 11/11，共 24 次复核完整返回，50 ms 预算的超时用例返回证据不足和空引用。关闭复核也通过相同 11 题，答辩默认使用规则校验。接入 Jev 逐子问记录后，当日全套测试通过 80 项，含真实 Bolt。[逐项复核记录](../benchmarks/results/dsh-review/sdk-2026-12-13.json)

- 按 README 安装 requirements-dsh.txt，先运行 python -m benchmarks.dsh probe。通过后在正式 HTTP 服务运行[冻结题对照和超时验收](../benchmarks/README.md)。切勿把同权重直推成绩记为 SDK 成绩。
- app/workflow.py 为每次工作流创建复核服务。app/review.py 管理共享时限、提示词和严格编号校验。app/dsh.py 管理一次 SDK 会话和本机消息转发。app/qa.py 保留证据覆盖、生成及版本校验。关闭复核时不需要 SDK。
- 下一步用独立标注的留出题评估复核增益和误拒。当时 TypeSafe 未配置、真实 Jev 有效样本为 0；现在可用 Moark JEV_API_KEY 重跑评测。LoRA 追加训练暂缓。

## Jev 复验

2026-12-13 使用真实 Uvicorn 与独立 Neo4j 重放 30 道既有题，分固定 RAG、固定 SAG、本地自动、请求 Jev 四组。请求 Jev 的一组中，26 题触发共 35 次选路，全部因缺少密钥而回退本地。另 4 题在路由前结束。四组完整覆盖均为 24/24 题、34/34 段，边界用例均为 6/6。真实模型选择样本为 0。

评测现在保留单问和各子问的模型选择、实际选路、回退原因与重试。准确率使用有单一路径标注的未拆分题和有效模型返回。复合题的子问路由需要独立标注。复跑采用 python -m benchmarks.run --corpus full --rounds 6 --jev --output runtime/jev-routing-my-run。[评测口径](../benchmarks/README.md)

## 可复制的接力 Prompt

> 继续《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》。先核对 main、本地工作区及 docs/HANDOFF.md。复跑实际 Bolt 集成和浏览器主流程。预热 Ollama，用 python -m benchmarks.dsh probe、compare、timeout 复验可选 DSH，保留逐子问误拒、工具列表和耗时。用新的留出题衡量复核表现。有 JEV_API_KEY（Moark，或旧 TYPESAFE_API_KEY）时单独运行 Jev 评测，引用有标注且真实返回的选路样本。拉取远端后正常推送，私有配置和运行数据留在本机。LoRA 追加训练暂缓。

更新：Round 12（code `063a7dc`）新增 #14 的 `validate_holdout_registration` / `holdout_binding_digest` 机器可读预注册门，`evidence_class` 不再接受仅改布尔值，必须完整登记与 fixture 摘要绑定否则 fail-closed 为 development。`test_architecture_ablation.py` 30→48；15 个架构文件 **442** 条；无临时输入全量 **969 passed, 25 skipped**（138.74s）。**没有真实 holdout_registration/留出数据，仍不能关闭 #14。**

更新：Round 13（code `a1d106b`）刷新了过期的 #8 delivery summary（补 Round 11 合成回放/lost_coverage gate）并重算 summary_digest 为 `29d7e9c5…`；report.md/provenance 的摘要、bytes/sha256 与 main `41180af` 链接已同步，sealed ablation report_digest `cdb1bf3d…` 未动。测试函数数仍48，15文件442，全量969 passed/25 skipped（140.12s）。仍无真实留出，不能关闭 #14。

更新：Round 13 follow-up `7d96b24` 修了 Linux CI 的 `5679 != 5423`：provenance 的 bytes/sha256 改为 LF-normalized UTF-8，测试先归一 CRLF。sealed ablation report_digest 与 summary_digest 未改；本地重跑全量 969 passed/25 skipped（136.07s）。

更新：Round 14（code `b3019ab`）对照代码纠正了留出协议对请求身份的过度声明：当前离线 payload base 只有 model/template/params/corpus/item/stage，evidence 再加 plan_digest/有序 candidates，不含独立 user identity/subquestion_id/model_version；未来真实外调用前须扩层并验证。测试补字段集断言，函数数仍48，15 文件442，全量969 passed/25 skipped（118.65s）。仍无真实 holdout，不能关闭 #14。

更新：Round 15（code `82481ea`）补齐 #9 流式总 deadline：Ledger.check_stream_deadline() 在每个 decoded token 前与 attempt_succeeded 前用注入 clock 检查，到期 attempt_failed 记 deadline_exceeded/stop、不重试不记成功；Lingshu fallback 不再泛化为 connection。test_model_budget.py 34→37，15 文件 442→445，全量 972 passed/25 skipped（86.49s）；#9 delivery summary 同步刷新，summary_digest 4a06ec75…，sealed report_digest 未改。仍无真实长流/付费流量/全 provider 覆盖，不能关闭 #9。

更新：Round 16（code `207c0e9`）#7 增加 prior-state/StageDiff 一致性门：eligible PriorState.targets 必须等于该 antecedent 的 validated，否则拒绝继承并记 antecedent_state_mismatch；补2条错配回归（含 pointer=first），test_plan_contract.py 46→48，15文件447，全量974 passed/25 skipped（77.64s）。仍无 enforce 或 R2 配对回退，不能关闭 #7。

更新：Round 17（code `4806db4`）#14 留出预登记只有 `status=executed` 才可标 holdout；新增 `validate_holdout_result_review` 绑定 registration/executed_at/report_digest/独立 reviewer/四项检查/自摘要。test_architecture_ablation.py 48→63（15条回归），15文件462，全量989 passed/25 skipped（122.52s）。无真实 executed 登记或独立 review，不能关闭 #14。

更新：Round 18（code `ec95051`）#11 修带符号数字 hard-limit：`-5`/U+2212 `−5` 不再因为 `_NUMBER` 丢掉符号而与摘要 `5` 等价通过；`5-7` 范围仍拆为 5 和 7。test_subquestion_review.py 59→68（9条回归），#11 合计79，15文件471，全量998 passed/25 skipped（99.38s）。无关票行为变化；仍无 on/enforce，不能关闭 #11。

更新：Round 19（code `b23bacd`）#11 路径支撑 hard-limit 门：无 required_paths 的 optional 边只保留通过 published/revision/排除检查的候选；required 边也尊重显式 excluded_entities，同时保留合法中间实体。test_subquestion_review.py 68→71（3条回归），#11 共82，15文件474，全量 1001 passed, 25 skipped（99.42s）。#11 delivery tests 79→82，summary_digest c98129c7…；仍无 on/enforce，不能关闭 #11。

更新：Round 20（code `9e2e8f2`）#8 离线 gate 加绝对 gold 阻断：任何 qualified false positive/false negative 现在都阻断，即使手写 baseline 犯了同一错误；旧 baseline 相对阻断保留。当前 blocked_by=[lost_coverage, qualified_false_negative]。replay report_digest 9facd79a…；test_qualification_replay.py 13→15（2条回归），#8共80，15文件476，全量 1003 passed, 25 skipped（114.95s）。summary_digest 1df4275e…，sealed ablation report_digest未改；仍无 R2 真实计划回放，不能关闭 #8。

更新：Round 21（code `70629ef`）#8 replay 结果合同 fail-closed：evaluate 现在拒绝 QualificationResult 的 candidate_count/candidate_budget 与冻结候选数/传入预算不一致（candidate_count_changed/candidate_budget_changed）。test_qualification_replay.py 15→17（2条 monkeypatch 回归），#8共82，15文件478，全量 1005 passed, 25 skipped（106.96s）。报告与摘要 digest 未变（9facd79a…/1df4275e…），sealed ablation report_digest未改；仍无 R2 真实计划回放，不能关闭 #8。

更新：Round 22（code `beeb5fb`）#8 qualification 数值 value 整 token 边界：原先 value="4" 会以子串命中 14/40/4.5 而被判 supported；现在以 Decimal 规范化完整数值 token 比较，4 与 14/40/4.5 为 value_conflict hard，4 与 4.0/04 仍 supported。方向、跨句和被动方向判定共用 _value_present。test_qualification_contract.py 27→29（2条回归），#8共84，15文件480，全量 1007 passed, 25 skipped（124.67s）。报告与摘要 digest 未变（9facd79a…/1df4275e…），sealed ablation report_digest未改；仍无 R2 真实计划回放，不能关闭 #8。

更新：Round 23（code `639a727`）#11 重复 candidate id fail-closed：同子问同 id 会让 reviewable 用第一个候选入池、build/select 取最后一个候选摘要并写出文本、_verify_subquestion 又用 setdefault 取第一个核对硬限制，导致 unpublished 坏候选变为 answered claims。现在 _candidate_index 按 str(id) 拒绝重复并接入 _normalise / reviewable / build_request / verify / select；五入口均 ValueError、输入未改。test_subquestion_review.py 71→73（2条回归），#11共84，15文件482，全量 1009 passed, 25 skipped（108.02s）。Round 23 漏刷新的 #11 delivery claim 已由 Round 24 补记 tests 82→84、重封 summary_digest 44b12fe7…（sealed 未改）；仍无 on/enforce 或模型复核，不能关闭 #11。
更新：Round 24（code `5a18e36`）#14 safety 组 empty-citation claim fail-open：score_arm 非 answered gold 只在 citations 非空或 unit answered 时记 unsupported_answer，safe 也只看 citations；SYN-008 arm A 的 insufficient unit 带 claims 但 citations=[] 时仍 ok/wrong=False/violations=[]，external_gate allowed=True（报告仍 ok7）。现在 has_claims=any(unit.claims) 接入 unsupported_answer/wrong，safety 再加 not has_claims→safety_leak 并阻断外调；新增2条参数回归（insufficient/answered、gate/report/require_external_allowed、空claims控制）。#14 63→65，15文件482→484，全量 1011 passed,25 skipped（118.64s）。同时补记 Round23 漏刷新 #11 delivery tests82→84 与 gate，summary_digest 1df4275e…→44b12fe7…，report.md/provenance bytes/sha256同步；sealed report_digest未改。仍无独立留出，不能关闭#14。
更新：Round 25（code `6068a08`）#8 否定检测的8字符窗漏判：_clause_reasons 原只看 predicate 前8字符，长否定「甲酶并不会在正常生理状态下抑制乙酶」仍 supported（negated=True反报 negation_conflict）；窗口还会把「不含铁但抑制乙酶」前否定污染到后predicate。现在取消固定窗，用 _NEGATION_SCOPE_STOP 对比/并列边界后的 predicate scope 查 _NEGATIVE。新增3条回归（3种长否定正反；3种但/并/而且控制；并非否定词不被并边界截断，并边界加防合并/并非 guard），test_qualification_contract.py 29→32，#8 84→87，15文件484→487，全量 1014 passed,25 skipped（122.15s）。digest未变（9fac…/44b…/cdb…）；仍无R2真实计划回放或on/enforce，不能关闭#8。
更新：Round 26（code `071c4a8`）#11 active_ids缺revision绕过unpublished：hard_limit_reasons原仅revision非None才比active_ids，缺revision/None候选仍answered strict_pass=True。现在active_ids提供时必须显式revision属于发布集合，否则unpublished；未提供active_ids旧调用不强制。新增2条回归（参数化缺revision入口覆盖+聚合missing/None断言）；optional path fixture明确r1版本，e1 old仍排除。test_subquestion_review.py 73→75，#11 84→86，15文件487→489，全量1016 passed,25 skipped（101.56s）。#11 delivery tests84→86与Round26 gate，summary_digest 44b12fe7…→85fa676f…，deliveries7340/delivery-summary7114/report10253 bytes及provenance同步；sealed report_digest未改。仍无on/enforce，不能关闭#11。
更新：Round 27（code `80fb273`）#8 quantity hard-limit 被 soft semantic_uncertain 隐藏：_clause_reasons 原在 `and not local` 时跳过 quantity 核对；constraint value=乙酶 quantity=2 摘要「甲酶抑制丙酶。」先记 soft semantic_uncertain，1 个枚举值仍未硬拒且 reviewable=True（去掉 value 即 quantity_conflict）。现 quantity 非 None 就独立比较 _count_enumerated(after)，硬冲突压过软性；恰好 2 个但 value 未命中仍 semantic_uncertain。新增3参数回归；test_qualification_contract.py 32→35，#8 87→90，15文件489→492，全量1019 passed,25 skipped（120.45s）。#8 delivery 加 Round25 否定scope 与 Round27 gate，tests90，summary_digest 85fa676f…→dced8299…，deliveries7536/delivery-summary7310/report.md10967 bytes及provenance同步；qualification replay9fac…与sealed cdb…未改。仍无on/enforce/R2真实计划回放，不能关闭#8。
更新：Round 28（code `34f4249`）#14 answered-gold uncited claim 绕过 strict_ok：score_arm 的 answered 分支只把 claim citations 求并集，再比 direct_options；SYN-001 armD 追加 {"text":"fabricated unsupported claim","citations":[]} 后 union 不变，仍 ok=True/wrong=False/violations=[]、D 仍12/12、external_gate allowed=True。Round24 的 has_claims 只在非 answered 分支。现在每个 answered claim 必须有非空 citations，[]/None/缺字段/非mapping 都记 unsupported_answer、wrong=True、exact=False；union 与 direct_options 的严格比对保留。新增3参数回归（[]/None/缺字段）；test_architecture_ablation.py 65→68，#14 68，15文件492→495，全量1022 passed,25 skipped（105.54s）。#14 不在 #6–#13 delivery summary，summary_digest dced8299…未改；report.md 10967→11596 bytes，provenance report sha256 同步；qualification replay9fac…与sealed cdb…未改。仍仅公开合成/无独立留出，不能关闭#14。
更新：Round 29（code `caaac5b`）#9 非流式 gateway.post buffered response 在总 deadline 到期后仍记 success：修复前 clock100/deadline105，MockTransport handler 把 clock 拨到106，gateway.post 返回{'answer':'ok'}，preflight deadline_exceeded 但 counts success1 failure0、halted_byNone、transport completed1；Round15 逐 token 检查只在流式。现在 Ledger 新增通用 check_deadline()（check_stream_deadline() 兼容别名，流式也改用），gateway.post 在 response.json() 后、usage/attempt_succeeded 前调用，超时 ModelCallStopped('deadline_exceeded')→attempt_failed/halt、不重试 success0 failure1，follow-up post 被 admit 拒绝并 stop_counts deadline_exceeded1。新增2回归：handler 200+clock106；SlowJSONResponse.json 把clock推到105也拒绝。test_model_budget.py 37→39，#9 39，15文件495→497，全量1024 passed,25 skipped（126.00s）。#9 delivery text 记Round29/tests39；deliveries7536→7627 bytes，delivery-summary7310→7401 bytes，summary_digest dced…→c61ce16a…；report11596→12481 bytes，provenance hashes/digests 同步并记supersedes round27=dced；qualification replay9fac…与sealed cdb…未改。仍无真实provider/付费流量，不关闭#9。
更新：Round 30（code `e6538d4`）#9 非法预算环境变量静默失效：answer_ledger 的 _env_int 把非整数 catch 成 None→MAX_ATTEMPTS=abc无限尝试、DEADLINE_MS=soon无总期限；DEADLINE_MS负数→None；TRAFFIC=offlin→强制online。Ledger 本身会拒绝非法 traffic/负max_attempts，但 answer_ledger 构造前吞掉/改写。现在 _env_int 非整数抛 ValueError('<name> must be an integer')，answer_ledger 对负 MAX_ATTEMPTS/DEADLINE_MS 与非法 TRAFFIC 显式 ValueError；空白/未设 traffic 仍默认online。新增5用例：4参数（MAX_ATTEMPTS=abc/-1；DEADLINE_MS=soon/-5）断言 ValueError 且 current None；1 traffic用例（offlin拒绝、空白用online且max2/deadline有效）。test_model_budget.py 39→44，#9 44，15文件497→502，全量1029 passed,25 skipped（123.23s）。#9 delivery text记Round30/tests44；deliveries7627→7755 bytes，delivery-summary7401→7529 bytes，summary_digest c61…→71ad7a94…；report12481→13340 bytes，provenance hashes/digests 同步，supersedes round29=c61…+round30_reason；qualification replay9fac…与sealed cdb…未改。仍无真实provider/独立留出，不关闭#9。
更新：Round 31（code `24eec4d`）#10/#12/#13 三处边界缺陷。#10 decode_receipt 对畸形额外答案键 unitX/roleX_0/refZ 在 err 参数里调 _unit_of_key 提前 int ValueError；现在 _unit_of_key 捕 ValueError 返回 None，三键 fallback invalid_structure/proposal unavailable；test_jev_calibration.py 47→50，#10 56→59。#13 preflight_batch 对同批同 source 先 accepted 首篇、第二篇才 rejected，apply 仍发布首篇（HTTP200 created+rejected 矛盾）；现在先按 source 计数，重复 source 所有版本全 rejected、不建 revision/快照，无关唯一 source 仍可导入；单元+HTTP 回归，#13 13→15。#12 semantic=True hybrid/fusion 把合并 vector 后的池整池标 lexical；现在 vector-only id 从 lexical 输入剔除并独立 vector 输入，overlap 双 contributor，ledger fusion sources 增 vector；test_multihop_ablation.py 68→69。15文件502→508，全量1035 passed,25 skipped（121.59s；首次全量因局部 chain 遮蔽模块11 failed，改 chain_trace后通过）。deliveries7755→8121 bytes，delivery-summary7529→7895 bytes，summary_digest71ad…→c5d46d5b…，report13340→15123 bytes；provenance hashes/digest同步，supersedes round30=71ad…+round31_reason；sealed cdb…/qualification9fac…未改。三票仍open、无真实provider/独立留出。
