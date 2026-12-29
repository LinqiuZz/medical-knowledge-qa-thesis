# 毕业设计最终复现与验收交付手册（Issue #42）

| 项目 | 内容 |
|---|---|
| 关联工单 | [#42](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/42)（B06；关联 #16、#21、#25、#12、#14、#38） |
| 本轮实测主线 | `0101d5747bda58f2e2d363b2e3281bbddb3e9384`（2026-12-29），见下方复验记录。后文 `80c3faf` 等版本仅描述对应历史基线。 |
| 当前交付状态 | 七模块离线复验通过。现有 Windows 工作站新建虚拟环境，尚未在全新系统独立复验。历史私有材料及独立留出结论仍须分别核实。 |
| 配套文档 | [论文图表与实验证据对齐](THESIS-EVIDENCE-ALIGNMENT-42.md) · [干净 Windows 实测回执与最终集成复验清单](CLEAN-ENV-VERIFICATION-42.md) · [脱敏实测结果](../benchmarks/results/delivery-acceptance-42/README.md) |
| 自动化复现工具 | [benchmarks/repro_acceptance.py](../benchmarks/repro_acceptance.py) · [tests/test_repro_acceptance.py](../tests/test_repro_acceptance.py) |
| Round 3 修复复验 | 受测代码提交 `93332f0adb4f410a2f3609be74b58293d3d19e79`；**本机现有 Windows 11 环境（复用既有 `.venv`，非全新 Windows）**；`verify-live` **11/11**、`audit` 通过。见 [Round 3 回执](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0.md) 与 [原始 verify-live JSON](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0-verify-live.json) |
| Round 4 主线适配 | 受测修复提交 `4923d7c`（合入当前 main `11d9d79` 后）；**本机现有 Windows 11 环境**；仅静态 `audit` exit 0 与定向 pytest（`test_repro_acceptance.py` **37 passed**、`test_eval_admin.py` **10 passed**），**未重跑** `verify-live`/全量；见 [Round 4 回执](../benchmarks/results/delivery-acceptance-42/round4-head-4923d7c.md) |

### 2026-12-29 复验记录

本轮在现有 Windows 工作站使用 Python 3.12.7，先准备 65 个 wheel，再用仓库外新虚拟环境和 `pip install --no-index --find-links` 安装 requirements.txt、pytest 9.2.0 和 onnx 1.24.0。pip check 通过。未复用旧虚拟环境、个人配置或旧库。

| 独立验证 | 观测结果 |
| --- | --- |
| 完整导出与服务导出 | 分别 900 和 131 个文件，交付卫生通过。完整包审计 46 份文档、665 个相对链接，断链 0，6 个浏览器资源未发现远程 CDN 加载。计数对应本轮受测提交。 |
| 服务启动 | 无 benchmarks 的服务包在 Windows PowerShell 5.1 和 PowerShell 7.7 分别用临时 SQLite 启动，健康检查均为 HTTP 200、ok，Neo4j 为 unavailable。 |
| 七模块 | verify-live 11/11 通过，含注册与权限、普通与 SSE 问答、心电样例推理、发布与撤回。恢复后会话为 0，已发布版本为 2073。 |
| Git 工作树全量回归 | 2967 通过、0 失败、0 错误、26 跳过（Neo4j 22、Torch 1、本地实验材料 3），耗时 210.51 秒。 |
| 浏览器 | 使用本机已有 Chromium 与 Playwright，六组串行 70 通过、0 失败、3 跳过。双语教材用 textbooks 单跑通过。两项真实图谱对照见[独立实测](PUBLICATION-NEO4J-36.md)，受测版本与本轮仅差该文档。 |
| 可选服务 | 本轮离线环境未运行 Neo4j、Ollama DSH、Langfuse 或云模型，不能据此报告这些后端通过。 |

> **医学与合规声明**：本系统为公开资料教学与毕业设计项目，未经过独立临床医学审稿或临床验证，不构成诊疗、用药或急救建议。验收全过程禁用真实生产账号、私有医疗数据、真实患者波形与付费云模型。

---

## 1. 交付基线与文件分类清单

为满足仓库管理规范第 6–9 节及 #42“区分运行必需材料、可选实验、历史快照和私有输入”的要求，将 `origin/main`（`80c3faf`）及本机相关目录明确划分为四类：

| 分类 | 路径 / 文件 | 是否随交付版本提供 | 作用与约束 |
|---|---|---|---|
| **A. 运行必需材料（离线核心服务）** | `app/`（含 `app/api/`、`app/web/`）、`data/`、`artifacts/ecg/`、`artifacts/ecg-resnet/`、`requirements.txt`、`start.ps1`、`run.bat`、`init_db.py`、`manage.py`、`config.example.ps1` | 是（`git archive` 必含） | 无需 `benchmarks/`、无需 Node.js、无需外部 CDN 即可启动离线知识问答、Wiki、教材库、本地图谱探索、ONNX 心电推理与资料维护 |
| **B. 开发、测试与可选实验材料** | `frontend/`、`tests/`（含 `tests/browser/`）、`benchmarks/`（脚本、公开冻结题集与 `benchmarks/results/` 报告）、`training/`、`artifacts/qa-lora/`、`deploy/langfuse/`、`requirements-dsh.txt`、`requirements-langfuse.txt`、`evaluate.py`、`pytest.ini`、`docs/` | 是（完整仓库提供） | 用于前端重建、`pytest` / Playwright 回归、离线与可选评测复跑、LoRA/DSH/Langfuse 可选扩展及毕业文档交付 |
| **C. 历史快照（保留不删）** | `docs/thesis.docx`、`docs/thesis.pdf`（2026-12-14 旧稿）、`docs/基于本地知识图谱与检索增强的医疗常识问答系统设计与实现（说明书初稿）.docx`、`docs/说明书电子附录（可运行样例）.zip`、`benchmarks/results/2026-12-12/` 等早期历史目录 | 是（仅作历史留档） | 按 #42 边界**不得删除旧稿或覆盖历史报告**；不作为最新集成版的安装与数据口径依据 |
| **D. 本机私有输入与运行产物（严禁提交）** | `runtime/`（含 `knowledge.sqlite3`、`*.vectors.sqlite3`、`attachments/`、`backups/`、`worktrees/`）、`.venv/`、`config.local.ps1`、`.env`、`debug.log`、`node_modules/`、`frontend/dist/`、本机云密钥/Neo4j 密码、未公开 `sealed/` / `private/` 题集与金标、个人真实波形 | **否（绝不进 Git）** | 由 `.gitignore` 排除；交付打包与干净验收前必须经 `repro_acceptance.py` 校验确认不存在 |

### 1.1 本地历史证据

基线静态审计的 38 处断链对应以下 14 份本地文件。原引用以路径或文件名留存，便于有权限的人员核对原件。干净检出可查看下列在库说明与已提交的摘要，复算这些历史实验仍需获准取得原始材料。

| 本地文件（从仓库根目录计算） | 在库说明 |
|---|---|
| `docs/毕业设计任务书（基本目标与基本任务）.docx` | [任务书七模块验收对应表](#2-任务书原七模块验收清单t01t07) |
| `benchmarks/results/retrieval-optimization/final-20261217/report.md`、同目录下的 `model-arms/report.md`、`independent100/final-85.json`，以及 `benchmarks/results/retrieval-optimization/model-arms/af.json` | [架构升级综合报告](ARCHITECTURE-UPGRADE-20261217.md) · [外部技术调研](ARCHITECTURE-UPGRADE-RESEARCH-20261217.md) |
| `benchmarks/independent_v3.jsonl`、`benchmarks/independent_v3.manifest.json`；`benchmarks/results/independent-v3/` 下的 `bm25.json`、`bm25.rows.jsonl`、`bm25.verification.json`、`bm25.first-run.json`、`bm25.first-run.rows.jsonl`、`code-snapshot.json`、`old19-recheck.json` | [v3 检索审计报告](RETRIEVAL-AUDIT-V3.md) |

原始断链数量、扫描范围和基线提交见[干净实测回执](CLEAN-ENV-VERIFICATION-42.md)。

---

## 2. 任务书原七模块验收清单（T01–T07）

按《毕业设计任务书》“二、系统功能要求”原七模块定义，逐一映射到 `origin/main`（`80c3faf`）的实际页面入口、HTTP 接口、角色权限边界、核心用例与验收证据：

| 编号 | 任务书原模块 | 页面路由（离线 Vue / 静态页） | 对应 HTTP 接口 | 角色与权限边界 | 核心验收用例 | 离线/实测证据入口 |
|---|---|---|---|---|---|---|
| **T01** | **医疗资料管理模块**（录入、修订、审核、发布、下架、查看历史版本） | `/#admin`（资料维护：来源列表、结构化/JSON 表单、草稿审核、已下架历史、后台任务） | `POST/GET /api/revisions`、`GET /api/revisions/{rid}`、`POST /api/revisions/{rid}/review`、`publish`、`withdraw`、`rollback`、`GET /api/admin/sources`、`GET /api/sources/{source}/history`、`GET /api/admin/audit`、`POST/GET /api/admin/jobs`、`POST /api/admin/source-contracts/*` | **仅管理员**（匿名 401、普通用户 403）；管理员账号仅能通过本地 `manage.py` 创建，公开注册禁止提权；未发布草稿匿名不可读（404） | 表单/接口新增来源 → 未发布不可查 → 审核通过并发布 v1 → 修订 v2 → 下架后旧段落 404 → 版本历史与审计可查；并发/换版冲突返回 409 | `tests/test_seven_modules.py`、`tests/test_operations.py`、`tests/browser/editor-and-evidence.test.cjs`、`repro_acceptance.py verify-live` |
| **T02** | **知识图谱模块**（建立检查项目、波形与测量指标关系，支持关联查询） | `/#network`、/#network/{entity}（内置 SVG 缩放/拖拽/1–3 层探索、证据路径高亮） | `GET /api/explore/{entity}?depth=2&limit=20`（支持无 Neo4j 回退 SQLite 本地关系并显式标注 `source=sqlite`）、`GET /api/graph/{entity}`（依赖 Neo4j）、`POST /api/admin/graph/sync` | 探索与图查询公开只读；图同步仅管理员；无 Neo4j 时手动 SAG/图接口明确报错 503，不伪装成真实图查询 | 探索 `QT` 等节点 1–3 层关系与出处；无图服务时标注本地来源；真实 Neo4j 下验证换版 409 刷新与投影一致 | `tests/test_seven_modules.py`、`tests/browser/editor-and-evidence.test.cjs`、`repro_acceptance.py verify-live`（真实 Neo4j 项见未实测单列） |
| **T03** | **术语查询模块**（按名称、缩写或别名查询释义与相关条目） | `/#wiki`、/#wiki/{entity} | `GET /api/wiki`（支持 `q` 与分类过滤）、`GET /api/wiki/{entity}` | 公开只读；仅返回当前已发布版本；歧义别名返回候选列表而不强猜 | 全角 `ＱＲＳ`、带空格 `qrs 波群`、英文别名 `QRS complex`、缩写 `SR` 查询均正确解析并返回释义、易混点、相关关系与当前版本出处 | `tests/test_seven_modules.py`、`tests/browser/editor-and-evidence.test.cjs`、`repro_acceptance.py verify-live` |
| **T04** | **检索增强模块**（按问题选择文档或图谱检索，支持同题对比） | `/#ask`（模式选择与「三路对照」）、`/ui/eval.html`（离线评测看板）、`/#admin-eval`（管理员评测看板） | `POST /api/qa`（`mode=auto/rag/sag/sag2/fusion/hybrid`、`decision=local/trained/jev`）、`POST /api/qa/compare`（`?expanded=true`）、`GET /api/evaluation/*`、`GET /api/admin/evaluation/*` | 问答与公开冻结看板只读；管理员评测看板仅管理员（401/403）；无 Neo4j 时 `mode=sag` 与 `/api/qa/compare` 返回 503，自动模式优雅回退 RAG/SAG2 | 自动本地规则与 `decision=trained` 选路；有 Neo4j 时同题双路/三路对照共享版本集并记录耗时与引用；离线跑 `benchmarks.retrieval` 与 `benchmarks.acceptance` | `tests/test_router.py`、`tests/test_retrieval100.py`、`benchmarks/acceptance.py`、`benchmarks/retrieval.py`、`repro_acceptance.py verify-live` |
| **T05** | **医疗常识问答模块**（拆分复合问题，逐项回答并标明缺少依据的部分） | `/#ask`（普通与流式 SSE 问答、附件上传、历史保存）、`/#history`（个人历史与连续追问）、`/#profile` | `POST /api/qa`、`POST /api/qa/stream`（SSE `data: {"type":"stage"|"delta"|"result"|"error"}`）、`POST/GET/DELETE /api/attachments`、`GET/DELETE /api/history`、`/api/auth/*` | 访客可匿名问答（不存历史）；普通用户历史按账号隔离（跨账号 404），`reply_to` 校验归属与版本；附件按账号隔离，离线可用 `semantic=false` | 复合两问按序返回 `subanswers`；缺证返回 `insufficient` 或 `partial`；急症/诊疗触发前置 `urgent`/`clinical` 且空引用；SSE 流与同步语义一致；普通用户连续追问 `clarify`→选定→回答 | `tests/test_local_safety.py`、`tests/test_accounts.py`、`tests/test_r2_baseline.py`、`tests/browser/attachments.test.cjs`、`benchmarks/followup.py`、`repro_acceptance.py verify-live` |
| **T06** | **答案溯源模块**（逐条查看原文摘录、发布机构、资料版本及原文链接） | 问答/Wiki 引用弹窗、`/ui/books.html`（Open RN 教材原文对照）、`/ui/book-study.html`（离线教材逐题页） | `GET /api/evidence/{pid}`、`GET /api/textbooks`、`GET /api/textbooks/search` | 公开只读；严格按当前已发布版本过滤，下架/换版后旧段落编号返回 404，防止脏引用回读 | 从回答 `citations` 逐条调用 `/api/evidence/{pid}` 核对原文摘录、机构与版本号；下架后回读失效；教材搜索与中英对照段落可读 | `tests/test_textbooks.py`、`tests/browser/editor-and-evidence.test.cjs`（含 `HEARTQA_TEST_PROFILE=textbooks`）、`repro_acceptance.py verify-live` |
| **T07** | **心电样例分析模块**（导入展示 12 导联心电波形，给出模型候选标签并支持围绕标签追问） | `/#ecg`、/#ecg/{sample_id}（12 导联绘制、扫描读数、本地 JSON 导入与错误隔离） | `GET /api/samples`、`GET /api/samples/{sample_id}`、`GET /api/ecg/model`、`POST /api/ecg/analyze` | 公开只读/CPU ONNX 本地推理；仅接受去标识公开教学 12 导联（100 Hz、1000 点、mV）波形；错误格式/溢出/NaN 严格返回 422 且保留前端原样例状态 | 3 条 PTB-XL 公开测试折样例回传与内置 CNN ONNX 推理一致（00009 含 NORM/SR）；从候选标签 `wiki_url` 跳 Wiki 并围绕标签追问；异常导联/单位/NaN 返回 422 | `tests/test_seven_modules.py`、`tests/test_onnx.py`、`tests/browser/editor-and-evidence.test.cjs`、`repro_acceptance.py verify-live` |

---

## 3. 核心文档口径对齐核查（端口、版本、语料统计与可选服务）

核查 `origin/main`（`80c3faf`）中 `README.md`、`START_HERE.md`、`docs/ARCHITECTURE.md`、`docs/HANDOFF.md`、`benchmarks/README.md` 与实际运行时 `/health` 返回值，下表保留原基线核查结果。本分支已对齐默认种子、语料统计和 evaluate.py 运行前提。静态审计遇到断链、外部 CDN 或交付目录违规时返回非零。目录检查仅识别常见风险，交付仍需密钥扫描和人工隐私复核。

| 核对维度 | 运行时真实值（`80c3faf` 实测） | `README.md` / `START_HERE.md` | `docs/ARCHITECTURE.md` | `docs/HANDOFF.md` | `benchmarks/README.md` | 核对结论 |
|---|---|---|---|---|---|---|
| 默认 HTTP 端口与监听 | `127.0.0.1:8791`（`start.ps1` / `run.bat`） | `127.0.0.1:8791` | 未冲突 | `8791` | `8791` | **一致** |
| Neo4j Bolt 端口说明 | 按 `NEO4J_URI` 决定（默认未启用） | `bolt://127.0.0.1:7687` | 未写具体端口 | 历史记录写 `17687`（注明换机器按实际填写） | 未写固定端口 | 需注意本机实装端口与 `config.example.ps1`（7687）一致 |
| 默认种子配置 `ECG_SEED_PROFILE` | `textbooks` | `textbooks` | L5 写 HPO 扩展库；L15 留存旧句“53 份来源共 97 段” | L84 仍写旧 `zhmix` | L7 仍写“当前默认使用 zhmix” | **存在漂移**：`ARCHITECTURE.md`、`HANDOFF.md`、`benchmarks/README.md` 滞后于 `textbooks` 默认库 |
| 默认有效语料统计（问答库） | **2,073 来源 / 2,207 段落 / 2,421 实体 / 2,506 关系** | 一致（2,073 / 2,207 / 2,421 / 2,506） | 滞后（L15 写 53/97） | 滞后（L84 写 2,067 / 2,140 / 2,371 / 2,407） | 滞后（按 `zhmix` 描述） | 以 `README.md`、`START_HERE.md` 及 `/health` 实测为准 |
| 默认开放教材库统计 | **6 本书 / 98 章节 / 13,575 英文原文段** | 一致（6 / 98 / 13,575） | 未更新 | 未列出 | 未列出 | 以 `/health.textbooks` 与 `data/books/README.md` 为准 |
| 浏览器静态资源无远程 CDN | `app/web/*` 零远程 `<script>/<link>/@import`；`/docs` 使用本地 `/assets/swagger/*` 且 `validatorUrl: None` | 声称无需 Node 或外部 CDN | 一致 | 一致 | 一致 | **实测通过**（仅用户主动点击的 HPO 外部参考超链接不在页面加载时请求） |
| `evaluate.py` 前置条件 | 需先启动本地服务**且连接真实 Neo4j**（否则第 7 条 `sag` 返回 503） | `README.md` L269 紧接 `pytest -q` 后直接给出，未注明需先启服务及 Neo4j | — | — | — | **引导缺口**：需在安装与测试清单中明确标出 |
| 可选服务（Neo4j / DSH / Langfuse / 云模型） | 默认全部关闭或 `unavailable`；未配置时不阻止基础离线问答 | 一致 | 一致 | 一致 | 一致 | **一致** |

---

## 4. Windows 环境依赖、PowerShell 支持范围与干净安装步骤

### 4.1 环境依赖清单

| 类别 | 组件与版本要求 | 必需性 | 说明 |
|---|---|---|---|
| 操作系统 | Windows 10 / 11（64 位） | 必需 | 本次实测环境：Windows 11 (`10.0.26200`) |
| Python | **Python 3.12（64 位）**（实测 `3.12.7`） | 必需 | 与 `requirements.txt`（`onnxruntime==1.27.0`、`numpy==2.4.4`、`pydantic==2.13.4` 等 cp312 wheel）锁定匹配 |
| 基础运行依赖 | `requirements.txt`（13 个锁定顶层包：FastAPI 0.138.0、Uvicorn 0.49.0、Pydantic 2.13.4、neo4j 6.4.1、httpx 0.28.1、swagger-ui-bundle 1.1.0、LangGraph 1.2.10、NumPy 2.4.4、ONNX Runtime 1.27.0、python-multipart 0.0.34、pypdf 7.4.0、Pillow 12.3.0、cryptography 51.0.1） | 必需 | 安装后即可离线运行全部基础模块、Swagger UI 与内置 ONNX 心电推理 |
| 基础测试依赖 | `pytest`、`onnx` | 测试必需 | 对应 `.github/workflows/ci.yml`；缺 `onnx` 时 `tests/test_onnx.py` 会跳过 1 项 |
| Node.js + Playwright Chromium | Node.js（实测 v25.6.0）+ `playwright@1.62.1` + Chromium | 浏览器回归 / 前端重构可选 | 日常启动与离线演示**不需要** Node.js（前端已预构建在 `app/web/`） |
| Neo4j Community | 5.26.12（或兼容 Bolt 实例） | 可选（SAG / 对照必需） | 未启动时 `neo4j=unavailable`，手动 `sag`/`compare` 返回 503 |
| Ollama + `requirements-dsh.txt` | Ollama 本地 `qwen3.5:4b` + `deepseek-harness-sdk==0.2.3a3` | 可选（`reviewer=dsh`） | 默认 `reviewer=none`，演示默认使用本地规则校验 |
| Langfuse + `requirements-langfuse.txt` | 自托管 Langfuse + `langfuse==5.3.0` | 可选（可观测性） | 默认关闭，不影响问答结果 |
| 云模型 API（JEV/WeMM/Lingshu/Qwen） | 外部付费 API Key | **毕业验收禁用** | 仅本机可选配置；本次验收严禁配置或发起外网调用 |

### 4.2 Windows PowerShell 5.1 与 PowerShell 7 支持范围对比

| 脚本 / 操作 | Windows PowerShell 5.1（实测 `5.1.26100.9818`） | PowerShell 7+ (`pwsh`) | 实测说明与规避建议 |
|---|---|---|---|
| `.\start.ps1 -Python ... -Port ...` | **支持（已实测通过）** | 预期兼容（本机未安装 `pwsh`，**未实测**） | 无 PS 7 专属语法，在 PS 5.1 干净目录下实测 `/health` 返回 HTTP 200 |
| `init_db.py` / `manage.py` / `pytest` / `benchmarks/*` | **支持（已实测通过）** | 预期兼容（**未实测**） | 建议统一设置 `$env:PYTHONUTF8 = '1'` 避免中文控制台编码乱码 |
| `config.example.ps1` 的 `Read-HeartQASecret`（Round 3 修复） | **支持**（2026-12-19 本机 PS `5.1.26100.9818` 实测：点源后 helper 存在，stdin 重定向可读入测试口令且退出码 0） | 预期兼容（本机无 `pwsh`，**未实测**） | 不再使用 PowerShell 7 专属隐藏输入开关；交互路径用 `Read-Host -AsSecureString` 与 `SecureStringToBSTR`，转换后 `ZeroFreeBSTR`。`README.md` 的 Neo4j 示例先点源模板再调用 helper |
| `docs/R2-BASELINE.md` 第 2.1/2.2 节脚本（Round 3 修复） | **语法兼容**（静态审计 0 findings；用 `Assert-NativeSuccess` 显式检查 `$LASTEXITCODE`，不依赖 PS 7.3 变量或 `py`） | 预期兼容（**未实测**） | 整段安装/夹具流程未在全新环境重跑；本轮只验证了语法与文档一致性，不把静态检查冒充端到端环境复现 |
| `run.bat`（Round 3 修复） | 改用 PATH 中的 `python -m venv .venv`，不依赖 Windows `py` 启动器；若 `python` 非 3.12 可改用其完整路径 | 同一脚本 | 不再写死 `py -3.12`；创建失败会提示安装 64 位 Python 3.12 并给出绝对路径替代方式。本机现有 `.venv` 未重装，全新安装未在 Round 3 重跑 |

> **Round 3 兼容性修复**：上表三行是 2026-12-19 复审（恢复自 `80c3faf` 基线实测）后的修复状态。PS 5.1 的历史不兼容发现保留于 [CLEAN-ENV-VERIFICATION-42.md](CLEAN-ENV-VERIFICATION-42.md) 与旧回执中；新回执与复验命令见 [本目录结果索引](../benchmarks/results/delivery-acceptance-42/README.md)。Round 3 的 live 回执运行在**本机现有 Windows 11 环境**（复用既有 `.venv`），不是全新 Windows 安装验收，也没有重跑 958 项历史全量测试。

### 4.3 干净安装步骤（严格区分首次联网安装与预置轮包离线安装）

以下步骤默认在**不带个人配置、旧 `.venv`、旧 `runtime/`** 的干净目录执行（假设当前工作目录为干净导出目录 `E:\heartqa-clean`）：

#### 步骤 A：从固定提交导出干净目录（可选 `--without-benchmarks` 验证独立服务）
```powershell
# 在已有仓库目录执行，避免污染主检出与其他工作树
python benchmarks/repro_acceptance.py export-clean --repo E:\毕设 --commit 80c3faf802d1dba7988464b2a1b796968ef6d901 --dest E:\heartqa-clean
```

Round 3 起 `export-clean` 会在同父目录暂存后整体替换 `--dest`，旧 `.venv/`、`runtime/` 或旧文件不会残留在“干净”导出中；导出目录的交付卫生检查（密钥/金标/运行残留等）失败时返回非零。`--without-benchmarks` 现在同时保留 `config.example.ps1`、`run.bat`、`README.md`、`START_HERE.md` 等运行必需文件。

#### 步骤 B：清理当前进程环境变量（防止继承本机密钥或开发库路径）
```powershell
Get-ChildItem Env: | Where-Object Name -Match 'KEY|TOKEN|SECRET|PASSWORD|^ECG_|^HEARTQA_|^NEO4J_|^LANGFUSE_|^WEMM_|^JEV_|^LINGSHU_|^QWEN_|^TYPESAFE_|^OLLAMA_|^PYTHONPATH$' | ForEach-Object { Remove-Item "Env:$($_.Name)" }
$env:PYTHONUTF8 = '1'
```

#### 步骤 C-1：首次联网安装（或同时制备离线轮包目录）
```powershell
Set-Location E:\heartqa-clean
# 需要 PATH 中的 python 为 64 位 3.12；否则把 python 替换为 Python 3.12 完整路径
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
# 如需运行自动化测试，另装测试依赖：
& $py -m pip install pytest onnx

# 可选：为无网答辩/验收机器预先缓存离线 wheelhouse
& $py -m pip download -r requirements.txt pytest onnx -d E:\heartqa-wheelhouse
```

#### 步骤 C-2：依赖已就绪后的完全离线安装（无外网环境）
```powershell
Set-Location E:\heartqa-clean
# 需要 PATH 中的 python 为 64 位 3.12；否则替换为完整路径
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install --no-index --find-links E:\heartqa-wheelhouse -r requirements.txt pytest onnx
```

---

## 5. 数据准备、启动顺序、测试入口与离线备用演示清单

### 5.1 数据准备与语料配置切换
- **内置随仓数据（零外部下载即可运行）**：`data/knowledge.json`、`data/ecg-atlas.json`、`data/cardio.json`、`data/hpo.json`、`data/zh-cardiology.json`、`data/zh-sources.json`、`data/books/`（6 本 Open RN 教材）、`data/samples.json` 与 3 条 PTB-XL 公开波形（`00001_lr`、`00009_lr`、`06251_lr`）、`data/route-model.json`、`data/sag2-scorer.json`、`artifacts/ecg/` 与 `artifacts/ecg-resnet/` ONNX 模型。
- **语料档案（`ECG_SEED_PROFILE`）**：
  - `textbooks`（**当前默认**）：2,073 来源、2,207 问答段落、2,421 实体、2,506 关系 + 6 教材 98 章节 13,575 段；
  - `zhmix` / `extended` / `full` / `core`：仅在复现对应历史评测时用于**新建独立空库**（切勿覆盖日常库）。
- **演示库隔离**：每次演练资料修改/下架前，指定独立 `$env:ECG_DB = 'runtime/demo.sqlite3'`、`$env:ECG_ATTACHMENT_DIR = 'runtime/demo-attachments'`，有 Neo4j 时同步更换 `$env:ECG_GRAPH_SCOPE`。

### 5.2 标准启动顺序（依赖就绪后可完全断网）
1. **（可选）启动 Neo4j**：仅在需要固定 `SAG`、`hybrid` 或 `/api/qa/compare` 时先启动本机 Neo4j 实例并在同一终端设置 `NEO4J_URI`、`NEO4J_DATABASE`、`NEO4J_USER`、`NEO4J_PASSWORD`（严禁把密码写入受版本控制的文件）。
2. **（可选）启动 Ollama / Langfuse**：仅在需要 `reviewer=dsh` 或观测追踪时启动，常规答辩与离线验收保持关闭。
3. **初始化数据库（幂等）**：
   ```powershell
   & .\.venv\Scripts\python.exe init_db.py
   # 预期输出：已发布来源 2073 / 全文索引段落 2207 / SQLite ok
   ```
4. **（按需）创建隔离管理员账号**（仅用于 T01 资料维护与 `/#admin-eval` 演示，口令 >= 12 字符）：
   ```powershell
   & .\.venv\Scripts\python.exe manage.py demo_editor
   ```
5. **启动 FastAPI 服务（默认回环 `127.0.0.1:8791`）**：
   ```powershell
   .\start.ps1 -Python .\.venv\Scripts\python.exe -Port 8791
   ```
6. **就绪检查**：浏览器或脚本访问 `http://127.0.0.1:8791/health`，确认 `status == "ok"`、`rag == "ready"`、`published_sources == 2073`、`inventory.passages == 2207`、且断网演示时云模型标志均为 `false`/`disabled`。

### 5.3 测试与离线评测入口总表

**分开准备三个目录。** 先在未启动的完整导出包运行 audit，再执行 verify-live。浏览器测试使用另一份副本，避免运行生成的 runtime 目录影响交付卫生检查。全量 pytest 使用同一提交的独立 Git 工作树，保留 Git 对象和历史。虚拟环境放在三者之外，下面的命令从原仓库根目录执行，假定已在同级目录准备好独立虚拟环境。

```powershell
$sha = git rev-parse HEAD
$py = (Resolve-Path ..\venv\Scripts\python.exe).Path
git worktree add --detach ..\qa-checkout $sha
if ($LASTEXITCODE -ne 0) { throw '创建验收工作树失败' }
Push-Location ..\qa-checkout
try { & $py -m pytest -q -rs } finally { Pop-Location }
```

在无 .git 的完整导出包与浏览器共用目录时，实测 6 失败、17 错误。20 项依赖 git show，2 项依赖 git rev-parse，另 1 项因 runtime 残留未通过卫生检查。不要跳过这些断言或删除用户数据来获得通过结果。

| 验收层级 | 命令（在对应目录执行，`$py` 指向外部虚拟环境） | 前置条件 | 覆盖范围 |
|---|---|---|---|
| **1. 交付静态体检** | `& $py benchmarks/repro_acceptance.py audit --root .` | 仅 Python 3.12 | 浏览器零 CDN、Swagger 本地化、文档相对链接扫描、PS 5.1 兼容性、交付卫生（密钥/金标/运行残留）与核心指标 AP/AUROC/F1 同分母复算；任一硬门禁失败返回非零 |
| **2. 断网七模块端到端验收** | `& $py benchmarks/repro_acceptance.py verify-live --workdir . --python $py`；可加 `--source-commit <sha> --source-clean-export --operator <name> --environment-class existing-workstation --environment-note "<说明>"` 写入 9.2 溯源字段 | 仅需 `requirements.txt`（零外网、零 Neo4j） | 自动启停隔离回环服务，覆盖 T01–T07、注册/登录/401/403、普通与流式 SSE 问答、安全分流、附件离线上传、备份恢复；T04/T05 还验证历史包含刚保存的会话、`clarify` 后选定主题并得到 `answered`；结果带 `provenance`（提交、工作树/导出状态、Python 与包版本、脚本/输入哈希、语料/模型版本、配置、命令、时间与执行人） |
| **3. 离线全量单元测试** | `& $py -m pytest -q -rs` | `requirements.txt` + `pytest` + `onnx` | 全量单元与集成回归；无 Neo4j 与私密输入时自动标注 skip 项及原因（绝不将 skip 计为通过） |
| **4. 真实 Neo4j 集成测试** | 设置 `ECG_TEST_BOLT`、`NEO4J_USER`、`NEO4J_PASSWORD` 后运行 `& $py -m pytest -q -rs` | 独立测试 Neo4j 实例 | 补跑被跳过的 22 项真实 Bolt 图数据库测试 |
| **5. 浏览器端到端回归** | 配置 `NODE_PATH` 与 `HEARTQA_PYTHON` 后运行 `node --test tests/browser/editor-and-evidence.test.cjs tests/browser/attachments.test.cjs`；再设 `HEARTQA_TEST_PROFILE=textbooks` 补跑教材用例 | Node.js + Playwright Chromium | 桌面与 390px 窄屏 UI、登录短片、波形扫描与异常导入、修订审批下架、连续追问、附件上传（共 23 项；无 Neo4j 跳过 2 项） |
| **6. 离线评测与性能回归** | `& $py -m benchmarks.retrieval`、`& $py -m benchmarks.scale`、`& $py -m benchmarks.followup`、`& $py -m benchmarks.followup --extra`、启动 `ECG_SEED_PROFILE=full` 服务后运行 `& $py -m benchmarks.acceptance --port <PORT>`（及 `--audit`/`--modules`/`--challenge`） | 纯本地离线（无需云密钥/Neo4j；加 `--sag` 与运行 `evaluate.py` 需 Neo4j） | retrieval100 BM25、1,000 段 5 并发压力、连续追问回归、七模块 48 道冻结题（14+12+12+10） |
| **7. 公开四臂摘要复算** | `& $py -c "import json; from benchmarks.architecture_ablation import load_fixture, verify_report; assert verify_report(json.load(open('benchmarks/results/architecture-ablation-public-20261218/ablation-report.json', encoding='utf-8')), load_fixture())"` | 仅 `requirements.txt` | 校验 Round 9 公开合成 12 题四臂报告 `report_digest` 与输入一致 |

### 5.4 数据恢复、回退与离线备用演示清单

- **数据备份与演练恢复**：
  ```powershell
  $py = ".\.venv\Scripts\python.exe"
  $bak = & $py -m app.backup
  & $py -m app.backup --restore $bak runtime/recovered.sqlite3
  # 恢复后自动撤销旧会话、重建 FTS5 全文索引并记入审计；启动时指定 ECG_DB=runtime/recovered.sqlite3 核对来源数与引用
  ```
- **版本回退步骤（本机验收服务）**：
  1. 停止当前 Uvicorn 进程（`Ctrl+C`），保留原故障目录与数据库文件以便排查；
  2. 使用 `benchmarks/repro_acceptance.py export-clean --commit <known_good_sha> --dest E:\heartqa-rollback --without-benchmarks` 导出已知可用基线（如当前 `80c3faf`）；
  3. 用离线 wheelhouse 安装 `.venv`，使用独立临时 `ECG_DB` 启动并在原端口核对 `/health` 返回 HTTP 200；
  4. 主线仓库如需撤销已合入改动，按[仓库管理规范](REPOSITORY_MANAGEMENT.md)开 revert PR，**严禁强推或改写 `main` 历史**。
- **答辩断网备用演示路线（5 分钟零外网降级预案）**：
  1. 预先在演示电脑完成 wheelhouse 离线安装与 `init_db.py`，确认不加载 `config.local.ps1`、不依赖任何外部 CDN 或外网原文站点；
  2. 全程使用「本地规则」或「本地模型 · 实验」+ `extract` 摘要生成；
  3. 演示顺序：① 首页短片与登录/访客进入 → ② 心电样例 `ptbxl-00009` 12 导联扫描、候选 `SR` 跳 Wiki 并追问 → ③ 问答页普通/流式提问（复合两问 + 证据不足 + `urgent`/`clinical` 安全分流）并展开本地引用弹窗与 `/ui/books.html` 教材中英对照 → ④ `/#network/QT` 本地关系图（若现场无 Neo4j，诚实说明 `source=sqlite` 且展示随仓留存的三路对照离线看板 `/ui/eval.html`）→ ⑤ 在隔离演示库登录管理员展示新增→审核→发布→下架→审计闭环。

---

## 6. Round 3 修复复验（受测 `93332f0`，现有 Windows 11 环境）

Round 2 复审指出的交付卫生、干净导出、PowerShell 5.1 兼容与 §9.2 溯源问题在提交 [`93332f0`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/93332f0adb4f410a2f3609be74b58293d3d19e79) 修复（修复前评审提交 `87c0224`）。对该提交做完整 `git archive` 干净导出（553 个文件、`hygiene.passed=true`）后，使用**本机现有环境**的 Python 3.12.7 解释器复跑：

| 项目 | 结果 |
|---|---|
| `verify-live` | **11/11 通过**，`all_executed_passed=true`；`duration_ms=9687`；11 项原始观测值在回执 `checks` 中 |
| T04/T05 追加断言 | 历史非空且包含刚保存会话；`clarify` 后选定 `SR` 得到 `answered`；附件上传/问答/删除均 `200` |
| `audit` | 零远程 CDN、30 篇文档 0 断链、PS 5.1 兼容 0 findings、交付卫生通过（扫描 513 个文本文件）、AP/AUROC/F1 同分母复算一致 |
| §9.2 溯源 | `provenance.schema=delivery-acceptance-42-provenance-v1`：受测提交、干净导出来源、Python 与 13 个锁定包版本、脚本/requirements/10 个输入哈希、语料计数、模型版本、配置、命令、时间与执行人 |
| 定向测试 | `pytest tests/test_repro_acceptance.py -q -rs` → **34 passed**（本机现有环境） |

证据文件：[Round 3 回执说明](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0.md) · [verify-live 回执](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0-verify-live.json) · [audit 回执](../benchmarks/results/delivery-acceptance-42/round3-head-93332f0-audit.json) · [证据索引](../benchmarks/results/delivery-acceptance-42/README.md)。

> **不是全新 Windows 验收**：Round 3 复用工作区既有 `.venv`，未重新安装系统/依赖，也没有重跑 958 项历史全量测试。`clean-main-80c3faf.json` 的 2026-12-19 全新环境记录保持不变；本节的 `existing-workstation` 结果不替代真正的全新机器复验，也不宣称最终毕业验收完成。

---

## 7. Round 4 当前主线适配（受测 `4923d7c`，仅静态 audit 与定向测试）

2026-12-25 在独立 worktree 将 PR #62 head `f195c096` 合入当前 `origin/main` `11d9d79`（merge commit `b098de1`）。合并树原来的 `audit` 因当前 main 新增内容在三类失败 exit 1：`ARCHITECTURE-UPGRADE-TEST-REPORT-20261218.md` 仍链接已被 #51 集成移除的 `tests/test_qualification_adapter.py`；`config.example.ps1` 的 SMTP 密码示例仍用 PS7-only 的 `Read-Host -MaskInput`，`docs/R2-BASELINE.md` 新增的第 4/5 节仍写 `py -3.12`；卫生扫描把 `tests/test_eval_admin.py` 的测试哨兵 `must-not-leak` 误报为 `credential_assignment`。修复提交 `4923d7c` 后：

| 项目 | 结果 |
|---|---|
| `audit` | **exit 0**：浏览器零远程 CDN；39 篇文档 612 条相对链接 0 断链；PS 5.1 兼容 finding=[]；交付卫生通过（633 个文本文件）；提交指标同分母复算一致 |
| `tests/test_repro_acceptance.py` | **37 passed**（13.12s；本机现有环境） |
| `tests/test_eval_admin.py` | **10 passed**（3.49s；未改 main 测试断言） |

本轮只记录静态 `audit` 与上述定向 pytest，**未重跑** `verify-live`、全量 pytest、Playwright 或全新环境安装，因此不是最终毕业验收，也不把旧 `80c3faf` / Round 3 回执当成本轮实测。证据与边界见 [Round 4 回执](../benchmarks/results/delivery-acceptance-42/round4-head-4923d7c.md) 与 [audit JSON](../benchmarks/results/delivery-acceptance-42/round4-head-4923d7c-audit.json)；历史回执保持原样。
