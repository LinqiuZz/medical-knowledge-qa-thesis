# R2 基线接手与独立服务交付（Issue #6 / #16）

2026-12-18。本提交的父提交是 `origin/main` 的 `e406126b4b01de62939627275917a01d1edbc545`（PR #22 `feat(qa): 提交可独立检出的 R2 基线`，已合并且 `Closes #6`）。PR #22 是已有的主线基线，不是本票的交付；本票不回退 #22 清理或收录的内容，也不关闭 #6。

本票在 e406126 之上只做 #16 的 delta：把逐跳统计实现从 benchmarks 移到中立的 app.recall_ledger，让 app.recall 不再依赖 benchmarks，并补上无 benchmarks 的普通/流式验证；同时从授权候选快照 `9336f258cba4150eecd1fb9f8ba658bb32ef12d2` 补回这组公开候选模块及测试（#7–#14 等）。该候选快照基于 `1b3ecaa`，只作为取件来源，不在本分支的提交历史中。

## 1. 本票 delta 的文件范围

下表的筛选口径相对于父提交 e406126：PR #22 已包含的 R2 基线、文档和脱敏汇总保持原样；本票不把已经由 #22 清理的论文、前端或 `benchmarks/results/**` 重新带回。

| 类别 | 位置 | 处理 |
|---|---|---|
| 运行服务与契约 | `app/`（不含 `app/web/` 构建产物） | 保留；包括 FastAPI 路由、工作流、检索、资格/计划/预算等模块 |
| 测试 | `tests/`（pytest） | 保留；新增及修改的合成/回归用例 |
| 评测源码与合成夹具 | `benchmarks/` 的 Python 脚本、`benchmarks/e2/` 协议、`benchmarks/fixtures/architecture_ablation/` | 保留；不依赖真实题目即可运行 |
| 基线文档 | 本文件、[API 验收](API-ACCEPTANCE-20261216.md)、[平台验收](PLATFORM-ACCEPTANCE-20261216.md)及现有架构文档更新 | 保留 |
| 私有复现材料 | `runtime/`、`config.local.ps1`、`.env`、数据库、封存题面/金标、原始模型日志 | **不提交**；只留本机 |
| 冻结题面/金标 | `benchmarks/independent_v3.jsonl`、`benchmarks/independent100-20261216.jsonl` | **不提交**；仅保留不含题面的 manifest 摘要 |
| 论文、前端与历史结果 | `docs/thesis.*`、`frontend/`、`app/web/` 构建产物、`benchmarks/results/**` | **不在本票 delta**；父提交 e406126 已收录的 R2 文档/脱敏结果保持原样，本票不改写，也不把它们当作当前复跑结果 |

所需 Python 依赖见 `requirements.txt`（Python 3.12，无需云端密钥、Neo4j 或正式数据库即可执行合成测试）。冻结 manifest 只记录数量、版本和哈希，不含题面或金标。

## 2. 完整检出、独立服务与回退（#16 / #43）

R2 公开基线来自 [#22](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/22)（`e406126`），影子契约来自 #23（`e74361d`）。[#24](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/24)（`41180af`）将逐跳统计放入 `app/recall_ledger.py`，评测侧复用该模块。以下服务验证和回退选用已包含这些改动的 `b0be9c8`（PR #43 / `80c3faf` 补齐），历史 R2 成绩仍见第 8 节。

### 2.1 完整检出

在已有完整 Git 历史的仓库根目录打开新的 Windows PowerShell 5.1 或 PowerShell 7+ 会话，使用 Python 3.12。下文以 `python` 调用 3.12；若 PATH 中的 `python` 不是 3.12，请改用其完整路径（不依赖 Windows `py` 启动器）。以下步骤共用该会话，默认检查当前提交，不复制未提交文件。离线安装须预先备好兼容的依赖轮包（包括 pytest 和传递依赖），设置 `PIP_NO_INDEX=1` 和 `PIP_FIND_LINKS` 指向轮包目录。验收时在隔离环境阻断外网，保留本机回环。不要加载本地配置脚本。Windows PowerShell 5.1 不会因原生命令非零退出而停止，脚本用 `Assert-NativeSuccess` 显式检查 `$LASTEXITCODE`。

```powershell
$ErrorActionPreference = 'Stop'
function Assert-NativeSuccess([string]$What) {
    if ($LASTEXITCODE -ne 0) { throw "$What failed (exit $LASTEXITCODE)" }
}
$repo = git rev-parse --show-toplevel; Assert-NativeSuccess 'git rev-parse'
$revision = git rev-parse HEAD; Assert-NativeSuccess 'git rev-parse HEAD'
$root = Join-Path ([IO.Path]::GetTempPath()) ("r2-" + [guid]::NewGuid().ToString('N'))
$full = Join-Path $root 'full'
Get-ChildItem Env: | Where-Object Name -Match 'KEY|TOKEN|SECRET|PASSWORD|^ECG_|^HEARTQA_|^NEO4J_|^LANGFUSE_' |
    ForEach-Object { Remove-Item "Env:$($_.Name)" }
$env:ECG_SEED_PROFILE = 'core'
git -C $repo worktree add --detach $full $revision; Assert-NativeSuccess 'git worktree add'
Set-Location $full
python -m venv .venv; Assert-NativeSuccess 'python -m venv'
$python = Join-Path $full '.venv/Scripts/python.exe'
& $python -m pip install -r requirements.txt pytest; Assert-NativeSuccess 'pip install'
& $python -m pytest -q -rs tests/test_r2_baseline.py tests/test_local_safety.py tests/test_multihop_ablation.py; Assert-NativeSuccess 'targeted pytest'
& $python -m pytest -q -rs; Assert-NativeSuccess 'full pytest'
git diff --check; Assert-NativeSuccess 'git diff --check'
```

记录实际 SHA、通过数与跳过原因。无 Neo4j、ONNX 或受控评测材料时，相关跳过项单列。公开合成用例覆盖安全分流、逐跳统计及候选顺序。不要用正式库补齐私有用例。

### 2.2 无 benchmarks 的独立服务

继续使用上一步的变量。只从指定提交导出应用、公开数据和依赖清单。先在服务目录屏蔽 `benchmarks` 并导入应用，再单独复制公开冒烟测试。测试用 TestClient 启动应用生命周期，使用临时 SQLite，校验普通与流式响应的正文和引用一致、安全终止及教学对照。验收环境的 `PYTHONPATH` 不得包含其他应用或评测源码。

```powershell
function New-R2Service([string]$Commit, [string]$Name) {
    $dir = Join-Path $root $Name
    $archive = Join-Path $root "$Name.tar"
    New-Item -ItemType Directory -Path $dir | Out-Null
    git -C $repo archive --format=tar -o $archive $Commit app data requirements.txt; Assert-NativeSuccess 'git archive'
    tar -xf $archive -C $dir; Assert-NativeSuccess 'tar extract'
    Push-Location $dir
    try {
        if (Test-Path benchmarks) { throw 'Unexpected benchmarks directory' }
        $env:ECG_DB = Join-Path $dir 'smoke.sqlite3'
        python -m venv .venv; Assert-NativeSuccess 'python -m venv'
        $exe = Join-Path $dir '.venv/Scripts/python.exe'
        & $exe -m pip install -r requirements.txt pytest; Assert-NativeSuccess 'pip install'
        & $exe -c "import sys; sys.modules['benchmarks']=None; import app.main; print(app.main.__file__)"; Assert-NativeSuccess 'standalone app import'
        Copy-Item (Join-Path $full 'tests/test_r2_baseline.py') .
        & $exe -m pytest -q test_r2_baseline.py; Assert-NativeSuccess 'standalone smoke pytest'
    } finally {
        Pop-Location
    }
}
New-R2Service $revision 'candidate'
```

确认打印的路径位于 `candidate/app`，9 项基线测试通过。要手动启动本机服务，执行下段后另开终端访问 `http://127.0.0.1:8791/health`，完成后用 Ctrl+C 停止。测试脚本和 pytest 只用于验收。

```powershell
Set-Location (Join-Path $root 'candidate')
& .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8791
```

### 2.3 回退本机验收服务

停止候选服务后，从已知可用版本另建目录、虚拟环境和临时库。使用同一套冒烟测试核对接口兼容性。安装或测试失败时停止，保留两套目录排查。成功后在原端口启动并再次检查 `/health`。

```powershell
$knownGood = 'b0be9c8c182a9bf7a9d5590d353abc67e983ade2'
New-R2Service $knownGood 'rollback'
Set-Location (Join-Path $root 'rollback')
& .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8791
```

本流程只切换本机验收实例，不覆盖正式库、索引或 Git 历史。主线代码如需撤销，按[仓库规范](REPOSITORY_MANAGEMENT.md)另开 revert PR。停止服务后可执行 `Set-Location $repo` 和 `git -C $repo worktree remove $full` 释放干净检出。若提示存在改动，先检查并保留文件。

### 2.4 来源版本与逐票对应

授权候选快照（`9336f25`）是取件版本；本提交的可用内容已按类别整理，并去除快照提交本身。可用下面的命令在持有授权的本机从快照取阅未纳入的文件，不需要把快照纳入提交历史：

```powershell
git show 9336f25:benchmarks/multihop_ablation.py   # 取阅候选快照中的单文件
```

下表的逐票对应关系用于后续票定位既有源码；#6 的 R2 基线由父提交 e406126（PR #22）带来，不是本票新增；#7–#14 的公开候选模块随本票 delta 补齐（父提交已有的文件不重复计入）：

| 票 | 保留的模块/夹具 | 用途与边界 |
|---|---|---|
| #6 | 父提交 #22 已有：本文件、[tests/test_r2_baseline.py](../tests/test_r2_baseline.py)、[tests/test_local_safety.py](../tests/test_local_safety.py) | R2 安全分流与无密钥普通/流式合成问答；本票只加无 benchmarks 回归 |
| #7 | [app/plan_contract.py](../app/plan_contract.py) | QuestionPlan 契约；默认未接入 workflow |
| #8 | [app/qualification.py](../app/qualification.py) | 证据资格判定；默认未接入 retrieval |
| #9 | [app/model_budget.py](../app/model_budget.py)、[app/gateway.py](../app/gateway.py)、`app/workflow.py` | `HEARTQA_MODEL_LEDGER=1` 才启用的预算/追踪；默认流程不变 |
| #10 | [benchmarks/jev_calibration.py](../benchmarks/jev_calibration.py) | 离线校准；不切换默认阈值 |
| #11 | [app/subquestion_review.py](../app/subquestion_review.py) | 子问复核契约；默认未接入 qa/workflow |
| #12 | [app/recall_ledger.py](../app/recall_ledger.py)、[app/recall.py](../app/recall.py)、[benchmarks/multihop_ablation.py](../benchmarks/multihop_ablation.py) | 逐跳账本与同预算四臂汇总；本票把运行时部分移到 app 中立模块 |
| #13 | [app/source_contract.py](../app/source_contract.py)、store/publication/vector_index 小改 | 来源契约 opt-in、版本追溯 |
| #14 | [benchmarks/architecture_ablation.py](../benchmarks/architecture_ablation.py)、[公开合成夹具](../benchmarks/fixtures/architecture_ablation/public_fixture.json)、[deliveries.json](../benchmarks/fixtures/architecture_ablation/deliveries.json) | 四臂输入一致性与离线验收；仅公开合成夹具 |

父提交 #22 已带或本票 delta 补齐的其余公开模块（`app/semantic.py`、`app/semantic_planning.py`、`app/roles.py`、`app/properties.py`、`app/references.py`、`app/inference.py`、`app/jobs.py`、`app/publication.py`、`app/api/` 等）和工作流/检索改动同样来自候选快照，保持原有默认流程。

后续 R3.0 票预期复用这些已测试的基线源码，不能用本票声称它们已经接入默认路径：

| 后续票 | 预期复用的既有模块 |
|---|---|
| #17 普通/流式共享预算账本 | `app/model_budget.py`、`app/gateway.py`、`app/workflow.py` |
| #18 QuestionPlan 影子接入 | `app/plan_contract.py`、`app/semantic_planning.py`、`app/planning.py` |
| #19 候选池资格影子 | `app/qualification.py`、`app/properties.py`、`app/retrieval.py` |
| #20 子问复核与答案装配影子 | `app/subquestion_review.py`、`app/references.py`、`app/qa.py` |
| #21 冻结离线配对验收 | `benchmarks/architecture_ablation.py`、`benchmarks/jev_calibration.py`、`benchmarks/multihop_ablation.py` 及合成夹具 |

## 3. 逐跳账本的中立化

[app/recall_ledger.py](../app/recall_ledger.py) 现在是运行时与评测侧共用的中立模块：`build_recall_ledger`、`audit_multihop`、`build_hop_ledger`、`LEDGER_STAGES`、`LEDGER_LABELS` 及相关辅助函数在此实现，只依赖标准库并按需局部导入 app 的 chain/store。它不导入 `benchmarks`，不读取题面或金标。

[app/recall.py](../app/recall.py) 从 `.recall_ledger` 导入 `build_recall_ledger`；[benchmarks/multihop_ablation.py](../benchmarks/multihop_ablation.py) 从 `app.recall_ledger` 重新导出同名对象，原有调用方式保持兼容。逐跳账本的字段、候选顺序、分数（包括 SAG2 的 `expansion.scores`）和 trace 字段未改动。新增回归验证无 benchmarks 的普通/流式问答以及运行时与评测侧复用同一个账本实现：

- [tests/test_r2_baseline.py](../tests/test_r2_baseline.py) 新增 `test_service_runs_plain_and_stream_qa_without_benchmarks`；
- [tests/test_multihop_ablation.py](../tests/test_multihop_ablation.py) 新增 `test_runtime_and_evaluator_share_one_ledger_implementation`。

## 4. 完整测试检出

在已检出本提交的完整仓库根目录执行（需要 `tests/` 与 `benchmarks/`）：

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ECG_SEED_PROFILE = 'core'
.\.venv\Scripts\python.exe -m pytest -q tests/test_r2_baseline.py tests/test_local_safety.py tests/test_multihop_ablation.py
.\.venv\Scripts\python.exe -m pytest -q
```

全部 pytest 使用临时 SQLite、无云端密钥、无外网；`ECG_SEED_PROFILE=core` 不读取正式库。

## 5. 无 benchmarks 的服务安装与回退（历史 zip 流程参考）

以下命令从交付提交导出**仅服务所需**的目录；`benchmarks/`、`tests/`、`frontend/`、`docs/thesis.*` 与正式库都不复制。`ECG_DB` 指向这次新建的临时库，不能填正式库：

```powershell
$ref = (git rev-parse HEAD)                 # 在完整仓库中；或填本票交付提交 SHA
$svc = "$env:TEMP\heartqa-r2-service"
$zip = "$env:TEMP\heartqa-r2-service.zip"
Remove-Item -Recurse -Force $svc -ErrorAction SilentlyContinue
New-Item -ItemType Directory $svc | Out-Null
git archive --format=zip $ref app data requirements.txt start.ps1 run.bat config.example.ps1 -o $zip
Expand-Archive -LiteralPath $zip -DestinationPath $svc
Set-Location $svc
if (Test-Path .\benchmarks) { throw 'benchmarks 不应存在于服务安装中' }
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Remove-Item Env:JEV_API_KEY,Env:TYPESAFE_API_KEY,Env:WEMM_API_KEY,Env:LINGSHU_API_KEY,Env:QWEN_RERANK_API_KEY,Env:LANGFUSE_PUBLIC_KEY,Env:LANGFUSE_SECRET_KEY -ErrorAction SilentlyContinue
New-Item -ItemType Directory runtime -Force | Out-Null
$env:ECG_DB = (Join-Path $svc 'runtime\service.sqlite3')
$env:ECG_SEED_PROFILE = 'core'
.\.venv\Scripts\python.exe -c "import sys; sys.modules['benchmarks']=None; import app.main; print('import ok')"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8791
```

服务启动后向 `/api/qa` 与 `/api/qa/stream` 提交同一合成问题（例如 `{"question":"P波是什么？","decision":"local","generator":"extract","semantic":false,"save_history":false}`），普通与流式均应返回 `200` 和 `answered`。沙箱中验证时把外网代理指向不可用地址，并在请求期间只允许 loopback socket；同时清空上述云密钥。若使用已准备好依赖的 Python 3.12 环境，可离线执行 `python -m pip install --no-index -r requirements.txt` 确认 pinned 依赖已经满足。

回退：本票只有一个独立提交，合并后 `git revert <本票提交或 squash 合并提交>` 即可；未合并前直接丢弃本分支即可。不需要数据库迁移；临时库可直接删除，正式库不受影响。

## 6. 本票本地验证回执

环境：Windows，Python 3.12.7（项目 `.venv`），pytest 9.2.0。运行前清空云密钥，临时 SQLite，`ECG_SEED_PROFILE=core`；外网请求在验证脚本中被阻断（只放行 loopback），网关 `attempts=0`。

| 命令/检查 | 结果 |
|---|---|
| 专项：`pytest -q tests/test_r2_baseline.py tests/test_local_safety.py tests/test_multihop_ablation.py` | **50 passed** |
| 全量：`pytest -q`（e406126 之上应用本票 delta 后、隔离导出） | **801 passed, 22 skipped** |
| 无 benchmarks 导入：`sys.modules['benchmarks']=None; import app.main` | 成功 |
| 无 benchmarks 服务：uvicorn + `/health` + `/api/qa` + `/api/qa/stream` | `health=200`、两者 `200/answered`、各 1 citation，`screen` 为首节点，网关 attempts 0 |
| 逐跳统计/候选顺序 before-after | 同一临时库上 4 个合成样例（definition/comparison/anaphora/sag2）的规范化 trace 完全一致；包含 `expansion.scores`，快照与交付树规范化收据 SHA-256 均为 `4e10667768e6df644a321f780239c576e296d5d06f537098253c6a536d266573` |
| `git diff --check` | 通过（无输出） |

22 条 skip 均为环境可选项：21 条 `requires Neo4j`（tests/test_audit_qa.py 与 tests/test_backend.py）和 1 条 `onnx` 未安装（tests/test_onnx.py）。没有 failed/error。

未验证/边界：未运行公开 CI；未执行需要真实 Neo4j 的 21 条集成测试和 ONNX 分类器；未重跑 E2 96 题四臂或新的独立盲测；真实云端模型调用为 0（没有配置密钥，没有发起外调）。阻断外网时全新空 venv 无法下载依赖，本次服务验证复用了已满足 `requirements.txt` 的 Python 3.12.7 环境，并用 `pip install --no-index -r requirements.txt` 核对了依赖声明。本票 delta 没有新增私有题面/金标或原始模型日志；父提交 #22 已收录的 R2 文档/脱敏汇总保持原样，不能当作当前复测数字。

## 7. 安全分流与默认流程

普通与流式入口共用 `workflow`：`screen → plan → prepare → retrieve → retry → collect → assemble`。命中 `urgent` 或 `clinical` 时只记录 `screen` 节点，返回空 claims / citations。安全判断在附件检索、图查询、JEV 规划与模型请求之前；不得在 `screen` 之前做任何需要网络的准备。历史叙述和一般教学问题不误拦。默认策略与安全分流没有因本票改变；后续模块默认关闭或只做影子。任何缺材料的复核须显式标为“未验证”，不得用本地值代替远端 CI。

## 8. 父提交 #22 的 R2 基线记录（原样保留，非本票复跑）

e406126（PR #22，`Closes #6`）的交接文档记录：干净 worktree 全量 `pytest -q` 为 **539 passed / 22 skipped**（81.05 s；R2 的 530 条加 `tests/test_r2_baseline.py` 9 条），未访问网络或正式数据库。以下是该提交引用的 [R2 报告](../benchmarks/results/e2-r2-20261218/report.md) 与 [audit.json](../benchmarks/results/e2-r2-20261218/audit.json) 的历史开发集数字，**不是本票复跑结果**：

| 项目 | 结果 |
|---|---:|
| retrieval100 | 100/100 |
| independent_v3 SAG2 | 85/100 |
| chain 链题 | 25/25 |
| safety 安全 | 5/5 |
| old19 N05 | 保持 `clinical`（18/19） |
| independent_v3 BM25 | 60/100 |
| 全量测试（父提交 #22 基线） | 539 passed / 22 skipped |

本地 R2 的严格通过为 22/96、安全分流 4/4、严格错引 6/96，仅覆盖教学样例，属于开发集；不能外推为全样本收益，也不能称为新盲测。E2 的 96 题四臂未在本票重跑。

## 9. #16 服务复测回执（2026-12-18，PR #43 / `b0be9c8`）

Windows、Python 3.12.7，固定 `b0be9c8`。使用本机轮包离线安装，清除云密钥并阻断 Python 外网访问，保留本机回环。未请求真实模型。

| 检查 | 结果 |
|---|---|
| 完整检出，三份专项测试 | 86 通过，2 项缺少受控 v3 题集或快照 |
| 完整检出，全量 pytest | 957 通过，25 跳过（Neo4j 21、ONNX 1、本机评测材料 3，含上述 2 项） |
| 候选与回退目录分别启动 | 各自导入本目录的应用，各 9 项通过，先后在 8791 端口访问 `/health` 均返回 HTTP 200 |

两个服务目录使用同一应用版本，各自独立安装。通过 Uvicorn 的 Python 接口启动并正常停止，验证了本机重建和端口切换。未验证跨版本数据库迁移、真实 Neo4j 或线上部署。
