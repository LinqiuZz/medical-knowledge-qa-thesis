# P1 #25 医疗问答论文仓库唯一集成版本（本地候选）— 2026-12-21

> 范围：仅在本机 worktree `b2-base/lane-h-25` 的本地分支 `cand25` 集成与提交；未联网、未调用任何真实模型/provider/Neo4j/Langfuse、未 push、未创建或修改 PR、未操作 CI。报告已脱敏，不含题面、金标或密钥。

## 1. 环境与约束

- 基线：`ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`（tree `8e407a8edcb197e7951cf1527c845f3c8b73438d`，上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6` 快照）。
- 解释器/测试：Python 3.14.6、pytest 9.1.1；本机没有 Python 3.12。
- 依赖：`PYTHONPATH=D:\medical-knowledge-qa-work\deps-fc996`（真实依赖包，含 crypto/neo4j/swagger 等；未使用临时 shim）。
- 外部调用：清空 `NEO4J_URI`/`JEV_API_KEY`/`TYPESAFE_API_KEY`/`WEMM_API_KEY`/`LINGSHU_API_KEY`/`QWEN_RERANK_API_KEY`/`LANGFUSE_PUBLIC_KEY`/`LANGFUSE_SECRET_KEY`；测试走 mock/TestClient，网关 attempts 断言为 0。
- 来源读取方式：只在本地只读导出 `git -C <来源仓库> format-patch/show` 到临时目录；未 fetch/pull/push，未改动其他 lane 或只读工作区。

## 2. 固定基线重放校验

从 `D:\medical-knowledge-qa-work\fc996-retry` 只读导出 `ab22a1b..b315e48` 4 个提交并在 `cand25` 上 `git am` 重放，保留原作者、日期与说明：

| 本地重放 SHA | 本地 tree | 原始来源 SHA | 原始来源 tree | 说明 |
| --- | --- | --- | --- | --- |
| `abc7ff4d5a5430ce77f0228013959582a4b5be0d` | `19bd5c399d6b2f5a8f3e092b8be434c05017815e` | `0e900d0c06038b16ae765b91b762705025dc863d` | `19bd5c399d6b2f5a8f3e092b8be434c05017815e` | PR #52 head `367be2ed83fc65fe4527fe2ea11531bd9383dea8` 快照 |
| `50a076d7b23c4fcce6639bd8a74054f362f23215` | `5569c95ec9b59f792ba77a90bfdb855ed8478353` | `fefa25cdcd54f563951acf2ff7108838a6d7f362` | `5569c95ec9b59f792ba77a90bfdb855ed8478353` | Replay c467b510 identical tree |
| `9217b8ed91f92d0503bb90fc185452f200c3c3a5` | `ce59aadb98bbd8f2a527f993b36139f0013c628a` | `72f08dc86041987ea361ec3196eba4217ee17c16` | `ce59aadb98bbd8f2a527f993b36139f0013c628a` | 晚到响应用量、准入后过期退款、deadline 复查 |
| `89842b8b61ff468a48e348797e2bea5ddddd1cdc` | `ea5139954191084aa60dedafc892c5ee26fb51a1` | `b315e48f21d55246f991868e5bf911ea362272c3` | `ea5139954191084aa60dedafc892c5ee26fb51a1` | 固定联合候选（#33/#45/#52/#34/#37/3c9e0e5/预算修补） |

校验：本地重放提交 `89842b8…` 的 tree = `ea5139954191084aa60dedafc892c5ee26fb51a1`，与固定联合候选 `b315e48` 的 tree 完全一致 ✅。需注意：`b315e48` 之子上游另有联合候选历史测试提交 `8723d49`（仅历史回归测试，不改变联合代码）；本分支在候选叠加完成后将其作为单独提交 `eb30837…` 纳入（见第 3 节第 14 行），故 `89842b8` 本身仍是固定联合代码的 tree 校验点。

## 3. 最终集成提交清单

叠加顺序：固定基线 → #28 → #27 → #27 并行 compare_mode 测试 → #26 → #29 → #38 → #10 → #38/#10 验收测试/报告 → #14 验收测试/修复/报告 → 集成修复。

| 顺序 | 本地 SHA | 本地 tree | 来源仓库/lane | 原始来源 SHA | 原始来源 tree | 内容 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `d9f89d9ab4eb214e574a43197befff04f6af7b4a` | `09aaa2a156dae39e9386fe4fc9767af8b13a510d` | lane-c-28-27 | `dafd91268c06d0da5d5fcbe597f919dd9c0817c9` | `4614259e6f810aa3f1872ffa33394882bd44e8a1` | #28 子问契约（subquestion_result + contract 消费方） |
| 2 | `87020af2d4d4a2265160fc69dd80a9e7cbf46e70` | `cfde7d1e87d328bf39bab7f70ed5266ee6094cea` | lane-c-28-27 | `c2718e1f84066e3c599ff47f785aebe6cae5c85e` | `f00c2e04cb7e2f1ad23e4807f8e807dfa9bd72d2` | #27 串并行共用 subquestion_execution（copy_context + 显式 ledger + 超时取消 + 按序结算） |
| 3 | `21866c3d60d11268ad1eb45986306e580a426fbb` | `6ccc7fd9dbbe222677f1a95896a655b24b5447e2` | lane-c-28-27 | `ac27e0308a025ac1690c67ec42c1a0b80f69a5a8` | `fb407505c81c1bebee740ef56c0e1cc59b7f34c2` | #27 并行 compare_mode 上下文传播与账本回归测试 |
| 4 | `2a4bfc45abb5f4a3f30aa809f51af191e7ab6ae7` | `76a7c6d3577c55cae17e59dac2ec4760d91ca6ae` | lane-b-26 | `10a7badd92bd266959b09ce877da208fd95e0e61` | `7e839f0d53033634b269acc3ca0d353153ce39b6` | #26 聚合契约（aggregate_contract/dsh/文档/测试） |
| 5 | `6e1de76b46fa02f7c73c8a626071884074c24f6f` | `5fa2f0e69592de2e75145a8f936adc7e67f08ad4` | lane-d-29 | `774464224b39deb44bebca5a91484a7f53af78fa` | `cc2aafdf45eed5806e04cb05c4307bba45a5d956` | #29 图谱臂异常传播（multihop_runner/model_arms/测试） |
| 6 | `67ff5ee388d39b257c5738614fa4b92a4620bfdd` | `e2b16e9321abde5fde3055c91c0d29727713b559` | lane-a-38-10 | `a3b0365ccb8cc2faa50615ae001c9054cee8029b` | `6a6b8b867103985e8d479a14b34171c4a030e15e` | #38 JEV 金标输入隔离与四任务重叠审计 |
| 7 | `bcd6e95cb9253ea4fffc443f5733865142d900c8` | `f40b93578a8cf404b035f4afa47f3066b233f845` | lane-a-38-10 | `819f21a1c885cc2eb43393276e799316349cfd4a` | `eb4e0f041671baa2289c8f0aac02cacb4b940b2c` | #10 离线 JEV 校准输入守卫与非外推开关门禁 |
| 8 | `c61687660b12197b87f83cf0201b1493e1c9a47b` | `84c62b558e336a4b0c5ca2c37d3899d968ecd9b2` | lane-a-38-10 | `96da2fdd428fb015da387f848b295502a9b4b240` | `32a5f82aabefa40522f4531a5d3aebdc0009d67e` | #38/#10 独立验收测试 |
| 9 | `a2ee13023361d850891975e6fe8fb656042113bf` | `0e37b76ffc2a967cef1f14aa773a350e9046f955` | lane-a-38-10 | `8b36872888ba13017b5ed4201df54c0cf7f2f119` | `646446f117324c68bc49ebfbcdf6dfadf70ac109` | #38/#10 验收报告（docs） |
| 10 | `563b11e5189d4a8bd208c888983f560299c6c103` | `cd5fa781cc0e47e8b385c9e4b00026aa05e8e569` | lane-f-14 | `d7118fa146d0de0738070fe2878a951a310fbfd0` | `6e95a503943ed2a9b456988b30df6206c7d31510` | #14 留出与四臂消融独立验收测试 |
| 11 | `d8fa1ec7a83b1351adb6b175855118a97265d067` | `107dbc4e0804c893c35f5923b471b08643706037` | lane-f-14 | `52996a0878276d8d6a0550ad74921b1558903bc4` | `65a290ee675b6a786b9d49525f2cab214cc5ac21` | #14 留出门禁与未引用断言本地候选补丁 |
| 12 | `1ffc33feccdf73a778356c6e10d1658bd76f7fa2` | `ab8c17e579994c7579fc02e897a91bde50eded3f` | lane-f-14 | `eba6427ad2e50aafaa07482e15f811857014e937` | `17c61f89c2bc3b8ed23fdfb076e39b5ea6dd4526` | #14 本地公开验收报告 |
| 13 | `8c2ed31268770297fec725dbcf8078ec790a028a` | `86df9a0be7ccb261fdb81bf7dbed89c742cb1d5c` | 本地集成修复 | — | — | 本地候选集成修复：eval_integrity 固定 LF 并重生成 #38 新增审计产物 |
| 14 | `eb3083716967af7608fd57146b3784f2034b3056` | `6742d79576e54ed6071dba28b3c0950b8ed97583` | fc996-retry（`local/joint-fc996`，父 `b315e48`） | `8723d49a57d12d7510998d41e5b667b88fcb9dec` | `5658bac0cc9a6df0e63b73ac59b464cd99c4c0cb` | 联合候选历史回归测试（仅 `tests/test_accounts.py` +29 行；等价于 `D:\medical-knowledge-qa-work\fc996-history.patch`；保留原作者/日期/原说明，未重复应用联合代码） |

说明：候选来源提交均保留原作者/日期，并在提交说明中标注原始 SHA、来源仓库及「本地候选实现/测试，原 PR 未复验」。第 14 行来自后端补充的联合候选历史测试补丁，与固定联合代码 `b315e48`（本地重放 `89842b8`，tree `ea513995…`）配套；对应后端联合候选 = `b315e48` + `8723d49`（测试）。

### 固定最终 SHA/tree

- 集成代码固定点（含本报告文件之前的最新提交）：`eb3083716967af7608fd57146b3784f2034b3056`，tree `6742d79576e54ed6071dba28b3c0950b8ed97583`（其父为集成修复 `8c2ed31…`，tree `86df9a0b…`）。
- 本报告作为最终 HEAD 的唯一额外提交（`docs/INTEGRATION-25-LOCAL-CANDIDATE-20261221.md`）；最终 HEAD SHA 及其 tree 以交付回报与 `git rev-parse HEAD` / `git rev-parse HEAD^{tree}` 为准（报告无法在自身内容中嵌入自身提交哈希）。代码内容与 tree 可用 `git rev-parse HEAD^` 与 `git rev-parse HEAD^{tree}` 复核。

## 4. 冲突解决摘要

1. **#28（`dafd912` → `d9f89d9`）**：仅 `app/qa.py` 与 `app/workflow.py` 顶部 import 行冲突。按并集解决，保留 `usage_governance`、`subquestion_result` 与 `subquestion_execution`。`qa.py` 的 contract/side-channel 改动与固定联合候选的 #52/#34/#37/3c9e0e5 改动自动合并，未覆盖任何开关语义；`app/model_budget.py`、`app/gateway.py`、`app/usage_governance.py`、`app/attachments.py`、`app/api/questions.py` 未变。
2. **#27（`c2718e1` → `87020af`）**：仅 `app/workflow.py` 顶部 import 行冲突（并集）。语义复核：串行 `retrieve`/`retry` 与并行 `batch` 均走 `app/subquestion_execution`；`retrieve` 显式 `retry=False`（保持由 `next_retrieval` 路由到 retry 的旧行为）；`batch` 使用 `run_parallel`（每任务 `copy_context().run`、显式传入 `ledger=model_budget.current()`、超时/异常取消并关闭执行器）与按原顺序的 `settled_limit`/引用结算；保留 `qualification_shadows` 侧信道、安全短路、附件授权、#52/#37/#34 增量及 3c9e0e5 行为。
3. **#29（`7744642` → `6e1de76`）**：固定联合候选 `b315e48` 快照把 `benchmarks/model_arms.py` 的 primary-error 保留实现、`benchmarks/multihop_runner.py` 的 run_error 优先级逻辑以及 `tests/test_multihop_ablation.py` 末尾 320 行测试回退/移除了。冲突按来源提交 `7744642` 的完整文件内容解决：恢复 `isolated_graph` 的 cleanup/close 保留主异常并升级为 `BaseException`、runner 在 context exit 掩盖主错误时重抛主错误、以及对应测试。三个文件最终内容与 lane-d-29@`7744642` 一致。
4. **#38（`a3b0365` → `67ff5ee`）**：仅 `benchmarks/README.md` 与 #26 的「聚合响应结构契约」章节冲突；按两节并存解决。
5. **联合候选历史测试 `8723d49`（→ `eb30837`）**：仅追加 `tests/test_accounts.py` +29 行，无冲突；保留原作者、日期与原提交说明，不重复应用任何联合代码（`b315e48` 本地重放树仍为 `ea513995…`）。
6. **本地候选集成修复（`8c2ed31`）**：`tests/test_eval_integrity.py::test_recompute_matches_committed_artifacts_and_has_no_text` 在 LF 检出环境失败：`Path.write_text` 在 Windows 写出 CRLF，且来源环境在 CRLF 工作树生成 `#38` 新增的 `audit.json`/`eval_manifests.json`，其 `sha256_lf` 字段实际记录 CRLF 字节哈希，与 LF 工作树重算不一致。修复：`benchmarks/eval_integrity.py` 的 `write_audit` 三处写入显式 `newline="\n"`，并重跑 `python -X utf8 -m benchmarks.eval_integrity`，仅重生成 `#38` 新增的 `benchmarks/results/eval-integrity-20261218/{audit.json,report.md}` 与 `benchmarks/manifests/eval_manifests.json`（脚本 SHA、数据哈希随 LF 字节更新）。未修改基线既有的任何 `benchmarks/results/*` 历史文件，未删弱任何断言。

## 5. 测试命令与结果

环境设置：`$env:PYTHONPATH='D:\medical-knowledge-qa-work\deps-fc996'`，清空云 API key 环境变量；命令均在 `lane-h-25` worktree 执行。

### 5.1 指定回归 + 各票专项

```powershell
python -X utf8 -m pytest -q --tb=short `
  tests/test_accounts.py::test_followup_ambiguity_and_order `
  tests/test_backend.py::test_shared_budget_and_missing_evidence `
  tests/test_parallel.py::test_unanswered_previous_subquestion_blocks_dependent_followup `
  tests/test_screen_routes.py tests/test_local_safety.py tests/test_admission_deadline.py `
  tests/test_subquestion_execution.py tests/test_subquestion_result_contract.py `
  tests/test_model_budget.py tests/test_model_budget_acceptance.py `
  tests/test_usage_governance.py tests/test_attachment_governance.py `
  tests/test_attachment_gap_regressions.py tests/test_usage_gap_review.py `
  tests/test_aggregate_contract.py tests/test_dsh.py tests/test_acceptance_answers.py `
  tests/test_multihop_ablation.py tests/test_eval_integrity.py `
  tests/test_jev_calibration_e2.py tests/test_jev_calibration.py `
  tests/test_acceptance_38_10.py tests/test_architecture_ablation.py tests/test_acceptance_14.py
```

结果：`557 passed, 3 skipped, 0 failed`（32.77s；1 warning 为 Starlette `BlockingPortal` 弃用提示），所有指定回归、安全短路、#27/#28/#29/#26/#38/#10/#14 专项均通过；另 `tests/test_accounts.py` 全量 `16 passed`（覆盖 `8723d49` 新增的三路由历史/新会话/紧急复合题回归测试）。

### 5.2 全量

```powershell
python -X utf8 -m pytest -q -rs --tb=short
```

结果：`1289 passed, 25 skipped, 0 failed`（275.79s；1 warning 为 Starlette `BlockingPortal` 弃用提示）。

### 5.3 静态检查

- `git diff --check`：通过（无输出）。
- AST 静态检查：遍历 `app/**/*.py` 的 `ast.Import` / `ast.ImportFrom`，确认 `app/` 不 import `benchmarks` / `benchmarks.*`：0 处违规。

## 6. 逐项包含/不包含

### 已包含（本地分支可复验）

- 固定联合候选 `b315e48`（tree 校验一致）：#33 安全短路、#45 附件授权、#52 usage_governance/Lease、#34/#37 修复、3c9e0e5 会话/复合短路处理、预算修补（a6206c1 等价）；并纳入其历史回归测试子提交 `8723d49`（本地 `eb30837…`，仅 `tests/test_accounts.py` +29 行）。
- #28 子问结果契约与侧信道；#27 串并行共用执行（copy_context + 显式 ledger + 超时取消 + 按原顺序结算）+ 并行 compare_mode 测试。
- #26 聚合响应契约；#29 图谱臂异常传播；#38/#10 及其验收测试/报告；#14 验收测试/修复/报告。
- 本地候选集成修复：eval_integrity LF 固定与 #38 新增审计产物重生成。

### 未纳入 / 未验证（明确）

- **未纳入的 lane-c follow-up（6b63e47 仅作对照、未重复应用）**：
  - `6b63e4739be2f91037ff60c79187bc7c9595cff5`（lane-c 最终 HEAD；兼容 e39c545 路线预筛对复合题与历史保存的回归）：经对比，`b315e48` 已含等价实现：`app/workflow.py::screened_result` 对 `insufficient` 用 `split_question` 判断复合题后放行到正常拆分子问路径；`app/api/questions.py::_prepare` 在命中安全短路时重置 `reply_to`/`context_entity` 且三条路由（`/api/qa`、`/api/qa/stream`、`/api/qa/compare?expanded=true`）在保存历史时写入新会话字段（`compare`/`compare3` 模式与 expanded compare 的 `conversation`）；临床/紧急追问被拦截时同样走该路径。全量回归（含 `tests/test_accounts.py` 的 `8723d49` 新测试、`tests/test_screen_routes.py`、`tests/test_local_safety.py`）未发现缺口，故 **6b63e47 仅作对照、未重复应用**，也未移植额外补丁。
  - `8e94e5e50533f3276101fa6213f68f9f5a21ebde`（= a6206c1 等价预算补丁）与 `9420876fd8c2d39ec22db48785ee201f638570bf`（= 02d206b 等价预算测试）：`b315e48` 已含等价补丁与相同 `tests/test_model_budget_acceptance.py`，未重复叠。
  - `fdfce48`、`006ccdd`（lane-c 较早的 #33/#9 实现）：已由固定联合候选的等价/后继实现覆盖。
- **fc996-retry 联合候选补充**：`8723d49a57d12d7510998d41e5b667b88fcb9dec`（`b315e48` 的子提交，仅向 `tests/test_accounts.py` 增加 29 行，覆盖登录用户带附件及回指被拦截时：关闭历史零新增、开启时新会话无父、紧急复合题仅执行 screen）已作为单独提交 `eb30837…` 纳入，最终全量复验中 `tests/test_accounts.py` 全过；联合代码仍固定为 `b315e48` 不变。
- **未含/未验原 PR 源码**：#48–#51、#59、#31 原 PR 源码缺失未复验；**#55 未纳入/未验**。
- **未含/未验范围**：前端（`frontend/` 与 `app/web/` 的候选来源变化来自固定联合候选快照，本次未另叠前端候选/未跑浏览器测试）、#54/#72 的 200 题与独立术语、真实 Neo4j、真实云模型/provider、真实 Langfuse、CI、上游仓库 SHA 核对（未联网）。
- 全量测试的 25 项 skip 均为环境性跳过，明细：`test_audit_qa.py` 20 项（requires Neo4j：8+1+1+2+4+4）、`test_backend.py:197` 1 项（requires Neo4j）、`test_jev_calibration_e2.py:570` 1 项（本地 E2.1-R2 运行产物缺失）、`test_multihop_ablation.py:663/677` 2 项（冻结 v3 套件/本地 runtime 缺失）、`test_onnx.py:10` 1 项（`onnx` 未安装）；0 失败。

## 7. 遗留风险与回退

- `b315e48` 快照曾回退 #29 的 benchmark 主异常保留实现；本集成为满足 #29 纳入要求恢复了 lane-d-29 的完整实现（三文件与来源 tree 一致）。若协调者需要严格保持 PR #52 快照这三个文件的旧状态，可回退 `6e1de76`（但会失去 #29 修复及对应测试）。
- `#38` 新增审计产物在集成修复提交中因行尾/哈希可移植性重生成；内容差异仅为 `script_sha256` 与基于 LF 文件字节的 `sha256_lf` 值（及报告首行脚本哈希）。来源环境（CRLF 工作树）与 LF 检出环境其它机器复算者需知悉此差异。
- `ac27e03` 测试将安全短路 `model_budget` 断言改为 `.get()` 可选（来源提交自带，非本次改写）；因为 `b315e48` 的三路由快路径 `screened_result` 不打开 ledger。当前 `test_subquestion_execution.py` 该项通过，且另有 `test_model_budget.py` 直接验证 `workflow.answer` 的 ledger `safety_blocked` 语义。
- #48–#51/#59/#31/#55、前端、200 题/独立术语、真实 Neo4j/云模型/CI 未验证；本报告不声称已推送、已开 PR 或 CI 通过。
- 回退方式（仅本地）：`git switch verify-worker/lane-h-25`（回到 `ab22a1b`）或 `git reset --hard ab22a1b` 丢弃 `cand25`；单独回退集成修复用 `git revert 8c2ed31`。无任何远端引用改变。