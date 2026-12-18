# PR #23 独立复核复测（混合排除严格校验修正后）

> 本文是 `0ebc70a`/`374` 测试当轮的原记录。后续 Round 4 #12 召回账本修正（`16eb6bc`，375 测试）见 [测试记录](../../../docs/ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md) 与 [Round 4 v3 复测](../v3-architecture-20261218-trial-ledger-fix/report.md)。

2026-12-18，代码提交 [`0ebc70a`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/0ebc70a5474f69df36c0eeceb90e387a14a9dc23)。本文件补记上一轮 [7fc4c93 复核修复复测](../v3-architecture-20261218-shadow-fix/review-retest-20261218.md) 之后发现并修复的混合排除句问题；前一份报告保留原记录，不覆盖。这里只保存脱敏聚合计数与已公开的契约反例，不含逐题输入、回答、引用或数据库逐行内容。

## 新发现与修复

上一轮给 `attribute_excluded` 加的后缀判断从 mention 末尾一直看到排除句末尾，混合句“不问房颤和Holter时长，日记为什么要写不适的时间点？”因此把前面的房颤也记成仅排除属性。`plan_contract.validate(actual={0:['AFIB']})` 便没有报错，真实被排除实体会被放宽。

本轮在 [app/plan_contract.py](../../../app/plan_contract.py) 把属性后缀检查限制到同一声明内的下一个 mention 起点；同时含整实体 `excluded` 和 `attribute_excluded` 的 qualifier 记 `exclusion_scope="mixed"`。房颤保持 `excluded`，Holter 为 `attribute_excluded`；传入实际目标 AFIB 时 `trace` 仍记 `status=error, stage=report, reason=PlanContractError`，实际目标 AMB 仍可由有理由的 `shadow:legacy_retrieval_entities` override 保留。

[tests/test_plan_contract.py](../../../tests/test_plan_contract.py) 和 [tests/test_plan_contract_adapter.py](../../../tests/test_plan_contract_adapter.py) 各新增 1 条回归。聚焦运行 `pytest -q tests/test_plan_contract.py tests/test_plan_contract_adapter.py`：**66 passed in 1.37s**。随后 `0ff5adf` 在同一个合同回归内补了「不问Holter本身也不问P波的振幅，只问窦房结的位置？」两条属性尾的断言，测试条数不增（仍 374）；该次全量运行仍为 **902 passed, 24 skipped**（默认 103.69s；ledger 104.64s）。

## 全量回归

- 14 个架构升级测试文件 `--collect-only -q`：**374 tests collected**（上一轮 372，本轮新增 2 条）。
- 带 3 份临时本机输入（运行后删除）的 `python -m pytest -q`：**902 passed, 24 skipped in 103.69s**。
- 同条件 `HEARTQA_MODEL_LEDGER=1 python -m pytest -q`：**902 passed, 24 skipped in 104.64s**。
- 两次全量均 `exit 0`；三份临时输入已删除，目录内没有残留。前次 893 passed、22 skipped 使用更完整的本机 runtime，跳过环境不同，不能直接把差数当作回归。

## 319 条三开关全 shadow 离线复测

沿用同一份 319 条本地历史记录与同一数据库副本。`HEARTQA_PLAN_CONTRACT` / `HEARTQA_EVIDENCE_QUALIFY` / `HEARTQA_SUBQUESTION_REVIEW` 全设 `shadow`，`decision=local, generator=extract, semantic=false, rerank=false, save_history=false, candidate_limit=4`。在修复后的代码上重跑，结构化计数见 [review-retest-20261218.json](review-retest-20261218.json)：

| 项目 | 修复前 | 修复后 |
|---|---:|---:|
| 用户可见 status/answer/claims/citations 不一致 | — | **0 / 319** |
| plan_contract ok / skipped / null / error | 274 / 37 / 7 / 1 | **275 / 37 / 7 / 0** |
| subquestion_review status ok / skipped | 319 / 0 | **312 / 7** |
| subquestion_review projected insufficient | 97 | **90** |
| qualification_shadow ok / skipped / null | 31 / 196 / 92 | 31 / 196 / 92 |

7 条 subquestion_review skipped 全部是安全终止（5 clinical、2 urgent），`stage=safety`、`reason=safety_screen`、`applied=false`、`extra_requests=0`，均无 `projected_status`。修复前那条 plan_contract error（D16）消失，没有新 error；本次新增的严格校验未改变 319 条中的 plan_contract trace（相对 7fc4c93 后复跑为 0 条变化）。

**边界**：`review-retest-20261218.json` 是脱敏聚合摘要，不是可公开逐题重放的原始结果。题面和旧回执为未公开的本地输入，未提交；聚合 JSON 记录了私有源文件的 SHA-256 及逐项计数，但干净克隆不能重建 319 条记录。这是同一历史开发集的复核，不是新盲测；也不改变默认策略。

`benchmarks.v3_regression` 在 `0ebc70a` 上另跑一次（默认 shadow 未设），见 [report.md](report.md)：retrieval100 100/100、old19 18/19、v3 BM25 60/100、v3 SAG2 85/100，outcome 与上一轮一致。
