# PR #53 / Issue #39 第二轮复审 head `ae13d0ab` 独立复验（Round 3 修复前基线）

- **受测提交**：`ae13d0ab2c91a52c30142cb06898f02f0cbe2bdd`（2026-12-19，`fix(chain): 统一单层冲突判断、连接词与大写层数解析 (#39)`）。这是第二轮复审的 head，也是 Round 3 修复前的对照提交。本页由 Round 3 修复代理补录，不覆盖首次审计报告（2026-12-18）与历史 [verification-bb30035.md](verification-bb30035.md)。
- **工作树**：`E:/毕设/runtime/wt-r2/pr-53`，detached HEAD；执行前以 `git stash push -u` 暂存 Round 3 未提交编辑后，`git status --short --untracked-files=all` 为空（干净树）；测后已 `git stash pop` 恢复编辑。
- **环境**：Windows 11 专业版 10.0.26200（64 位）；`E:/毕设/.venv/Scripts/python.exe` = Python 3.12.7（MSC v.1941 64-bit）；pytest 9.2.0；git 2.53.0.windows.1。关键依赖：fastapi 0.138.0、pydantic 2.13.4、numpy 2.4.4、httpx 0.28.1、starlette 1.10.0、uvicorn 0.49.0、langgraph 1.2.10、langfuse 5.3.0、neo4j 6.4.1、onnxruntime 1.27.0、pypdf 7.4.0、requests 2.34.2；`pip freeze` 共 79 个包，完整清单留档本机 `runtime/tmp-r3/pr-53/pip-freeze.txt`（SHA-256 `c9699a482e1421ef310dfdeae69fc0f6821ccc73ffad11c0ba374e0ffa601d31`，未入库）。
- **执行人**：Round 3 修复代理（fix-53）；供 lead 复核。
- **执行时间**：2026-12-20 10:09:21 +08:00 开始专项；全量 2026-12-20 10:09:29.533–10:13:40.318 +08:00（pytest 报告 249.44s / 0:04:09）。
- **上下文**：第二轮复审记录 `runtime/reviews/round2-20261219/reviews/pr-53.md`（未改）记载该 head 的全量为 1035 passed / 25 skipped（266.78s）。本页是 Round 3 在干净 `ae13d0ab` 上重新执行的独立复验，用作修复前基线；修复后受测提交的验证见 [verification-defdcf2.md](verification-defdcf2.md)。

## 命令与结果

```powershell
$env:PYTHONUTF8 = '1'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONDONTWRITEBYTECODE = '1'

E:/毕设/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider --tb=short `
  tests/test_chain_plan_parsing.py tests/test_chain_v2.py tests/test_multihop_ablation.py
# 162 passed, 2 skipped in 3.20s

E:/毕设/.venv/Scripts/python.exe -m pytest -q -rs -p no:cacheprovider --tb=short `
  --basetemp=E:/毕设/runtime/tmp-r3/pr-53/pytest-basetemp-ae13d0a
# 1035 passed, 25 skipped in 249.44s (0:04:09); EXIT=0
```

- 25 条 skip 明细：Neo4j 21 条（`test_audit_qa.py` 20、`test_backend.py:197` 1）、本机 E2.1-R2 runtime 材料 1 条（`test_jev_calibration_e2.py:272`）、本机私有 v3 题集/知识库 2 条（`test_multihop_ablation.py:663,677`）、未安装 `onnx` 1 条（`test_onnx.py:10`）；跳过项未计为通过。
- 证据留档（临时，未入库）：`runtime/tmp-r3/pr-53/ae13d0a-targeted-pytest.log`、`ae13d0a-full-pytest.log`、`pytest-basetemp-ae13d0a/`。

## 修复前可复现反例（在本 head 实测）

- 连接词正例 `后的/之后的/以后/然后/后，/“/ /` 为 2 跳单 span；但 `心房颤动向上查两级过后上位表型是什么？` 与 `…后来…` 为 3 跳、span `((4,9),(11,15))`；`…后边的…` 与 `…接下来…` 也为 3 跳、span `((4,9),(12,16))`。
- `心房颤动向上查壹拾级上位表型是什么？` 返回 `explicit_count_out_of_range`（`壹拾` 未按位值解析为 10）；`拾级` 已为 10，`拾壹/贰拾/十一/100` 越界行为符合预期。
- `git show ae13d0ab:benchmarks/results/multihop-plan-39-20261218/report.md` 的产物链接写 `205,283 字节 / aa1f3b02…`（仅 Windows CRLF 口径），未给入库 blob `196,685 / 43d046a9…`；§9.2 尚缺当前 head 验证记录，`tests/test_chain_plan_parsing.py` 记为 21 条。
- `app/chain.py` 的 `_legacy_cues()` 每次从现行 `CUES` 重建，`_legacy_plan` 与 `inspect_plan` 各有一份 detail 级联，`_invalid_plan` 同时接受 `(priority, Candidate)` 与 `Candidate` 两种形状；这些在 Round 3 修复提交中处理，详见 `runtime/reviews/round2-20261219/fixes/pr-53.md`。

## CI 与边界

- 第二轮复审记录记载 `ae13d0ab` 的 GitHub Actions run `50462870600` 中 `tests` 与 `secret-scan` 均为 success；本页未重新调用 GitHub API，只复述原记录。Round 3 提交推送后的新 head CI 见 [verification-defdcf2.md](verification-defdcf2.md) 与 PR checks（2026-12-20 回填）。
- 21 条 Neo4j、1 条 ONNX、2 条本机私有 v3、1 条 E2.1-R2 仍为环境/材料跳过；未将 skip 计为通过，也未 mock 这些路径。
