# 干净 Windows 环境实测回执与最终集成复验清单（Issue #42）

> **Round 3 修复说明（在 `80c3faf` 历史实测之后）**：本页记录的是 2026-12-19 对 `origin/main` `80c3faf` 的历史干净 Windows 实测，**不改写、不覆盖**；其中 `958 passed`、`11/11` 等数字仅属于该基线。其后本分支 Round 3 已修复复审指出的 PowerShell 5.1 兼容、交付卫生、干净导出覆盖与 §9.2 溯源问题，并在**本机现有环境**另跑了一份新回执（**非全新 Windows**，见 [Round 3 回执](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0.md) 与[结果索引](../benchmarks/results/delivery-acceptance-42/README.md)）。本页“实测不兼容（PS 5.1）”等行保留为历史发现；旧 `clean-main-80c3faf.json` 回执不覆盖。

> **Round 4 主线适配说明（2026-12-25）**：本页仍是 `80c3faf` 的 2026-12-19 历史实测，不改写数字。将 Draft PR #62 合入当前 `origin/main`（`11d9d79`）并修复三类 audit 失败后，只在本机现有 Windows 11 环境重跑了静态 `audit`（exit 0）与定向 pytest（`test_repro_acceptance.py` 37 passed、`test_eval_admin.py` 10 passed）；**未重跑 `verify-live` / 全量 / 浏览器**，不是全新 Windows 验收，也不宣称最终毕业验收完成。见 [Round 4 回执](../benchmarks/results/delivery-acceptance-42/round4-head-4923d7c.md)。

| 项目 | 内容 |
|---|---|
| 实测主线基线 | `origin/main` = `80c3faf802d1dba7988464b2a1b796968ef6d901`（2026-12-18） |
| 实测日期与环境 | 2026-12-19 · Windows 11 (`10.0.26200`) · Python `3.12.7` · Windows PowerShell `5.1.26100.9818` · Node.js `v25.6.0` · Playwright `1.62.1` + Chromium |
| 隔离与合规声明 | 经 `git archive` 导出至独立临时目录（无 `.git`、无旧 `.venv`、无 `config.local.ps1`、无 `runtime/`）；进程已清空全部密钥、云模型与开发覆盖变量；零真实生产账号、零私有医疗数据、零付费模型调用 |
| 机器可读脱敏证据 | [clean-main-80c3faf.json](../benchmarks/results/delivery-acceptance-42/clean-main-80c3faf.json) · [证据索引](../benchmarks/results/delivery-acceptance-42/README.md) |
| 当前总体结论 | **现有 `main`（`80c3faf`）离线基础七模块、958 项离线测试与 21 项离线浏览器用例均实测通过；但因 PowerShell 7 / Neo4j / DSH / Langfuse 未在本机实测，且 18 个关联 Open PR 尚未合入，最终毕业验收仍处于“阻塞待复验”状态，未宣称完成。** |

---

## 第一部分（第二阶段）：现有 `main`（`80c3faf`）干净 Windows 实测结果

严格区分 **A. 真实离线运行结果**、**B. 单元与模拟测试**、**C. 失败项、环境缺失与尚未验证项**，绝不将跳过项或未运行后端计为通过。

### A. 真实离线运行结果（独立干净目录 + 全新 `.venv` + 离线 wheelhouse）

| 验收项 | 实测方式与形态 | 实测结果 | 关键观察与证据 |
|---|---|---|---|
| 1. 干净目录导出与卫生校验 | `benchmarks/repro_acceptance.py export-clean`（完整导出 + `--without-benchmarks` 独立服务导出） | **通过** | 两份目录均确认无 `config.local.ps1`、`.env`、`debug.log`、`runtime/`、`.venv/` |
| 2. 依赖安装（离线 wheelhouse） | 新建独立 `.venv`，`pip install --no-index --find-links` 安装 `requirements.txt`（独立服务）及 `requirements.txt + pytest + onnx`（完整导出） | **通过** | 独立服务安装 `33.49 s`；完整环境安装 `36.04 s`；无外网访问 |
| 3. 无 `benchmarks` 独立服务启动（#16） | 在无 `benchmarks/` 目录屏蔽导入并验证 `app.main`；在 **Windows PowerShell 5.1** 执行 `.\start.ps1 -Python ... -Port 18795` | **通过** | `sys.modules['benchmarks']=None; import app.main` 通过；`init_db.py` 耗时 `1.99 s`（2,073 来源 / 2,207 段 / SQLite ok）；`start.ps1` 返回 `/health` HTTP `200`（`status=ok`） |
| 4. 浏览器资源零远程 CDN 检查 | `repro_acceptance.py audit` 静态扫描 + 实测 HTTP 获取 `/`, `/docs`, `/assets/swagger/*`, `/ui/*.html` | **通过** | `app/web/` 6 份前端文件零远程 CDN 加载；Swagger UI 使用本地 `/assets/swagger/swagger-ui-bundle.js` 与 `swagger-ui.css`（全部 HTTP `200`） |
| 5. T01–T07 七模块端到端断网实测 | `repro_acceptance.py verify-live`（隔离临时 SQLite + Uvicorn 回环 HTTP，零外网、零云模型） | **11/11 项通过** | 覆盖：`init_db`（`1698.45 ms`）、`/health` 离线守卫（2073 来源 / 2207 段 / 2421 实体 / 2506 关系 / 6 教材 98 章 13575 段；`neo4j=unavailable`；云模型全关闭）、静态与 Swagger 7 路 `200`、普通用户注册 `201` + 匿名/普通用户访管理端 `401/403` + 管理员登录 `200`、T07 PTB-XL 00009 ONNX 推理 `['NORM','SR']` 与非法波形 `422`、T03 全角 `ＱＲＳ` 与 `SR` 查词、T02 `/api/explore/QT`（16 节点 `source=sqlite`）与无 Neo4j 手动 `sag` 返回 `503`、T04/T05 复合 2 子问 `answered` + `insufficient` + `urgent`/`clinical` 空引用 + `decision=trained` + `/api/qa/compare` 返回 `503` + `/api/qa/stream` SSE `stage`/`result` + 连续追问 `clarify` + 离线附件上传/问答/删除、T06 证据回读 `200` 与教材搜索 10 命中、T01 草稿 `201`→未发布 `404`→审核 `200`→发布 `200`→可读 `200`→下架 `200`→失效 `404`→审计/任务/看板 `200`、备份与恢复演练（恢复后 `session=0`、`published=2073`） |
| 6. 浏览器端到端回归（Chromium） | 指向干净目录 `.venv`，运行 `tests/browser/editor-and-evidence.test.cjs`、`attachments.test.cjs` 与 `HEARTQA_TEST_PROFILE=textbooks` 补跑 | **21 通过，0 失败，2 跳过** | `editor-and-evidence` 默认 `19 passed / 3 skipped`（37.6 s）；补跑 `HEARTQA_TEST_PROFILE=textbooks` 教材双语对照 `1 passed`（8.7 s）；`attachments` `1 passed`（3.0 s）。余下 2 项跳过均因无真实 Neo4j（单列于 C 节） |
| 7. 离线评测入口实测 | 在干净目录分别运行 `benchmarks.acceptance`（4 套题，RAG）、`benchmarks.retrieval`、`benchmarks.scale`、`benchmarks.followup`（默认与 `--extra`）、`architecture_ablation` 摘要复算 | **全部通过** | ① `acceptance`（`ECG_SEED_PROFILE=full`，RAG）：默认 14 题 **14/14**（P50 11.86 ms）、`--audit` **12/12**（P50 12.57 ms）、`--modules` **12/12**（P50 20.33 ms）、`--challenge` **10/10**（P50 17.15 ms）；② `retrieval100` BM25：**100/100**（P50 9.21 ms / P95 21.74 ms，api_calls=0）；③ `scale`（1000 段 300 实体）：1 并发 30 次检索 P95 `1.916 ms` / 全程 P95 `41.486 ms`、5 并发 100 次检索 P95 `16.681 ms` / 全程 P95 `355.572 ms`、错误 `0`；④ `followup` 默认 `linked 10/10 (standalone 0/10)`、`--extra` `linked 10/10 (standalone 0/10)`；⑤ Round 9 `ablation-report.json` 与 `deliveries.json` 摘要校验通过（`cdb1bf3d…` / `6c9f35b2…`）；⑥ 论文表 6-5 ECG CNN/ResNet 宏平均经 `repro_acceptance.py` 同分母复算一致 |

### B. 自动化单元测试与模拟回归（`pytest -q -rs`）

- **执行目录**：干净导出 `full-80c3faf`（全新 `.venv`，已装 `requirements.txt + pytest + onnx`，无个人配置与私有数据）。
- **执行命令**：`.\.venv\Scripts\python.exe -m pytest -q -rs`
- **实测结果**：**`958 passed, 24 skipped`（0 failed，耗时 `125.39 s`）**。
- **说明**：其中包含大量使用 ASGI `TestClient`、内存 SQLite、模拟云端/图谱桩的单元测试与契约测试；**不等同于真实 Neo4j、真实云模型或真实临床验证**。
- **24 项 `skipped` 精确分类（严禁计为通过）**：
  - **21 项依赖真实 Neo4j（`ECG_TEST_BOLT`）**：`tests/test_audit_qa.py`（20 项：第 39、69、81、91、107、122 行）+ `tests/test_backend.py:197`（1 项）。
  - **3 项依赖未入公开仓库的本机评测输入**：
    - `tests/test_jev_calibration_e2.py:272`：`local E2.1-R2 runtime artefacts are not available`（1 项）；
    - `tests/test_multihop_ablation.py:663`：`frozen v3 development suite is not in the public checkout`（1 项）；
    - `tests/test_multihop_ablation.py:677`：`local v3 suite or runtime/knowledge.sqlite3 is not in the public checkout`（1 项）。

### C. 实测暴露的失败项、环境缺失与尚未验证项

| 类别 | 项目 | 实测现象 / 原因 | 影响与归属说明 |
|---|---|---|---|
| **实测失败（预期边界/文档缺口）** | `python evaluate.py`（离线无 Neo4j 运行） | 未启服务时报 `WinError 10061`；启动本地无 Neo4j 服务后前 6 条 RAG 输出正常，第 7 条 `sag` 返回 **HTTP 503**（退出码 1） | `README.md` L269 未写明 `evaluate.py` 需先启服务并连接 Neo4j（文档引导缺陷，待最终集成同步更新 `README.md`） |
| **实测不兼容（PS 5.1）** | `config.example.ps1` / `README.md` 中的 `Read-Host -MaskInput` 与 `docs/R2-BASELINE.md` 中的 `$PSNativeCommandUseErrorActionPreference` | 实测 PS 5.1 `(Get-Command Read-Host).Parameters.ContainsKey('MaskInput') == False` | 仅支持 PowerShell 7+；PS 5.1 用户若照抄取消注释会直接报错，须按手册改用 `-AsSecureString` 或 PS 7 |
| **受限沙箱限制** | Windows AppContainer 无网沙箱内回环 TCP `connect()` | 沙箱内 `urllib` / `TestClient` 回环连接受 `WinError 10013` 阻断 | 真实 Windows 本地演示环境无此限制；在独立非沙箱但清除所有云密钥/代理的进程中全部回环与浏览器用例均通过 |
| **交付文档断链（基线 38 处）** | `repro_acceptance.py audit` 扫描 27 篇核心文档共 445 条相对链接 | 检出 **38 处断链**：① `benchmarks/results/seven-modules/report.md` 指向未入仓的 `docs/毕业设计任务书（基本目标与基本任务）.docx`（1 处）；② `docs/ARCHITECTURE-UPGRADE-20261217.md`（14 处）、`docs/ARCHITECTURE-UPGRADE-RESEARCH-20261217.md`（7 处）、`docs/RETRIEVAL-AUDIT-V3.md`（16 处）指向未入仓的本机评测产物 | 本表保留基线结果。交付分支将原引用位置改为本地文件说明，保留原报告、路径和既有证据摘要。原件清单见[交付手册](DELIVERY-ACCEPTANCE-42.md#11-本地历史证据)。 |
| **文档统计口径漂移** | `docs/ARCHITECTURE.md`、`docs/HANDOFF.md`、`benchmarks/README.md` | 仍残留旧版 `zhmix`（2,067/2,140）或 53 来源 97 段统计，未对齐当前默认 `textbooks`（2,073/2,207 + 6 教材 13,575 段） | 记录于[交付手册第 3 节](DELIVERY-ACCEPTANCE-42.md#3-核心文档口径对齐核查端口版本语料统计与可选服务)，待最终集成统一校准 |
| **环境缺失 / 未实测** | **PowerShell 7 (`pwsh`)** | 本机未安装 `C:\Program Files\PowerShell\7\pwsh.exe` | PowerShell 7 专项标为**未实测** |
| **环境缺失 / 未实测** | **真实 Neo4j（Bolt）集成与 `--sag` 评测** | 本机 7687/17687 端口未运行 Neo4j 实例 | 21 项 pytest、2 项浏览器对照、`benchmarks.acceptance --sag`、30 题 6 轮与多跳图谱联调均标为**未实测** |
| **环境缺失 / 未实测** | **Ollama + DSH (`reviewer=dsh`)** | 本机 11434 端口未运行 Ollama，未装 `requirements-dsh.txt` | `benchmarks.dsh probe/compare/timeout` 标为**未实测** |
| **环境缺失 / 未实测** | **自托管 Langfuse** | 本机 3000 端口未运行 Langfuse，未装 `requirements-langfuse.txt` | `deploy/langfuse/check.py` 与在线追踪入库标为**未实测** |
| **按规禁用 / 未实测** | **付费云端模型（JEV / WeMM / Lingshu / Qwen）与真实 LoRA 基座** | 按 #42 强约束禁用云密钥与外部模型调用 | 仅验证关闭/回退路径，无真实线上调用证据 |

---

## 第二部分（第三阶段）：最终集成版本复验清单与阻塞追踪矩阵

截至 `2026-12-19`（`origin/main` = `80c3faf`），仓库存在 **18 个未合入 Open PR** 及关联 Open Issues（如 #32、#47）直接影响毕业最终集成版的行为、安全、前端工作台与评测可信度。在以下阻塞 PR 合入前，**不得宣称最终集成版或毕业验收已完成**。

### 3.1 阻塞 PR 与关联 Issue 追踪矩阵（按集成优先级分组）

| 分组 | PR（状态） | 分支 / 当前 Head | 关联 Issue | 对毕业最终验收的阻塞影响与缺陷归属 | 合入后必跑复验重点 |
|---|---|---|---|---|---|
| **P0 安全、发布与治理（合入必检）** | [#54](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/54) (Draft) | `fix/33-unified-safety` (`669cf96`) | #33 | 统一普通、流式与对照问答前置安全分流（T05 强约束） | `tests/test_local_safety.py` + `verify-live` 急症/诊疗检查 |
| | [#45](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/45) (Draft) | `fix/34-attachment-governance` (`d8d6417`) | #34 | 教学附件统一资源上限、分批清理与前端提示 | 附件超限/清理回归 + `tests/browser/attachments.test.cjs` |
| | [#55](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/55) (Draft) | `fix/35-multimodal-consent` (`66a5e08`) | #35 | 附件处理授权与多模态输出缓冲校验 | 附件授权边界与离线回退检查 |
| | [#44](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/44) (Draft) | `fix/36-unified-publication` (`9a61f60`) | #36 | 批量导入与单篇发布链路统一、图谱核对与失败恢复（T01） | `tests/test_operations.py` + T01 发布/下架/回滚 + Neo4j 同步 |
| | [#52](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/52) (Draft) | `codex/37-usage-governance` (`f65977f`) | #37 | 用户/访客/服务总量准入治理与后台任务隔离 | 配额限流、429 与并发隔离回归 |
| | [#59](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/59) (Draft) | `fix/38-eval-integrity` (`b7dc28e`) | **#38（#42 直接依赖）** | 隔离 JEV 金标输入、四任务数据重叠审计、重建可复算评测输入 | **合入后必须重核[论文证据对齐表](THESIS-EVIDENCE-ALIGNMENT-42.md)全部留出/重叠口径** |
| **P1 架构收敛与多跳检索栈** | [#48](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/48) (Draft) | `feat/26-aggregate-contract` (`f341a28`) | #26 | 复合回答总正文、顶层 claims 与子问一致性校验 | 复合题契约回归 |
| | [#49](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/49) (Draft) | `refactor/28-subquestion-result-contract` (`1f25347`) | #28 | 引用依赖与子问业务契约与诊断 Trace 解耦 | 子问契约与 trace 回归 |
| | [#50](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/50) (Draft) | `feat/27-shared-subquestion-execution` (`573cd8c`) | #27 | 串并行共用子问执行与结算模块并显式绑定预算 | `tests/test_parallel*.py` + 预算回归 |
| | [#51](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/51) (Draft) | `feat/25-architecture-convergence` (`398f4a5`) | **#25 / #21（#42 直接依赖）** | 确定唯一集成版本并完成双入口离线配对验收（#21） | **确定唯一最终交付 SHA，重跑双入口配对验收** |
| | [#31](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/31) (Draft) | `codex/architecture-upgrade-20261218-round10` (`3a78904`) | **#7–#14（#42 依赖 #12/#14）** | Round 10–31 边界门、多跳召回与四臂验收 | 重核 #12/#14 证据与 Round 8/9 报告口径 |
| | [#58](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/58) (Open) | `fix/29-cleanup-exception-masking` (`d7df84b`) | #29 | 清理/关闭异常不得掩盖评测主异常 | `tests/test_multihop_ablation.py` 异常传播回归 |
| | [#53](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/53) (Draft) | `codex/39-multihop-plan` (`e530fec`) | #39 | 链式关系跨度与显式步数解析 | 多跳链题与 `benchmarks.bridge_eval` |
| | [#57](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/57) (Draft) | `codex/40-retrieval-snapshot` (`df51f13`) | #40 | 请求级发布快照复用与开销量化 | 快照一致性与换版 409 回归 |
| | [#2](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/2) (Open) | `feat/dsh-holdout-eval` (`0b4772d`) | — | 冻结 DSH 留出题集与误拒指标 | 若合入且具备 Ollama，复测 DSH 误拒率 |
| **P1 Vue 工作台前端** | [#46](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/46) (Draft) | `feat/41-request-lifecycle` (`ba21d25`) | #41 | 统一前端请求生命周期与 SSE 流处理 | 重新 `npm ci && npm run build`，验证 `app/web/` 无 CDN 且全量浏览器测试通过 |
| | [#56](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/56) (Draft) | `feat/41-admin-source-approval` (`9759458`) | #41 | 管理端来源审批与异步任务反馈对齐 | `tests/browser/editor-and-evidence.test.cjs` + 桌面/390px 截图 |
| | [#60](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/60) (Draft) | `feat/41-user-eval-pages` (`e07367d`) | #41 | 用户与评测页面请求生命周期加固 | 用户历史/个人中心/评测页浏览器回归 |
| **尚未提 PR 的 Open Issues** | — | 本地已有 `fix-47` 等 | #32、#47 | #32 证据资格回退来源范围约束；#47 结构化数值语义重构 | 视是否纳入最终毕业里程碑决定是否合入或记录为已知限制 |

### 3.2 最终集成版复验执行清单（待上述目标 PR 合入唯一交付 SHA 后逐项勾选）

- [ ] **锁定唯一交付提交**：记录最终集成版 `main` 的完整 40 位 commit SHA，并确认 GitHub CI（`tests` + `secret-scan`）全绿。
- [ ] **导出双形态干净目录**：用 `benchmarks/repro_acceptance.py export-clean` 分别导出完整版与 `--without-benchmarks` 独立服务版，确认卫生检查通过（无密钥、`runtime/`、个人配置、冻结私密金标）。
- [ ] **双 Shell 兼容性复测**：分别在 **Windows PowerShell 5.1** 与 **PowerShell 7+** 上完成离线 wheelhouse 安装、断网启动与 `start.ps1` 验证。
- [ ] **端到端七模块断网实测**：运行 `benchmarks/repro_acceptance.py verify-live`，确认 T01–T07、注册登录、普通与流式 SSE 问答、附件离线上传、401/403 边界、备份恢复全绿；运行 `repro_acceptance.py audit` 确认交付文档相对断链清零且浏览器零远程 CDN。
- [ ] **三层测试全覆盖并分列统计**：
  - [ ] 离线全量 `pytest -q -rs`（记录精确 `passed / skipped` 与跳过原因）
  - [ ] 真实 Neo4j 集成（设置 `ECG_TEST_BOLT` 补跑全部 21+ 项 Bolt 用例 + `benchmarks.acceptance --sag` + `evaluate.py`）
  - [ ] 浏览器全量回归（桌面 + 390px 窄屏；普通 + `HEARTQA_TEST_PROFILE=textbooks` + 真实 Neo4j 双路/三路对照）
- [ ] **文档口径统一**：确认 `README.md`、`START_HERE.md`、`docs/ARCHITECTURE.md`、`docs/HANDOFF.md`、`benchmarks/README.md` 的端口、语料统计、命令前置条件与最终提交一致。
- [ ] **评测与论文校订（独立 PR）**：基于 #38 清单与 #12/#14 最终结果核对同分母数字，若更新论文则在同一 PR 成对提交 `docs/thesis.docx` 与 `docs/thesis.pdf` 并校对全部图表、引用与目录页码。

### 3.3 最终集成版本复验回执模板（待合入后填写）

```markdown
## 最终集成版本复验回执（Issue #42）
- 唯一交付提交 SHA：<40 位 SHA>
- 远端 CI 状态（tests / secret-scan）：<链接与结论>
- 实测主机：Windows <版本> / Python <版本> / PS 5.1 <版本> / PS 7 <版本> / Neo4j <版本>
- 独立服务（无 benchmarks）干净离线安装与启动：<通过/失败，耗时，/health 摘要>
- T01–T07 断网端到端实测（verify-live）：<N/N 通过>
- 离线全量 pytest -q -rs：<X passed, Y skipped（逐项原因）>
- 真实 Neo4j Bolt 集成 pytest：<X passed, 0 skipped>；acceptance --sag：<14/14>
- Chromium 浏览器回归（含 textbooks 与 Neo4j）：<X passed, Y skipped>
- 交付体检（audit）：浏览器零 CDN=<True>；文档断链=<0>；私密文件泄露=<0>
- 论文状态：<成对更新 Word+PDF 的 PR 链接，或明确维持旧稿范围与缺口>
- 剩余风险与未验证项：<如实列明，如 DSH / Langfuse / 云模型>
```
