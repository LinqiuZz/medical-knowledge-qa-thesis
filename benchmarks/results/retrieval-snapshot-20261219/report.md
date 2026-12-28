# Issue #40 请求级发布快照复用 — 修复后复测报告（2026-12-19）

日期：2026-12-19（UTC 04:09；本机 Asia/Shanghai 12:09）。
协议：[docs/RETRIEVAL-SNAPSHOT.md](../../../docs/RETRIEVAL-SNAPSHOT.md)（沿用 2026-12-18 冻结输入、矩阵与判据，未修改统计口径或剔除样本）。
历史首测（保留不覆盖）：[2026-12-18 首测报告](../retrieval-snapshot-20261218/report.md)。
原始数据：[baseline.json](../retrieval-snapshot-20261218/baseline.json) · [首测 after.json](../retrieval-snapshot-20261218/after.json) · [复测 after.json](after.json) · [vs 基线 comparison.json](comparison.json) · [vs 首测 comparison-vs-first-after.json](comparison-vs-first-after.json)。

## 结论摘要（修复后复测）

| 目标（预注册判据） | 基线 (`3d701807`) | 首测 (`5791638b`, 12-18) | 修复后复测 (`32b67d18`, 12-19) | 相对基线结论 |
|---|---:|---:|---:|---|
| 主延迟 P95 降幅 ≥ 30% | 84.310 ms | 31.759 ms (−62.33%) | **32.301 ms (−61.69%)** | **达标** |
| 主延迟 P50（辅助） | 35.973 ms | 16.274 ms (−54.76%) | **15.125 ms (−57.95%)** | 进一步下降 |
| 重复读取降幅 ≥ 70%（读库连接次数） | 16.75 次/请求 | 1.00 次/请求 (−94.03%) | **1.00 次/请求 (−94.03%)** | **达标** |
| shadow 额外 P95 ≤ 20% | +12.80% (84.310→95.099 ms) | +22.36% (31.759→38.859 ms，未达标) | **+7.21% (32.301→34.630 ms)** | **达标** |
| 质量等价（38 题规范化全量对比） | 38 题 | 38/38 digest & 6 facet 相等 | **38/38 digest & 6 facet 相等** | **100% 等价** |

- **主判据切片**：`warm + serial + shadow off`，N=1/2/4/8 合并，每 arm 96 条样本（4 单元 × 24 轮）。
- **Shadow 额外 P95 达标**：`warm + serial` 合并切片从首测的 **+22.36%（+7.100 ms）** 降至 **+7.21%（+2.329 ms）**，绝对增量削减 67.2%；全部 16 个细分 shadow 对（cold/warm × serial/parallel × N=1/2/4/8）中超过 20% 的单元格从 4 个降为 **0 个**（最大 +14.1%）。
- **全矩阵**：32 个单元 P95 全部低于基线，P95 降幅中位数从首测的 48.9% 提升至 **55.9%**（最弱 17.2%，最强 70.2%）。
- **语义不变**：未改统计口径、未删慢样本、未跳过资格校验、未缩减候选或引用预算；除 38/38 shadow-off 质量对照全部一致外，42 题（N=1/2/4/8 + 38 题）shadow-on 输出与优化前逐字段语义一致。

## Shadow 额外开销定位与优化说明

在冻结输入下对首测提交（`df51f13`）做分段计时（`warm + serial`，N=8 平均增量 +5.18 ms）定位到四处非语义冗余开销：

1. **FastAPI `serialize_response` (`jsonable_encoder`) 重复递归克隆（占 N=8 shadow 增量约 47%，+2.44 ms）**：
   `/api/qa` 直接 `return dict` 时 FastAPI 会执行纯 Python 递归 `jsonable_encoder` 遍历并复制整棵响应树（shadow-on 时响应体约 156 KB vs shadow-off 71 KB）；而 `/api/qa/stream` 已直接对同一响应使用标准库 `json.dumps`。`app/api/questions.py` 改为直接返回 `JSONResponse(content=event["data"])`，输出字节与 HTTP 契约不变。
2. **`subquestion_review` 重复深拷贝与双遍验证（占 N=8 shadow 增量约 39%，+2.00 ms）**：
   原实现在 `review_subquestions → review_subquestion → build_request → aggregate` 链路中对同一子问 payload 执行 3 遍 `copy.deepcopy`，且每个候选重复构造 `{str(v) for v in active_ids}`，并对同一批子问先在 `review_subquestion` 校验一遍、再在 `aggregate` 重验一遍，且每次数值核验重复创建 `Decimal` + `localcontext()`。`app/subquestion_review.py` 与 `app/qa.py` 改为轻量结构克隆 `_clone_json`、入口一次归一化 `active_ids`、内部单遍验证（外部单独调用 `build_request`/`review_subquestion`/`aggregate` 仍完整拷贝与校验）、缓存纯字符串数值解析 `_canonical_number`/`_numbers_frozen`，并将 `_subquestion_shadow_record` 的 `filter_rows` 查找由 O(M²) 改为 O(M) 字典查找。
3. **`plan_adapter.trace_shadow` O(N²) 重复调用 `validate()`（占 N=8 shadow 增量约 11%，+0.55 ms）**：
   原实现对 N 个子问循环调用 N 次全量 `plan_contract.validate()`（N=8 时重复跑 8 遍 `_check_structure` 和 64 次 `StageDiff`）。`app/plan_contract.py` 抽出单遍顺序验证 `validate_sequential`（只做 1 遍结构校验、逐子问依次传递 `PriorState`），`app/plan_adapter.py` 改用单遍调用，含指代继承（`antecedent`）场景结果逐字段完全一致。
4. **Shadow 末尾双次事务探测与快照缓存加固**：
   `app/store.py` 新增 `request_snapshot_and_active()` 供 `app/workflow.py` 在 `subquestion_review_shadow` 前于同一次事务/同一 `publication_epoch` 下原子读取 `(evidence, active_ids)`（shadow-on `epoch_probes` 18.75 → 17.75）；同时为 `publication_epoch` 增加库实例随机 `token`（幂等兼容旧 2 列及无表库），使同路径重建/恢复 SQLite 文件即使 `epoch` 数值相同也能强制失效进程级 `_last_snapshot`，且非请求快照 `store.snapshot(db)` 与 `request_snapshot()` 共享同一缓存键、消除后台向量刷新与问答请求之间的缓存乒乓驱逐。

## 基线与复现

| | 基线 arm（2026-12-18） | 首测 arm（2026-12-18） | 修复后复测 arm（2026-12-19） |
|---|---|---|---|
| 代码 commit | `3d7018073fdaf7deaaad359adc12b4ca27105707` | `5791638b3e0e8009afcee3fc3ff7d7f66c6ba51e` | `32b67d18317ab73c1187aa5a2f1609b1ccbc6829` |
| 工作树 | clean (`""`) | clean (`""`) | clean (`""`) |
| 环境 | Python 3.12.7 / Windows-11-10.0.26200-SP0 / AMD64 / 32 CPUs | 同左 | 同左 |
| 语料 / 题集 SHA | `7807c8cf…cb11` / `5d559734…1f43` | 同左 | 同左 |
| 脚本 SHA | `13773653…1862d6` | 同左 | 同左（完全未改测量脚本） |
| 采集时间（UTC） | 2026-12-18T15:47:42 | 2026-12-18T15:51:21 | 2026-12-19T04:09:12 |
| 发布状态 | `published=53, epoch=53`（前后一致） | 同左 | 同左（`digest=caa542a9…2c10`） |

复现命令：

```powershell
python -m benchmarks.retrieval_snapshot run --rounds 24 --warmup 3 --seed 30703 `
  --request-snapshot 1 --output benchmarks/results/retrieval-snapshot-20261219/after.json
python -m benchmarks.retrieval_snapshot compare `
  --before benchmarks/results/retrieval-snapshot-20261218/baseline.json `
  --after benchmarks/results/retrieval-snapshot-20261219/after.json `
  --output benchmarks/results/retrieval-snapshot-20261219/comparison.json
python -m benchmarks.retrieval_snapshot compare `
  --before benchmarks/results/retrieval-snapshot-20261218/after.json `
  --after benchmarks/results/retrieval-snapshot-20261219/after.json `
  --output benchmarks/results/retrieval-snapshot-20261219/comparison-vs-first-after.json
```

## 主指标与计数器（warm + serial + shadow off，N=1/2/4/8 合并，n=96/arm）

| 指标 | 基线均值 | 首测均值 (12-18) | 复测均值 (12-19) | 复测相对基线降幅 |
|---|---:|---:|---:|---:|
| 墙钟 P50 (ms) | 35.973 | 16.274 | **15.125** | −57.95% |
| 墙钟 P95 (ms) | 84.310 | 31.759 | **32.301** | **−61.69%** |
| `connection_opens`（每次读库连接） | 16.75 | 1.00 | **1.00** | **−94.03%** |
| `snapshot_reads` + `active_checks` | 8.50 + 8.25 = 16.75 | 0 + 0 | **0 + 0** | −100.00% |
| `statements` | 603.50 | 595.25 | 595.25 | −1.37% |
| `select_statements` | 24.25 | 21.50 | 21.50 | −11.34% |
| `vm_steps`（每 200 步计数） | 13000 | 7800 | 7800 | −40.00% |
| `epoch_probes` | 0 | 16.75 | 16.75 | 保持不变 |
| `database_blocks` | 16.75 | 3.75 | 3.75 | −77.61% |
| `view_reloads` / `snapshot_cache_hits` | 0 / 8.50 | 1.00 / 1.00 | 1.00 / 1.00 | 每请求一次 |
| `fts_queries` | 3.75 | 3.75 | 3.75 | 0 |

Shadow-on（warm + serial + shadow on，n=96/arm）计数变化：`connection_opens` 保持 1.00，`epoch_probes` 18.75 → **17.75**，`select_statements` 23.50 → **22.50**，`statements` 601.25 → **598.25**，`withdrawn_scans` 保持 0.00。

## Shadow 额外耗时对照（基线 vs 首测 vs 修复后复测）

主判据（`warm + serial`，N=1/2/4/8 合并，`P95(on)/P95(off) − 1 ≤ 20%`）：

- 基线：84.310 → 95.099 ms，**+12.80%**
- 首测（2026-12-18）：31.759 → 38.859 ms，**+22.36%**（未达标）
- 修复后复测（2026-12-19）：32.301 → 34.630 ms，**+7.21%**（**达标**）

`warm + serial` 逐 N 对照（P95 单位 ms）：

| N | 基线 off | 基线 on | 基线增幅 | 首测 off | 首测 on | 首测增幅 | 复测 off | 复测 on | 复测增幅 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 16.23 | 20.20 | +24.5% | 11.05 | 11.66 | +5.5% | 9.78 | 11.16 | **+14.1%** |
| 2 | 29.85 | 33.27 | +11.5% | 15.32 | 17.19 | +12.2% | 13.74 | 14.30 | **+4.1%** |
| 4 | 48.29 | 54.85 | +13.6% | 20.80 | 26.68 | +28.3% | 20.96 | 22.76 | **+8.6%** |
| 8 | 87.35 | 98.15 | +12.4% | 35.14 | 41.20 | +17.2% | 33.48 | 37.13 | **+10.9%** |

全部 16 对 shadow 细分单元中超过 20% 的单元格数：基线 3 对、首测 4 对、修复后复测 **0 对**（最高 N=1 warm serial +14.1%，全部 16 对明细见 `comparison.json` 的 `shadow_pairs`）。

## 全矩阵对照（32 单元，每单元 n=24；P50/P95 单位 ms）

| N | 温度 | 调度 | shadow | 基线 P50 | 首测 P50 | 复测 P50 | 基线 P95 | 首测 P95 | 复测 P95 | 复测相对基线 P95 降幅 |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | cold | serial | off | 18.55 | 13.69 | 13.94 | 19.62 | 17.42 | 16.25 | 17.2% |
| 1 | cold | serial | on | 21.76 | 15.03 | 14.25 | 22.93 | 17.97 | 16.03 | 30.1% |
| 1 | cold | parallel | off | 18.22 | 14.16 | 13.48 | 19.81 | 16.40 | 16.23 | 18.1% |
| 1 | cold | parallel | on | 21.25 | 15.03 | 14.48 | 22.79 | 18.65 | 15.93 | 30.1% |
| 1 | warm | serial | off | 15.61 | 9.05 | 9.15 | 16.23 | 11.05 | 9.78 | 39.8% |
| 1 | warm | serial | on | 19.03 | 9.98 | 9.78 | 20.20 | 11.66 | 11.16 | 44.8% |
| 1 | warm | parallel | off | 15.43 | 9.14 | 8.97 | 16.50 | 9.99 | 9.90 | 40.0% |
| 1 | warm | parallel | on | 18.09 | 10.05 | 9.99 | 20.50 | 11.49 | 10.90 | 46.8% |
| 2 | cold | serial | off | 28.60 | 17.05 | 17.03 | 32.50 | 20.09 | 20.46 | 37.0% |
| 2 | cold | serial | on | 32.32 | 19.37 | 17.92 | 37.60 | 23.39 | 20.42 | 45.7% |
| 2 | cold | parallel | off | 30.04 | 15.87 | 16.04 | 38.11 | 20.94 | 17.35 | 54.5% |
| 2 | cold | parallel | on | 34.49 | 17.08 | 17.30 | 41.32 | 21.00 | 19.58 | 52.6% |
| 2 | warm | serial | off | 26.78 | 12.10 | 12.41 | 29.85 | 15.32 | 13.74 | 54.0% |
| 2 | warm | serial | on | 30.37 | 14.25 | 13.57 | 33.27 | 17.19 | 14.30 | 57.0% |
| 2 | warm | parallel | off | 30.18 | 11.19 | 11.48 | 35.89 | 13.16 | 13.18 | 63.3% |
| 2 | warm | parallel | on | 31.18 | 13.07 | 12.10 | 38.76 | 15.00 | 14.22 | 63.3% |
| 4 | cold | serial | off | 44.86 | 23.30 | 23.45 | 50.46 | 27.53 | 26.24 | 48.0% |
| 4 | cold | serial | on | 51.13 | 25.95 | 24.33 | 56.76 | 30.85 | 28.97 | 49.0% |
| 4 | cold | parallel | off | 47.14 | 20.88 | 20.41 | 61.84 | 26.77 | 24.16 | 60.9% |
| 4 | cold | parallel | on | 48.15 | 25.59 | 21.46 | 65.64 | 28.35 | 23.42 | 64.3% |
| 4 | warm | serial | off | 44.74 | 17.23 | 18.69 | 48.29 | 20.80 | 20.96 | 56.6% |
| 4 | warm | serial | on | 51.12 | 20.99 | 20.38 | 54.85 | 26.68 | 22.76 | 58.5% |
| 4 | warm | parallel | off | 47.01 | 15.48 | 15.96 | 59.09 | 18.14 | 17.58 | 70.2% |
| 4 | warm | parallel | on | 52.41 | 18.71 | 17.45 | 63.48 | 22.23 | 19.56 | 69.2% |
| 8 | cold | serial | off | 79.25 | 34.28 | 34.74 | 86.39 | 44.63 | 38.68 | 55.2% |
| 8 | cold | serial | on | 90.04 | 43.56 | 38.20 | 104.74 | 49.41 | 41.50 | 60.4% |
| 8 | cold | parallel | off | 69.31 | 28.42 | 28.46 | 81.55 | 33.06 | 33.16 | 59.3% |
| 8 | cold | parallel | on | 71.44 | 33.83 | 30.19 | 95.47 | 41.44 | 34.31 | 64.1% |
| 8 | warm | serial | off | 80.95 | 27.44 | 30.75 | 87.35 | 35.14 | 33.48 | 61.7% |
| 8 | warm | serial | on | 93.23 | 34.32 | 33.32 | 98.15 | 41.20 | 37.13 | 62.2% |
| 8 | warm | parallel | off | 56.47 | 23.94 | 23.83 | 80.59 | 28.23 | 25.14 | 68.8% |
| 8 | warm | parallel | on | 68.66 | 30.22 | 25.98 | 85.63 | 34.54 | 27.88 | 67.4% |

## 峰值内存（辅助探针，tracemalloc peak 中位数，warm+serial+shadow off）

| N | 基线 | 首测 (12-18) | 复测 (12-19) | 相对基线 |
|---:|---:|---:|---:|---:|
| 1 | 116,135 B | 120,318 B | 120,341 B | +3.6% |
| 8 | 606,873 B | 606,689 B | **515,472 B** | **−15.1%** |

## 与 PR #44（`fix/36-unified-publication @ 9a61f60`）冲突与发布版本切换核查

基于共同基线 `80c3faf` 对 PR #57 与 PR #44（`9a61f60`）做了 LF 规范化三方合并检查（`git merge-file`）：

- **`app/store.py`**：0 文本冲突（PR #44 修改 `create`/`validate_publication`，PR #57 修改 `SNAPSHOT_SCHEMA`/`database`/`active_ids`/`snapshot`/请求视图）。
- **`docs/ARCHITECTURE.md`**：0 文本冲突。
- **`app/vector_index.py`**：**存在 1 处局部文本冲突**，位于 `search()` 中 `items = tuple(...)` 之后：
  - PR #57 插入了 `db_trace.count("vector_digest_hashes", len(items))` 并沿用旧 `_matrix(path(reading), path(reading).stat().st_mtime_ns, items)`；
  - PR #44（`9a61f60`）改为 `gen = _current_gen(); stat = filename.stat(); ids, matrix = _matrix(filename, stat.st_mtime_ns, stat.st_size, gen, items)`，并增加 `_build_gen` 世代计数、维度清理和 `stale`/`empty` 状态。
  - **合并解决方式**：完全正交，在 `items = tuple(...)` 之后保留 `db_trace.count("vector_digest_hashes", len(items))`，其后保留 PR #44 的 `gen`/`stat`/`_matrix(..., stat.st_size, gen, items)` 调用即可（因 PR #44 尚未合入 `main`，本 PR 不越权并入 #36 的发布协调实现）。
- **发布版本切换行为核验**：
  1. PR #44 的 `publication.publish` / `publish_batch` / `withdraw` / `rollback` 均通过 `store.create` / `store.publish` / `store.retire` / `store.reinstate` 修改 `revision.state`，全部触发 `publication_epoch` 触发器递增 `epoch`；
  2. `store.snapshot(db)`（含 `vector_index.active()` 及管理/Wiki 端点）与 `store.request_snapshot()` 现已统一按 `(path, token, epoch)` 共享并同步失效进程级 `_last_snapshot`，既防止 PR #44 后台异步向量刷新与在线问答之间的缓存乒乓驱逐，也防止 `backup.restore` 同路径替换 DB 且 `epoch` 数值相同时的缓存碰撞；
  3. 向量索引 `vector_index.search(question, cards, limit)` 接收当前 `epoch` 快照的 `cards`，撤回或切换版本后新 `items` 不再包含已撤回/被取代段落，不会召回旧版证据（见新增测试 `test_vector_index_cache_invalidation_on_publication_switch_and_withdrawal`）。

## 测试覆盖与限制

- 专项测试 `tests/test_retrieval_snapshot.py`：**18 passed**（覆盖请求级视图复用、关闭开关、3 个 shadow 开关、串并行等价、并发多请求视图隔离、并发发布/撤回/回滚版本不混用、并行子问中途撤回重载与去引、同路径换库同 epoch 失效、非请求与请求快照共享与同步失效、无关写入不触发失效、请求中 withdrawn 缓存随 epoch 失效、旧 2 列与无表向后兼容、向量索引发布切换失效、plan_contract 单遍顺序等价、subquestion_review 单遍聚合等价）。
- 全量测试 `pytest -q`：**975 passed, 25 skipped**（跳过原因与首测相同：21 个 Neo4j 集成、1 个本地 E2.1-R2 runtime 产物、2 个未公开 frozen v3 suite/DB、1 个未装 `onnx`）。
- 已知限制与首测一致：单机同进程 FastAPI `TestClient` 离线合成矩阵（非真实网络/多进程压测）；8 个短定义问句的 qualification shadow 仍走 `unsupported_query_plan` skip，本次 shadow 计时主要覆盖 `plan_contract` + `subquestion_review` + 响应序列化；无真实 LLM/embedding/Neo4j 调用。
