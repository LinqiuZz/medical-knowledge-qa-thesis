# 显式来源与动作频次修复后复测

2026-12-19，Codex 在 Windows 干净检出上运行[代码 d59aaf4](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/d59aaf4530366b68f374ac541791b83bbeba06ed)。[复现清单](manifest.json)记录两套题目、语料摘要、UTC 时间和依赖版本。语料和 SQLite 建表逻辑均随该提交固定。使用 full 种子、临时 SQLite 和进程内 TestClient，未调用模型，无随机抽样。复跑时设置 DSH_EXECUTOR 并在干净检出执行清单中的命令，可加 --output 指向仓库外文件。

| 已知题回放 | 子问数 | 可答已答 | 缺证误答 | 未评分缺口 |
|---|---:|---:|---:|---:|
| [holdout](holdout.json) | 23/23 | 15/15 | 0/8 | 0 |
| [frozen](frozen.json) | 12/12 | 7/7 | 0/5 | 0 |

两套均无跳过。HG4 已用于排查，复测只说明已知题上的行为。复核器关闭，不据此估算 DSH 增益。[历史记录](../dsh-holdout/report.md)未覆盖，历史执行环境缺失项无法追补。
