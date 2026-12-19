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

## 2. 完整检出、独立服务与回退（#16）

R2 公开基线来自 [#22](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/22)（`e406126`），影子契约来自 #23（`e74361d`）。[#24](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/24)（`41180af`）将逐跳统计放入 `app/recall_ledger.py`，评测侧复用该模块。以下服务验证和回退选用已包含这些改动的 `b0be9c8`，历史 R2 成绩仍见第 4 节。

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

## 7. #16 服务复测回执（2026-12-18）

Windows、Python 3.12.7，固定 `b0be9c8`。使用本机轮包离线安装，清除云密钥并阻断 Python 外网访问，保留本机回环。未请求真实模型。

| 检查 | 结果 |
|---|---|
| 完整检出，三份专项测试 | 86 通过，2 项缺少受控 v3 题集或快照 |
| 完整检出，全量 pytest | 957 通过，25 跳过（Neo4j 21、ONNX 1、本机评测材料 3，含上述 2 项） |
| 候选与回退目录分别启动 | 各自导入本目录的应用，各 9 项通过，先后在 8791 端口访问 `/health` 均返回 HTTP 200 |

两个服务目录使用同一应用版本，各自独立安装。通过 Uvicorn 的 Python 接口启动并正常停止，验证了本机重建和端口切换。未验证跨版本数据库迁移、真实 Neo4j 或线上部署。
