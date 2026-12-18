# PR #23 独立审查复核复测（P1/P2）

2026-12-18，复核修复 `7fc4c93`。对应 PR #23 的独立审查意见（issue comment 7833445467）。本文件只保存聚合计数，不包含题目、用户文本或数据库。

> 后续在混合排除严格性复核后另有 [0ebc70a 后复测](../v3-architecture-20261218-shadow-mixed-fix/review-retest-20261218.md)；本文保留 `7fc4c93` 当轮原记录，不覆盖。

## 全量回归

- 14 个架构升级测试文件收集 **372** 条（修复前 363；新增 9 条回归，含 #6 的 9 条）。
- 带 3 份临时本机输入（运行后删除）的 `python -m pytest -q`：**900 passed, 24 skipped in 91.77s**。
- 同条件 `HEARTQA_MODEL_LEDGER=1 python -m pytest -q`：**900 passed, 24 skipped in 106.35s**。
- 新增 #7 属性排除/整实体对照 4 条、#7 D16 两入口 1 条、#11 安全终止两入口 4 条；聚焦运行与全量均通过。

P1（安全终止）在 `store.snapshot` / `store.active_ids` 前跳过 #11 shadow。新增回归覆盖 2 类安全问（clinical、urgent）× `/api/qa` 与 `/api/qa/stream`：`database`/`snapshot`/`active_ids` 均为零调用，Gateway `attempts=0`，`claims=[]`、`citations=[]`，`trace.subquestion_review` 只有 `status=skipped, stage=safety, reason=safety_screen, applied=false, extra_requests=0`，没有 `projected_status`。

P2（属性排除）给 `plan_contract` 增加 `attribute_excluded` mention role 与 `exclusion_scope="attribute"`；D16 的 `validated=[]` 到 `actual=["AMB"]` 仍保留 `shadow:legacy_retrieval_entities` override，`status=ok`，用户可见结果不变。对照“不问Holter，日记…”仍是 `excluded`，`status=error, stage=report, reason=PlanContractError`（actual target is explicitly excluded）；D16 在两个 HTTP 入口、三个开关全 shadow 时也通过。

## 319 条三开关全 shadow 离线复测

沿用独立审查留下的 319 条离线记录：同一数据库副本、`HEARTQA_PLAN_CONTRACT` / `HEARTQA_EVIDENCE_QUALIFY` / `HEARTQA_SUBQUESTION_REVIEW` 全设 `shadow`，`decision=local, generator=extract, semantic=false, rerank=false, save_history=false, candidate_limit=4`，不改可见结果。

| 项目 | 修复前（on.jsonl） | 修复后（fix-on.jsonl） |
|---|---:|---:|
| 用户可见 status/answer/claims/citations 不一致 | — | **0 / 319** |
| plan_contract ok / skipped / null / error | 274 / 37 / 7 / **1** | **275 / 37 / 7 / 0** |
| subquestion_review status ok / skipped | 319 / 0 | **312 / 7** |
| subquestion_review projected insufficient | 97 | **90** |
| qualification_shadow ok / skipped / null | — | 31 / 196 / 92 |

7 条 subquestion_review skipped 全部是安全终止（5 clinical、2 urgent），`stage=safety`、`reason=safety_screen`、`applied=false`、`extra_requests=0`，且均无 `projected_status`。修复前那 1 条 plan_contract error（D16）消失，没有新 error。此比对是同一历史开发集的复测，不是新盲测，也不改变默认策略。

`benchmarks.results.v3_regression` 在复核修复后另跑一次（默认 shadow 未设），见 [report.md](report.md)；六项通过数/召回/精确率/错答与 13:48、15:23 一致。
