# Issue #13 复核与补齐报告（2026-12-21）

- 分支：`backend1/13-source-release`
- 基线：本地 `main` 快照 `ab22a1b`（上游 `6bd2798f09393f0ab9379b277ae5c68731e1a9e6`）
- 范围：来源契约、出处/关系追溯、索引可用性、离线来源治理报告；未改前端、`app/vector_index.py`、冻结种子或历史报告。

## 1. 现有实现逐条核对

| 验收/改动项 | 结论 | 证据 |
| --- | --- | --- |
| 同一批次重复导入不增加有效段落或关系 | 已有，本轮补报告侧验证 | `app/source_contract.py` `preflight_batch/apply_batch`；`tests/test_source_contract.py::test_same_batch_reimport_is_idempotent...`；`benchmarks/source_report.py` 合成一致性与 `tests/test_source_report.py` |
| 缺出处、无权发布、版本冲突、未审核资料不得用于回答 | 已有门禁；本轮补管理员注册拒绝与 `/api/qa` 端到端验证 | `preflight/enforce_publication/gate_draft_import`；`tests/test_source_contract_api.py::test_rejected_gated_sources_never_answerable_via_qa`；`test_jobs_import_uses_contract_gate_but_keeps_legacy_opt_in` |
| 回答引用追溯至原文位置、图谱关系追溯至同版本段落 | 逻辑已有；新增只读管理员 HTTP 入口 | `trace_citation/trace_relation`；新增 `GET /api/admin/provenance/citations/{pid}`、`GET /api/admin/provenance/relations/{pid}?index=0`；`tests/test_source_contract_api.py::test_provenance_admin_routes_and_old_evidence_after_withdraw` |
| 404/409 语义与管理员权限 | 本轮补齐 | 非规范编号、已下架/未发布版本返回 409；不存在/越界/坏 pid 返回 404；新增 `CitationVersionConflict(CitationUnavailable)`；401/403 覆盖在 `test_source_contract_admin_routes_require_admin` |
| Wiki 摘要和原文不重复记分 / 同原文定位两段只计一次 | 已有 | `scoring_units` 使用 `unit_key` 合并；`tests/test_source_contract.py::test_citation_relation_trace_and_summary_excerpt_credit_once`、`test_two_passages_at_one_original_locator_are_one_credit_unit` |
| 下架、索引中断、版本回滚后旧证据不可引用；冻结库摘要不变 | 核心已有；本轮补 HTTP 可用性、模拟图谱与向量状态测试缺口 | `publication.withdraw/rollback`、`index_availability`；`test_withdraw_rollback_remove_old_evidence_and_frozen_digest_is_stable`、`test_rollback_route_restores_old_publication_and_refreshes`、新增 `test_availability_http_reports_partial_fts_and_simulated_graph`、`test_availability_aligns_sqlite_fts_vector_and_simulated_graph`、`test_withdrawn_and_noncanonical_citations_raise_version_conflict` |
| SQLite/FTS/Neo4j/向量索引有效版本对齐 | 本轮补齐显式状态 | SQLite `ready`；FTS `empty/ready/partial/not_indexed`；向量 `ready/partial/stale/not_indexed/disabled/empty/unavailable`；Neo4j 未配置 `unavailable + reason=not_configured`，配置后失败 `unavailable + reason=graph_unavailable`，模拟图谱按 `synced_revisions` 报 `ready/stale` |
| 按类型建立来源清单、授权/版本/位置/审核/责任记录 | 契约结构已有；新增离线分布报告；真实语料授权仍缺 | `SourceDeclaration/PassageLocation/preflight/register/review`；`benchmarks/source_report.py` |
| 稳定实体 ID、关系方向/支撑段/版本/审核、去重与冲突记录 | 关系与实体校验已有；新增报告侧去重/缺证/冲突输出 | `models.Article.check_references`；`app/store.py::catalogue`；报告内关系唯一键、缺证清单、跨来源示例、同定位多来源/同定位分歧冲突检测 |
| 可重复执行的导入与一致性检查、来源分布、缺证关系、跨来源示例、非 HPO 中文覆盖单列 | 本轮新增交付 | `benchmarks/source_report.py`；结果见 `benchmarks/results/issue13-source-report-20261221.{json,summary.md}` |
| 新中文专业语料（教材/专业学会/医院教学/指南） | **仍缺**（授权与内容缺口，未编造） | 仓内 `zhmix` 种子均为 legacy 教学种子，没有已审核来源契约；详见下节 |
| 真实 Neo4j 回滚/同步验证 | **仍缺环境** | 无 `NEO4J_URI` 服务；仅验证未配置显式状态与模拟 `synced_revisions` |
| UI provenance 页面 | **仍缺**（本轮只加管理员 JSON 接口，未改前端） | 前端未改；进度文档原缺口保持 |

## 2. 新增报告工具与脱敏输出摘要

命令：

```sh
python -m benchmarks.source_report --profile zhmix --out benchmarks/results/issue13-source-report-20261221.json
python -m benchmarks.source_report --profile zhmix --format summary --out benchmarks/results/issue13-source-report-20261221.summary.md
```

工具在临时 SQLite 中离线运行仓内 `zhmix` 种子（HPO 投影 + zh-cardiology + 既有开放来源），不调用模型/网络/向量服务/Neo4j；使用确定性 UUID 顺序保证重复运行输出一致；只输出计数、来源/实体/关系 ID、出处元数据，不输出摘要或正文。

`profile=zhmix` 结果：

- 来源 2067；原始段落 2140 → 有效独立段落 2140；原始关系 2407 → 有效关系 2407。
- 有完整出处与已审核契约的有效段落：**0**；缺证关系：**2407**（原因均为 `unregistered_contract`）；冲突记录：**0**。
- 来源类型分布：全部为 `unregistered`（2067 来源 / 2140 有效段落 / 0 可溯源段落 / 2407 有效关系 / 2407 缺证关系）。
- 非 HPO 中文资料覆盖单列：来源 **109**，有效独立段落 **182**（契约可溯源 0），有效关系 **228**（缺证 228）。
- HPO 投影另计：来源 1958，有效段落 1958，有效关系 2179。
- 跨来源示例（非 HPO 中文相关）：`ECG` 跨 21 个来源、`ARR` 14、`ATRIA` 11、`VENT` 11、`BP` 9；完整跨来源前 5 见 JSON。
- 合成样片一致性（明确标注 `synthetic`，不含真实医学主张）：首次导入创建 4；重复导入创建 0、跳过 4；有效段落/关系不变、发布摘要稳定均为 true；`unreviewed`、`no_publication_right`、`missing_provenance`、`version_conflict` 均被拒且 `answerable=false`（版本冲突来源保留旧已发布版本，新版本不可回答）。

结论：现有仓内资料全部仍是 opt-in legacy 来源，未登记来源类型、授权范围、版次、审核人与原文位置契约，因此“可溯源有效段落”为 0，缺证关系为 2407；这不是通过现有种子可补的元数据，需要真实授权与人工审核资料。

## 3. 命令与测试结果

- 专项（要求命令）：`python -m pytest -q tests/test_source_contract.py tests/test_source_contract_api.py tests/test_audit_store.py tests/test_operations.py` → `33 passed in 10.82s`。
- 新增报告测试：包含在专项（`tests/test_source_report.py`）并通过；`build_report("core")` 两次结果相等。
- 全量：`python -m pytest -q -rs` → `1001 passed, 25 skipped in 353.65s`。
  - 跳过原因：21 条 `requires Neo4j`；1 条本地 E2.1-R2 运行产物缺失；2 条本地 v3 开发题集/运行时库不在公开检出；1 条 `onnx` 未安装。跳过项未计入通过。
- 报告确定性：两次 `profile=zhmix` JSON 逐字节一致（Python `a == b` 为 true）。

## 4. 改动文件

- `app/source_contract.py`：新增 `CitationVersionConflict`；非规范 pid 与下架/未发布版本区分 409 语义；`index_availability` 明确 Neo4j `not_configured/graph_unavailable` 与模拟图谱 `synced_revisions` 的 `ready/stale`。
- `app/api/maintenance.py`：新增只读管理员引用/关系溯源接口。
- `benchmarks/source_report.py`：新增离线确定性来源治理报告工具。
- `benchmarks/results/issue13-source-report-20261221.json`、`.summary.md`：脱敏运行结果。
- `tests/test_source_contract.py`、`tests/test_source_contract_api.py`、`tests/test_source_report.py`：补齐可用性、溯源 HTTP、下架 409、`/api/qa` 门禁与报告确定性测试。
- `docs/ARCHITECTURE-UPGRADE-ISSUE13-REVIEW-20261221.md`：本报告。

## 5. 剩余阻塞与未验证项

1. 新中文专业语料（教材、专业学会、医院教学资料、指南）及授权范围/版次/责任人/原文位置仍缺，禁止编造；仓内现有来源未登记契约，缺证关系 2407 条只是现状统计。
2. 真实 Neo4j 服务不可用，未做真实 Neo4j 同步/回滚连通验证；仅测试显式未配置状态与模拟 `synced_revisions`。
3. 未新增前端 provenance 展示页；本轮仅提供管理员只读 HTTP 接口。
4. 默认行为保持 opt-in，无新增全局强制开关；legacy 来源行为不变。