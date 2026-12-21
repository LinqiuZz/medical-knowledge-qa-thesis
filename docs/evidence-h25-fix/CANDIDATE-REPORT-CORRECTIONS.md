# 候选报告表述更正与作者侧修复记录（基于 90f0be66）

本文件是作者侧修复分支 `local/evidence-h25-fix` 新增的报告更正，不修改既有提交历史；
原 `fc996-h25-report.md`、`fc996-evidence2-report.md`、`fc996-flow-report.md` 是仓库外的
本地材料（只读），以下给出应替换/补充的表述。

## 1. `fc996-h25-report.md:33` 更正

原句“只有 HEARTQA_EVIDENCE_PIPELINE=shadow 启动诊断，不替换正式答案。”只对 **shadow
开关本身** 成立，易被读成候选整体未改正式路径。更正为：

> `HEARTQA_EVIDENCE_PIPELINE=shadow` 仅在正式答案完成后追加诊断 trace（计划契约、资格影子、
> 复核影子、证据串联与关系提案），不改写 `status/answer/claims/citations/final_candidates/paths`；
> 本候选相对父提交 `4a47a26` **另含无环境开关的正式路径改动**（#85 定义回退方向过滤、
> #85/#33 属性“里/中”来源作用域、#39/#85 链计划 CUES/计数跨度合并、recall/ledger 融合元数据），
> 正式数字与“零错误放行/错引”包含这些正式修复，不能全部归因于 shadow 诊断。

## 2. `fc996-h25-report.md:10/:24` 补充：非门控正式改动与父提交对照

非门控正式路径改动（默认 off 下同样执行，无环境开关可单独关闭）：

1. `app/retrieval.py` + `app/focus.py`：definition 回退方向过滤；新增 `has_flow_cue`
   fail-closed（无法解析的方向句也置 `gap="unsupported_direction"`）。
2. `app/chain.py`：`起点/终点所在波群` 正则与计数上溯相邻标签合并。
3. `app/properties.py`：来源作用域“里/中”。
4. `app/recall.py` + `app/recall_ledger.py`：`fusion.inputs.vector`/`fusion.vector` 与
   ledger fusion sources 元数据（不改答案与候选）。
5. `app/planning.py`/`app/plan_contract.py`：`_relation_plan` 抽取与 prior 状态校验
   （`antecedent_state_mismatch`，修复后为集合比较+边界保护）。

`4a47a26`（父提交）与 `90f0be66`（被审候选）同一 2207 段库、同口径实测对照
（extra 本次作者侧修复又独立复跑确认；作者侧修复后数字不变）：

| 集与预算 | 4a47a26 正式 strict/误拒/错误放行/错引 | 90f0be66 正式 | 90f0be66 影子投影 strict/误拒 |
|---|---|---|---|
| 原 5 题 4 | 2 / 3 / 0 / 0 | 2 / 3 / 0 / 0 | 2 / 3 |
| 原 5 题 16 | 3 / 2 / 0 / 0 | 3 / 2 / 0 / 0 | 4 / 1 |
| 加测 10 题 4 | 5 / 4 / 1 / 1 | 6 / 4 / 0 / 0 | 6 / 4 |
| 加测 10 题 16 | 5 / 4 / 1 / 1 | 6 / 4 / 0 / 0 | 7 / 3 |
| 原 5 题单题注入标注关系 | 2/5、4/5 | 2/5、4/5 | — |

逐行差异（父提交 → 90f0be66，除耗时外）：加测第 5 题（零基索引 5，`右心房负责向全身供血吗？`）
父提交 `answered`、`strict=False`、`false_allow=True`、`wrong_citation=True`，直接引用
`915bbeac4b4840268f8c805c5de32a81.1`（仅说明位置/回流）；h25 改为 `insufficient`、无引用、
`gap="unsupported_direction"`。base 第 1/3 题与 extra 第 8 题 `gap` 由 `attribute` 改为
`unsupported_direction`，status/strict 未变。其余官方/影子行与候选、路径、直接引用零差异。
#83 200 组普通+Trial 与 16 组回放（合计 216 组）与父提交 `4a47a26`、`55da94c`、`15345d3`
逐项一致；200 组输出 SHA256 仍为
`B16108C72D764FF039D18A67DE7134F08C0746C08E5674DE4422CDFBB0288DF5`。

## 3. 关联材料限定义

- `fc996-evidence2-report.md:7`“关闭 HEARTQA_EVIDENCE_PIPELINE 即停用串联和关系提案，只有显式
  shadow 会运行，绝不替换正式答案”与 `:26`“自动结果是只读投影，正式路径没有变化”：**仅相对
  evidence2 分支内部前序基线成立**。在 `4a47a26→90f0be66` 范围，关闭该 env 只停用串联/关系
  提案，不会回退 flow/chain/properties/qualification 等正式改动，正式输出相对 `4a47a26` 有
  差异（见上表），不能作为“候选正式路径未变”的证据。
- `fc996-flow-report.md:13`“影子开关不改变正式答案”：在 `90f0be66` 上 original 与 shadow
  正式字段零差异成立，但仅限该开关；该报告基线的正式方向过滤是非门控改动，引用时需限定。
- `docs/INTEGRATION-25-LOCAL-CANDIDATE-20261221.md:58` 称 `tests/test_multihop_ablation.py`
  末尾 320 行 #29 测试：实测 `7744642` 净增 **291 行**（1716→2007 行，8 个 test + 8 个
  parametrize），内容完整（blob 相等），320 为不准确描述。

## 4. 其他口径更正（B 类低严重度）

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
  90f0be66 最终树为 1425 collected，作者侧修复树为 1453 collected（1428 passed + 25 skipped）。
  旧日志应标注为中间版本，不得作为最终树收集记录。
- `benchmarks/paired_replay.py` 增加 gateway post/stream 离线断言，并用脚本外层计时写
  `elapsed_ms`；输出仍只作等价性回放，不作性能基线。
- 覆盖缺口已补测：diagnose 6 分支（plan/review unavailable、ambiguous_target、empty_recall、
  qualification_unavailable、candidate_mismatch）、relation_shadow 各 reason、`/compare?expanded=true`
  的 #85 shadow 正式字段等值、`test_scope_is_bound_to_returned_citations` 的 gateway 防线、
  A-12 空向量 ledger 一致性。

## 5. A-08 显式声明

`app/qualification.py` 中“请求的数值 value 在匹配分句无法绑定”判为 HARD
`value_insufficient`（即使句中没有可解析数字，如 `Constraint(predicate="有", value="4")`
对“甲酶有亚基。”），是 **#47 有意的 fail-closed 策略**，已在模块 docstring、代码注释与
回归测试 `tests/test_qualification_contract.py::test_missing_numeric_value_is_declared_hard_fail_closed`
中显式声明；当前仅在 shadow 资格路径生效，正式启用 #47 前需领域/产品确认。

## 6. 作者侧修复后复验摘要（LF 检出）

- 专项 19 文件：486 passed, 2 skipped, 1 warning；全量：1428 passed, 25 skipped, 0 failed, 1 warning。
- #85 base/extra/replay 与 #83 216 组数字/字节与 90f0be66 及父提交对照保持（错误放行/错引 0，
  无新增误拒）；A-01 六种语序及额外 fail-closed 语序全部 `insufficient/unsupported_direction`。
- 外部调用：gateway mock 计数 0；另以 httpx/socket patch 复核 0。