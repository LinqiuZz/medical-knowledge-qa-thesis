# 架构升级测试记录（2026-12-18 更新）

环境：Windows，`.venv` Python 3.12.7；基于 `main` 的 R2 基线 `e406126`（PR #22）和 [Draft PR #23](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/23) 的架构升级分支（架构代码 `bd7412a`，复核修复 `7fc4c93`）。全部测试无云端密钥、无付费模型调用；新增验收只使用合成/公开夹具或本机脱敏汇总。

## 全量结果

| 命令 | 结果 |
|---|---|
| `.venv\Scripts\python.exe -m pytest -q`（复核修复后，带 3 份临时本机输入；跑后已删） | **900 passed, 24 skipped in 91.77s** |
| `HEARTQA_MODEL_LEDGER=1` 后同条件重跑 | **900 passed, 24 skipped in 106.35s** |
| 当前 14 个架构升级测试文件 `--collect-only -q` | **372 tests collected**（含 #6 9 条；复核修复新增 9 条） |
| 干净 `origin/main` worktree（不复制 `runtime/`）全量（既有基线，本轮未重跑） | **890 passed, 25 skipped in 89.20s** |

本轮复核修复后的全量使用 3 份临时本机输入（运行后已删除），结果为 **900 passed, 24 skipped**；前次 893 passed、22 skipped 使用更完整的本机 runtime，两次的跳过环境不能直接相减。14 个架构升级测试文件现在收集 372 条（较前次 363 新增 9 条，#6 的 9 条仍含在内）；本轮未重跑原 `origin/main` 的 890 条基线。

## PR #23 独立审查复核（2026-12-18）

- **P1 安全终止**：[app/workflow.py](../app/workflow.py) 在 `store.snapshot` / `active_ids` 前按 safety 跳过 #11 shadow，仅写 `status=skipped, stage=safety, reason=safety_screen, applied=false, extra_requests=0`，不写 `projected_status`。新增回归覆盖 clinical/urgent 两问 × `/api/qa`、`/api/qa/stream`：store.database/snapshot/active_ids 零调用、Gateway `attempts=0`、`claims=[]`、`citations=[]`、无 insufficient 投影；直接调用路径同样断言。
- **P2 属性排除**：[app/plan_contract.py](../app/plan_contract.py) 新增 `attribute_excluded` mention role 与 qualifier `exclusion_scope="attribute"`；D16 的 `validated=[]` 到 `actual=["AMB"]` 仅记为有理由的 `shadow:legacy_retrieval_entities` override，`status=ok`，用户可见结果不变。对照「不问Holter，日记…」仍为 `excluded`，`status=error, stage=report, reason=PlanContractError`（actual target is explicitly excluded）。两个 HTTP 入口、三开关全 shadow 也已通过。
- **319 条三开关全 shadow 离线复测**：用户可见 status/answer/claims/citations `visible_mismatch=[]`（319/319 与旧记录一致）。`plan_contract` 旧 ok 274 / skipped 37 / null 7 / error 1 → 新 ok 275 / skipped 37 / null 7 / error 0。`subquestion_review` 旧 status ok 319，但 projected `insufficient=97`；新 ok 312 / skipped 7，projected `insufficient=90`，7 条安全终止均 `reason=safety_screen` 且无 `projected_status`。`qualification_shadow` 仍为 ok 31 / skipped 196 / null 92。同一历史开发集复测，不是新盲测；聚合记录见 [review-retest-20261218.md](../benchmarks/results/v3-architecture-20261218-shadow-fix/review-retest-20261218.md)。


## 逐票测试计数

| 票 | 测试文件 | 条数 | 覆盖重点 |
|---|---|---:|---|
| #6 | [test_r2_baseline.py](../tests/test_r2_baseline.py) | 9 | 无密钥普通/流式问答、四类安全题零检索/零外调、历史叙述不误拦 |
| #7 | [test_plan_contract.py](../tests/test_plan_contract.py)、[test_plan_contract_adapter.py](../tests/test_plan_contract_adapter.py) | 45 + 19 | 跨度、前后置背景、排除、回指；shadow 对齐/默认等价/异常回退；属性排除与整实体排除对照 |
| #8 | [test_qualification_contract.py](../tests/test_qualification_contract.py)、[test_qualification_adapter.py](../tests/test_qualification_adapter.py) | 27 + 38 | 谓词/数量/否定/多父级/下架；保守映射、shadow 不改变结果 |
| #9 | [test_model_budget.py](../tests/test_model_budget.py) | 30 | 六分账、去重、停止策略；API 流式 ledger、共享预算、no_receipt、缺钥 refusal |
| #10 | [test_jev_calibration.py](../tests/test_jev_calibration.py)、[test_jev_calibration_e2.py](../tests/test_jev_calibration_e2.py) | 47 + 9 | 三类阈值、三阶段分母、门禁、禁网回放；74 条开发集 converter |
| #11 | [test_subquestion_review.py](../tests/test_subquestion_review.py)、[test_subquestion_review_integration.py](../tests/test_subquestion_review_integration.py) | 59 + 11 | 逐子问隔离与聚合；shadow trace、默认等价、异常回退；安全终止在 JSON/SSE 两入口零库/零模型读取 |
| #12 | [test_multihop_ablation.py](../tests/test_multihop_ablation.py) | 36 | 两/三跳、撤稿中间段、同预算、降级；key→pid、逐跳覆盖、三臂 runner |
| #13 | [test_source_contract.py](../tests/test_source_contract.py)、[test_source_contract_api.py](../tests/test_source_contract_api.py) | 9 + 4 | 幂等导入、同版本追溯、回滚；管理员 API、jobs 绕过门禁 |
| #14 | [test_architecture_ablation.py](../tests/test_architecture_ablation.py) | 29 | 五类拒绝、四臂输入一致性、回执对账、安全门洞修复、精确 McNemar |

## 必须保留的未验证声明

- 只有 #12 的 25 条 v3 链题三臂实跑（BM25 0/25、SAG2 1/25、SAG2 补查 25/25），graph 臂因缺 Neo4j 为 unverified；它不是完整四臂，也不是新冻结题集。
- #10 是 74 条 E2 开发错题上的 `development_post_hoc` 分析（answer 65 条对齐、validated target 39→55 的候选为事后结果），不是独立留出，也不改默认 0.80。
- #7/#8/#11 是 shadow 接入；#9 未覆盖全部 provider/索引，流式 402/429/timeout 未逐项测；#13 无新语料、真实 Neo4j 回滚或 UI。
- 13:48 的 v3 离线回归（retrieval100 100/100、v3 SAG2 85/100、链题 25/25、安全 5/5、old19 18/19）是接入前记录；15:23 shadow 接线后和 15:42 复核修复 `7fc4c93` 后（默认 shadow 均未设）各重跑一次，通过数/召回/精确率/错答六项一致，见 [v3 复核修复后复跑记录](../benchmarks/results/v3-architecture-20261218-shadow-fix/report.md)。时延仅单次测量。这仍是历史开发集回归，没有重跑 E2 96 题四臂。
- 仓库当前没有 GitHub Actions 工作流；以上均为本地结果，不是远端 CI 通过。

## #14 公开夹具的局限

公开夹具是 12 题合成样例，可用于复算四臂输入一致、评分与检验，但不代表真实盲测；不同 cohort 的独立性仍是调用方可自报，不能以它关闭 #14。
