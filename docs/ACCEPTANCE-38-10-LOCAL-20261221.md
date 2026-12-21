# #38 / #10 本地候选独立验收与缺口定位（2026-12-21）

> **声明**：本记录与相关代码属于**本地候选补丁，非原 PR 代码，原 PR 未复验**。
> 开放 PR #59 的源码、提交对象与 CI 结果不在本机，未作为验收依据；未执行任何
> `git push`、PR 操作、`gh`、匿名 API、联网拉取或凭据登录。以下仅基于本机仓库、
> git 基线对象和公开数据/合成夹具的本地验收结果。

## 1. 实际纳入范围与本地提交 SHA

| 范围 | 本地提交 SHA | 说明 |
|---|---|---|
| 基线快照（只读核对） | `ab22a1b` | upstream main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6` 源码快照 |
| #38 本地候选实现与产物 | `a3b0365` | `benchmarks/eval_integrity.py`、`benchmarks/jev_calibration_e2.py` v2、审计/清单/报告、测试与文档 |
| #10 本地候选补丁 | `819f21a` | `benchmarks/jev_calibration.py` 入参守卫/开关门、合成夹具、测试 |
| 独立验收测试 | `96da2fd` | `tests/test_acceptance_38_10.py`（10 项独立验收测试） |
| 本验收记录 | 本地提交（即添加本文件的 `docs(acceptance)` 提交） | 报告给出前四个可引用 SHA；无外部 PR SHA |

没有可固定的外部 PR 提交 SHA；以上均为本地候选提交 SHA。未改动历史
`benchmarks/results/*` 既有文件（仅新增 `eval-integrity-20261218/`）。

环境：Windows；Python 3.14.6；pytest 9.1.1（issue 参考环境为 Python 3.12.7，本机无
3.12 环境，未在 3.12 复跑）；离线，无真实模型/Neo4j/Langfuse 调用。

## 2. 基线现状证据（只读核对 `ab22a1b`）

| 项 | 命令/证据 | 结果 |
|---|---|---|
| 基线无审计脚本 | `git cat-file -e ab22a1b:benchmarks/eval_integrity.py` | 失败/不存在（exit 128） |
| 基线 JEV e2 为 v1 | `git show ab22a1b:benchmarks/jev_calibration_e2.py` | `SCHEMA = "jev-calibration-e2/v1"`；使用 `gold_unit["text"]`、`bool(gold_unit.get("direct_options"))`、`len(local) == len(gold_units) == len(proposal_units)` |
| 基线畸形额外键会崩溃 | 导出基线 `jev_calibration.py` 对含 `unitX` 回执调用 `decode_receipt` | `ValueError: invalid literal for int() with base 10: 'X'`（`_unit_of_key` 未守卫） |
| 基线既有测试 | 改动前 `pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py` | 55 passed, 1 skipped（私有 runtime 材料缺失） |
| 基线无审计产物/清单 | 基线不存在 `benchmarks/manifests/eval_manifests.json`、`benchmarks/results/eval-integrity-20261218/` | 不存在 |

## 3. Issue #38 逐条验收

| 验收条目（issue 正文/验证） | 基线现状 | 本地候选现状与证据 | 结论 |
|---|---|---|---|
| 四任务（路由/段落评分/JEV/LoRA）数据清单；按 sample_id、规范题面、模板（0.80）、证据段落、来源族审计；区分 KB 原文与标注样本 | 无脚本、无清单 | `benchmarks/eval_integrity.py` 输出 `audit.json`/`report.md`/`eval_manifests.json`；各任务 `inventory.kb_retrievable` 与 `inventory.training` 分开；`tests/test_eval_integrity.py` 与 `tests/test_acceptance_38_10.py::test_issue_38_audit_artifacts_cover_four_tasks_and_five_dimensions` 通过 | **通过** |
| 规划输入只取原始问题、运行分句（校验 text_hash）、真实提及、计划状态、运行候选/直接证据；移除 `gold_unit['text']`/`direct_options`/`len(gold_units)`；缺失运行字段显式 `not_replayable` | v1 直接用金标字段构造输入 | `jev_calibration_e2/v2` 的 `build_replay_input(row)` 仅含 `row` 参数，AST 检查无 gold/direct_options/gold_unit 引用；缺失 `question`/`local.text`/candidate/direct 等返回 `not_replayable`；合成链路测试通过；**真实 74 条逐记录因私有原始材料缺失未验证** | **代码/合成通过；真实 74 条未验证** |
| 执行与评分分离；独立 `--score-stdin` 子进程只把金标喂给评分侧；执行路径不读取金标 | v1 `build_sample(row, gold)` 同时构造输入与金标 | `execute_replay_only` 不加载金标（monkeypatch `load_gold` 抛错仍完成）；`score_replay_isolated` 单独评分；CLI 默认子进程评分；`tests/test_jev_calibration_e2.py` 与验收测试通过 | **通过（合成/公开数据范围）；真实私有数据离线回放未验证** |
| 只替换金标状态、目标、direct_options、标注切分：规划输入摘要、模型请求、候选排序不变；评分随金标变化 | v1 上述字段均进入输入构造，替换会改变输入 | 验收测试 `test_issue_38_gold_status_targets_direct_options_and_split_invariance` 通过：planning/model request/candidate order 摘要不变，状态/目标/切分改变评分口径，且评分不修改 execution 载荷 | **通过**（合成） |
| 合成重复题、近重复模板、同来源异段、无重叠对照；按预注册维度拦截并报告分母 | 无 | `tests/test_eval_integrity.py::test_overlap_five_dimensions_intercept_synthetic_leakage` 通过：重复题→规范题面，近重复模板→模板，同来源异段→来源族，无重叠→全 0；报告各维分母（总记录/计分记录） | **通过** |
| 输出各任务训练/测试交集、原始记录摘要、脚本版本、可复算命令；缺原始材料标未核验 | 无 | `audit.json` 含 `script_version=eval-integrity/v1.0.0`、`script_sha256`、各任务交集计数与分母、缺失原始材料列表；JEV 状态 `unverified_missing_raw_artifacts`；`report.md` 含复算命令；重算与随仓产物逐字节一致测试通过 | **通过** |
| 历史结果只读守卫；纠偏报告说明开发回归范围；按来源/模板分组的留出预注册清单 | 无 | `guard_output_path` 拒绝 `benchmarks/results/*` 历史路径；报告含纠偏表；`eval_manifests.json` 的 `grouped_holdout.status=pending_new_untouched_collection` | **通过（留出集本身尚未产生，属预期 pending）** |
| 合成数据端到端验证输入构造到评分；不得以错题子集估计全量净收益 | v1 无隔离/无此标注 | `tests/test_jev_calibration_e2.py` 与验收测试通过；summary `selection.extrapolation_allowed=false`、`non_extrapolatable=true`，报告写明禁止外推 | **通过（合成）；真实 74/96 净收益结论未验证且被阻塞** |

## 4. Issue #10 逐条验收

| 验收条目（issue 正文/Tests） | 基线现状 | 本地候选现状与证据 | 结论 |
|---|---|---|---|
| 拆分角色、是否澄清、先行子问三类决定；分数区间样本量、可靠性、回退原因、实际改变目标 | 基线 `jev_calibration.py` 已有 `KINDS`、bins、fallback_reasons、changed_targets | 保留并扩展 `decision_sources`；验收测试 `test_issue_10_three_stages_receipt_reuse_reliability_and_decision_sources` 覆盖 bins/可靠性/回退原因/改变目标；**真实 74 条数值因私有原始材料缺失未复算** | **合成通过；真实数据未验证** |
| 保留整题 0.80 对照；逐类阈值与按子问回退；固定候选策略后在独立留出验证；缺数据给合成夹具与说明 | 基线已有 `baseline-0.80`、候选 Policy、合成测试；无独立留出 | 默认仍 `baseline-0.80`（阈值 0.80，`per_unit_fallback=False`）；候选配置为版本化 `Policy`（含指纹）；新增 `benchmarks/fixtures/jev_calibration/{synthetic_samples.json,README.md}` 说明缺口；**独立校准数据与独立留出集不存在** | **对照/夹具通过；独立留出验证未完成（数据缺失）** |
| 结构非法、跨位置实体、解除显式排除、循环回指、无前问证据时拒绝；区分模型误判、置信度回退、本地覆盖 | 基线有硬拒绝规则，但畸形额外键 `unitX`/`roleX_0`/`refZ` 会抛 `ValueError` 崩溃 | 修复 `_unit_of_key` 并增加样本结构 fail-closed 校验；畸形样本/额外键、缺字段、未知选项、非有限分数、bool/字符串分数、跨位置实体、解除排除、循环回指、无前问证据测试全部通过；`decision_sources` 区分 `accepted_by_model`/`low_confidence_fallback`/`hard_rejected`/`model_changed_choice`/`local_override_units` | **通过（合成）；真实数据未验证** |
| 回放期间禁止联网；低置信、缺字段、未知选项、非有限分数、跨子问依赖失效 | 基线仅标准库、socket 阻断测试存在 | 验收测试在 socket 阻断下同时跑 `cal.compare` 与 e2 `execute_replay_only`/`score_replay_isolated`，无网络调用；相关拒绝原因测试通过 | **通过** |
| 同一回执在基线与候选策略复用；报告原提案、校验后、实际检索三阶段及分母 | 基线 `compare` 已单次 decode 复用 | 验收测试包装 `decode_receipt` 计数 = 样本数；`receipt_reuse.shared_between_policies=true`、`network_calls=0`；三阶段分母显式（畸形样本 proposal 分母 3、validated/actual 分母 4） | **通过** |
| 独立留出未验证、安全越界或错引增加时不切换默认策略 | 基线 switch gate 已存在 | 测试覆盖：开发子集 `development_post_hoc_subset` 即使 `holdout_validated=True` 仍 blocked；outcomes 缺失/不全 blocked；`safety_violation`、`wrong_citation_increased` blocked；始终 `default_policy=baseline-0.80`、`default_changed=False` | **通过（合成/synthetic outcomes）** |
| Results：离线脚本、版本化候选配置、分组可靠性表、配对变化；对照目标准确率、真歧义澄清、严格通过、错引与调用成本；无净收益也保留原始结果 | 基线已有脚本与候选配置、合成 outcomes 字段 | 脚本/配置/分组可靠性/配对变化/目标与真歧义澄清在合成夹具和既有测试中通过；**真实 `strict_pass`、`wrong_citation`、调用成本及候选 actual 检索记录不在公开库，保持 blocked/未验证** | **部分通过；真实严格通过/错引/成本未验证** |

## 5. 缺口、未完成项与未核验声明

1. **私有 E2 原始材料缺失**：`runtime/e2-r2-1218/rescue.jsonl`、`runtime/e2-blind-1217/sealed/gold.jsonl.enc`、`runtime/e2-blind-1217/private/gold.key`、`runtime/e2-blind-1217/sealed/questions.jsonl.enc` 均不在公开库；历史 74/96 条逐记录输入、对齐（70/74）、可靠性、配对与目标命中数字标为**未核验**，审计报告与 summary 均显式标注。
2. **无独立留出集**：`eval_manifests.json` 仅登记按 `source_family` + `template` 分组的预注册协议，状态 `pending_new_untouched_collection`；不能声称已有独立泛化验证。
3. **JEV 候选 outcomes/成本缺失**：候选 `strict_pass`、`wrong_citation`、`safety_violation`、真实调用成本与候选 actual 检索不可得，`switch_decision` 继续 blocked；不以开发集/错题子集命中当验证。
4. **其他公开库缺失项**：router 逐臂原始观测 `route-model.observations.json` 未入库；LoRA 外部基座权重不在库，在线推理未核验；HPO 不在四任务审计范围，未重新核验。
5. **PR #59 描述声明未核验**：其代码/提交/CI 不在本机；其 `cardio` “1 精确 + 6 近重复模板”与本地按 0.80 模板相似度实算（0 精确、0 近重复）不同；其产物哈希/CI 结果/hpo 结论无法本地复验；其“4 处摘要漂移”本地实算为 1 条唯一摘要文本、base/adapter 各 4/12 行受影响。
6. **环境差异**：Python 3.14.6 / pytest 9.1.1（issue 写 3.12）；未在 3.12 复跑。

## 6. 复算命令与结果

~~~powershell
# 基线只读证据（不改变工作树）
git cat-file -e ab22a1b:benchmarks/eval_integrity.py
git show ab22a1b:benchmarks/jev_calibration_e2.py

# 验收专项（4 个文件，含新增独立验收测试）
python -X utf8 -m pytest -q -rs tests/test_acceptance_38_10.py tests/test_eval_integrity.py tests/test_jev_calibration.py tests/test_jev_calibration_e2.py
# 结果：126 passed, 1 skipped（skip：本机私有 E2.1-R2 runtime 材料不存在）

# 专项（#38/#10 核心三文件）
python -X utf8 -m pytest -q tests/test_eval_integrity.py tests/test_jev_calibration_e2.py tests/test_jev_calibration.py
# 结果：116 passed, 1 skipped（skip 同上）

# 全量（在 819f21a 提交上实跑；96da2fd 仅新增测试）
python -X utf8 -m pytest -q -rs
# 结果：1056 passed, 25 skipped
# 跳过明细：Neo4j 未启动 21；私有 E2.1-R2 材料 1；v3 冻结题集/DB 2；未安装 onnx 1

# 审计复算（临时目录，不改工作树）
python -m benchmarks.eval_integrity --out-dir <tmp>/eval-integrity-20261218 --manifest-out <tmp>/eval_manifests.json

git diff --check
~~~

`git diff --check` 通过。未执行推送、PR、CI 或任何远端操作。