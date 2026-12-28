# 链式关系与步数解析复验

2026-12-19，PR #53 提交 `bb30035a7dee490751accb9e1772051d0b071f6a`。该提交在 `2ebfc287` 的关系跨度回归之后加入千分位和全角小数步数解析修复。

Windows、Python 3.12.7、隔离干净检出、临时 SQLite。关闭 Neo4j 和外部模型调用。

| 核验 | 命令 | 结果 |
|---|---|---|
| 解析、链式问答和多跳评测 | `python -m pytest -q --tb=short tests/test_chain_plan_parsing.py tests/test_chain_v2.py tests/test_multihop_ablation.py` | 149 通过、2 跳过、0 失败 |
| 全量 | `python -m pytest -q -rs --tb=short` | 1,022 通过、25 跳过、0 失败，109.64 秒 |
| 远端 | [GitHub Actions 50460215314](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/runs/50460215314) | 当前实现提交的 CI 成功 |

专项跳过 2 项缺私有冻结 v3 题集或本机知识库。全量还跳过 21 项需要独立 Neo4j、1 项缺 ONNX、1 项缺本机 E2.1-R2 产物。该次测试未重跑[原审计](report.md)使用的本机输入。
