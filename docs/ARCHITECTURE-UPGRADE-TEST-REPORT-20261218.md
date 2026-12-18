# 架构升级测试记录（2026-12-18 更新）

环境：Windows，`.venv` Python 3.12.7；基于 `main` 的 R2 基线 `e406126`（PR #22）和 [Draft PR #23](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/23) 的架构升级分支（代码提交 `bd7412a`）。全部测试无云端密钥、无付费模型调用；新增验收只使用合成/公开夹具或本机脱敏汇总。

## 全量结果

| 命令 | 结果 |
|---|---|
| `.venv\Scripts\python.exe -m pytest -q` | **893 passed, 22 skipped in 102.59s** |
| `HEARTQA_MODEL_LEDGER=1` 后运行同一条全量命令 | **893 passed, 22 skipped in 94.75s** |
| 当前 14 个架构升级测试文件 `--collect-only -q` | **363 tests collected**（含 #6 9 条） |
| 干净 `origin/main` worktree（不复制 `runtime/`）运行全量 | **890 passed, 25 skipped in 89.20s** |

含本机 `runtime/` 的完整工作树有 22 条 skip（既有可选集成：Neo4j 21 条、ONNX 1 条）；干净检出为 25 条 skip，多出的 3 条是依赖本地开发题集/知识库的 #10 converter 集成 1 条与 #12 runner 2 条，均已带条件 skip，不计为通过。R2 报告的 530 条与本轮 363 条新增合计 893 条（#6 基线已含其 9 条；相对 #6 合并后的 539 条，本轮新增 354 条）。

## 逐票测试计数

| 票 | 测试文件 | 条数 | 覆盖重点 |
|---|---|---:|---|
| #6 | [test_r2_baseline.py](../tests/test_r2_baseline.py) | 9 | 无密钥普通/流式问答、四类安全题零检索/零外调、历史叙述不误拦 |
| #7 | [test_plan_contract.py](../tests/test_plan_contract.py)、[test_plan_contract_adapter.py](../tests/test_plan_contract_adapter.py) | 43 + 16 | 跨度、前后置背景、排除、回指；shadow 对齐/默认等价/异常回退 |
| #8 | [test_qualification_contract.py](../tests/test_qualification_contract.py)、[test_qualification_adapter.py](../tests/test_qualification_adapter.py) | 27 + 38 | 谓词/数量/否定/多父级/下架；保守映射、shadow 不改变结果 |
| #9 | [test_model_budget.py](../tests/test_model_budget.py) | 30 | 六分账、去重、停止策略；API 流式 ledger、共享预算、no_receipt、缺钥 refusal |
| #10 | [test_jev_calibration.py](../tests/test_jev_calibration.py)、[test_jev_calibration_e2.py](../tests/test_jev_calibration_e2.py) | 47 + 9 | 三类阈值、三阶段分母、门禁、禁网回放；74 条开发集 converter |
| #11 | [test_subquestion_review.py](../tests/test_subquestion_review.py)、[test_subquestion_review_integration.py](../tests/test_subquestion_review_integration.py) | 59 + 7 | 逐子问隔离与聚合；shadow trace、默认等价、异常回退 |
| #12 | [test_multihop_ablation.py](../tests/test_multihop_ablation.py) | 36 | 两/三跳、撤稿中间段、同预算、降级；key→pid、逐跳覆盖、三臂 runner |
| #13 | [test_source_contract.py](../tests/test_source_contract.py)、[test_source_contract_api.py](../tests/test_source_contract_api.py) | 9 + 4 | 幂等导入、同版本追溯、回滚；管理员 API、jobs 绕过门禁 |
| #14 | [test_architecture_ablation.py](../tests/test_architecture_ablation.py) | 29 | 五类拒绝、四臂输入一致性、回执对账、安全门洞修复、精确 McNemar |

## 必须保留的未验证声明

- 只有 #12 的 25 条 v3 链题三臂实跑（BM25 0/25、SAG2 1/25、SAG2 补查 25/25），graph 臂因缺 Neo4j 为 unverified；它不是完整四臂，也不是新冻结题集。
- #10 是 74 条 E2 开发错题上的 `development_post_hoc` 分析（answer 65 条对齐、validated target 39→55 的候选为事后结果），不是独立留出，也不改默认 0.80。
- #7/#8/#11 是 shadow 接入；#9 未覆盖全部 provider/索引，流式 402/429/timeout 未逐项测；#13 无新语料、真实 Neo4j 回滚或 UI。
- 13:48 的 v3 离线回归（retrieval100 100/100、v3 SAG2 85/100、链题 25/25、安全 5/5、old19 18/19）是接入前记录；15:23 已在 PR #23 最终代码、默认 shadow 开关未设时重跑，通过数/召回/精确率/错答六项与接入前一致，见 [v3-architecture 接入后复跑记录](../benchmarks/results/v3-architecture-20261218-shadow/report.md)。时延仅单次测量。这仍是历史开发集回归，没有重跑 E2 96 题四臂。
- 仓库当前没有 GitHub Actions 工作流；以上均为本地结果，不是远端 CI 通过。

## #14 公开夹具的局限

公开夹具是 12 题合成样例，可用于复算四臂输入一致、评分与检验，但不代表真实盲测；不同 cohort 的独立性仍是调用方可自报，不能以它关闭 #14。
