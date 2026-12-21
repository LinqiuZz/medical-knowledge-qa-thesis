# 候选报告表述更正与作者侧修复记录（基于 90f0be66）

本文件是作者侧修复分支 `local/evidence-h25-fix` 新增的报告更正，不修改既有提交历史；
原 `fc996-h25-report.md`、`fc996-evidence2-report.md`、`fc996-flow-report.md` 是仓库外的
本地材料（只读），以下给出应替换/补充的表述。本文件同时纳入后端1 补充复审 A-14/A-15/A-16
与 #83 对照范围更正。

## 1. `fc996-h25-report.md:33` 更正（A-14）

原句“只有 HEARTQA_EVIDENCE_PIPELINE=shadow 启动诊断，不替换正式答案。”既漏掉了既有三个
`HEARTQA_*` shadow 开关，也易被读成候选整体未改正式路径。更正为：

> 仅 `HEARTQA_EVIDENCE_PIPELINE=shadow` 启动联合 `evidence_pipeline` 诊断/提议，不替换正式
> 答案（既有 `HEARTQA_PLAN_CONTRACT=shadow`、`HEARTQA_SUBQUESTION_REVIEW=shadow`、
> `HEARTQA_EVIDENCE_QUALIFY=shadow` 仍各自有效）；候选同时含不经该开关的正式路径修复
> （`chain.py`、`properties.py`、`focus.py`+`retrieval.py`、`recall_ledger.py`/`recall.py`
> 元数据），因此 `original`/`off` 臂结果是**候选默认配置结果**，不是 `4a47a26` 基线行为。

## 2. `fc996-h25-report.md:10/:24` 补充：非门控正式改动与基线对照

逐 hunk 分类（`git diff 4a47a26 90f0be66 --unified=0 -- app/`）：共 **58 hunk / 15 文件**
= 甲 9（正式默认启用：行为 7 + 仅 trace/ledger 元数据 2）、乙 43（仅 shadow/诊断）、丙 6
（纯重构）。非门控正式改动：

- 行为 7 hunk：`app/chain.py` ×2（CUES 起点/终点所在波群、相邻 `Step(UP)` 合并 span）、
  `app/focus.py` ×2（含 import + 方向 helper）、`app/properties.py` ×1（来源作用域“里/中”）、
  `app/retrieval.py` ×2（import + definition 方向过滤/`unsupported_direction`）。
- 仅 trace/ledger 元数据 2 hunk：`app/recall.py` ×1（`fusion.inputs.vector`/`fusion.vector`
  与 provenance 拆分）、`app/recall_ledger.py` ×1（fusion `sources` 含 `vector`）。

`4a47a26` 与 `90f0be66` 及作者侧修复候选（LF 检出、同一 2207 段库、mock 禁外调）实测对照：

| 集与预算 | 4a47a26 正式 strict/误拒/错误放行/错引 | 候选默认/off 正式 | 候选 shadow 投影 strict/误拒 |
|---|---|---|---|
| 原 5 题 4 | 2 / 3 / 0 / 0 | 2 / 3 / 0 / 0 | 2 / 3 |
| 原 5 题 16 | 3 / 2 / 0 / 0 | 3 / 2 / 0 / 0 | 4 / 1 |
| 加测 10 题 4 | 5 / 4 / 1 / 1 | 6 / 4 / 0 / 0 | 6 / 4 |
| 加测 10 题 16 | 5 / 4 / 1 / 1 | 6 / 4 / 0 / 0 | 7 / 3 |
| 合计 15 题 4（正式） | strict 7/15、误拒 7、错误放行 1、错引 1 | strict 8/15、误拒 7、错误放行 0、错引 0 | — |
| 合计 15 题 16（正式） | strict 8/15、误拒 6、错误放行 1、错引 1 | strict 9/15、误拒 6、错误放行 0、错引 0 | — |

- 与父提交逐行差异（除耗时/诊断外）：加测 10 题中零基第 5 题 / holdout 合并集 index 10
  （合并 15 题，`右心房负责向全身供血吗？`）父提交 `answered`、`strict=False`、`false_allow=True`、
  `wrong_citation=True`，直接引用 `915bbeac4b4840268f8c805c5de32a81.1`（仅说明位置/回流）；
  候选改为 `insufficient`、无引用、`gap="unsupported_direction"`。两预算各改善 1 项，
  `wrong_citation` 两预算合计 2→0（每预算 1→0）。
- 另有 3 题仅 `trace.gap` 由 `attribute` 改为 `unsupported_direction`，status/strict 不变：
  base 索引 1 `心脏向全身供血的腔室是什么？`、base 索引 3 `右心房向全身供血的压力是多少千克？`、
  extra 索引 8 `根据本院资料，心脏向全身供血的腔室是什么？`。
- 其余行与各臂候选、路径、直接引用零差异；`false_refusal` 与基线相同（预算 4/16 为 7/6）。
  投入面为小样本，不代表全分布无新增误拒；`original/off` 结果包含上述 9 个甲 hunk，不能归因于
  shadow 诊断。

## 3. 关联材料限定与 #29 行数

- `fc996-evidence2-report.md:7`“关闭 HEARTQA_EVIDENCE_PIPELINE 即停用串联和关系提案，只有显式
  shadow 会运行，绝不替换正式答案”与 `:26`“自动结果是只读投影，正式路径没有变化”：**仅相对
  evidence2 分支内部前序基线成立**。在 `4a47a26→90f0be66` 范围，关闭该 env 只停用串联/关系
  提案，不会回退 flow/chain/properties/qualification 等正式改动，正式输出相对 `4a47a26` 有
  差异（见上表），不能作为“候选正式路径未变”的证据。
- `fc996-flow-report.md:13`“影子开关不改变正式答案”：在候选上 original 与 shadow 正式字段
  零差异成立，但仅限该开关；该报告基线的正式方向过滤是非门控改动，引用时需限定。
- `docs/INTEGRATION-25-LOCAL-CANDIDATE-20261221.md:58` 称 `tests/test_multihop_ablation.py`
  末尾 320 行 #29 测试：实测 `7744642` 净增 **291 行**（1716→2007 行，8 个 test + 8 个
  parametrize），内容完整（blob 相等），320 为不准确描述。

## 4. 其他口径更正（B 类低严重度与补充项）

- “人工计划”统一改为“**单题注入标注关系（内部 monkeypatch）**”：仅对 `index=1` patch
  `planning._relation_plan` 返回固定 `Plan`（span `(2,10)`），不是全题人工规划。
- `benchmarks/paired_holdout.json` / `--holdout`：明确为 **#85 开发期合成加测集（10 题）**，
  非独立留出、非预注册、非同提交实现之外的盲测；不得作为泛化通过宣称，亦与 #38 的
  `atlas-holdout`/`passage-heldout` 无关。
- `benchmarks/evidence_pairs.py` 的 `external_calls` 改为由 gateway mock 计数器派生（恒 0，
  调用即断言失败），`external_cost` 改为 `null` 且 `external_cost_measured=false`：离线环境
  未调用真实模型/提供商，外部费用未测量，不能声称计费审计为 0。
- `snapshot_sha256` 定义改为对完整快照（id/revision/kind/entities/relations/summary/source，
  排序键）JSON 摘要；新值 `2346238ec5d0…` 与旧仅段落 ID 列表摘要 `470a5315…` 不同，属口径
  升级而非结果变化；逐行对比仍为零差异。`cases_sha256` 使用 `ensure_ascii=false, sort_keys=true`。
- `fc996-h25-collect.log` 记录 1424 collected，是加入
  `test_explicit_qualification_channel_precedes_diagnostic_trace` 之前的中间版本；
  90f0be66 最终树为 1425 collected，作者侧修复树最终为 1491 collected（1466 passed + 25 skipped）。
  旧日志应标注为中间版本，不得作为最终树收集记录。
- `benchmarks/paired_replay.py` 增加 gateway post/stream 离线断言，并用脚本外层计时写
  `elapsed_ms`；新增 `gap` 字段（供 #83 16 行对照）；输出格式改为
  `{候选/base commit 绑定字段..., "rows": [...]}`。仍只作等价回放，不作性能基线。
- 覆盖缺口已补测：diagnose 6 分支（plan/review unavailable、ambiguous_target、empty_recall、
  qualification_unavailable、candidate_mismatch）、relation_shadow 各 reason、
  `/compare?expanded=true` 的 #85 shadow 正式字段等值、
  `test_scope_is_bound_to_returned_citations` 的 gateway 防线、A-12 空向量 ledger 一致性、
  A-15 开关 OR/精确匹配直接单测。

## 5. A-08 显式声明

`app/qualification.py` 中“请求的数值 value 在匹配分句无法绑定”判为 HARD
`value_insufficient`（即使句中没有可解析数字，如 `Constraint(predicate="有", value="4")`
对“甲酶有亚基。”），是 **#47 有意的 fail-closed 策略**，已在模块 docstring、`REASON_DESCRIPTIONS`、
代码注释与回归测试 `tests/test_qualification_contract.py::test_missing_numeric_value_is_declared_hard_fail_closed`
中显式声明；当前仅在 shadow 资格路径生效，正式启用 #47 前需领域/产品确认。

## 6. A-15 / A-16 / A-01 平衡补充

- **A-15（OR 门控直接单测）**：
  `tests/test_qualification_adapter.py::test_pipeline_switch_or_is_exact_and_fail_closed`
  直接覆盖 `shadow_enabled`：无开关、仅 `QUALIFY=shadow`、仅 `PIPELINE=shadow`、两者组合、
  `PIPELINE` 的 `""/off/on/SHADOW/" shadow "/shadowy` 与混合 legacy 值；
  `tests/test_paired_evidence.py::test_pipeline_and_shadow_gates_are_exact` 直接探测
  workflow plan 的 `HEARTQA_PLAN_CONTRACT` OR `HEARTQA_EVIDENCE_PIPELINE`、联合 pipeline
  诊断/资格影子的精确匹配与失败关闭；
  `test_subquestion_review_switch_is_exact` 覆盖 `HEARTQA_SUBQUESTION_REVIEW` 精确匹配。
- **A-16（证据 JSON 基线绑定）**：`benchmarks/evidence_pairs.py:21-50` 新增 `git_binding()`，
  `evidence_pairs` 顶层与 `paired_replay` 输出顶层写入 `candidate_commit`、`candidate_tree`、
  `dirty`、`baseline`、`base_commit`、`base_tree`、`reference_commit`（baseline/base=`4a47a26`，
  reference=`90f0be66`；`dirty` 取 `git status --porcelain` 非空为 true；非 Git 目录无法取
  git 时相关字段为 null 并在此说明）。证据产物据此可追溯到源码快照；回归
  `tests/test_evidence_pipeline.py::test_evidence_git_binding_fields` 含无 Git（`_git`
  返回 None）时 null 行为断言。
- **A-15 补充非 shadow 值**：`qualification_adapter.shadow_enabled` 参数化与 workflow 请求测试
  均覆盖 `"1"`、`"shdow"` 等拼写错误/非 shadow 值，逐项断言不启用 shadow 且主答案与基线一致；
  另对 `HEARTQA_PLAN_CONTRACT` 的 `off/on/1/SHADOW` 断言不触发 plan 影子。
- **A-01 误拒平衡与 fail-closed 作用域**：`app/focus.py:165-211` 的 `flow_destinations`/
  `supports_flow` 保留“不可解析方向句 fail-closed”，同时把合法摘要的前置功能/作用短语
  （`的主要功能是`、`的主要作用为`、`承担着`、`通过` 等）纳入受限白名单（仍拒绝其他主体/
  比较句），并只在流向动词之前判否定，使 `...是向远端泵血的心腔，而不是...` 等合法肯定句
  不被误拒。明确“合法方向摘要不误拒”正例清单（测试名
  `test_subject_polarity_and_destination_share_one_clause`、
  `test_supports_flow_accepts_through_phrase_without_other_subject`）：
  `甲泵的主要功能是向远端供血。`、`甲泵的主要作用为向远端泵血。`、
  `甲泵承担着向远端供血的任务。`、`甲泵通过向远端泵血维持循环。`、
  `甲泵向远端供血而不是接收回流。`、
  `甲泵是向远端泵血的心腔，不是接收回流的腔室。`、
  `甲泵负责把血液泵到远端。`、`冠状动脉是为心肌输送血液的血管。`、
  `甲泵泵血到/至远端。`、`甲泵送血到远端。`、`甲泵向远端输血。`；
  反例：`甲泵不/未/没有向远端供血。`、`甲泵可能向远端供血。`、
  `甲泵与乙泵相比负责向远端供血。`、`冠状动脉由另一血管向心肌供血。`。
  方向线索 fail-closed 仅作用于 `intent == "definition"` 的定义回退且 `len(ids)==1`：
  当 `flow_destinations(question)` 非空但过滤后无匹配，或 `has_flow_cue(question)` 为真但
  无法解析目的地时，清空定义候选并置 `trace["gap"]="unsupported_direction"`；有可靠解析的
  合法方向句继续走 `supports_flow`，非 definition 意图/多实体问题不进入该过滤。
  A-01 语序/fail-closed 专项测试：`test_bound_flow_definition`（含 6 种语序与对照）、
  `test_flow_destinations_orders_and_fail_closed_cue`。

## 7. #83 对照范围更正（A-14/#83 补充）

- 作者原脚本 `fc996-h25-check.py` 只比较 `flow-replay`（15345d3）与 `h25-replay`、以及
  `pre83`（55da94c）与 `h25-83`，**未对比 4a47a26 基线**；旧 JSON 顶层也无 commit 字段。
- 作者侧修复后独立对照（同一 DB 副本、同脚本）：
  - 200 条冻结集回放（100 题 × 普通/Trial BM25）：候选输出与 `4a47a26`、`55da94c`、
    `15345d3` 在投影全部字段上逐题完全相等，输出 SHA256 均为
    `B16108C72D764FF039D18A67DE7134F08C0746C08E5674DE4422CDFBB0288DF5`
    （200 行、1009678 bytes）。
  - 16 条教学 `paired_replay`（8 题 × 预算 4/16；现记录 `gap`）：候选与 `15345d3` 在全部
    记录字段（status/answer/claims/citations/candidates/paths/gap，除耗时）**0 差异**；
    候选与 `4a47a26` 在已记录字段上相同，但 `gap` 有 **4 条**差异：
    `心脏向全身供血的腔室是什么？`（预算 4/16）与 `右心房向全身供血的压力是多少千克？`
    （预算 4/16）由 `attribute` 改为 `unsupported_direction`；status/strict/引用不变。
    因此准确表述应为“**200 条冻结回放全字段等价；16 条教学回放记录字段等价（gap 4 处
    attribute→unsupported_direction 差异，见 4a47a26 对照）**”，不能笼统称 216 组与
    4a47a26 全 trace 等价。
  - 新产物顶层绑定字段：`candidate_commit`/`candidate_tree`/`dirty` 指向作者侧修复
    `local/evidence-h25-fix` 的最终提交（运行产物时为 clean：`dirty=false`），
    `base_commit=4a47a2…`、`base_tree=f9fef2…`、`reference_commit=90f0be…`；
    4a47a26/15345d3 临时归档对照产物无 Git 目录，绑定字段为 null（对照时另行固定其提交 SHA）。

## 8. 作者侧修复后复验摘要（LF 检出）

- 专项 19 文件：507 passed, 2 skipped, 1 warning；全量：1466 passed, 25 skipped, 0 failed,
  1 warning（新增 A-14/A-15/A-16/A-01 平衡与门控回归 38 例；最终日志见回邮附件路径）。
- #85 base/extra/replay 与 #83 200 行数字/字节保持（错误放行/错引 0，无新增误拒）；
  A-01 六种语序及额外 fail-closed 语序全部 `insufficient/unsupported_direction`；合法摘要
  正例（主要功能/作用、承担着、通过、而不是）不再被误拒。
- 外部调用：gateway mock 计数 0；另以 httpx/socket patch 复核 0。