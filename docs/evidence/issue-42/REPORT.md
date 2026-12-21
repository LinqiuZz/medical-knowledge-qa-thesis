# Issue #42 本地候选验证报告：干净 Windows 环境复现与交付核对

日期：2026-12-21  
分支：`backend1/42-delivery`  
基线：`ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`（本地 main 快照；上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6`）  
工程验收证据提交：`3fb17452db8410bff35e18b575ed8baa64de58af`（基线 `ab22a1b` 的直接子提交）；其后为 SHA 回填提交 `9a3886728403a16a080d5b5c76c5d54ab1b06908` 与 #21 预验收回执追加提交（最终分支 HEAD 见交付回执）
PR #62：**保持未复验**（无完整校验快照，按规则不下载，不重写 PR #62）  
范围：只新增 `docs/evidence/issue-42/` 下的报告、回执、清单与可重跑脚本；未改 `app/*.py`、`frontend/`、`data/`、`benchmarks/results` 历史报告、论文 docx/pdf，未删除旧稿，未访问 GitHub/远端。

## 1. 结论摘要

- 已从基线 `ab22a1b` 用 `git archive` 导出 548 个文件的干净目录（不含 `.git`、`config.local.ps1`、`runtime`、旧 `.venv`、`node_modules`），在隔离 venv 中联网安装 `requirements.txt` 成功。
- 清空云密钥/Neo4j 变量并用不可达代理模拟断网后：`start.ps1` 在 Windows PowerShell 5.1 启动成功；注册/登录/普通问答/流式问答/ECG 样例/附件/管理端草稿审核发布下架回滚/审计/任务/看板/备份恢复等 35 项实测 API 检查全部通过；默认库 `/health` 与 README 的语料统计一致（2,073 来源 / 2,207 段 / 2,421 实体 / 2,506 关系；教材 6 本 / 98 章 / 13,575 段）。
- 离线全量 pytest：**996 passed, 24 skipped, 0 failed**（248.55s）。浏览器：editor-and-evidence 默认 19 passed / 3 skipped，教材 profile 单独补跑 1 passed，attachments 1 passed；共 21 项执行通过，2 项需真实 Neo4j 未执行。
- 未通过/未执行的部分保留待验收：真实 Neo4j 集成（本机无 Neo4j）、PowerShell 7（无 `pwsh`）、Python 3.12（仅有 3.14.6）、Ollama/DSH、Langfuse、云端付费模型、LoRA 基座、缺失 PR 快照（#55/#56/#57/#60/#62）、#35/#41/#40，以及 #21（以后端2 固定版本回执为准）。
- 文档/交付核对发现若干漂移：默认库统计在 README/START_HERE 正确，但 HANDOFF、ARCHITECTURE 与验收文档有旧数字/旧路径；39 个失效本地链接（私有 runtime 结果、缺失任务书 docx）；`tests/browser/README.md` 仍写“9 项”；`evaluate.py` 无 Neo4j 不可完整运行；七模块报告复现命令缺 `ECG_SEED_PROFILE=full`；论文 Word/PDF 为 12 月 12–13 日旧稿，未覆盖七模块及当前语料。
- 未发现随版本分发的凭据、私有数据库、个人心电波形或冻结金标；发现旧初稿 docx 文档属性含个人名“归 林”，主 `thesis.docx` 元数据为空。

## 2. 环境、干净导出与依赖安装

| 项 | 实测值 / 方法 | 结果与说明 |
|---|---|---|
| 干净导出 | `git archive --format=zip -o %TEMP%\issue42-ab22a1b.zip ab22a1b`，解压到 `%TEMP%\issue42-clean-export` | 548 个文件；无 `.git`/`config.local.ps1`/`runtime`/`.venv`/`node_modules` |
| OS / Shell | Windows；Windows PowerShell `5.1.26100.9818` | `start.ps1 -Port 8791` 在 PS 5.1 实测启动成功 |
| PowerShell 7 | `Get-Command pwsh`、`where pwsh` | **未安装**（退出码 1），PS 7 路径未实测；START_HERE/config.example.ps1 的 PS 7 + Neo4j 步骤未验证 |
| Python | `python --version` = 3.14.6；`py -0p` 仅 3.14 | 项目 README 目标 3.12；**环境差异**，未在 3.12 实测 |
| Node / npm | v24.19.0 / 11.17.0 | 前端 `npm ci`、`npm run build` 成功 |
| Chrome / Playwright | Chrome `159.0.8154.59`；Playwright `1.62.1`（`%TEMP%\heartqa-browser-deps\node_modules`） | 浏览器测试通过 Chrome 可执行文件运行 |
| pip / PyPI | pip 26.1.2；`pip index versions fastapi` 可达 | 联网安装成功，退出码 0 |
| 依赖安装 | `.venv\Scripts\python.exe -m pip install -r requirements.txt pytest onnx` | 13 个固定包按 `requirements.txt` 安装；额外解析 `pytest 9.2.0`、`onnx 1.24.0`（未固定版本） |
| 可选后端 | Neo4j / Ollama / Langfuse / Docker | 均不可用：无服务/进程，7687、17687、11434、3000 端口未监听；不计为通过 |
| 断网模拟 | 清空 `TYPESAFE_API_KEY/LINGSHU_API_KEY/JEV_API_KEY/WEMM_API_KEY/QWEN_RERANK_API_KEY/NEO4J_*`，设 `HTTP_PROXY/HTTPS_PROXY=http://127.0.0.1:9`、`NO_PROXY=127.0.0.1,localhost` | 未物理断开宿主网卡（避免中断 Orca 会话）；启动、问答、流式、ECG、附件、管理端均不访问外网 |

启动与初始化实测：

```powershell
# 默认 textbooks 语料，隔离临时库
$env:ECG_DB = "%TEMP%\issue42-runtime\knowledge.sqlite3"
.\.venv\Scripts\python.exe init_db.py
# 已发布来源 2073；全文索引段落 2207；SQLite ok
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Port 8791
```

`GET /health` 返回：`status=ok`、`rag=ready`、`neo4j=unavailable`、`published_sources=2073`、教材 `books=6/chapters=98/paragraphs=13575`、`inventory={entities:2421,passages:2207,relations:2506}`、`workflow=langgraph`，模型开关全部关闭。`GET /openapi.json` 当前为 **57 路径 / 63 操作**。

## 3. 七模块映射与实测结果

映射依据：`benchmarks/results/seven-modules/report.md` 的 T01–T07、`README.md`、`START_HERE.md`、`docs/ARCHITECTURE.md`、前端页面路由与 FastAPI 路由。角色：公开读取/访客问答，普通用户可保存本人历史与附件，管理员负责资料维护与任务/看板；所有管理接口服务端校验管理员。

| 编号 | 模块 | 页面 | 主要接口 | 角色/边界 | 用例与证据 | 本次实测/结果 |
|---|---|---|---|---|---|---|
| T01 | 医疗资料管理 | `/#admin`（`Admin.vue`）、`/#admin-eval`（`AdminEvaluation.vue`） | `POST/GET /api/revisions`、`/api/revisions/{rid}/review\|publish\|withdraw\|rollback`、`/api/admin/sources`、`/api/sources/{source}/history`、`/api/admin/audit`、`/api/admin/jobs`、`/api/admin/source-contracts/*` | 管理员写；公开读 Wiki/证据；访客/普通用户访问管理接口 401/403 | `tests/test_seven_modules.py`、`tests/test_operations.py`、浏览器“administrators maintain a source…” | **通过**：草稿 201→未发布证据 404→审核 200→发布 200→v2 发布后 v1 404→下架后 Wiki 404→rollback 200 恢复；审计含 draft/approved/publish/superseded/withdrawn/rollback；任务 import 202→succeeded，graph/vectors 无配置 503；看板 dashboard/report/export.csv 均 200（CSV 145 行）；权限 401/403 通过 |
| T02 | 知识图谱 | `/#network/{entity}`（`Network.vue`/SVG） | `GET /api/explore/{entity}`（本地 SQLite）、`GET /api/graph/{entity}`（Neo4j）、`POST /api/admin/graph/sync`、jobs graph | 公开读本地关系；图谱/同步需 Neo4j；管理员同步 | `tests/test_seven_modules.py`、浏览器图谱缩放/拖拽/409 刷新 | **部分**：本地 `GET /api/explore/QT?depth=2&limit=20` 200（`source=sqlite`）；`/api/graph/QT`、手动 SAG、graph 任务均 503（Neo4j 未配置）；**真实 Neo4j 未验证** |
| T03 | 术语查询 | `/#wiki`（`Wiki.vue`） | `GET /api/wiki`、`/api/wiki/{实体或别名}`、`/api/evidence/{pid}`、`/api/textbooks` | 公开读 | `tests/test_seven_modules.py::test_visible_terms_and_default_explanations`、浏览器窄屏别名/证据弹窗 | **通过**：`/api/wiki/QRS` 200（别名、定义、引用）；`/api/evidence/{id}` 200；`/api/textbooks` 200；浏览器 QRS/别名/证据版本弹窗用例通过 |
| T04 | 检索增强 | `/#ask` 三路对照、`/ui/eval.html`（`Evaluation.vue`） | `POST /api/qa`、`/api/qa/compare?expanded=true`、`GET /api/evaluation/*` 冻结报告 | 公开问答；用户历史本人；SAG/对照需 Neo4j | `benchmarks.acceptance` 四套、浏览器 passage benchmark、`tests/test_seven_modules.py` | **通过（本地 RAG/冻结报告）**：本地 RAG 问答 200；`/api/evaluation/bridge` 200；浏览器 passage benchmark 用例通过；无 Neo4j 时 compare/sag 503 符合文档；真实 Neo4j 对照未验证 |
| T05 | 医疗常识问答 | `/#ask`（`Ask.vue`） | `POST /api/qa`、`POST /api/qa/stream`（SSE）、`/api/qa/compare`、`/api/history*`、会话 `reply_to` | 访客可问答不存历史；普通用户保存/删除本人历史；管理员/其他用户不可读 | `tests/test_seven_modules.py`、浏览器 profile/followup、`benchmarks.acceptance` | **通过**：普通问答 answered 且有引用；SSE 200 `text/event-stream`，事件 `stage→result`，最终 answered；历史保存/跨用户 404/本人删除 200/退出登录失效通过；followup 浏览器用例通过 |
| T06 | 答案溯源 | 证据弹窗（`#details`/`#inside`）、Wiki 引用、教材对照 | `GET /api/evidence/{id}`、引用 `id`/`version`/`url`、`GET /api/attachments/{id}/file` | 公开读已发布日期；下架/旧版本 404 | 浏览器“delayed reference/closed dialog/answer links carry verified path”等 | **通过**：问答引用打开的 `/api/evidence/{id}` 200；乱序回包、关闭弹窗、Escape、路径高亮与移动端无溢出用例通过 |
| T07 | 心电样例分析 | `/#ecg/{id}`（`Ecg.vue`/`Wave.vue`） | `GET /api/samples`、`/api/samples/{id}`、`/api/ecg/model`、`POST /api/ecg/analyze` | 公开；样例公开教学；不上传个人可识别波形 | `tests/test_seven_modules.py::test_all_bundled_waves_and_invalid_shapes`、浏览器 ECG 扫描/导入回退 | **通过**：3 样本 `ptbxl-00001/00009/06251`；模型 `ptbxl103-100hz-cnn-v1`；00009 分析结果与内置 `inference` 完全一致；`unit=V` 422；浏览器扫描/无效导入保留旧标签/切回样例通过 |

附件与备份恢复补充：

- 附件：`POST /api/attachments?semantic=false` 200（`has_text=true, chunks=1`），`GET /api/attachments/{id}/file` 200，带附件问答 200，删除 200；浏览器 `attachments.test.cjs` 1/1 通过。
- 备份恢复：`python -m app.backup` 生成备份（完整性 ok，会话表 0），`python -m app.backup --restore <backup> <new_db>` 恢复成功（完整性 ok、会话 0、审计含 `local-cli restore`、账号保留）；恢复库启动 `/health` 为 ok。恢复库为 2,074 来源 / 2,208 段，因临时库中新增并发布了测试来源 `issue42check`，未触碰正式库。
- 管理端草稿/审核/发布/下架/回滚与审计、任务、看板实测脚本输出见 `receipt.json` 与 `%TEMP%\issue42-api-report.json`（35/35 通过，仅记录脱敏结构，不含真实口令）。

## 4. 测试结果

### 4.1 离线全量 pytest

```powershell
python -m pytest -q
# 996 passed, 24 skipped in 248.55s
```

- 条件：干净导出 venv；清空云密钥与 Neo4j 变量；外部代理指向不可达回环；未加载 `config.local.ps1`。
- 24 项跳过原因（已用 `pytest -q -rs` 对跳过文件复核，155 passed / 24 skipped）：
  - **21 项** `requires Neo4j`：`tests/test_audit_qa.py` 20 项 + `tests/test_backend.py` 1 项。
  - **2 项** 公共检出缺少私有 v3 输入：`tests/test_multihop_ablation.py:663`（frozen v3 development suite）、`:677`（local v3 suite 或 `runtime/knowledge.sqlite3`）。
  - **1 项** 缺少本地 E2.1-R2 运行产物：`tests/test_jev_calibration_e2.py:272`。
- 与历史文档（无临时输入 937 passed / 25 skipped）不同：当前 HEAD 测试数量增加且本机无私有临时输入，**不直接与历史相减**。

### 4.2 浏览器验证

命令（干净导出为 `HEARTQA_CHECKOUT`，`NODE_PATH=%TEMP%\heartqa-browser-deps\node_modules`，`HEARTQA_PYTHON` 指向干净 venv，`HEARTQA_CHROMIUM` 指向 Chrome）：

```powershell
node --test tests/browser/editor-and-evidence.test.cjs
# tests 22, pass 19, fail 0, skipped 3
node --test tests/browser/attachments.test.cjs
# tests 1, pass 1, fail 0
$env:HEARTQA_TEST_PROFILE='textbooks'
node --test --test-name-pattern="Textbook answer" tests/browser/editor-and-evidence.test.cjs
# tests 1, pass 1, fail 0
```

- editor-and-evidence 默认（full 语料）：22 项中 19 通过、3 跳过（2 项需 `ECG_TEST_BOLT` 真实 Neo4j；1 项需 `HEARTQA_TEST_PROFILE=textbooks`）。
- 教材项在 `HEARTQA_TEST_PROFILE=textbooks` 单独补跑通过；attachments 通过。
- **实际执行通过 21 项；2 项需 Neo4j 未执行，不计通过。**
- 文档漂移：`tests/browser/README.md` 仍写“完整 9 项”，与当前 22+1 项不一致。

### 4.3 真实 Neo4j 集成

- **未执行**：本机无 Neo4j 服务、进程或监听端口（7687/17687 均为 False）。
- 表现：21 项 pytest 跳过、2 项浏览器跳过；`POST /api/qa`（mode=sag）与 `/api/qa/compare`、`/api/qa/compare?expanded=true` 返回 503“Neo4j 未配置”；`POST /api/admin/jobs {"kind":"graph"}` 返回 503。符合文档预期，但**真实 Bolt 集成、图谱同步/回滚、SAG 对照均未验证**。

### 4.4 离线评测入口

| 入口 | 条件 | 结果 |
|---|---|---|
| `python -m benchmarks.acceptance --port 8791`（默认/`--audit`/`--modules`/`--challenge`） | **需 `ECG_SEED_PROFILE=full` 新空库**（53 来源/97 段/88 实体/124 关系） | 四套全部通过、0 失败：14/12/12/10 题，`unscored_gaps=0`；summary 见 `receipt.json` |
| 同上，默认 `textbooks` 库 | 默认新装库 2,073 来源 | **失败**：`ValueError: Live sources do not match the frozen benchmark corpus`。七模块报告复现命令未注明需 `ECG_SEED_PROFILE=full`；START_HERE 只在旧心电评测处提到 full |
| `python evaluate.py --url http://127.0.0.1:8793` | full 库，无 Neo4j | **退出码 1**：RAG 6 题中 5 题匹配（“心电图包含哪些波形？”期望 `medline`，实际 `lit_t+medline`）；随后 `mode=sag` 503 触发 `raise_for_status` 退出。README 的离线入口在无 Neo4j 环境不可完整运行 |
| `python -m benchmarks.retrieval` | 离线冻结 BM25 | 通过 100/100，candidate/eligible/direct/complete=1.0，citation_precision=1.0，wrong_answer=0，P50/P95=10.22/25.75ms，failed_calls=0 |
| `python -m benchmarks.scale` | 临时库 | 通过：1,000 段/300 实体，5 并发 100 次 errors=0，full P95=339.521ms，SQLite 3.50.4 |

## 5. 文档、链接与交付卫生审计

### 5.1 语料与版本/端口对齐

- **一致项**：默认库 `/health`、`init_db.py`、README 第 79 行、START_HERE 第 85/102 行一致：**2,073 来源 / 2,207 段 / 2,421 实体 / 2,506 关系**；教材 **6 本 / 98 章 / 13,575 段**；API 默认端口 8791；Neo4j 文档版本 5.26.12（未实测）。
- **漂移项**：
  1. `docs/ARCHITECTURE.md` 第 5 行称“默认种子扩展为 HPO 2026-12-09 教学库”，与当前默认 `ECG_SEED_PROFILE=textbooks` 不符；第 15 行“当前教学库 53 份来源共 97 段”是 `full` 旧库统计，不是默认库。
  2. `docs/HANDOFF.md` 第 84 行“当前交付”写默认扩展语料 **2,067 / 2,140 / 2,371 / 2,407**，落后于当前 **2,073 / 2,207 / 2,421 / 2,506**。
  3. `docs/API-ACCEPTANCE-20261216.md` 写 OpenAPI 48 路径/53 操作，并引用不存在的 `tests/browser/service.test.mjs`；`docs/PLATFORM-ACCEPTANCE-20261216.md` 写 51 路径/57 操作；当前实测 **57 路径/63 操作**。
  4. `tests/browser/README.md` 写“完整 9 项”，当前 22+1 项；`START_HERE.md` 第 110 行称 Word/PDF 保留 12 月 14 日七模块验收数据，但论文实际为 12 月 12–13 日旧稿（见 5.4）。
  5. `README.md` 的 `evaluate.py` 入口未注明依赖 Neo4j，且 1/6 旧期望来源漂移；七模块报告复现命令未注明 `ECG_SEED_PROFILE=full`。
  6. Python 目标 3.12 与实测 3.14.6；START_HERE 要求 PowerShell 7，本机仅 5.1 实测。

### 5.2 链接与远程 CDN

- 扫描 83 个 Markdown，共 1,188 个链接（690 个相对链接、497 个外链），**39 个相对链接缺失**：
  - `docs/RETRIEVAL-AUDIT-V3.md` 16 个、`docs/ARCHITECTURE-UPGRADE-20261217.md` 14 个、`docs/ARCHITECTURE-UPGRADE-RESEARCH-20261217.md` 7 个：均指向未提交的私有 `runtime` 结果（`final-20261217`、`model-arms`、`independent-v3` 等）。
  - `benchmarks/results/e2-prep-20261217/report.md` 1 个：`../v3-p0-20261217/report.md` 缺失。
  - `benchmarks/results/seven-modules/report.md` 1 个：`../../../docs/毕业设计任务书（基本目标与基本任务）.docx` 未随版本提供。
- 远程资源：`app/web` 与 `frontend` 的 `<script src>`、`<link href>`、`@import`、`url()` 远程命中 **0**；仅 `app/web/book-study.html` 含 71 个原文外链锚点（非运行 CDN）。Vue 前端 `npm ci` 成功（37 包，0 漏洞），`npm run build` 成功，重建后的 `app/web/app.js` 与 `style.css` SHA-256 与提交版本完全一致。
- Swagger 静态资源随包安装：`/assets/swagger/swagger-ui-bundle.js` 200（1,061,579 字节），`/docs` 200。

### 5.3 凭据、私有数据与交付清单

- 干净导出初始 548 文件；`delivery-manifest.json` 记录 548 个基线文件的分类、字节数与 SHA-256（类别：runtime_required 118、optional_experiments 222、historical_results 182、docs_and_thesis 25、repository_metadata 1；私有输入不在包内）。
- 卫生检查：未发现 `config.local.ps1`、`.env`、`*.sqlite3/*.db`、私钥、运行时库、个人波形、备份；secret 模式命中 0；`runtime/`、`config.local.ps1`、`.venv/`、`node_modules/` 未进入初始导出（测试准备后临时目录才出现）。
- 冻结题库摘要全部与代码常量一致：`acceptance.json` `e8fbe1ba…`、`audit-cases.json` `351cd4f6…`、`module-cases.json` `f38e4c72…`、`challenge-cases.json` `4c88cbed…`；`benchmarks/optimization.sha256` 的 3 个文件全部匹配。
- 冻结金标/私有数据：未发现冻结金标文件；`benchmarks/e2/GoldCase.schema.json` 只是 schema，私有 E2/v3 输入不在公开检出（对应测试跳过）。
- 注意：`docs/基于本地知识图谱与检索增强的医疗常识问答系统设计与实现（说明书初稿）.docx` 的文档属性 `lastModifiedBy` 含个人名“归 林”（旧初稿，未修改）；主 `docs/thesis.docx` 的 creator/lastModifiedBy 为空。`docs/说明书电子附录（可运行样例）.zip` 为 7,261 字节历史小样例（端口 8765，Python 3.12），非当前系统交付入口。
- 关键制品 SHA-256 见 `receipt.json`（论文 docx/pdf、旧初稿、电子附录、两个 ONNX、LoRA adapter、构建前端资源）。

### 5.4 论文与证据对齐（旧稿范围与缺口）

- `docs/thesis.docx`（860,915 字节，SHA-256 `ced19823…`）与 `docs/thesis.pdf`（1,415,151 字节，`2ab065be…`，29 页，PDF 创建时间 2026-12-12）同时存在，内容相互对应；但附录 A.2 自称“按 2026 年 12 月 13 日交付状态编写”，表 6-1 为“自动化测试 79 项通过”，快速启动写“9 份发布来源、13 个段落”。
- **旧稿缺口**：未覆盖 12 月 14 日七模块验收（141 项工程测试/9 项浏览器）、当前默认语料（2,073 来源/2,207 段/13,575 教材段）、12 月 15–18 检索与架构升级（#12/#14 等）。本次不授权修改论文/docx/pdf，故明确保留旧稿范围，不宣称论文与当前交付完全对齐；页码/图表引用未逐页独立复核。
- **同分母复算示例（表 6-5）**：由 `artifacts/ecg/evaluation.json` 与 `artifacts/ecg-resnet/evaluation.json` 的测试折逐类指标按 NORM/SR/LVOLT 三类等权宏平均复算：
  - CNN：AP `(0.9050134+0.9449321+0.2245990)/3=0.6915148→0.692`；AUROC `0.9166479→0.917`；F1 `0.6484598→0.648`，与论文表 6-5 一致。
  - ResNet：AP `0.6597447→0.660`；AUROC `0.9174942→0.917`；F1 `0.6522363→0.652`，一致。
  - 分母：三类等权宏平均；测试折 2,198 条记录（train 17,418 / valid 2,183），LVOLT 阳性 18（与论文“仅 18 个阳性测试样本”一致）；`evaluation.json` 的 `onnx_sha256` 与 `artifacts/ecg*/model.onnx` 实测哈希一致。
- 未独立复核：论文其余图表/页码、历史 benchmark 报告全部数字、Langfuse 看板截图与云端记录。

### 5.5 历史开发回归、错题补救与独立留出的区分

- **历史开发回归**：acceptance 14、audit 12、module 12、challenge 10、questions-v1 30、bridge 48、mixed 48、HPO 60/52、passages 36 等，文档均注明为开发/工程回归，不能外推新题。
- **错题补救/同题复测**：bridge 首测 43/48 → 问法修复同题复测 48/48；mixed/HPO lookup/repair 等同题复测在报告/看板中单列，不并入首测。
- **独立留出/新题**：`independent` 36 题多跳首测（BM25 4/36、向量 4/36、SAG 3/36、RAG+图谱 24/36）、`independent-v2`、cardio 40 题新题（首测 30/32、回归 32/32）、textbooks 15 题等；#14 Round 9 报告仅为公开合成 12 题开发集（`evidence_class=development`），不是独立留出。
- **#12/#14**：文档记录 #12 Round 4/5/6/8 修复、本地 SnapshotGraph 四臂（非真实 Neo4j）与旧时延更正；#14 有公开合成验收报告；二者仍保持 open，无独立留出验证。
- **#38 数据清单**：本快照未见独立 #38 数据清单文件；已用 `data/`、`artifacts/*/evaluation.json`、冻结摘要与 `delivery-manifest.json` 自行核对。

## 6. 未验证/未独立复核项、缺失 PR 与剩余风险

### 未验证（不计通过）

- 真实 Neo4j 集成（21 pytest + 2 浏览器 + SAG/对照 + 图同步/回滚）。
- PowerShell 7（无 `pwsh`）；Python 3.12（无该版本，实测 3.14.6）。
- Ollama / DSH reviewer、Langfuse 部署与节点追踪/离线评分、云端付费模型（JEV/WeMM/Lingshu/Qwen 重排）、LoRA 基座。
- #35/#41 管理页与用户评测页、#40 的独立验收；**#21 双入口验收以后端2 固定版本回执为准，本报告不自行宣称通过**。
- 缺失 PR 快照：**#55、#56、#57、#60、#62**（无完整校验快照，按规则不下载、不重写、不计通过；PR #62 保持“未复验”）。
- 论文逐页图表引用/页码、全部历史报告数字的独立复核。

### 剩余风险

- 文档漂移（语料统计、默认种子描述、OpenAPI 计数、浏览器测试数量、失效链接、`evaluate.py` 与 `benchmarks.acceptance` 的前置条件）可能误导答辩复现。
- 论文旧稿与当前系统/语料不一致；若需提交更新论文，应另行同 PR 交付 Word 与 PDF 并核对页码。
- 未执行的可选后端与 Neo4j 链路仍是验收缺口；Python 3.14 通过不等于 3.12 已复验。
- 旧初稿 docx 的个人名元数据建议在公开分发前清理；本次按授权未改历史文档。

## 7. 回退步骤与可重跑命令

回退：

1. 停止服务（Ctrl+C），不要在运行中替换 SQLite 文件。
2. 代码回退：本地 checkout 到 `ab22a1b` 或上一验收提交，重新从固定提交导出干净目录并安装依赖。
3. 数据回退：`python -m app.backup --restore <备份文件> runtime/recovered.sqlite3`，将 `ECG_DB` 指向恢复库并更换 `ECG_GRAPH_SCOPE`，执行 `python init_db.py` 后启动；恢复会重建全文索引、撤销会话并写审计。
4. 内容回退：`POST /api/revisions/{rid}/rollback`（同来源早期版本）或 `/withdraw`；可选服务不配置 `NEO4J_URI`/云密钥即回退本地 RAG/本地图谱/SAG2，`HEARTQA_*` 实验开关默认关闭走原路径。

可重跑命令：

```powershell
# 证据审计与冒烟（仓库新增脚本）
python docs\evidence\issue-42\repro.py audit --root <干净导出目录>
python docs\evidence\issue-42\repro.py smoke --url http://127.0.0.1:8791

# 全量离线测试
.\.venv\Scripts\python.exe -m pytest -q
# 浏览器（干净导出为 HEARTQA_CHECKOUT，需 NODE_PATH/HEARTQA_CHROMIUM）
node --test tests\browser\editor-and-evidence.test.cjs
node --test tests\browser\attachments.test.cjs

# 离线评测：需新空库并设 ECG_SEED_PROFILE=full
$env:ECG_SEED_PROFILE = 'full'; $env:ECG_DB = '<新的临时库>'
.\.venv\Scripts\python.exe init_db.py
.\.venv\Scripts\python.exe -m benchmarks.acceptance --port 8791 --audit
.\.venv\Scripts\python.exe -m benchmarks.acceptance --port 8791 --modules
.\.venv\Scripts\python.exe -m benchmarks.acceptance --port 8791 --challenge
.\.venv\Scripts\python.exe -m benchmarks.retrieval
.\.venv\Scripts\python.exe -m benchmarks.scale

# 备份/恢复
$backup = & .\.venv\Scripts\python.exe -m app.backup
& .\.venv\Scripts\python.exe -m app.backup --restore $backup <新的恢复库路径>
```

## 8. 新增交付文件与提交记录

- `docs/evidence/issue-42/REPORT.md`：本报告。
- `docs/evidence/issue-42/receipt.json`：脱敏机器可读回执（环境、测试计数、七模块结果、漂移、未验证项、回退/复跑命令；不含口令或私有数据）。
- `docs/evidence/issue-42/delivery-manifest.json`：基线 `ab22a1b` 的 548 个受控文件分类与 SHA-256 清单。
- `docs/evidence/issue-42/repro.py`：可重跑的离线审计与本地服务冒烟脚本（本次已在干净导出与默认临时服务实测通过）。

提交记录：

- 基线：`ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`
- 工程验收证据提交：`3fb17452db8410bff35e18b575ed8baa64de58af`（新增本目录 4 个文件，不改业务代码/历史报告/旧稿）
- 元数据回填提交：`9a3886728403a16a080d5b5c76c5d54ab1b06908`，仅把上述证据提交 SHA 回填进 `REPORT.md` 与 `receipt.json` 占位字段
- #21 回执追加提交：本次在 `REPORT.md` 与 `receipt.json` 追加 #21 双入口预验收回执，不改业务代码；最终分支 HEAD `git rev-parse HEAD` 由交付回执给出。

## 9. #21 双入口配对预验收回执（后端2 本地离线候选，仅文档收录）

本节仅收录后端2 handoff 提供的 **#21 双入口配对预验收** 只读回执供 #42 交付索引引用；未重跑其测试套件、未改动其工作树，也未修改任何业务代码。该回执是**本地离线候选预验收，不是完整验收**；#42 最终验收以 后端2 该固定版本回执为准，**本报告不自行宣称 #21 通过**。

### 9.1 来源与固定候选

- 来源：后端2 handoff（只读参考；本次未重跑其套件）；原 PR #48–#51/#59 源码缺失，未复验。
- 固定候选：#25 集成 `cand25`；复验提交 `e648d13fb207df9f6fd5e60373eae3ed326c5862`（tree `566b1456eb355d20b49316e24f65852f9a26edef`，`lane-g` 重放 `21643505e6a14a8ca645e40f0a50d1c5c7c5e50c` 同 tree）。
- 最终 HEAD：`4a47a267bd17af0eafd50157e12fcfec32786412`（tree `f9fef2408b84e2e292a4eb8f58a38676c7314630`；与 `e648d13` 代码 tree 相同，仅集成报告 doc 差异）。
- 代码固定点：`eb3083716967af7608fd57146b3784f2034b3056`（tree `6742d79576e54ed6071dba28b3c0950b8ed97583`）。
- 只读路径：`C:\Users\Administrator\orca\workspaces\b2-base\lane-h-25`（分支 `cand25`）；`lane-g-21`（分支 `cand25-e648d13-acceptance`，报告 `benchmarks/results/r21-final-e648d13/report.md`）；本次核对使用本地副本 `%TEMP%\opencode\acceptance_21_report.md` 与 `acceptance_25_report.md`。

### 9.2 回执中的测试结果（未由本 worker 重跑）

| 项目 | 回执结果 |
|---|---|
| 三条既有回归 + `test_screen_routes` + `test_admission_deadline` | **23 passed** |
| scope-split | **4 passed** |
| 三入口（普通 / 完整 SSE / expanded compare）× 5 题 × 开关两态矩阵 | **118 passed**；附件/回指/规划/影子/检索/生成/外调计数均为 0；正常 P 波题计数 1/1/3；验权拒绝 6 场景零后续调用 |
| #27 测试 | **16 passed** |
| 全量 | **1289 passed / 25 skipped / 0 failed** |

### 9.3 未纳入 / 未验证（不计通过）

- 原 PR #48–#51、#59、#31 源码缺失，未复验；#55 未纳入未验证。
- #54/#72 的 200 题与独立术语未验证。
- 前端、真实模型/provider、真实 Neo4j、真实 Langfuse、CI 与 GitHub 侧上游 SHA 核对均未执行。
- 该回执为本地离线预验收，不能替代 #21 完整验收或 #42 最终验收。