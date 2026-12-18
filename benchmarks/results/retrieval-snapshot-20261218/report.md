# Issue #40 请求级发布快照复用 — 测量报告

日期：2026-12-18（UTC 15:47 与 15:51 两次采集；本机 Asia/Shanghai 23:47 / 23:51）。
协议：[docs/RETRIEVAL-SNAPSHOT.md](../../../docs/RETRIEVAL-SNAPSHOT.md)（测量前冻结，阈值与公式未改）。
原始数据：[baseline.json](baseline.json) · [after.json](after.json) · [comparison.json](comparison.json)。

## 结论摘要

| 目标 | 基线 | 优化后 | 结果 |
|---|---:|---:|---|
| 主延迟 P95 降幅 ≥ 30% | 84.310 ms | 31.759 ms | **−62.33%，达标** |
| 重复读取降幅 ≥ 70%（读库连接次数） | 16.75 次/请求 | 1.00 次/请求 | **−94.03%，达标** |
| shadow 额外耗时 ≤ 20% | +12.80% | +22.36% | **未达标** |

- 主判据切片：warm + serial + shadow off，N=1/2/4/8 合并；每 arm 96 条样本（4 个单元 × 24 轮）。
- 32 个矩阵单元（cold/warm × 1/2/4/8 子问 × serial/parallel × shadow off/on）的 P95 全部低于各自 before。
  32 个单元的 P95 降幅中位数为 48.9%（最弱 N=1 cold serial off：11.2%）。
- 质量等价：38/38 对照问题规范化后 digest 相等，status / plan / candidate_ownership / answers /
  citations / usage 六个 facet 均相等。
- 如实报告失败项：shadow 额外耗时没有达到 ≤20%。#40 已消除 shadow 观察器的重复读库，但
  `subquestion_review_shadow` 与 plan_contract 的 CPU 成本仍在；主路径变快后其占比相对上升。
  见下文“shadow 额外耗时”和“限制”。

## 基线与复现

| | 基线 arm | 优化后 arm |
|---|---|---|
| 代码 commit | `3d7018073fdaf7deaaad359adc12b4ca27105707`（在 `e6feef0` 上仅加 benchmark 的 id-key 归一化修复；`e6feef0` = 优化前代码 + 计量 + 协议） | `5791638b3e0e8009afcee3fc3ff7d7f66c6ba51e` |
| 工作树 | clean（manifest `git_status_porcelain=""`） | clean |
| 环境 | Python 3.12.7 / Windows-11-10.0.26200-SP0 / AMD64 / 32 logical CPUs | 同左 |
| 依赖 | fastapi 0.138.0 · langgraph 1.2.10 · pydantic 2.13.4 · httpx 0.28.1 · numpy 2.4.4 · pytest 9.2.0 · starlette 1.10.0 | 同左 |
| 模型 | 无模型/无网络：decision=local, generator=extract, semantic=false, rerank=false, reviewer=none | 同左 |
| 语料/索引 | `ECG_SEED_PROFILE=full`，临时 SQLite，53 条 published；语料树 sha256 `7807c8cf…cb11`；对照题集 sha256 `5d559734…1f43` | 同左 |
| 采集时间（UTC） | 2026-12-18T15:47:42 | 2026-12-18T15:51:21 |
| 执行者 | 本机同一个离线 benchmark 进程（FastAPI TestClient） | 同左 |

命令：

```powershell
python -m benchmarks.retrieval_snapshot run --rounds 24 --warmup 3 --seed 30703 \
  --request-snapshot <0=baseline,1=after> --output benchmarks/results/retrieval-snapshot-20261218/<arm>.json
python -m benchmarks.retrieval_snapshot compare --before .../baseline.json \
  --after .../after.json --output .../comparison.json
```

- `script_sha256` 两 arm 相同（`13773653…1862d6`）；`rounds=24`、`warmup_requests=3`、`seed=30703`、
  `corpus_sha256`、`cases_sha256` 相同，`compare_runs` 对这些字段做了断言。
- 两个提交的 manifest `protocol_sha256` 不同（基线 `972ae92d…`，优化后 `bb81ef9c…`）：同一提交内容在两个
  worktree 检出时 .md 的 CRLF/LF 不同（基线 worktree 检出 158 个 CRLF），`git diff e6feef0..5791638 --
  docs/RETRIEVAL-SNAPSHOT.md` 为空。原始字节哈希差异不影响协议内容；最终脚本与语料哈希一致。
  结果提交在 §6 补齐测量记录后，当前文件字节哈希又与 manifest 不同：manifest 记录的是预注册 §1–§5 时点。
- 该基线数据在优化代码已存在后采集，但使用的是 `e6feef0` 的优化前代码（独立的 detached worktree），
  session 早期先在 `80c3faf` 上做了探索性计时，再冻结协议；正式 baseline 是上表 commit。
- 首轮 after 里 `withdrawn_scans` 在 qualification shadow 被跳过的问句上仍被为 `request_withdrawn_ids()`
  提前求值，shadow P95 为 +22.8%（未达）；之后把 withdrawn 改成只在支持 mapping 时求值（commit
  `5791638`）并重跑 after。上表/全矩阵使用重跑后的最终 after 数据。

## 主指标与计数器（warm + serial + shadow off，N=1/2/4/8 合并，n=96/arm）

| 指标 | before 均值 | after 均值 | 降幅 |
|---|---:|---:|---:|
| 墙钟 P50 (ms) | 35.973 | 16.274 | −54.76% |
| 墙钟 P95 (ms) | 84.310 | 31.759 | **−62.33%** |
| `connection_opens`（每次读库连接） | 16.75 | 1.00 | **−94.03%** |
| `snapshot_reads` + `active_checks`（旧全量快照读取） | 8.50 + 8.25 = 16.75 | 0 + 0 | −100% |
| `snapshot_reads` | 8.50 | 0.00 | −100% |
| `active_checks` | 8.25 | 0.00 | −100% |
| `statements` | 603.50 | 595.25 | −1.37% |
| `select_statements` | 24.25 | 21.50 | −11.34% |
| `vm_steps`（每 200 步一次计数） | 13000 | 7800 | −40.0% |
| `epoch_probes`（新增的失效探测） | 0 | 16.75 | 新增成本 |
| `database_blocks` | 16.75 | 3.75 | −77.61% |
| `snapshot_loads` / `snapshot_cache_hits` | 0.00 / 8.50 | 0.00 / 1.00 | — |
| `view_reloads` | 0 | 1.00 | 每请求一次视图初始化 |
| `fts_queries` | 3.75 | 3.75 | 0 |
| `alias_index_builds` | 0.00 | 0.00 | 0 |
| `vector_digest_hashes` | 0 | 0 | 未走向量路径 |

计数定义见协议 §3.3。`connection_opens` 是主判据（每请求读库连接次数）；`snapshot_reads+active_checks`
是辅助的“旧全量快照/active_ids 校验”口径。after 的 `epoch_probes`=16.75 是为保证版本一致付的探测
成本，远小于省掉的开连接+投影成本。`database_blocks` 仍会被 `with store.database() as db` 的块入口
计数，不能当作读库次数。

## 全矩阵（每单元 24 条样本；P50/P95 为 ms）

| N | 温度 | 调度 | shadow | before P50 | after P50 | before P95 | after P95 | P95 降幅 |
|---|---|---|---|---:|---:|---:|---:|---:|
| 1 | cold | parallel | off | 18.22 | 14.16 | 19.81 | 16.40 | 17.2% |
| 1 | cold | parallel | on | 21.25 | 15.03 | 22.79 | 18.65 | 18.1% |
| 1 | cold | serial | off | 18.55 | 13.69 | 19.62 | 17.42 | 11.2% |
| 1 | cold | serial | on | 21.76 | 15.03 | 22.93 | 17.97 | 21.6% |
| 1 | warm | parallel | off | 15.43 | 9.14 | 16.50 | 9.99 | 39.4% |
| 1 | warm | parallel | on | 18.09 | 10.05 | 20.50 | 11.49 | 43.9% |
| 1 | warm | serial | off | 15.61 | 9.05 | 16.23 | 11.05 | 31.9% |
| 1 | warm | serial | on | 19.03 | 9.98 | 20.20 | 11.66 | 42.3% |
| 2 | cold | parallel | off | 30.04 | 15.87 | 38.11 | 20.94 | 45.1% |
| 2 | cold | parallel | on | 34.49 | 17.08 | 41.32 | 21.00 | 49.2% |
| 2 | cold | serial | off | 28.60 | 17.05 | 32.50 | 20.09 | 38.2% |
| 2 | cold | serial | on | 32.32 | 19.37 | 37.60 | 23.39 | 37.8% |
| 2 | warm | parallel | off | 30.18 | 11.19 | 35.89 | 13.16 | 63.3% |
| 2 | warm | parallel | on | 31.18 | 13.07 | 38.76 | 15.00 | 61.3% |
| 2 | warm | serial | off | 26.78 | 12.10 | 29.85 | 15.32 | 48.6% |
| 2 | warm | serial | on | 30.37 | 14.25 | 33.27 | 17.19 | 48.3% |
| 4 | cold | parallel | off | 47.14 | 20.88 | 61.84 | 26.77 | 56.7% |
| 4 | cold | parallel | on | 48.15 | 25.59 | 65.64 | 28.35 | 56.8% |
| 4 | cold | serial | off | 44.86 | 23.30 | 50.46 | 27.53 | 45.5% |
| 4 | cold | serial | on | 51.13 | 25.95 | 56.76 | 30.85 | 45.6% |
| 4 | warm | parallel | off | 47.01 | 15.48 | 59.09 | 18.14 | 69.3% |
| 4 | warm | parallel | on | 52.41 | 18.71 | 63.48 | 22.23 | 65.0% |
| 4 | warm | serial | off | 44.74 | 17.23 | 48.29 | 20.80 | 56.9% |
| 4 | warm | serial | on | 51.12 | 20.99 | 54.85 | 26.68 | 51.4% |
| 8 | cold | parallel | off | 69.31 | 28.42 | 81.55 | 33.06 | 59.5% |
| 8 | cold | parallel | on | 71.44 | 33.83 | 95.47 | 41.44 | 56.6% |
| 8 | cold | serial | off | 79.25 | 34.28 | 86.39 | 44.63 | 48.3% |
| 8 | cold | serial | on | 90.04 | 43.56 | 104.74 | 49.41 | 52.8% |
| 8 | warm | parallel | off | 56.47 | 23.94 | 80.59 | 28.23 | 65.0% |
| 8 | warm | parallel | on | 68.66 | 30.22 | 85.63 | 34.54 | 59.7% |
| 8 | warm | serial | off | 80.95 | 27.44 | 87.35 | 35.14 | 59.8% |
| 8 | warm | serial | on | 93.23 | 34.32 | 98.15 | 41.20 | 58.0% |

（该表对应 `comparison.json` 的 `cells`；每格 n=24。完整逐样本 768 条在 `baseline.json`/`after.json`。）

## shadow 额外耗时（未达标）

预先冻结的主判据：warm + serial，N 合并，`P95(on)/P95(off)−1 ≤ 20%`。

- before：off P95 84.310 → on 95.099，**+12.80%**。
- after：off P95 31.759 → on 38.859，**+22.36%，未达 ≤20% 目标**。

warm + serial 逐 N：

| N | before off | before on | before overhead | after off | after on | after overhead |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 16.23 | 20.20 | 24.5% | 11.05 | 11.66 | 5.5% |
| 2 | 29.85 | 33.27 | 11.5% | 15.32 | 17.19 | 12.2% |
| 4 | 48.29 | 54.85 | 13.6% | 20.80 | 26.68 | 28.3% |
| 8 | 87.35 | 98.15 | 12.4% | 35.14 | 41.20 | 17.3% |

全部 16 对（noisy，仅参考）：after >20% 有 4 对（warm serial 4、warm parallel 4/8、cold parallel 8），
before >20% 有 3 对。所有 per-N 对的 before/after 数据见 `comparison.json` 的 `shadow_pairs`。

解释与后续：这次改动让主路径更快（P95 从 84.3 到 31.8 ms），shadow 的绝对增量（约 7.1 ms @P95）没有消失；
shadow 的重复读库已被请求视图消掉（shadow on 的 `connection_opens` 也是 1/请求），剩余主要是
`qa.subquestion_review_shadow` 的 CPU 计算。一次 warm n=4 shadow-on 的 cProfile 显示
`subquestion_review_shadow` 约 4.9 ms，其中 `subquestion_review.review_subquestions` 约 4.3 ms。
该目标是 #40 的“量化并报告”目标，不是本次可以强行改口径的通过项：**保留未达标结论**。

## 质量等价性（38/38）

- 题集：`benchmarks/compound-v2.json` + `benchmarks/workflow-v3.json` 去重后 38 题；两 arm 同一 payload
  （`limit=4`，其余同矩阵），同一份规范化：证据 id 换成内容 sha256 前 16 hex（字典 key 也换），
  去掉 `revision` 与所有 `*_ms` 字段；其余 JSON 全量比较。
- after/baseline：**38/38 digest 相等**；六个 facet（status、plan、candidate_ownership、answers、
  citations、usage）逐题相等；无 missing。
- 说明（透明记录）：首次对比发现 `trace.evidence_filter` 字典的 **key** 仍是随机候选 id（归一化器
  只换了 value），出现 34/38 假差异；修归一化器（commit `a97624a`，只改 benchmark）后两 arm 都重跑，
  得到上表 38/38。质量结论不是靠改应用输出。

## 其他评估项（以基线决定是否采用）

- **别名索引**：基线 cold 384/384 样本 `alias_index_builds=1`、warm 0；after 完全相同。
  `PublishedCatalogue.alias_index` 已是按快照对象缓存的 cached_property，请求视图没有改动它，
  也不新增第二套 alias 缓存。结论：已缓存，无需新优化，无新开关。
- **向量摘要增量校验**：离线矩阵清空 `WEMM_API_KEY`，`vector_index.search` 在计算摘要前就因
  `embeddings.enabled()==False` 返回，`vector_digest_hashes` 全部样本为 0，因此没有可用基线数字。
  基线代码在向量搜索分支每次 `search` 都对全部卡片算 sha256 摘要（`items = tuple(...)`），
  这仍是未来可做“按快照版本缓存摘要”的点；本 PR **未采用**（没有测量依据，也没有独立开关）。
- **FTS 去重**：基线已有 `Recall.lexical` 按（revision 集合, search_text, phrases, budget, comparison）
  的 per-request 缓存。本工作负载 N 个不同子问的 `fts_queries`=3.75 均值（=mean subquestions），
  after 相同；基线在这组题上没有 FTS 重复。命中计数 `fts_cache_hits` 未接入计数点，不把它当
  观察结论。未新增 FTS 缓存/去重，也没有降低或跳过 FTS 查询。

## 峰值内存（辅助探针）

`tracemalloc` 包住一次 warm+serial+shadow-off 请求（N=1、N=8 各 5 条），取 peak bytes 中位数：

| N | before | after |
|---:|---:|---:|
| 1 | 116,135 B | 120,318 B（+3.6%） |
| 8 | 606,873 B | 606,689 B（−0.03%） |

这是 Python 堆的 tracemalloc 峰值，不是进程 RSS；不参与计时阈值。

## 限制与未覆盖

- 同机、同进程、FastAPI TestClient 顺序发起 HTTP；不是 uvicorn+网络，也不代表多客户端并发压力。
  并发只验证了 `ECG_PARALLEL_SUBQUESTIONS=1` 时子问线程共享一个带 RLock 的连接（见测试）。
- 合成负载是 8 个短定义问句拼成的 N=1/2/4/8 子问；它们都让 qualification shadow 走
  `unsupported_query_plan` skip（因此 shadow-on 计时主要覆盖 plan_contract + subquestion_review，
  而不是证据资格观察器）。结论对“shadow 观察器整体”的说明力有限。
- 冷条件是清掉进程级派生缓存（列在 manifest `cold_clears`），不是重启进程/清 OS page cache。
- 同一 seed 单次 24 轮，Windows 桌面计时噪声大（个别单元 before->after 降幅只有 11%）；
  没做显著性检验，也不剔除离群值。
- 没有真实 LLM/embedding/JEV；没有生产 DB；没有修改冻结评测集、评分或候选/引用预算。
- 并发发布/撤回的写锁属于 #36（尚未合并）；本分支通过 revision 状态上的 epoch 触发器接收状态
  变化，并用测试覆盖了请求中撤回、epoch/资源版本变化、请求后不泄露视图等。
- `protocol_sha256` 的 CRLF 差异见“基线与复现”。
