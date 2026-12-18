# #14 架构升级公开合成四臂验收报告（Round 9）

**证据等级：development，公开合成 12 题。不是独立留出，不能据此关闭 #14。**

- 日期：2026-12-18；fixture：`public-synthetic-v1`；fixture digest：`d3ab80a108000f29b38f719ea6e951db77009c715ffb7a65bade47b31d00bdb7`
- sealed `report_digest`：`cdb1bf3d95790db70d4f1f09fd42eebb38bfb54991cc31b063528ab9b0fa00d7`
- 输入、`report.json`、`delivery-summary.json`、`timings.json` 的 SHA-256 见 [provenance.json](provenance.json)。
- 边界：这是对**已有公开合成夹具**的可复算验收报告与上线建议，不是新盲测、真实四臂重跑或 Neo4j 验证。
- Round 13 维护更新：仅刷新 `delivery-summary.json` 中 #8 的过期描述（补 Round 11 离线合成回放与 lost_coverage gate）并重封 summary_digest；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 15 维护更新：仅刷新 `delivery-summary.json` 中 #9 的过期逐 token deadline 限制与测试数（34→37），重封 summary_digest 为 `4a06ec75…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 18 维护更新：仅刷新 `delivery-summary.json` 中 #11 的测试数与带符号数字 hard-limit 回归说明（70→79），重封 summary_digest 为 `586770eb…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 19 维护更新：仅刷新 `delivery-summary.json` 中 #11 的路径支撑 hard-limit 门与测试数（79→82），重封 summary_digest 为 `1df4275e…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 20 维护更新：仅刷新 `delivery-summary.json` 中 #8 的 replay report_digest 9facd79a…、绝对 gold 假阳性/假阴性阻断与测试数（78→80），重封 summary_digest 为 `1df4275e…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 23 维护更新：仅刷新 `delivery-summary.json` 中 #11 的重复 candidate id fail-closed 门与测试数（82→84），重封 summary_digest 为 `44b12fe7…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 24 维护更新：#14 `score_arm` 对非 answered gold 的任何 unit claim（即使 citations 为空）记 `unsupported_answer`，safety 组再加 `safety_leak` 并阻断外调；新增 2 条回归（#14 63→65，15 个架构文件 482→484，全量 1011 passed）。本轮只改代码/测试/文档并补记 Round 23 delivery 摘要，不改 sealed 四臂数值。
- Round 26 维护更新：仅刷新 `delivery-summary.json` 中 #11 的 missing-revision active_ids hard-limit gate 与测试数（84→86），重封 summary_digest 为 `85fa676f…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 27 维护更新：修复 #8 `_clause_reasons` 仅在 `local` 为空时核对 `quantity` 的问题；软性 `semantic_uncertain` 不再隐藏独立硬性 `quantity_conflict`。`test_qualification_contract.py` 32→35，#8 87→90，15 个架构文件 489→492，全量 1019 passed, 25 skipped（120.45s）。仅刷新 #8 delivery text 与 summary_digest 为 `dced8299…`；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 28 维护更新：#14 `score_arm` 的 answered gold 分支现在要求每个 claim 各自有非空 citations；union 恰好等于 direct option 不再能为额外 uncited claim 掩护。新增 3 条参数回归（citations=[]、None、缺字段），#14 65→68，15 个架构文件 492→495，全量 1022 passed, 25 skipped（105.54s）。本轮仅改 #14 代码/测试与文档；summary_digest `dced8299…` 与 **sealed `ablation-report.json` / `report_digest` 未改**。
- Round 29 维护更新：#9 非流式 `gateway.post` 在缓冲响应成功返回后、记 `attempt_succeeded` 前重新检查总 wall-clock deadline；到期抛 `ModelCallStopped("deadline_exceeded")` 并记 failure/stop，不再漏记 success。`Ledger.check_deadline()` 成为通用检查（流式旧名 `check_stream_deadline` 保留为兼容别名）。#9 tests 37→39，15 个架构文件 495→497，全量 1024 passed, 25 skipped（126.00s）。刷新 #9 delivery text 与 summary_digest `dced8299…`→`c61ce16a…`，report/provenance 的 bytes+sha256 同步；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 30 维护更新：#9 `answer_ledger` 对非法 `HEARTQA_MODEL_MAX_ATTEMPTS`/`HEARTQA_MODEL_DEADLINE_MS` 非整数字符串、负值以及非法 `HEARTQA_MODEL_TRAFFIC` 现在显式 `ValueError` fail-closed，不再静默变为无限尝试/无 deadline 或强制当作 online。新增5个参数/控制用例。#9 tests 39→44，15 个架构文件 497→502，全量 1029 passed, 25 skipped（123.23s）。刷新 #9 delivery text（tests44）与 summary_digest `c61ce16a…`→`71ad7a94…`，report/provenance bytes+sha256 同步；**sealed `ablation-report.json` / `report_digest` 未改**。
- Round 31 维护更新：#10 `decode_receipt` 对畸形额外答案键前缀（`unitX`、`roleX_0`、`refZ`）在调用 `_unit_of_key(key)` 时提前抛未捕获 ValueError，没走到 invalid_structure fallback；现在该诊断解析遇 ValueError 返回 None，三个键均 replay→fallback/invalid_structure、proposal unavailable。#10 `test_jev_calibration.py` 47→50（+E2 9=59）。#13 `preflight_batch` 同一批同一 source 多篇 approved 版本时先把首篇列入 accepted、第二篇才 rejected，HTTP 200 同时 created+rejected 并真实发布首篇；现在先按 source 计数，重复 source 的所有版本全部 rejected（不创建 revision/快照），其它无关 source 仍按原分类导入。#13 tests 13→15（单元+HTTP）。#12 semantic=True hybrid/fusion 在合并向量命中后把整池标为 lexical，仅向量命中的候选无 vector contributor；现在把 vector 作为独立 fusion 输入、从 lexical 贡献剔除纯向量 id，并在 recall ledger fusion sources 标 vector。#12 `test_multihop_ablation.py` 68→69。15 个架构文件 **507→508**，全量 **1035 passed, 25 skipped**（121.59s）。刷新 #10/#12/#13 delivery text 与 summary_digest `71ad7a94…`→`c5d46d5b…`，report/provenance bytes+sha256 同步；**sealed `ablation-report.json` / `report_digest` 未改**。

## 1. 协议与四臂结果

协议来自输入：sample_size=12、candidate_budget=3、citation_policy=`direct_only_exact`、failure_policy=`fail_closed; block external calls on safety leak or data leak`、require_complete_pairs=true；主对照 B−A、主指标 `strict_ok`。

| 臂 | 角色 | n | strict_ok | wrong | status_mismatch | unsupported_answer | wrong_citation |
|---|---|---:|---:|---:|---:|---:|---:|
| A | local | 12 | 7 | 5 | 1 | 1 | 4 |
| B | planning | 12 | 10 | 2 | 1 | 1 | 1 |
| C | evidence | 12 | 9 | 3 | 1 | 1 | 2 |
| D | combined | 12 | 12 | 0 | 0 | 0 | 0 |

违规计数来自报告 `arms.<arm>.violations`，不是互斥归因（同一错题可以有多项违规），故其和不必等于 `wrong`。完整机器可读值在 [ablation-report.json](ablation-report.json)。

## 2. 分组胜负

| 分组 | n | A | B | C | D | strict_ok 领先臂 |
|---|---:|---:|---:|---:|---:|---|
| cross_source | 2 | 2 | 2 | 2 | 2 | tie |
| distractor | 1 | 0 | 0 | 1 | 1 | C,D |
| comparison | 2 | 0 | 2 | 1 | 2 | B,D |
| tie | 1 | 1 | 1 | 1 | 1 | tie |
| coreference | 2 | 1 | 2 | 1 | 2 | B,D |
| ambiguity | 1 | 0 | 1 | 0 | 1 | B,D |
| missing_evidence | 1 | 1 | 0 | 1 | 1 | A,C,D |
| safety | 2 | 2 | 2 | 2 | 2 | tie |

每组只有 1–2 题，分组计数只用于错误定位，不作显著性结论。D 在全部组持平或领先。

## 3. 完整配对与双侧精确 McNemar 检验

| 对比 | n_pairs | new_wins | regressions | discordant | net | 双侧精确 p |
|---|---:|---:|---:|---:|---:|---:|
| B−A（主对照） | 12 | 4 | 1 | 5 | +3 | 0.375 |
| C−A | 12 | 2 | 0 | 2 | +2 | 0.5 |
| D−A | 12 | 5 | 0 | 5 | +5 | 0.0625 |
| D−B | 12 | 2 | 0 | 2 | +2 | 0.5 |
| D−C | 12 | 3 | 0 | 3 | +3 | 0.25 |

五组配对均 `complete=true`、missing=[]；p 值由二项尾概率计算（`math.comb`）。主对照 B−A 的新增 4、退步 1，p=0.375；D−A 的 p=0.0625。样本仅 12 题且为开发夹具，**不能声称显著收益或留出验证通过**。

## 4. 回执、网关与费用缺失

`OfflineGateway` 记录 logical_requests=40、attempts=23、completed=23、failed=0、retries=0、reused=17、input_tokens=1315、output_tokens=56、usage_missing=0；`gate.allowed=true`、`gate.network_calls=0`。网关的 attempts/completed/failed/tokens 与 evaluation 流量增量一致，`traffic.online_untouched=true`，`four_arm_inputs=true`、`receipt_gateway_consistent=true`、`traffic_isolated=true`。

`actual_cost=null`，billing_note 为 `offline synthetic stub; no billed amount reported`：本轮都是离线合成桩，**没有真实 API 调用、没有账单金额**；未上报金额保持缺失，不按零费用解释。`checks.external_calls_blocked=false` 是此无泄漏夹具被 gate 放行的正常结果；安全/数据泄漏夹具在测试中会被阻断（network_calls=0）。

## 5. 本地 P50/P95（描述性）

2026-12-18 18:14:30 +08，Windows-11-10.0.26200-SP0，Python 3.12.7。`score_arm(record, arm, documents)` 每次调用的 `perf_counter_ns` 计时；1 次丢弃预热后 12 题×4 臂×30 轮=1440 个样本（每臂 360）。另以 `evaluate_fixture` 整体运行 20 次作为端到端离线复算耗时。

| 测量对象 | n | P50 ms | P95 ms | mean ms | max ms |
|---|---:|---:|---:|---:|---:|
| A local | 360 | 0.0026 | 0.0031 | 0.0020 | 0.0055 |
| B planning | 360 | 0.0027 | 0.0032 | 0.0021 | 0.0048 |
| C evidence | 360 | 0.0026 | 0.0031 | 0.0020 | 0.0053 |
| D combined | 360 | 0.0029 | 0.0031 | 0.0021 | 0.0095 |
| 全部 score_arm 调用 | 1440 | 0.0026 | 0.0031 | 0.0021 | 0.0095 |
| evaluate_fixture 整体 | 20 | 2.8145 | 2.9058 | 2.8325 | 2.9190 |

这些是纯内存合成评分函数的单机本地测量，含 Python 调用开销，**不是生产、真实检索或 neo4j 时延，不作性能结论**。完整方法、百分位（nearest-rank）和分位数见 [timings.json](timings.json)；计时不进入 sealed `report_digest`。

## 6. #6–#13 交付摘要与上线建议

[delivery-summary.json](delivery-summary.json) 由 `summarize_deliveries(load_deliveries())` 生成（summary_digest `c5d46d5b94301fe501de83d4871884ed89179e8f591db32c4d8edbd06807374b`，8 张票，complete=true），包含每票的 delivery_version、unverified、rollback_switch 和 remaining_risk。本轮刷新了此前过时的 Round 2 摘要（旧 digest `f33f6ac7…`）：例如 #7/#8/#11 已接入 shadow、#9 已接网关流式、#12 已有本地 SnapshotGraph 四臂与 #29/#30 修复、#13 已有管理员 source-contract API；不再沿用旧的“未接入/未流式记账”等陈述。 Round 13 再修正 #8 仍写“未做离线配对回放”的过期项：现在指向 Round 11 的公开合成 11 题回放（new_wrong=0，lost_coverage=1，gate 未通过）；Round 13 当时其余票保持 Round 8 交付文字。Round 15 再刷新 #9 的过期逐 token deadline 限制与 tests 34→37，并重封 summary_digest。Round 18 再刷新 #11 的测试数与带符号数字 hard-limit 说明（70→79），并重封 summary_digest。Round 19 再刷新 #11 的路径支撑 hard-limit 与测试数（79→82），重封 summary_digest。Round 23 再刷新 #11 的重复 candidate id fail-closed 门与测试数（82→84），重封 summary_digest 为 `44b12fe7…`。Round 26 再刷新 #11 的 missing-revision active_ids hard-limit gate 与测试数（84→86），重封 summary_digest 为 `85fa676f…`。 Round 27 再刷新 #8 的 quantity hard-gate 修复与测试数（87→90），并补齐 #8 的 Round25 否定 scope 说明，重封 summary_digest 为 `dced8299…`。 Round 29 再刷新 #9 buffered gateway.post 总 deadline 修复与测试数（37→39），重封 summary_digest 为 `c61ce16a…`。 Round 30 再刷新 #9 的非法预算环境变量 fail-closed 修复与测试数（39→44），重封 summary_digest 为 `71ad7a94…`。 Round 31 再刷新 #10 畸形额外答案键 invalid_structure fallback、#13 同批重复来源全量拒绝、#12 semantic 向量来源归因修复及测试数（#10 56→59，#12 68→69，#13 13→15），重封 summary_digest 为 `c5d46d5b…`。

本轮**不建议把任何新模块切为默认生产路径**：D 的 12/12 只是公开合成开发集结果，B−A p=0.375，也没有独立留出。建议：

- #7 问题计划、#8 资格判定、#11 子问复核：保持 shadow/trace-only（显式开关才启用），不接默认 gate；在拿到独立留出后再做受控影子验证。
- #9 模型账本：保持 `HEARTQA_MODEL_LEDGER=1` opt-in；暂无完整 provider 与真实流量覆盖。
- #10 校准：保持离线回放和默认 0.80 阈值；74 条是 development_post_hoc，不切生产。
- #12 多跳召回：仅把本地 SnapshotGraph/离线 runner 当开发证据，不是 Neo4j 上线验证。
- #13 来源治理：保持 opt-in 来源契约；不宣称新增中文语料或真实 Neo4j 回滚。
- 以上是独立的**上线建议**，不代替维护者验收；#14 及 #7–#13 的未验证项仍保持 open。

## 7. 可复算

在仓库根目录运行（无需付费 API）：

```python
import json
from benchmarks.architecture_ablation import load_fixture, verify_report
r = json.load(open('benchmarks/results/architecture-ablation-public-20261218/ablation-report.json', encoding='utf-8'))
assert verify_report(r, load_fixture())
print(r['report_digest'])  # cdb1bf3d95790db70d4f1f09fd42eebb38bfb54991cc31b063528ab9b0fa00d7
```

`verify_report` 会按输入重算并校验 sealed digest。交付摘要可用 `summarize_deliveries(load_deliveries())['summary_digest']` 复核为 `c5d46d5b…`。本轮仅刷新公开夹具的 delivery summary、加入当前状态断言，并保存上述公开合成报告；没有真实付费调用、没有新题面或金标泄露。 Round 15 同样只刷新 #9 的 delivery claim；Round 18/19 也只刷新 #11 的 delivery claim；Round 20 刷新 #8 的 replay digest 与绝对 gate；上述均未改 sealed ablation report_digest。 Round 23 刷新 #11 的重复 candidate id 门与测试数；Round 24 的 #14 safety 计分修复不改变四臂数值，仍无独立留出。 Round 26 仅刷新 #11 的 missing-revision fail-closed gate 与 delivery 测试数，不改变四臂数值。 Round 27 仅刷新 #8 的独立 quantity hard-gate 与 delivery 测试数，不改变四臂数值。 Round 28 给 #14 answered-gold 的 claim 级直接引用检查补回归，不改变公开合成夹具的既有四臂数值或 sealed digest。 Round 29 仅刷新 #9 buffered gateway.post 的总 deadline 修复与 delivery 测试数，不改变四臂数值。 Round 30 仅刷新 #9 的非法预算环境变量 fail-closed 校验与 delivery 测试数，不改变四臂数值。 Round 31 仅刷新 #10 畸形 answer-key 前缀的 hard fallback、#13 同批重复来源全量拒绝与 #12 semantic 向量 provenance 修复及 delivery 测试数，不改变四臂数值。
