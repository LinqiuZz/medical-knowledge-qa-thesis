# 统一发布一致性复验记录（Issue #36 / PR #44）

- 复验日期：2026-12-21
- 分支：`backend1/verify-36`（基线 `cd23057`，对应 PR #44 head `9534b56e3b4ac7289c36369daa8cefed3ad83f43`；上游 main 基线 `6bd2798f09393f0ab9379b277ae5c68731e1a9e6`）
- 环境：Windows，Python 3.14.6；无 `ECG_TEST_BOLT` / `NEO4J_URI`，无云向量密钥；仅使用临时 SQLite、模拟图谱与合成 embedding。

## 验收记录：临时 SQLite + 模拟图谱（实际通过）

模拟图谱 `FakeGraph` 实现与 `KnowledgeGraph` 一致的 `sync` / `synced_revisions` / 版本范围 `retrieve` / `neighborhood` 合约。使用临时 SQLite（`ECG_SEED_PROFILE=core`，初始 5 个教学种子版本）与合成数据 `record36`（v1/v2）运行 `publish_batch` / `withdraw` / `rollback`，核对实际活跃 revision 集合与索引状态：

| 场景 | `record36` 活跃 revision | 活跃 revision 总数 | SQLite | FTS（实际/预期） | 模拟图谱（synced/expected，missing） | 向量 | 发布摘要 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 初始种子 | — | 5 | ready | 9/9 ready | 5/5，`[]` | disabled | `6f656d67…` |
| 批量发布 v1 | `c8df90edcf98443b85afdb06a3a77d98` | 6 | ready | 10/10 ready | 6/6，`[]` | disabled | `f4c84f7f…` |
| 同源替换 v2 | `7250a6b868db4737ba19924dba8d2206` | 6 | ready | 10/10 ready | 6/6，`[]` | disabled | `ab841fa7…` |
| 相同内容重放 v2 | 同上，未增加版本 | 6 | ready | 10/10 ready | 6/6，`[]` | disabled | 前后均为 `ab841fa7…` |
| 下架 v2 | 无（仅余 5 个种子） | 5 | ready | 9/9 ready | 5/5，`[]` | disabled | 回到 `6f656d67…` |
| 回滚 v1 | `c8df90edcf98443b85afdb06a3a77d98` | 6 | ready | 10/10 ready | 6/6，`[]` | disabled | 回到 `f4c84f7f…` |

重放记录：`batch_id=null`、`created=[]`、`skipped={"record36":"already_published"}`、`publication_before == publication`。

向量刷新失败与重试记录（临时 SQLite + 模拟图谱 + 合成 4 维 embedding，`jobs.refresh` 注入入队失败）：

| 场景 | SQLite | FTS | 模拟图谱 | 向量（indexed/total） | 说明 |
| --- | --- | --- | --- | --- | --- |
| v1 向量刷新失败 | ready | ready | ready | `not_indexed` 0/10 | `vector_refresh="failed"`，旧向量未冒充新版 |
| v1 手动重建后 | ready | ready | ready | `ready` 10/10 | 重试后恢复一致 |
| v2 向量刷新失败 | ready | ready | ready | `partial` 9/10 | SQLite/FTS/图谱已切 v2，向量显式降级 |
| v2 手动重试构建后 | ready | ready | ready | `ready` 10/10 | 四类索引一致 |

## 验收记录：独立 Neo4j 测试库（缺失环境，不计为通过）

- `ECG_TEST_BOLT` 与 `NEO4J_URI` 均未配置，无可用独立 Neo4j 实例。
- `tests/test_publication_consistency.py::test_live_neo4j_batch_publication_and_availability` 跳过（`requires ECG_TEST_BOLT Neo4j`），不计入通过。
- 其余 18 个 `requires Neo4j` 用例同样跳过（见全量测试摘要）。
- 待具备独立测试库后需补测：`sync` 后 `synced_revisions` 实际返回集合、`expected/synced/missing` 为零缺失、`retrieve`/`neighborhood` 跨 revision 硬过滤，以及空活跃集合下的连接探活。

## 本轮补缺验证（新增/修复）

- `app/publication.py`：
  - `_stage_graph()` 与统一能力谓词对齐：无 `driver` 但声明 `synced_revisions` 的适配器不再被静默跳过；声明可核验却缺少 `sync` 的图谱以 `GraphUnavailable` 失败关闭。
  - `publish_batch()` 在备份、图谱预备、复核冲突或 SQLite 提交失败时，以同一 `batch_id` 尽力写入结构化 `batch_publish_failed` 审计（来源、异常类型、HTTP 状态、提交前后发布摘要），不掩盖原始异常。
- `tests/test_publication_gap_verification.py`（新增 5 个用例）：
  - 无 driver 的可核验图谱适配器发布/回填与缺失 `sync` 失败关闭；
  - 批量备份/图谱/SQLite 失败审计与重试收敛；
  - 管理员 API 单篇发布/回滚的备份、图谱、SQLite、向量刷新故障注入对比；
  - 管理员 API 批内重复来源、版本冲突、拒绝审核草稿；
  - 无 Neo4j 本地模式可用性、explore 降级、`/api/graph` 503、显式 SAG 503 与 auto 降级。

## 命令与结果

- 专项（复验后）：`python -m pytest -q tests/test_publication_consistency.py tests/test_publication_gap_verification.py tests/test_source_contract.py tests/test_source_contract_api.py tests/test_audit_store.py tests/test_operations.py -rs`
  - 58 passed，1 skipped；跳过项：`requires ECG_TEST_BOLT Neo4j`（1）。
- 全量（复验后）：`python -m pytest -q -rs`
  - 987 passed，26 skipped，0 failed。
  - 跳过原因：Neo4j 依赖 21 项（`test_audit_qa.py` 20、`test_backend.py` 1）；`test_publication_consistency.py` 独立 Bolt 1 项；本地 E2.1-R2 运行时产物缺失 1 项；冻结 v3 套件/本地运行库缺失 2 项；`onnx` 模块缺失 1 项（合计 26）。