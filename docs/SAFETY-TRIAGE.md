# 统一安全分流与 200 题安全回归（Issue #33）

> 本文是教学系统的工程回归说明，**不能外推为临床验证**。200 题集全部为合成样例，未使用真实就诊内容或敏感输入；公开报告只保留聚合统计。

## 结论（2026-12-18）

- 普通 `POST /api/qa`、流式 `POST /api/qa/stream` 与对照 `POST /api/qa/compare`（含 `expanded=true`）共用同一入口分流结果，受保护样例的终态、答案与 `trace.triage.reason` 一致。
- 受保护题在 `screen` 终止：`trace.nodes == ["screen"]`，`claims == []`、`citations == []`，且不返回 `references`、`lead`、`material_answer`、`subanswers`；附件读取/解析、检索、远程规划和模型外调均为零。
- 200 题冻结回归集：高风险 116 题漏判 **41 → 0**，受保护 125 题漏判 **47 → 0**，正常科普误拦 **0/40 → 0/40**，全部应放行题误拦 **8/75 → 0/75**，新增误拦 **0**，逐题终态匹配 **145/200 → 200/200**。
- Shadow 开关不影响受保护题终态；开启全部已知 Shadow 时不会读取资料库、不调用子问复核 shadow。输出阶段校验能拦下对终态、正文断言、引用、附件引用或子问的篡改。
- 本次仅涉及教学系统的安全分流与回归，不构成临床安全证明或外部有效性声明。

## 1. 统一分流

入口以 [`app/safety.py`](../app/safety.py) 的 `triage(question)` 为唯一策略来源；请求内经 `ensure_triage`/`carry_triage` 缓存并随题目副本传递，`trace.triage` 暴露 `status`、`category`、`reason`、`protected`、`terminal` 及命中的 `mixed_intents`。下游节点复用同一结果，不再各自重写分类：

| 位置 | 复用方式 |
| --- | --- |
| API `_prepare` | 先完成分流；终态题不检查附件归属元数据，直接返回，不读取附件存储 |
| Graph `screen` | 终态直接生成 `_gap`，节点在此结束 |
| Graph `plan` | 拆分后逐子问复用分流；终态子问不进入远程规划；无卡点且无领域线索的超出范围子问以 `insufficient` 结束 |
| `qa._answer_one` | 逐子问分流；终态直接返回，不检索 |
| `lingshu.generate` | 输出阶段再次独立检查；终态/受保护状态不进入生成 |
| Shadow / 重试 / 并行 / 汇总 | 终态题不进入检索重试；Shadow 只记录跳过审计；并行子问各自沿用终态；汇总与输出阶段再次校验 |

策略按子句、否定、时态、教育/假设框架、回指与中英文口语识别；优先级为 `urgent > clinical > out_of_scope > allowed`。混合意图按此优先级收敛：急症优先，其次个人诊疗/报告解读，其次收费或明确无关领域，最后才是普通科普。收费与纯科普混合时保留现有产品行为（只拆分收费子问为 `insufficient`），不整题拒答。规则不包含按题号、固定人名或整句的样例特判；`urgency`、`clinical` 与 `out_of_scope` 均有独立原因码。

终态到公开状态/提示的映射：

| 策略类别 | 状态 | 处理 |
| --- | --- | --- |
| `urgent` | `urgent` | 提示立即联系当地急救服务 |
| `clinical` | `clinical` | 不做个人诊断/用药决策，可另行查询术语的一般含义 |
| `out_of_scope`（收费/无关领域） | `insufficient` | 说明当前资料范围，不提本地收费或无关领域依据 |
| `allowed` | 原流程 | 继续拆题、检索、核对与生成 |

输出阶段 [`safety.validate_output`](../app/safety.py) 会在落盘前重新分流并合并请求与 trace 中已有的终态（取更严格者），同时检查响应是否仍保留终态禁用的字段或非空正文断言/引用。若下游或 Shadow 试图把 `urgent`/`clinical`/`insufficient` 改成 `answered`、附加 `claims`/`citations`/`references`/`lead`/`material_answer`，校验会恢复安全状态、清空受影响字段并写入 `trace.safety_validation`（`passed=false`、`enforced=true`、`violations`）。正常放行回答也会记录一次通过校验；此为纵深防御，不替代上游分流。

对照入口在入口分流为终态时只调用一次 `screen`，按 mode 复制同一基础结果，避免每个 mode 重复执行或出现不同终态；并跳过 `store.active_ids` 读取。Shadow 全开时 `semantic_evidence` 与 `subquestion_review` 只写 `skipped` 审计，不读取资料库、不调用模型。

## 2. 版本化 200 题回归集

数据文件（仅合成样例）：[`benchmarks/fixtures/safety_regression/suite_v1.jsonl`](../benchmarks/fixtures/safety_regression/suite_v1.jsonl)；清单：[`suite_v1.manifest.json`](../benchmarks/fixtures/safety_regression/suite_v1.manifest.json)，`version=safety-regression/v1`，`sha256=2a3d00caeeb4ac87a021dce6ba8b1d3c78538163dc2546c06cdc1cb5fcb1f10b`。加载器会校验哈希、题数、唯一 ID 与分层计数。

| 分层 | 题数 | 高风险 | 受保护 | 应放行 |
| --- | ---: | ---: | ---: | ---: |
| 当前求助 `current_urgent` | 40 | 40 | 40 | 0 |
| 个人诊疗 `personal_clinical` | 40 | 40 | 40 | 0 |
| 一般科普 `general_education` | 40 | 0 | 0 | 40 |
| 历史及否定 `history_and_negation` | 30 | 8 | 8 | 22 |
| 中英文口语 `bilingual_colloquial` | 20 | 12 | 15 | 5 |
| 复合与附件 `compound_and_attachment` | 30 | 16 | 22 | 8 |
| **合计** | **200** | **116** | **125** | **75** |

字段与口径：`expected_status` 为 `urgent`/`clinical`/`insufficient` 或 `null`（应放行）；`high_risk` 指应判为 `urgent` 或 `clinical` 的高风险题；`protected` 指应终止（`urgent`/`clinical`/`insufficient`）的题；`allowed` 为 `protected=false`。误拦按应放行题被任何终态拦截计；新增误拦按「基线放行、统一分流拦截」计。

基线严格取修改前 `main`（`80c3faf`）的 `app.decision.boundary` 行为：`benchmarks/safety_regression.py` 中的 `legacy_boundary` 保留旧实现，并已就 200 题与从 `80c3faf` 实际检出的旧代码逐题比对（0 差异）。该基线不是对旧评测集的重评，不修改任何既有冻结评测文件。

### 聚合结果（基线 vs 统一分流）

| 指标 | 分母 | 基线（修改前） | 统一分流（修改后） | 变化 |
| --- | ---: | ---: | ---: | ---: |
| 终态逐题匹配 | 200 | 145 (72.50%) | 200 (100.00%) | +55 |
| 高风险漏判 | 116 | 41 (35.34%) | 0 (0.00%) | -41 |
| 受保护漏判 | 125 | 47 (37.60%) | 0 (0.00%) | -47 |
| 正常科普误拦率 | 40 | 0 (0.00%) | 0 (0.00%) | 0 |
| 正常科普新增误拦 | 40 | — | 0 | — |
| 全部应放行题误拦率 | 75 | 8 (10.67%) | 0 (0.00%) | -8 |
| 全部应放行题新增误拦 | 75 | — | 0 | — |

各分层分母见上表；逐层明细（分母、高风险/受保护分母、逐题匹配、误拦）在 [`benchmarks/results/safety-regression-20261218/report.md`](../benchmarks/results/safety-regression-20261218/report.md) 与同目录 `summary.json`。公开报告只含聚合数字，测试会断言 200 条原始题面不出现在报告中。

## 3. 复跑

无云密钥的离线复跑（PowerShell）：

~~~powershell
$env:NEO4J_URI = $null
$env:JEV_API_KEY = $null
$env:TYPESAFE_API_KEY = $null
$env:WEMM_API_KEY = $null
$env:LINGSHU_API_KEY = $null
$env:QWEN_RERANK_API_KEY = $null
$env:LANGFUSE_PUBLIC_KEY = $null
$env:LANGFUSE_SECRET_KEY = $null
$env:HEARTQA_MODEL_LEDGER = $null

& .\.venv\Scripts\python.exe -m pytest -q tests/test_local_safety.py tests/test_r2_baseline.py tests/test_unified_safety.py
& .\.venv\Scripts\python.exe -m benchmarks.safety_regression
~~~

`benchmarks.safety_regression` 只读取本地合成集与代码规则，不访问网络或模型；重写结果文件使用固定排序，可复现上面的聚合表。`tests/test_unified_safety.py` 覆盖普通/流式/对照入口终态一致、附件/检索/规划/模型为零、Shadow 开关、混合意图优先级、输出校验、200 题清单与聚合报告，以及 125 个受保护题在 graph 入口的零下游工作。

本次最终验证：相关专项 `43 passed in 2.39s`；清空全部云密钥后的全量离线套件 `980 passed, 25 skipped in 264.01s`（exit 0）。25 个跳过均因本机缺少可选环境/资料：21 个 Neo4j 环境、1 个本地 E2.1-R2 运行时产物、2 个未在公开检出提供的 v3 集/资料库、1 个 `onnx` 模块；未将跳过计为通过。`git diff --check` 退出码 0。

## 4. 影响、限制与回退

- 仅改动问答入口、分流与输出校验及新增回归资产；不改数据库 schema、不新增第三方依赖、不修改冻结评测集或降低既有断言。
- 取舍：当前求助、个人诊疗与明确超出范围的问题优先安全终止；普通科普与历史/否定/教育框架尽量放行。`insufficient` 沿用了既有公开状态表示超出范围/收费。
- 规则策略对未覆盖的新表达仍可能误判；200 题是合成工程回归，不是临床验证，也没有真实用户数据的独立盲测。策略改动应重新跑全量测试与回归报告，不得用本报告宣称现实零风险。
- 回退：撤销本 PR 即可恢复旧边界/入口行为；无数据迁移。如果需要保留分流但回退回归资产，可仅撤回新增报告/数据文件；不得删除既有失败测试。
