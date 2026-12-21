# Issue #40 缺口验证报告：检索性能 / 请求级快照复用与多子问、影子开销

- **Issue**：LinqiuZz/medical-knowledge-qa-thesis #40（B03，关联 #25/#27/#28/#36）
- **性质**：本地 `main` 基线独立缺口验证，**不是 PR #57 的实现或复验**
- **分支**：`backend1/verify-40-gap`
- **基线**：本地 `main` 快照 `ab22a1b`（对应上游 `main` `6bd2798f09393f0ab9379b277ae5c68731e1a9e6`）
- **探针与数据提交**：`aa6ed6f`（探针与测量 JSON；本报告随后单独提交，最终 HEAD 由交付说明给出）
- **PR #57 状态**：**未复验**。PR #57 无完整校验快照，按规则不下载；本报告只记录本地 `main` 基线与缺口，不按 PR 描述重写实现。

---

## 1. 结论摘要

1. **main 上不存在请求级发布快照共享**。`app/store.py:469-492` 只有一个进程级单槽 `_last_snapshot`；`workflow.plan`、每个子问的 `prepare`、每个子问的 `retrieval.retrieve`、每个子问的 `recall.collect`、`qa._answer_one` 的两次 `active_ids` 复核、`qa.assemble` 以及三处 shadow 分支各自打开新的 `store.database()` 连接并重新调用 `store.snapshot()` / `store.active_ids()`。
2. **热路径上 `snapshot()` 每次仍然全表扫描版本键**。`app/store.py:476-483` 每次调用都执行 `SELECT id,state FROM revision WHERE state!='draft' ORDER BY id` 并构造 2073 个 revision 行的元组；实测 N=8 串行热请求调用 `snapshot()` 17 次、扫描 35,241 行版本键，仅键校验就重复 17 次。
3. **冷启动快照重建代价高**：热缓存保留时 N=1/2/4/8 的热 P50 与冷 P50/P95 差距明显（如 N=1 串行 P50 热 138.5 ms vs 冷 861.5 ms；N=8 串行热 960.2 ms vs 冷 1712.4 ms）；热缓存下每次 `snapshot()` 仍约 26.2–26.8 ms（全表版本键扫描），N=8 热请求 17 次 `snapshot()` 合计 455.3 ms，占 elapsed P50 的 47%。冷请求峰值 Python 分配约 21.1–22.2 MiB（重建 2073 篇文章的 Article 模型 / catalogue / cards），热请求 0.7–2.9 MiB。
4. **并发/发布一致性为“部分安全、部分缺口”**：
   - 撤回所引来源后，`qa._answer_one` 末尾与 `qa.assemble` 的 `active_ids()` 复核能把该子问终止为 `insufficient`，不再引用已撤回版本；缓存键包含 state，撤回/发布后 `snapshot()` 会重载，无旧快照继续命中；
   - 但 **同一多子问请求跨子问不绑定同一快照版本**：在第 1 个子问完成后、第 2 个子问 `prepare` 前发布第 2 个子问来源的新版本时，同一次请求可以同时返回第 1 个子问旧版本引用与第 2 个子问新版本引用（`answered`），实测 `observed_two_versions_in_one_request=true`，直接不满足 “同一请求跨子问共享不可变快照、不混用版本”；
   - 更新与查询无关的来源也会使整个全局快照失效并全量重建；不同 `ECG_DB` 路径交替使用时单槽 100% 重载（顺序交替 10/10），并发多库场景也会抖动重载，只是内容未跨库污染；
   - 重试（`mode=auto`）会再次打开连接、重新 `snapshot()`、重复版本键扫描与 `recall.collect`；同一请求内 `Recall.lexical` 缓存可复用已有 FTS 结果，但快照/连接/校验不复用。
5. **影子开关**：`HEARTQA_PLAN_CONTRACT=shadow` 不读库（CPU 为主）；`HEARTQA_EVIDENCE_QUALIFY=shadow` 每个子问多开一次 `store.database()`，且对可映射计划多执行一次撤回/替代版本扫描；`HEARTQA_SUBQUESTION_REVIEW=shadow` 在请求末尾额外打开一次 `store.database()` + `snapshot()` + `active_ids()`。离线 `decision=local` 下 `HEARTQA_JEV_PLANNING` / `HEARTQA_JEV_EVIDENCE` 不会触发（需 JEV 云密钥），向量检索因无 `WEMM_API_KEY` 全程禁用（向量 key/嵌入计数为 0）。
6. **三项量化目标在未优化 main 基线上无优化对照**：基线不具备实现侧收益，P95 降低 30% 与重复读取减少 70% 只能记录基线分母与缺口；影子额外耗时目标（≤20%）按实测 P95 与 P50 逐格列出，多个格子超过目标，可映射资格影子（`qualification_shadow.status=ok`）额外耗时约 +211 ms（P50 +77.5% / P95 +92.5%）（见 §4.3–4.6）。

---

## 2. main 现状与差距（文件/行号）

### 2.1 快照与连接

| 位置 | 现状 | #40 差距 |
|---|---|---|
| `app/store.py:53-66` | `database()` 每次 `sqlite3.connect(path())`，新连接 + `PRAGMA` + `BEGIN`/`COMMIT` | 无请求级连接/事务复用；每个子问/阶段各开连接 |
| `app/store.py:463-466` | `active_ids(con)` 每次执行 `SELECT id FROM revision WHERE state='published'` | 每次复核都重新查询并构建全量 set |
| `app/store.py:469-492` | `_snapshot_lock` + 全局单槽 `_last_snapshot`；键 = `(path(), tuple((id,state) for state!='draft' ORDER BY id))`；重建 `published()` + `catalogue()` + `cards()` + `retired_names()` | 非请求级；键每次全表扫描；单槽在并发多库/多版本下抖动；返回值（articles/catalogue/cards/PublishedCatalogue）是可变的共享对象，未冻结；未把“快照版本”随请求传递 |
| `app/store.py:386-460` | `lexical()` 直接执行 FTS5 查询 | 无跨子问/跨重试/跨请求 FTS 去重；仅 `Recall.lexical` 在单请求对象内缓存 |
| `app/terms.py:144-149` | `PublishedCatalogue.alias_index` 为 `cached_property`（每个不可变快照构建一次） | 别名索引本身按快照缓存，但每次 `snapshot()` 键扫描仍重复；快照重载时整表重建 |

### 2.2 工作流与子问

| 位置 | 现状 | #40 差距 |
|---|---|---|
| `app/workflow.py:156-201` | `plan` 节点 `store.database()` + `store.snapshot(db)[1]`（L158-159）；`plan_adapter.build_shadow` L180-188 复用 catalogue | 计划阶段单独取一次快照 |
| `app/workflow.py:204-334` | `_prepare_unit` 每个子问 `store.database()` + `store.snapshot(db)[2]`（L234-235）；`role_plan = {**plans[index], "planner": planner}`（L221），`current._plan = role_plan`（L317） | 每个子问重复打开连接 + `snapshot()` + 版本键扫描；无请求快照；可变计划浅拷贝 |
| `app/workflow.py:351-360` | `retrieve` 调 `qa._answer_one` | 无快照参数传递 |
| `app/workflow.py:395-442` | `_retry_result` 再次调 `qa._answer_one`（L404-410） | 重试重复整套检索/快照/连接/校验，不复用请求快照 |
| `app/workflow.py:582-684` | `batch` 并行分支：`_prepare_unit` 仍按子问顺序逐个调用（L609-619）；`ThreadPoolExecutor(max_workers=min(len(jobs),4))`（L634）；`copy_context()` 复制上下文（L639-649）；`qa.assemble`（L682） | 并行只是并发执行同一套重复读库路径，每个线程仍独立 `database()`/`snapshot()`；无共享只读快照 |
| `app/workflow.py:739-751`、`754-854` | `_answer` 末尾 subquestion review shadow 再开 `store.database()` + `snapshot()` + `active_ids()`（L840-842）；`plan_contract` trace 在 L795-809（用已取 catalogue） | 影子流程不与主流程共享快照/活跃集，重复读库 |
| `app/workflow.py:38-42` | `ECG_PARALLEL_SUBQUESTIONS=1` 并行开关 | 已有并行路径，可测串并行 |

### 2.3 检索、召回、资格、组装

| 位置 | 现状 | #40 差距 |
|---|---|---|
| `app/retrieval.py:72-119` | `retrieve` 每次 `store.database()` + `store.snapshot(db)`（L75-76）；`HEARTQA_EVIDENCE_QUALIFY=shadow` 时再开 `store.database()`（L103）调 `qualification_adapter.shadow_record` | 每个子问/重试重复快照；资格影子额外连接且 `published_snapshot` 重建全量 revisions/aliases/relations（`app/qualification_adapter.py:70-109`），并扫描撤回/替代 revision（`qualification_adapter.py:48-67`） |
| `app/recall.py:36-108` | `collect` 打开 `store.database()` 校验 `active_ids`（L74-76）；FTS `store.lexical`（L83）；向量命中后再次开库校验 `active_ids`（L105-107）；向量 key 缓存 `recall.vectors`（L96-101） | 每个子问至少 1 次额外连接+活跃集扫描；向量路径再多一次；`Recall` 仅在单次请求内有效（`app/api/questions.py:81` 每次请求新建） |
| `app/recall.py:138-162` | 链式检索再次 `store.database()` + `active_ids`（L138-140）+ 第二次 `store.lexical` | 额外连接/活跃集校验 |
| `app/recall.py:309-331` | 重排前、决策期间、扩展前分别开库校验 `active_ids`（L309-311、L322-324、L329-331） | 多次重复连接/校验；本次离线 `rerank=False`、mode=rag 未触发 |
| `app/qa.py:117-289` | `_answer_one` 调 `retrieve`（L142）；reviewer 分支 `store.database()`+`active_ids`（L157-159，本次 reviewer=none）；L258-262 最终 `store.database()`+`active_ids` 复核 | 每个子问一次收尾连接+活跃集查询 |
| `app/qa.py:526-606` | `assemble` 打开 `store.database()` + `active_ids`（L528-529）；对每部分复核引用 revision 是否仍在 published | 多子问/并行时额外一次；**单子问串行在 `workflow.collect` L509-510 直接返回 response，`after_part` L522-525 进入 END，不调用 `assemble`**（因此 N=1 少一次 DB/active_ids） |
| `app/workflow.py:221`、`app/qa.py:528-560` | 可变计划/引用状态 | 实测串行 vs 并行结果摘要一致，未观测到计划/引用状态污染；但结构上仍是每个子问独立副本、非请求级共享快照 |

### 2.4 语义/规划影子与 API

| 位置 | 现状 | #40 差距 |
|---|---|---|
| `app/semantic_planning.py:198-256` | `review` 在 L230-232 打开 `store.database()` + `snapshot()` 并比较 `current is not catalogue` | 仅 `HEARTQA_JEV_PLANNING=shadow` 且 `decision=jev` 时触发（本次离线未触发）；亦独立读库 |
| `app/semantic.py:70-146` | `_judge` 在 L79-80 打开 `database()+snapshot()`；L118-121 再 `database()+active_ids` | 仅 `HEARTQA_JEV_EVIDENCE=shadow` 且 `decision=jev` 时触发（未触发） |
| `app/vector_index.py:236-260` | `search()` 每次对全部 cards 重算 `key(text(card))`（L244）；`coverage()` L90 对每卡重算 key；启动/检索至少依赖 embeddings 可用 | 离线无 key 全部早退（L238），未实测向量摘要增量校验；main 无增量摘要校验，只有整表 key 比对 |
| `app/api/questions.py:81`、`app/api/questions.py:166-191` | 每次 QA 新建 `Recall(graph)`；`/api/qa/compare` 前后各开库取 `active_ids`，内部共享一个 `Recall` 顺序跑多 mode | 无跨请求共享快照；compare 前后额外两次读库 |

### 2.5 判定：main 是否已有请求级快照共享？

**没有**。只有进程级单槽 `store._last_snapshot`（键全表扫描、无请求绑定、无版本契约对象）。同一请求的跨子问、跨重试、影子流程仍会重复：
- `store.database()` 打开；
- `store.snapshot()` 调用 + 版本键全表扫描；
- `store.active_ids()` 调用 + 全部 published 行扫描；
- 资格影子的撤回/替代扫描与快照重建。

---

## 3. 探针设计、环境与分母

- **脚本**：`benchmarks/issue40_gap_probe.py`
- **输出 JSON**：`benchmarks/results/issue-40-gap-20261221.json`
- **运行命令**：

```powershell
python -m benchmarks.issue40_gap_probe --rounds 12 --output benchmarks/results/issue-40-gap-20261221.json
```

- **环境**：Python `3.14.6`；临时 SQLite（`ECG_DB` 指向临时目录）；`ECG_SEED_PROFILE=textbooks` 仓内种子；`mode=rag`、`decision=local`、`generator=extract`、`semantic=false`、`rerank=false`、`candidate_limit=4`、`limit=8`；清空所有 `*_API_KEY` 与 `NEO4J_URI`；无 Neo4j、无云模型、无向量服务。并发改写场景用 `ECG_SEED_PROFILE=core` 的独立临时库（更快初始化，仍为仓内种子）。
- **题集构造（分母）**：固定 8 个定义题术语 `P波, QRS波群, T波, PR间期, QT间期, ST段, 窦性心律, 心房颤动`；N=1/2/4/8 题目为按顺序拼接前 N 个 `"<术语>是什么？"`，由 `split_question` 拆为恰好 N 个子问（探针记录每样本 `parts=N`、状态均为 `answered`）。每个样本 = 一次 `workflow.answer()` 请求。
- **固定轮次与预热**：每个单元格先做 1 次同配置预热（不计入样本），再测 **12 个样本**（`--rounds 12`；固定随机种子 4040 仅用于打乱单元格执行顺序；样本顺序按轮次固定）。主矩阵 32 格（shadow=off/all × 串行/并行 × 冷/热 × N=1/2/4/8）；单开关矩阵 15 格（3 开关 × N=1/2/4/8 串行热 + 3 开关 × N=8 并行热）；共 47 格 × 12 样本 = **564 个主样本**。另有重试 2 格 × 12 样本、可映射资格影子案例 2 格 × 12 样本。每格分母均为 12（预热不计）。
- **冷/热定义**：
  - **冷**：请求开始前在锁内清零 `store._last_snapshot`（请求内首次 `snapshot()` 必从 `published(con)` 重建）；
  - **热**：保留上一请求后的快照缓存（预期 0 次重建，但每次 `snapshot()` 仍执行版本键 `SELECT`）。
- **P50/P95 计算方式（事先固定）**：对每格 12 个样本的某个指标升序排序，`sorted[ceil(p*n)-1]`（与 `benchmarks/retrieval.py` 相同 nearest-rank；n=12 时 P95 为最大值、P50 为第 6 个值）。
- **计数方式**：探针仅对本次进程内 monkeypatch 包装（不修改 `app/`）：
  - `store.database()` 包装计数打开次数，并在请求连接上套 SQL 代理，统计 SELECT/WITH 语句、返回行数及各分类（版本键扫描、active_ids、published、撤回查询、FTS、其他）；排除连接生命周期 `BEGIN/COMMIT/PRAGMA`；
  - `store.snapshot` 计数调用；`store.cards` 计数重建（`snapshot_reloads`）；
  - `store.active_ids` 计数调用；
  - `vector_index.search/key/text`、`embeddings.embed_texts` 计数；
  - 阶段耗时用 `perf_counter` 包装 `workflow.plan`（取 trace node `plan.elapsed_ms`）、`workflow._prepare_unit`、`retrieval.collect`（`recall.collect` 别名）、`qa.retrieve`（原 `retrieval.retrieve`）、`qa.assemble`、`workflow._retry_result`、三个 shadow 适配器。**并行格的阶段耗时是各线程函数耗时之和（累计），墙钟看 `elapsed_ms`**。
  - 峰值内存：每个样本前后 `tracemalloc.start()/reset_peak()/get_traced_memory()`，记录请求内 Python 分配峰值（先前已缓存的对象不计入）。
- **结果脱敏**：仅使用仓内公开种子与合成定义题；JSON 无密钥、无用户名、无真实问题/历史；包含每格每轮原始耗时/峰值/状态/响应摘要与每格确定性计数。

---

## 4. 测量结果

### 4.1 主矩阵（N=1/2/4/8 × 串行/并行 × 冷/热 × shadow 关/开）

| N | 模式 | 温度 | shadow | P50(ms) | P95(ms) | 峰值内存MiB(max) | DB打开 | snapshot调用 | 重载 | active_ids | SELECT | 读取行数 | key扫描 | key扫描行 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 串行 | 冷 | off | 861.5 | 1611.6 | 21.06 | 5 | 3 | 1 | 2 | 8 | 12442 | 3 | 6219 |
| 1 | 串行 | 冷 | all | 944.6 | 1486.3 | 21.06 | 7 | 4 | 1 | 3 | 10 | 16588 | 4 | 8292 |
| 1 | 并行 | 冷 | off | 814.6 | 917.6 | 21.06 | 5 | 3 | 1 | 2 | 8 | 12442 | 3 | 6219 |
| 1 | 并行 | 冷 | all | 812.3 | 913.7 | 21.06 | 7 | 4 | 1 | 3 | 10 | 16588 | 4 | 8292 |
| 1 | 串行 | 热 | off | 138.5 | 154.5 | 0.71 | 5 | 3 | 0 | 2 | 6 | 10369 | 3 | 6219 |
| 1 | 串行 | 热 | all | 186.7 | 199.0 | 0.72 | 7 | 4 | 0 | 3 | 8 | 14515 | 4 | 8292 |
| 1 | 并行 | 热 | off | 138.1 | 154.1 | 0.71 | 5 | 3 | 0 | 2 | 6 | 10369 | 3 | 6219 |
| 1 | 并行 | 热 | all | 184.0 | 196.4 | 0.72 | 7 | 4 | 0 | 3 | 8 | 14515 | 4 | 8292 |
| 2 | 串行 | 冷 | off | 947.7 | 1408.4 | 21.06 | 10 | 5 | 1 | 5 | 14 | 22811 | 5 | 10365 |
| 2 | 串行 | 冷 | all | 963.3 | 1118.5 | 21.06 | 13 | 6 | 1 | 6 | 16 | 26957 | 6 | 12438 |
| 2 | 并行 | 冷 | off | 874.8 | 923.2 | 21.06 | 10 | 5 | 1 | 5 | 14 | 22811 | 5 | 10365 |
| 2 | 并行 | 冷 | all | 1011.7 | 1208.7 | 21.06 | 13 | 6 | 1 | 6 | 16 | 26957 | 6 | 12438 |
| 2 | 串行 | 热 | off | 270.6 | 297.6 | 0.85 | 10 | 5 | 0 | 5 | 12 | 20738 | 5 | 10365 |
| 2 | 串行 | 热 | all | 322.5 | 333.7 | 0.87 | 13 | 6 | 0 | 6 | 14 | 24884 | 6 | 12438 |
| 2 | 并行 | 热 | off | 244.8 | 287.2 | 1.25 | 10 | 5 | 0 | 5 | 12 | 20738 | 5 | 10365 |
| 2 | 并行 | 热 | all | 298.1 | 327.3 | 1.25 | 13 | 6 | 0 | 6 | 14 | 24884 | 6 | 12438 |
| 4 | 串行 | 冷 | off | 1126.4 | 1245.7 | 21.06 | 18 | 9 | 1 | 9 | 24 | 39403 | 9 | 18657 |
| 4 | 串行 | 冷 | all | 1177.9 | 1394.0 | 21.06 | 23 | 10 | 1 | 10 | 26 | 43549 | 10 | 20730 |
| 4 | 并行 | 冷 | off | 1065.7 | 1172.0 | 21.56 | 18 | 9 | 1 | 9 | 24 | 39403 | 9 | 18657 |
| 4 | 并行 | 冷 | all | 1200.8 | 1398.2 | 21.58 | 23 | 10 | 1 | 10 | 26 | 43549 | 10 | 20730 |
| 4 | 串行 | 热 | off | 487.2 | 507.3 | 1.12 | 18 | 9 | 0 | 9 | 22 | 37330 | 9 | 18657 |
| 4 | 串行 | 热 | all | 590.5 | 785.6 | 1.16 | 23 | 10 | 0 | 10 | 24 | 41476 | 10 | 20730 |
| 4 | 并行 | 热 | off | 516.8 | 644.2 | 2.25 | 18 | 9 | 0 | 9 | 22 | 37330 | 9 | 18657 |
| 4 | 并行 | 热 | all | 510.1 | 734.3 | 2.29 | 23 | 10 | 0 | 10 | 24 | 41476 | 10 | 20730 |
| 8 | 串行 | 冷 | off | 1712.4 | 2080.3 | 21.06 | 34 | 17 | 1 | 17 | 44 | 72587 | 17 | 35241 |
| 8 | 串行 | 冷 | all | 1634.4 | 1722.2 | 21.08 | 43 | 18 | 1 | 18 | 46 | 76733 | 18 | 37314 |
| 8 | 并行 | 冷 | off | 1692.5 | 1989.8 | 22.12 | 34 | 17 | 1 | 17 | 44 | 72587 | 17 | 35241 |
| 8 | 并行 | 冷 | all | 1953.5 | 2171.1 | 22.16 | 43 | 18 | 1 | 18 | 46 | 76733 | 18 | 37314 |
| 8 | 串行 | 热 | off | 960.2 | 1034.7 | 1.65 | 34 | 17 | 0 | 17 | 42 | 70514 | 17 | 35241 |
| 8 | 串行 | 热 | all | 1044.8 | 1099.5 | 1.75 | 43 | 18 | 0 | 18 | 44 | 74660 | 18 | 37314 |
| 8 | 并行 | 热 | off | 827.6 | 1116.2 | 2.81 | 34 | 17 | 0 | 17 | 42 | 70514 | 17 | 35241 |
| 8 | 并行 | 热 | all | 864.4 | 1196.1 | 2.86 | 43 | 18 | 0 | 18 | 44 | 74660 | 18 | 37314 |

**关键计数规律（实测与代码路径一致）**：
- `shadow=off`：
  - N=1 串行：`db_opens=5`（plan 1 + prepare 1 + retrieve 1 + recall 1 + qa final 1；单子问跳过 assemble），`snapshot_calls=3`，`active_ids_calls=2`；
  - N≥2：`db_opens=4N+2`（plan 1 + N×(prepare+retrieve+recall+qa final) + assemble 1），`snapshot_calls=2N+1`，`active_ids_calls=2N+1`；
  - `revision_key_scans = snapshot_calls`；每次扫描 2073 行（`key_rows = 2073 × snapshot_calls`）；
  - 冷格 `snapshot_reloads=1`；热格 `snapshot_reloads=0`（所有热样本 `counts_consistent_all_samples=true`）。
- `shadow=all`：`subquestion_review` 每请求额外 +1 `db_opens`、+1 `snapshot_calls`、+1 `active_ids_calls`；`evidence_qualify` 每子问额外 +1 `db_opens`（本合成定义题计划不可映射，`qualification_shadow` 记录 `skipped`，不触发撤回扫描；可映射案例见 4.4）；`plan_contract` 不读库但增加 CPU 处理。
- 峰值内存：冷格约 21.1–22.2 MiB（快照重建）；热格约 0.7–2.9 MiB（随 N 增长）。
- 响应等价性：`measurements.equivalence` 显示 N=1/2/4/8 在 shadow 开关、冷/热、串行/并行之间响应摘要完全一致（`same_across_shadow_and_temperature=true`, `serial_equals_parallel=true`）；每格 `response_stable=true`；所有热格 `snapshot_immutability.immutable=true`（缓存快照与从库重算的 articles/catalogue/cards 摘要一致，无共享对象被请求改写）。

### 4.2 阶段耗时（shadow=off，P50/P95，ms；并行阶段为累计值）

| N | 模式 | 温度 | elapsed P50/P95 | plan | prepare | recall | retrieval | qualification | assemble | snapshot | retry |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 串行 | 冷 | 861.5/1611.6 | 744.0/1481.0 | 33.8/43.0 | 22.2/30.2 | 56.5/69.8 | 35.1/41.5 | 0.0/0.0 | 530.2/1208.6 | 0.0/0.0 |
| 1 | 并行 | 冷 | 814.6/917.6 | 701.5/782.4 | 32.1/36.8 | 22.1/24.3 | 55.2/63.3 | 33.2/40.0 | 0.0/0.0 | 485.3/567.1 | 0.0/0.0 |
| 1 | 串行 | 热 | 138.5/154.5 | 29.8/34.1 | 28.5/32.2 | 20.3/22.2 | 50.4/56.7 | 31.1/35.7 | 0.0/0.0 | 79.1/86.7 | 0.0/0.0 |
| 1 | 并行 | 热 | 138.1/154.1 | 29.0/32.7 | 28.6/32.4 | 20.4/21.0 | 50.6/56.8 | 30.3/36.5 | 0.0/0.0 | 79.0/90.5 | 0.0/0.0 |
| 2 | 串行 | 冷 | 947.7/1408.4 | 695.6/931.7 | 71.0/130.3 | 42.2/84.8 | 107.5/212.8 | 64.6/128.0 | 18.4/26.0 | 532.3/615.6 | 0.0/0.0 |
| 2 | 并行 | 冷 | 874.8/923.2 | 663.1/702.2 | 59.5/66.7 | 76.7/94.5 | 186.6/214.4 | 111.7/119.8 | 18.0/21.3 | 554.4/586.4 | 0.0/0.0 |
| 2 | 串行 | 热 | 270.6/297.6 | 30.1/36.2 | 65.7/74.7 | 39.8/45.8 | 101.2/111.1 | 61.4/65.2 | 18.3/21.0 | 131.4/148.3 | 0.0/0.0 |
| 2 | 并行 | 热 | 244.8/287.2 | 29.8/33.9 | 58.6/77.6 | 71.0/99.5 | 186.6/223.1 | 108.3/123.5 | 18.7/23.4 | 179.6/212.0 | 0.0/0.0 |
| 4 | 串行 | 冷 | 1126.4/1245.7 | 658.6/722.5 | 145.5/167.1 | 85.2/94.5 | 208.2/245.7 | 125.9/154.3 | 18.9/22.8 | 616.1/694.9 | 0.0/0.0 |
| 4 | 并行 | 冷 | 1065.7/1172.0 | 666.8/740.8 | 121.7/130.4 | 315.4/581.6 | 725.9/1316.2 | 410.5/734.5 | 19.4/21.5 | 893.9/1069.1 | 0.0/0.0 |
| 4 | 串行 | 热 | 487.2/507.3 | 31.0/39.6 | 137.4/149.3 | 80.2/83.5 | 200.6/209.8 | 120.0/126.2 | 17.7/19.7 | 235.3/249.0 | 0.0/0.0 |
| 4 | 并行 | 热 | 516.8/644.2 | 32.9/44.4 | 120.5/140.0 | 423.7/578.7 | 852.4/1280.4 | 456.3/779.6 | 18.8/29.5 | 583.4/897.2 | 0.0/0.0 |
| 8 | 串行 | 冷 | 1712.4/2080.3 | 696.6/865.1 | 317.5/401.3 | 194.4/249.2 | 454.6/624.3 | 270.9/375.0 | 19.3/35.2 | 899.7/1054.7 | 0.0/0.0 |
| 8 | 并行 | 冷 | 1692.5/1989.8 | 698.2/756.3 | 254.4/267.1 | 822.4/1222.0 | 2002.2/2720.0 | 1179.8/1498.2 | 19.9/23.3 | 1797.0/2121.5 | 0.0/0.0 |
| 8 | 串行 | 热 | 960.2/1034.7 | 31.9/35.8 | 283.8/307.6 | 174.4/187.9 | 426.3/460.8 | 250.8/272.9 | 18.6/26.8 | 455.3/493.3 | 0.0/0.0 |
| 8 | 并行 | 热 | 827.6/1116.2 | 32.0/36.4 | 226.3/243.1 | 649.6/1096.6 | 1444.0/2405.9 | 836.8/1309.3 | 18.2/21.7 | 1034.2/1503.4 | 0.0/0.0 |

说明：`retrieval_ms` 含 `recall_ms`；`qualification_ms = max(0, retrieval_ms - recall_ms)`，包含 `retrieve` 内快照读取、解析、资格过滤与资格影子。`plan_ms` 来自 LangGraph 节点计时；`snapshot_ms` 仅包装 `store.snapshot`（含键扫描与重建）；冷格重建成本体现在 `snapshot_ms` 与 `elapsed_ms` 的抬升。

### 4.3 影子开关开销（相对 off 的 P95 增量）

| N | 模式 | 温度 | off P50/P95(ms) | all P50/P95(ms) | P50增量 | P95增量 | P95<=20% | 影子阶段P95(ms): qualif / plan / plan_trace / subq |
|---|---|---|---|---|---|---|---|---|
| 1 | 串行 | 冷 | 861.5/1611.6 | 944.6/1486.3 | +83.1ms / 9.64% | -125.3ms / -7.78% | True | 0.06 / 0.74 / 0.86 / 2.47 |
| 1 | 并行 | 冷 | 814.6/917.6 | 812.3/913.7 | -2.3ms / -0.29% | -3.9ms / -0.42% | True | 0.04 / 1.16 / 0.54 / 1.87 |
| 1 | 串行 | 热 | 138.5/154.5 | 186.7/199.0 | +48.2ms / 34.79% | +44.5ms / 28.77% | False | 0.03 / 0.63 / 0.74 / 2.64 |
| 1 | 并行 | 热 | 138.1/154.1 | 184.0/196.4 | +45.9ms / 33.22% | +42.3ms / 27.44% | False | 0.13 / 0.78 / 0.65 / 1.84 |
| 2 | 串行 | 冷 | 947.7/1408.4 | 963.3/1118.5 | +15.7ms / 1.65% | -289.9ms / -20.58% | True | 0.06 / 1.20 / 1.80 / 3.06 |
| 2 | 并行 | 冷 | 874.8/923.2 | 1011.7/1208.7 | +136.9ms / 15.65% | +285.5ms / 30.92% | False | 0.08 / 1.17 / 1.51 / 4.57 |
| 2 | 串行 | 热 | 270.6/297.6 | 322.5/333.7 | +51.9ms / 19.18% | +36.2ms / 12.16% | True | 0.22 / 1.22 / 1.20 / 4.71 |
| 2 | 并行 | 热 | 244.8/287.2 | 298.1/327.3 | +53.4ms / 21.80% | +40.1ms / 13.97% | True | 0.14 / 1.24 / 1.19 / 4.17 |
| 4 | 串行 | 冷 | 1126.4/1245.7 | 1177.9/1394.0 | +51.5ms / 4.57% | +148.3ms / 11.91% | True | 0.19 / 2.01 / 3.83 / 6.30 |
| 4 | 并行 | 冷 | 1065.7/1172.0 | 1200.8/1398.2 | +135.1ms / 12.68% | +226.2ms / 19.30% | True | 0.23 / 3.28 / 3.94 / 7.14 |
| 4 | 串行 | 热 | 487.2/507.3 | 590.5/785.6 | +103.3ms / 21.21% | +278.3ms / 54.86% | False | 0.93 / 2.01 / 4.26 / 7.16 |
| 4 | 并行 | 热 | 516.8/644.2 | 510.1/734.3 | -6.8ms / -1.31% | +90.1ms / 13.99% | True | 0.15 / 2.00 / 3.95 / 5.86 |
| 8 | 串行 | 冷 | 1712.4/2080.3 | 1634.4/1722.2 | -78.1ms / -4.56% | -358.1ms / -17.21% | True | 0.51 / 3.77 / 14.03 / 11.35 |
| 8 | 并行 | 冷 | 1692.5/1989.8 | 1953.5/2171.1 | +261.0ms / 15.42% | +181.3ms / 9.11% | True | 0.63 / 4.06 / 20.84 / 23.20 |
| 8 | 串行 | 热 | 960.2/1034.7 | 1044.8/1099.5 | +84.6ms / 8.81% | +64.8ms / 6.26% | True | 0.28 / 3.19 / 14.94 / 12.06 |
| 8 | 并行 | 热 | 827.6/1116.2 | 864.4/1196.1 | +36.8ms / 4.45% | +80.0ms / 7.16% | True | 0.23 / 5.19 / 11.67 / 13.27 |

| shadow开关 | N | 模式 | off P50/P95 | shadow P50/P95 | P50增量 | P95增量 | 影子阶段P95(ms): qualif / plan+build / subq |
|---|---|---|---|---|---|---|---|
| evidence_qualify | 1 | 串行 | 138.5/154.5 | 147.7/160.7 | +9.2ms / 6.63% | +6.2ms / 3.99% | 0.04 / 0.00+0.00 / 0.00 |
| evidence_qualify | 2 | 串行 | 270.6/297.6 | 301.6/320.6 | +31.0ms / 11.46% | +23.0ms / 7.73% | 0.06 / 0.00+0.00 / 0.00 |
| evidence_qualify | 4 | 串行 | 487.2/507.3 | 518.0/541.0 | +30.8ms / 6.33% | +33.8ms / 6.66% | 0.13 / 0.00+0.00 / 0.00 |
| evidence_qualify | 8 | 串行 | 960.2/1034.7 | 977.4/1076.6 | +17.2ms / 1.80% | +41.9ms / 4.05% | 0.47 / 0.00+0.00 / 0.00 |
| evidence_qualify | 8 | 并行 | 827.6/1116.2 | 1221.6/1288.3 | +394.0ms / 47.61% | +172.1ms / 15.42% | 0.37 / 0.00+0.00 / 0.00 |
| plan_contract | 1 | 串行 | 138.5/154.5 | 140.1/151.6 | +1.6ms / 1.17% | -3.0ms / -1.92% | 0.00 / 0.77+0.46 / 0.00 |
| plan_contract | 2 | 串行 | 270.6/297.6 | 357.1/381.9 | +86.5ms / 31.96% | +84.3ms / 28.34% | 0.00 / 2.46+1.78 / 0.00 |
| plan_contract | 4 | 串行 | 487.2/507.3 | 542.3/869.0 | +55.1ms / 11.31% | +361.8ms / 71.31% | 0.00 / 6.20+8.52 / 0.00 |
| plan_contract | 8 | 串行 | 960.2/1034.7 | 1013.9/1099.1 | +53.7ms / 5.59% | +64.4ms / 6.22% | 0.00 / 3.58+15.30 / 0.00 |
| plan_contract | 8 | 并行 | 827.6/1116.2 | 1030.8/2365.2 | +203.2ms / 24.55% | +1249.1ms / 111.91% | 0.00 / 3.74+16.46 / 0.00 |
| subquestion_review | 1 | 串行 | 138.5/154.5 | 180.3/194.5 | +41.8ms / 30.19% | +39.9ms / 25.84% | 0.00 / 0.00+0.00 / 2.52 |
| subquestion_review | 2 | 串行 | 270.6/297.6 | 340.2/385.7 | +69.6ms / 25.73% | +88.1ms / 29.62% | 0.00 / 0.00+0.00 / 3.77 |
| subquestion_review | 4 | 串行 | 487.2/507.3 | 588.7/766.0 | +101.5ms / 20.83% | +258.7ms / 51.00% | 0.00 / 0.00+0.00 / 7.13 |
| subquestion_review | 8 | 串行 | 960.2/1034.7 | 1067.7/1235.6 | +107.5ms / 11.20% | +200.9ms / 19.42% | 0.00 / 0.00+0.00 / 14.73 |
| subquestion_review | 8 | 并行 | 827.6/1116.2 | 926.0/1133.9 | +98.4ms / 11.89% | +17.8ms / 1.59% | 0.00 / 0.00+0.00 / 29.29 |

说明：主定义题上 `qualification_shadow` 阶段 P95 仅 0.03–0.93 ms（适配器判定 `skipped` 直接返回，仍产生每子问一次 `db_opens`）；`plan_shadow` 阶段 P95 0.63–5.19 ms；`plan_trace_shadow` 阶段 P95 0.54–20.84 ms；`subquestion_review` 阶段 P95 1.84–29.29 ms（含末尾一次 `snapshot()` 键扫描与 `active_ids()`）；N≥2 时 `subquestion_review` 额外耗时 +`active_ids` 与 `snapshot` 单次约 27 ms 量级。并行格阶段为累计时间但墙钟受 GIL/SQLite 调度影响；P95 增量百分比出现负值/大幅波动（12 样本 nearest-rank P95 等于最大值，对单次离群敏感），应结合 P50 增量、阶段耗时与计数理解（见 JSON 原始样本）：all-shadow 热格 P50 增量为 N=1 +34.79%、N=2 +19.18%、N=4 +21.21%、N=8 +8.81%（串行）。`within_20pct_target` 逐格给出，未达标如实保留。

### 4.4 可映射资格影子的真实开销（`workflow-v3` C02 题型）

| shadow | P50(ms) | P95(ms) | 资格影子阶段P50/P95(ms) | DB打开 | snapshot调用 | active_ids | SELECT | withdrawn查询 | qualif调用 | qualification_shadow状态 |
|---|---|---|---|---|---|---|---|---|---|---|
| off | 268.5 | 290.6 | 0.0/0.0 | 10 | 5 | 5 | 12 | 0 | 0 | [] |
| evidence_qualify | 476.6 | 559.4 | 211.0/236.9 | 12 | 5 | 5 | 13 | 1 | 2 | ['ok', 'skipped'] |

说明：该题第 1 子问计划能被 `qualification_adapter` 保守映射（`qualification_shadow.status=ok`），因此触发 `published_snapshot()` → `withdrawn_candidate_ids()` 的撤回/替代版本查询（`withdrawn_queries=1` 每次请求）以及 `qualify()`；第 2 子问 `skipped`。资格影子阶段 P50/P95 达 211.0/236.9 ms，整体 P50 从 268.5 增至 476.6 ms（+77.5%）、P95 从 290.6 增至 559.4 ms（+92.5%），远超 20% 目标——这是主定义题矩阵（`skipped`）未覆盖的真实资格影子成本。

### 4.5 重试重复工作（`mode=auto`，本地 rag 不足后重试 unavailable sag）

| shadow | P50(ms) | P95(ms) | DB打开 | snapshot调用 | 重载 | active_ids | SELECT | 读取行数 | key扫描 | retry_calls | 状态 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| off | 208.6 | 223.7 | 6 | 4 | 0 | 2 | 7 | 12442 | 4 | 1 | insufficient |
| all | 249.8 | 255.8 | 8 | 5 | 0 | 3 | 9 | 16588 | 5 | 1 | insufficient |

`retry_extra_vs_answered_N1_off_warm`（相对同库正常 N=1 已答请求的计数差）：`{"db_opens": 1, "snapshot_calls": 1, "snapshot_reloads": 0, "active_ids_calls": 0, "sql_reads": 1, "rows_read": 2073, "revision_key_scans": 1, "revision_key_rows": 2073, "lexical_queries": 0}`。重试复用了同请求 `Recall.lexical`（`lexical_queries` 未翻倍），但重新打开连接、重新 `snapshot()` 并重复版本键扫描；`counts` 中 `retry_calls=1`、`recall_calls=2`、`retrieve_calls=2`。`shadow=all` 时重试的每次检索还会再触发资格影子连接与末尾子问复核连接。

### 4.6 三个验收量化目标对照

| 目标 | 基线测量结论 | 判定 |
|---|---|---|
| P95 降低 30% | 本地 main 无优化实现（PR #57 未合入且无可复验快照），无法与基线比较“优化后 P95”；基线热 P95 随 N 增长且重复 `snapshot` 键扫描、连接/`active_ids` 与冷重建成本均未消除 | **未验证 / 基线无达标对照** |
| 重复读取减少 70% | 基线上重复读取占绝对多数：热格 `snapshot_reloads=0`，全部 `snapshot_calls` 均为重复读取（`snapshot_hits=snapshot_calls`），N=8 串行 `snapshot_calls=17`、`revision_key_rows=35,241`、`active_ids_calls=17`、`rows_read` 约 7 万；无优化版本故“减少 70%”无对照 | **未达成 / 未验证（基线缺口已量化）** |
| 影子额外耗时 ≤20% | 见 4.3 逐格 `within_20pct_target` 与 4.4 可映射资格影子；多个 N/模式组合超过 20%，且单开关在 N=8 并行热格有各自增量 | **部分未达标（逐格如实列明）** |

---

## 5. 并发发布 / 无关更新 / 撤回 / 重试隔离探针

探针在临时 SQLite（独立库，`core` 种子）中模拟 `store.create`/`store.publish`/`store.retire`/`store.reinstate` 与多线程请求；未修改业务代码。原始字段见 JSON `concurrency`。

| 场景 | 实测结果 | 判定 |
|---|---|---|
| 单槽缓存：同库顺序热读 | 10 次调用共 1 次重载（首次），首次之后 `reloads_after_first_call=0`，内容正确 `True` | 通过（同库热缓存有效，但每次仍执行键扫描） |
| 单槽缓存：双库顺序交替 | 10 次调用 `10` 次重载（重载率 `1.0`），内容正确 `True` | 缺口（单槽无多库键隔离） |
| 单槽缓存：双库并发（2 线程 ×20） | 40 次调用 `6` 次重载（重载率 `0.15`，随调度变化），跨库内容错误 `0`，异常 `[]` | 内容隔离通过；性能抖动缺口 |
| 单槽缓存：同库并发（8 线程 ×20） | 160 次调用 `0` 次重载，内容错误 `0`，异常 `[]`，唯一快照对象数 `1` | 通过 |
| 生成完、最终 `active_ids` 复核前撤回所引来源 | 触发 `True`（第 `2` 次 active_ids 前撤回 `794e169ddbd84bfbbe1cd5f1cb70bee7`）；结果 `insufficient`、citations=`0`、claims=`0`、提示“生成期间来源已更新，请重新查询。”；新快照排除旧 revision `True`；后续同问 `insufficient`，且引用已撤回版本=`False`；`safe_termination=True` | 通过（安全终止 + 缓存重载） |
| 组装前撤回所引来源（2 子问：P波/窦性心律） | 触发 `True`；基线 `answered`/`['answered', 'answered']`；撤回 `6dea93fd43604ba38a8f720331983fc6` 后结果 `partial`，子问状态 `['insufficient', 'answered']`，被撤回 revision 未被引用 `True`，`safe_termination=True` | 通过（安全降级该子问） |
| 无关来源更新（`xmu` 发布新版本） | 下一次 `snapshot()` 重载 `1` 次；新 revision 存在 `True`、旧 revision 移除 `True`；旧快照对象保持不变 `True`；P波回答不变 `True`、引用 revision 不变 `True` | 正确性通过；全量重建为性能缺口 |
| 撤回后回滚（reinstate） | 撤回后快照不含 `True`，回滚后包含 `True`，摘要与初始一致 `True`，无陈旧快照 `True` | 通过 |
| 跨子问：第 1 子问后发布第 2 子问来源新版本（P波/窦性心律） | 基线两子问引用 `[['39f1c4db19534517824ce351ffe5099b'], ['c0b7a10f4a0e4dc98ddb5e18325ff15d']]`；请求内第 2 次 `prepare` 前发布 `c0b7a10f4a0e4dc98ddb5e18325ff15d -> 6d8d99d6d6754a8c9eb6bbadd578899e`；结果 `answered`、子问状态 `['answered', 'answered']`，两子问引用 `[['39f1c4db19534517824ce351ffe5099b'], ['6d8d99d6d6754a8c9eb6bbadd578899e']]`，**同一请求内出现两个发布版本** `observed_two_versions_in_one_request=True` | **失败（无请求级快照绑定）** |
| 跨子问：第 1 子问后发布/撤回其自身所引来源 | 发布场景：结果 `partial`、子问状态 `['insufficient', 'answered']`、旧引用失效 `True`；撤回场景：结果 `partial`、子问状态 `['insufficient', 'answered']`、旧引用失效 `True`（均安全降级为 insufficient，但整请求非请求级快照原子） | 安全复核通过；请求级一致性缺失 |
| 并发不同问题请求 + 无关来源连续发布 5 版（P波/QRS） | 发布 `5` 版，期间快照重载 `4` 次；请求 `30` 次，与基线摘要一致 `28` 次，不匹配 `2` 次（均为 `insufficient` 且提示“检索期间资料发生变化，请重新查询。”，`safe_insufficient_mismatches=2`、`unexpected_mismatches=0`）；异常 `[]`；内容问题 `[]`；`cross_request_pollution_detected=False` | 无污染/无混配；但无关更新会粗粒度使在途无关请求被拒绝（整活跃集比对） |
| 并发同源发布 3 版 + P波请求（2 线程 ×15） | 请求 `30` 次：`answered=29`、`insufficient=1`、`other=0`；发布 `3` 版；快照重载 `3` 次；引用到 `3` 个不同 revision；内容/版本混配问题 `[]`；`version_mixing_detected=False`；异常 `[]` | 内容一致性通过；仍无请求级版本绑定 |

### 5.1 判定与缺口

- **通过**：
  - 请求内最终 `active_ids()` 复核（`qa.py:258-262`、`qa.py:528-560`）能在所引来源被撤回后安全终止（`insufficient` / 该子问 `insufficient`），不输出已撤回 revision 的 claims/citations；
  - 撤回/发布/恢复后 `store.snapshot()` 缓存键包含 revision state，`snapshot()` 能重载且不返回旧快照对象；旧快照对象本身保持不变；
  - 同库多线程读快照无跨请求内容污染：不同问题并发请求 30 次中 28 次摘要与基线一致，另 2 次因并发无关发布触发整活跃集变化检测而安全返回 `insufficient`（`unexpected_mismatches=0`, `content_issues=[]`）；同库 8 线程并发 160 次调用共享同一快照对象，0 重载/0 错误；
  - 同源并发发布期间未观测到 claim 文本/摘要/revision 混配（`content_issues=[]`, `version_mixing_detected=false`）。
  - 但无关更新会使在途无关请求被粗粒度拒绝（`recall.collect` L75 将快照全量 articles 集合与当前 `active_ids()` 精确比对，任何来源发布/撤回都导致“检索期间资料发生变化，请重新查询。”），属性能/可用性缺口。
- **失败/缺口**：
  1. **跨子问版本混用（核心缺口）**：`workflow` 在每个子问的 `prepare`/`retrieve`/`recall`/`qa`/`assemble` 各开新连接并重新取 `store.snapshot()`；第 2 子问来源在两次 `prepare` 之间发布新版本时，同一次请求返回第 1 子问旧版本引用 + 第 2 子问新版本引用（`answered`，`observed_two_versions_in_one_request=true`）。若发布/撤回的是已引用来源，`assemble` 会回退为 `partial`/`insufficient`（安全但整请求不具请求级快照原子性）。
  2. **全局单槽导致重载抖动**：不同 `ECG_DB` 路径顺序交替调用 `snapshot()` 10/10 全部重载（缓存命中率 0）；并发双库调用重载次数随线程调度（最终 JSON 记录实际值），无跨库内容污染但无多键缓存隔离。
  3. **无关更新触发整快照重建**：发布无关来源的新版本后，下一次 `snapshot()` 因 revision 列表变化全量重建（`snapshot_reloads=1`），非按来源隔离。
  4. **无请求级版本契约/快照传递**：各阶段仅靠重复的 `active_ids()` 事后复核；未把同一只读快照/版本标识绑定到 plan→prepare→retrieve→qualify→assemble，也未与 #36 的版本契约共享请求级版本对象。
  5. **重试**：再次执行 `snapshot()`/连接/活跃集校验，不复用请求快照（FTS 仅靠 `Recall.lexical` 复用）。
  6. **跨用户污染**：快照内容仅含公开 published 数据、无用户态字段，本次未发现跨用户内容污染；但全局缓存键不含 request/user/tenant，缓存本身不是请求隔离设计。

---

## 6. 逐条验收对照（Issue #40 验证清单）

| 验收项 | 判定 | 证据与缺口 |
|---|---|---|
| 以同一机器、代码基线、语料、种子和候选预算对比冷启动与预热后的 1/2/4/8 子问，串并行和影子开关分别统计；固定轮次，列分母与原始脱敏数据 | **部分完成（基线侧）** | 已完成基线侧全矩阵：`benchmarks/results/issue-40-gap-20261221.json`，47 格 ×12 样本（主矩阵 32 + 单开关 15），固定种子 4040、`candidate_limit=4`、`limit=8`、`ECG_SEED_PROFILE=textbooks`；串并行均有；冷/热与 shadow off/all 全量；原始每样本耗时/峰值/摘要/每格计数已列。缺优化后（PR #57）同条件对照 → 待快照复验。 |
| 记录 P50/P95、快照读取次数和影子额外耗时；目标 P95 降低 30%、重复读取减少 70%、影子增量不超过 20%；事先固定计算方式，未达标如实列明 | **部分 / 未达标如实列明** | P50/P95 用 nearest-rank 预先固定；快照调用/重载/版本键扫描行/active_ids/SQL 读取行/影子增量均量化；见 §4.1–4.6 与 JSON。未优化 main 无优化侧 P95/重复读取对照，故前两目标无达标证据；影子 ≤20% 逐格给出，存在超 20% 格。 |
| 并发发布、无关更新、所引来源撤回和重试时不混用版本，不出现跨请求或跨用户缓存污染；引用失效时安全终止或重新核验 | **部分失败（有失败用例）** | 引用撤回安全终止通过；同库并发/不同问题并发无内容污染；但跨子问发布未绑定请求快照 → 出现同一请求混合两个发布版本（`observed_two_versions_in_one_request=true`）；无关更新全量重载；重试重复读库；无请求级版本契约。详见 §5 与 JSON `concurrency`。 |
| 与基线逐题核对状态、计划、候选归属、答案、引用及用量；性能收益不得来自跳过资格校验、缩减候选或静默降级 | **基线等价性通过；PR #57 未复验** | 本次为基线内等价性检查：N=1/2/4/8 在 shadow 开关、冷/热、串并行下响应摘要完全一致，候选预算固定、无降级；未实现优化故无“性能收益”可核对。PR #57 合入验证快照后需逐题核对状态、计划、候选归属、答案、引用与用量。 |
| 先以临时库测量；与 #36 共用版本契约，撤回或版本不明时不得继续使用旧证据 | **临时库通过；#36 版本契约缺失** | 全部使用临时 SQLite（探针结束清理）；撤回后旧证据不继续引用（复核生效）；但 main 无显式请求级发布版本对象/契约，仅逐节点 `active_ids()` 重查；跨子问版本可变化。待 PR #57 验证与 #36 版本契约一致性。 |

---

## 7. 新增文件与命令结果

### 新增文件
- `benchmarks/issue40_gap_probe.py`：确定性离线测量 + 并发/发布/撤回探针（仅探针包装计数，不改 `app/`）。
- `benchmarks/results/issue-40-gap-20261221.json`：脱敏测量结果（manifest、47 格样本、等价性、目标对照、重试、资格影子案例、并发结果）。
- `docs/evidence/issue-40-gap/REPORT.md`：本报告。

### 命令结果
- `python -m benchmarks.issue40_gap_probe --rounds 12 --output benchmarks/results/issue-40-gap-20261221.json`
  - 结果摘要：47 格 ×12 样本（主矩阵 32 + 单开关 15），另重试 2 格 ×12、可映射资格影子 2 格 ×12；响应摘要在 N=1/2/4/8 的 shadow 开关/冷热/串并行之间完全一致；所有热格快照不可变校验通过；JSON 结果约 2.1 万行
- 全量测试：`python -m pytest -q -rs`
  - 基线运行（修改前，commit `ab22a1b`）：`995 passed, 25 skipped in 293.20s (0:04:53)`
  - 新增探针/JSON/报告后复核（工作树）：`995 passed, 25 skipped in 183.21s (0:03:03)`
  - 跳过原因：Neo4j 未配置（`test_audit_qa.py` 20 项、`test_backend.py` 1 项）；缺本地 E2.1-R2 运行产物 1 项；公开检出缺 frozen v3 / v3 runtime 2 项；`onnx` 模块未安装 1 项。
  - 全量测试无非预期失败；未修改 `app/` 业务代码与前端，历史结果未改。

---

## 8. PR #57 未复验声明与待复验点

**声明**：PR #57 无完整校验快照，按规则不再下载；PR #57 保持“未复验”。本报告全部结论仅针对本地 `main` 基线 `ab22a1b` 的现状与缺口，不代表 PR #57 的实现质量或效果。

**取得完整校验快照后需复验点**：
1. 同一机器/基线/语料/种子/候选预算下，冷启动与预热后 N=1/2/4/8 串行/并行、各 shadow 开关的 P50/P95、快照读取次数、版本键扫描量、active_ids 次数、峰值内存；核对 P95 ≥30% 降低、重复读取 ≥70% 减少、影子增量 ≤20% 是否真实达标（固定计算方式与分母）。
2. 逐题核对状态、计划、候选归属、答案、引用、用量与基线完全一致；确认收益不来自跳过资格校验、缩减候选预算或静默降级。
3. 并发发布/无关更新/所引来源撤回/回滚/重试下：请求级快照版本一致、不混用版本、不出现跨请求/跨用户污染；引用失效安全终止或重新核验；与 #36 版本契约一致（撤回或版本不明不得用旧证据）。
4. 优化开关可独立关闭并回退；无新增强制依赖；临时 SQLite 全量测试通过。
5. 重试与影子流程不再重复 `store.database()`/`store.snapshot()`/`active_ids()`/撤回扫描；FTS 去重、别名索引、向量摘要增量校验（开启 embeddings 时）在目标环境复测。

---

## 9. 未验证项

- **Neo4j / SAG 图谱路径**：环境无 Neo4j；`Recall(OfflineGraph())` 在重试的 sag 分支模拟 `GraphUnavailable`，未测真实图谱查询与分页扫描。
- **真实模型 / 云密钥 / 付费向量**：按任务禁用；`decision=local`、`generator=extract`；`HEARTQA_JEV_PLANNING=shadow`、`HEARTQA_JEV_EVIDENCE=shadow` 需要 `decision=jev` 与 JEV 密钥，未触发；`vector_index.search/key/text`、`embeddings.embed_texts` 计数全程为 0，向量摘要增量校验与向量库文件路径未测。
- **多进程/多 worker 部署**：`store._last_snapshot` 为进程内全局单槽，未测多进程/多实例间缓存行为与一致性问题。
- **前端/浏览器交互与 `/api/qa/stream` SSE**：未修改、未测。
- **生产规模语料**：仅使用仓内 `textbooks`/`core` 种子（2073 篇/2207 passages 与 5 篇/9 passages），未测更大语料。
- **PR #57**：未合入、未复验（见 §8）。