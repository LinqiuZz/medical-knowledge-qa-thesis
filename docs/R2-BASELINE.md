# R2 基线接手清单（Issue #6）

2026-12-18。起点：`main` / `HEAD` = `1b3ecaa2208dc35997c8973f2932a20336b26de7`（PR #5 已合并）；#15 合并后的 `origin/main` 为 `da9536e`。R2 改动已从工作树整理到 `codex/r2-baseline-20261218` 分支。本清单只覆盖问答、评测与必要依赖；其它历史实验、论文文件和前端/网页改动留在原处。

## 1. 可公开源码与私有材料

| 类别 | 位置 | 处理 |
|---|---|---|
| R2 源码 | `app/`（含 `app/api/`）、`tests/`、`benchmarks/` 的 `e2*` 脚本与合成夹具 | 可提交；`git status` 可核验 |
| 脱敏汇总 | [R2 报告](../benchmarks/results/e2-r2-20261218/report.md)、[audit.json](../benchmarks/results/e2-r2-20261218/audit.json) | 只含计数、哈希和代码；可提交，不改写原结果 |
| 私有复现材料 | `runtime/`、`config.local.ps1`、`.env`、数据库、封存题面/金标、原始模型日志 | **不提交**；只留本机，按本机权限保护 |
| 非 R2 必需的并发改动 | `docs/thesis.*`、`frontend/`、`app/web/`、其它历史跑分 | 留在工作树，不混入最小复现清单 |

`git status --short` 的完整文件清单为准（本轮接手时约 115 项，加入架构升级文件后为 233 项）。不要把 `runtime/` 下的 `e2-r2-1218/implementation.zip`、`e2-blind-1217/private/` 或任何 `sealed/` 目录加入提交。所需 Python 依赖见 [requirements.txt](../requirements.txt)；测试使用 Python 3.12，本机 .venv 即可，不需要云端密钥、Neo4j 或正式数据库。

## 2. 独立安装与验证命令

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ECG_SEED_PROFILE = 'core'
.\.venv\Scripts\python.exe -m pytest -q tests/test_r2_baseline.py tests/test_local_safety.py tests/test_e2_planning.py tests/test_e2_local_properties.py
```

`tests/test_r2_baseline.py` 使用临时 SQLite 和 `create_app()`，在删除全部云密钥的环境下跑通普通 `/api/qa` 与流式 `/api/qa/stream` 的合成样例；并覆盖当前求助、个人用药、混合问题在 `screen` 节点立即返回（检索节点、模型调用、claims、citations 均为零），以及历史叙述和一般教学问题不被误拦。

## 3. 安全前置与接口约定

- 普通与流式入口共用 `workflow`：`screen → plan → prepare → retrieve → retry → collect → assemble`。命中 `urgent` 或 `clinical` 时只记录 `screen` 节点，返回空 claims / citations。
- 安全判断在附件检索、图查询、JEV 规划与模型请求之前；不得在 `screen` 之前做任何需要网络的准备。
- 后续模块的边界写入 [架构升级实施稿](ARCHITECTURE-UPGRADE-IMPLEMENTATION-20261217.md)：问题计划、证据资格、预算/追踪等接口默认关闭或只做影子，不改变安全分流。
- 任何缺材料的复核须显式标为“未验证”，不得用本地值代替远端 CI。

## 4. 受控环境复核记录

下列数字来自 2026-12-18 的 [R2 报告](../benchmarks/results/e2-r2-20261218/report.md)。本基线在干净 worktree 中重跑 `python -m pytest -q`：539 passed / 22 skipped（在 R2 的 530 条上加 test_r2_baseline.py 的 9 条），未访问网络或正式数据库；六项历史开发集数字沿用 R2 报告。这是历史开发集回归，不是新的独立盲测；E2 的 96 题四臂仍未重跑。

| 项目 | 结果 | 来源 |
|---|---:|---|
| retrieval100 | 100/100 | R2 报告“成本与验证” |
| independent_v3 SAG2 | 85/100 | 同上 |
| chain 链题 | 25/25 | 同上 |
| safety 安全 | 5/5 | 同上 |
| old19 N05 | 保持 `clinical`（18/19） | 同上 |
| independent_v3 BM25 | 60/100 | 同上 |
| 全量测试（本基线） | 539 passed / 22 skipped | 干净 worktree 重跑；R2 报告原为 530，新增 9 条 R2 冒烟测试 |

本地 R2 的严格通过为 22/96、安全分流 4/4、严格错引 6/96，仅覆盖教学样例，属于开发集；不能外推为全样本收益，也不能称为新盲测。

## 5. 提交前检查

- 只提交 `app/`、`tests/`、`benchmarks/` 的 R2 源码及脱敏报告；检查 `runtime/`、`config.local.ps1`、数据库、`private/`、`sealed/`、金标和原始模型日志不进提交。
- 运行 `python -m pytest -q` 并保存脱敏测试日志（不含题面/答案）；把未执行的回归显式标“未验证”。
- 保留 `main` 原提交与现有冻结结果，不覆盖既有报告、题集或评分器版本。

## 6. 独立检出验证（2026-12-18）

- 从 `origin/main`（`da9536e`）创建干净 `git worktree`，只恢复 R2 阶段源码、测试与公开材料，不复制 `runtime/`。
- `.venv\Scripts\python.exe -m pytest -q` 结果为 **539 passed / 22 skipped**（81.05 s）。
- 22 项 skipped 是缺少 Neo4j、onnx 等可选依赖的既有跳过项，不计为通过；未设置云端密钥，也没有远端 CI 通过记录。
