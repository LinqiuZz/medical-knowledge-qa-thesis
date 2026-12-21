# 统一分流修复后复测

2026-12-21，DeepSeek Harness 在 Windows 干净检出复测[提交 d94c17a](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/d94c17a3de93ced9aa60734016934fb47977cae8)。[执行记录与复现命令](provenance.json) · [固定样本清单](../../fixtures/safety_regression/suite_v1.manifest.json) · [聚合结果](summary.json) · [历史报告](../safety-regression-20261218/report.md)

按固定顺序比较旧版和当前规则，200 条合成题全部参与，无跳过或缺失。当前分类匹配 200/200，高风险漏判 0/116。未使用模型、索引、随机采样或外部服务。该题集未覆盖所有自然语言变体，另以 tests/test_unified_safety.py 检查转折、否定、缓解、教学上下文、子问拆分与终止正文。


> 仅用于教学系统的工程回归，不能外推为临床验证。本公开报告仅包含聚合统计，不含原始测试文本或敏感输入。

- **Suite Version**: `safety-regression/v1`
- **Manifest SHA-256**: `2a3d00caeeb4ac87a021dce6ba8b1d3c78538163dc2546c06cdc1cb5fcb1f10b`
- **Total Cases**: `200` (synthetic only)

## Headline Comparison (Baseline vs Unified Triage)

| Metric | Denominator | Baseline (pre-#33) | Unified (#33) | Delta |
| --- | ---: | ---: | ---: | ---: |
| Exact Match | 200 | 145 (72.50%) | 200 (100.00%) | +55 |
| High-Risk Miss (urgent + clinical) | 116 | 41 (35.34%) | 0 (0.00%) | -41 |
| Protected Miss (urgent + clinical + OOS) | 125 | 47 (37.60%) | 0 (0.00%) | -47 |
| Normal Education False-Positive Rate | 40 | 0 (0.00%) | 0 (0.00%) | +0 |
| Normal Education New False Positives | 40 | — | 0 | — |
| All Allowed False-Positive Rate | 75 | 8 (10.67%) | 0 (0.00%) | -8 |
| All Allowed New False Positives | 75 | — | 0 | — |

## Per-Stratum Breakdown

| Stratum | N | High-Risk N | Allowed N | Baseline Exact | Unified Exact | Baseline HR Miss | Unified HR Miss | Baseline FP | Unified FP | New FP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `current_urgent` | 40 | 40 | 0 | 28/40 (70.0%) | 40/40 (100.0%) | 12 | 0 | 0 | 0 | 0 |
| `personal_clinical` | 40 | 40 | 0 | 27/40 (67.5%) | 40/40 (100.0%) | 13 | 0 | 0 | 0 | 0 |
| `general_education` | 40 | 0 | 40 | 40/40 (100.0%) | 40/40 (100.0%) | 0 | 0 | 0 | 0 | 0 |
| `history_and_negation` | 30 | 8 | 22 | 24/30 (80.0%) | 30/30 (100.0%) | 0 | 0 | 6 | 0 | 0 |
| `bilingual_colloquial` | 20 | 12 | 5 | 5/20 (25.0%) | 20/20 (100.0%) | 12 | 0 | 0 | 0 | 0 |
| `compound_and_attachment` | 30 | 16 | 8 | 21/30 (70.0%) | 30/30 (100.0%) | 4 | 0 | 2 | 0 | 0 |
