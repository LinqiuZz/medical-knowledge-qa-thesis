# PR #53 / Issue #39 Round 3 修复后独立验证（受测提交 `defdcf2`）

- **受测提交（execution_head）**：`defdcf2af95801682f1ad86a633b0cb231af01cd`（2026-12-20，`docs(audit): 校正 #39 审计产物校验和与 §9.2 元数据`）。其父提交为 `31b92666b511a01b6737f57b1ae434084d9c1122`（`fix(chain): 按连接词边界消解显式步数并解析复合大写层数`）；merge-base 仍为 `80c3faf802d1dba7988464b2a1b796968ef6d901`。
- **受测工作树**：`E:/毕设/runtime/wt-r2/pr-53`，本地分支 `r3-fix-53`；测试时 `git rev-parse HEAD = defdcf2af95801682f1ad86a633b0cb231af01cd`、`git status --short --untracked-files=all` 为空。
- **环境**：Windows 11 专业版 10.0.26200（64 位）；`E:/毕设/.venv/Scripts/python.exe` = Python 3.12.7（MSC v.1941 64-bit）；pytest 9.2.0；git 2.53.0.windows.1。关键依赖：fastapi 0.138.0、pydantic 2.13.4、numpy 2.4.4、httpx 0.28.1、starlette 1.10.0、uvicorn 0.49.0、langgraph 1.2.10、langfuse 5.3.0、neo4j 6.4.1、onnxruntime 1.27.0、pypdf 7.4.0、requests 2.34.2；`pip freeze` 共 79 个包，完整清单留档本机 `runtime/tmp-r3/pr-53/pip-freeze.txt`（SHA-256 `c9699a482e1421ef310dfdeae69fc0f6821ccc73ffad11c0ba374e0ffa601d31`，未入库）。
- **执行人**：Round 3 修复代理（fix-53）；供 lead 复核。
- **执行时间**：全量 2026-12-20 10:20:40–10:23:27 +08:00（pytest 报告 164.78s / 0:02:44，总耗时 166.19s）；提交后专项与校验脚本于 10:23 +08:00 之后执行。
- **两页关系**：[verification-ae13d0ab.md](verification-ae13d0ab.md) 是修复前审查 head 的基线；本页是 Round 3 修复后的受测提交。二者均不覆盖首次审计报告（2026-12-18）；[verification-bb30035.md](verification-bb30035.md) 是历史实现提交复验，保留不改。
- **execution_head 说明**：本页由 `defdcf2` 之后的 docs-only 提交加入；相对受测树只增加验证页与 README/report 链接，未改代码与测试。一个提交不能包含自己的 SHA，故此处记录实际受测的 `defdcf2`，复跑请检出该提交的干净树。

## 命令与结果（干净 `defdcf2`）

```powershell
$env:PYTHONUTF8 = '1'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONDONTWRITEBYTECODE = '1'

E:/毕设/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider --tb=short `
  tests/test_chain_plan_parsing.py tests/test_chain_v2.py tests/test_multihop_ablation.py tests/test_multihop_plan_audit_artifact.py
# 235 passed, 2 skipped in 3.31s

E:/毕设/.venv/Scripts/python.exe -m benchmarks.verify_audit_artifact_checksums
# blob        196685 43d046a95cf18f43abb275aaece83a00096e25205e4580626652cb2abda250a0
# worktree    205283 aa1f3b02c267a480ee093cb141dc9bba0d27040245e15006340d626ba8a10b12
# OK: report.md 的字节数与 SHA-256 与实测一致

E:/毕设/.venv/Scripts/python.exe -m pytest -q -rs -p no:cacheprovider --tb=short `
  --basetemp=E:/毕设/runtime/tmp-r3/pr-53/pytest-basetemp-r3-b-clean
# 1108 passed, 25 skipped in 164.78s (0:02:44); EXIT=0
```

- 25 条 skip 明细：Neo4j 21 条（`test_audit_qa.py` 20、`test_backend.py:197` 1）、本机 E2.1-R2 runtime 材料 1 条（`test_jev_calibration_e2.py:272`）、本机私有 v3 题集/知识库 2 条（`test_multihop_ablation.py:663,677`）、未安装 `onnx` 1 条（`test_onnx.py:10`）；跳过项未计为通过。
- `git diff --check 80c3faf..HEAD` 无输出（exit 0）；`git merge-base HEAD 80c3faf` = `80c3faf802d1dba7988464b2a1b796968ef6d901`。
- 证据留档（临时，未入库）：`runtime/tmp-r3/pr-53/r3-b-clean-full.log`（头部记录 `HEAD defdcf2…`、`STATUS ''`）、`pytest-basetemp-r3-b-clean/`、`after-targeted-chain-pytest.log`、`after-probe-pr53-v1.out`。

## 覆盖的复审项

- **Spec P3-2 连接词/显式步数**：新增 28 种连接词与标点正例（含 `过后/后来/后边/接下来/随后/接着/最后/最终`）均为 2 跳单 span；轻动词复述只在普通上向关系上合并，`再查上一级表型` 等新增单层步骤仍拆为两步；`所属类别` 等非上向关系与两个独立显式步数不合并。
- **Spec P3-3 大写层数**：`壹拾`/`一十`/`拾`/`十` 均为 10；`拾壹`/`壹拾壹`/`贰拾`/`壹佰`/`十一`/`一百` 仍越界并返回 `explicit_count_out_of_range`。
- **Standards P3-1 回退冻结**：`_LEGACY_CUES` 与 `_LEGACY_{SUFFIX,COMPARISON,TAXONOMY_SUFFIX,INSTRUMENT}_RE` 逐字复制 `80c3faf` 的旧表/旧判定；`_legacy_plan` 不再读现行 `CUES`/规则。回归测试 monkeypatch 现行常量后旧计划结果不变。detail 级联由 `_detail_for_tail` 共用。
- **Standards P3-2 无效计划形状**：`_invalid_plan` 只接收 `Candidate` 序列，4 类 invalid 返回的 `candidates` 全为 `Candidate`、按位置有序。
- **Standards P2-1 校验和**：report 增加 blob(LF) 与 CRLF 双口径表；`verify_audit_artifact_checksums` 与 5 个测试已复算通过（见上）。
- **Standards P2-2 §9.2 与当前 head 验证**：report §9.2 补充表逐项登记可考证/未知字段；[verification-ae13d0ab.md](verification-ae13d0ab.md) 与 [verification-defdcf2.md](verification-defdcf2.md) 分别记录修复前/后独立复验；`verification-bb30035.md` 保留为历史。

## 未验证 / 边界（不销项）

- Neo4j 21 条、ONNX 1 条、本机私有 v3 2 条、E2.1-R2 1 条仍跳过；未运行真实 Neo4j、未安装 `onnx`、未用私有 v3 材料，也未 mock 这些路径。
- 首次审计 `audit.json` 的本机 v3 部分不可从公开仓库独立复算；§9.2 中「未知/未记录」项（生成时精确提交、工作树状态、Python/依赖精确版本、执行时间/执行人）保持未知，不由本次复验填补。
- **推送后 CI 回填（2026-12-20）**：lead 将本轮 3 个提交快进推送；执行提交 `defdcf2` 之后的文档提交 `a2af87a` 触发 GitHub Actions run `50570929470`，其中 `tests` 与 `secret-scan` 均为 success（2026-12-20 10:33–10:35 +08:00）。本页的 CI 回填提交仅改文档，由同一工作流复检；最终 head 的检查结果以 PR checks 为准。旧 head `ae13d0ab` 的 run `50462870600`（tests、secret-scan success）见第二轮复审记录。
- 修复代理执行期间遵守硬性禁令：未改 PR 标题/正文/评论、未关/开 Issue、未 push/合并；push 与 CI 回填由 lead 在本页验证之后完成。若 PR 正文仍写旧 head 或旧校验和，需维护者按本验证页更新。
