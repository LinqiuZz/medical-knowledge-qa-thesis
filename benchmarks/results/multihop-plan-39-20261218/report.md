# #39 统一链式关系跨度与显式步数：规划与检索变化审计

日期：2026-12-18（2026-12-20 补录 §9.2 与校验和更正；首次审计数据未改）　基线：`origin/main` `80c3faf`　分支：`codex/39-multihop-plan`

本轮修复 [#39](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/39) 的两个原始缺陷，并在同一发布快照上分别统计规划变化与检索变化：

1. `心房颤动向上查两级上位表型是什么` 与去掉后缀的 `心房颤动向上查两级是什么` 旧实现分别规划为 3 步和 2 步；现均为 2 步（`直接上位表型` × 2），关系片段只解释一次。
2. `QT间期起点所在波群是什么` 旧实现关系跨度为 `(4,6)`（只覆盖“起点”），锚点可能残留关系字样；现跨度为 `(4,10)`（完整“起点所在波群”），锚点为 `QT间期`（`(0,4)`）。

两项缺陷在 `80c3faf` 均未修复；旧实现通过 `chain._legacy_plan` / `ECG_CHAIN_PLAN=legacy` 保留用于对照与回退。

## 快照与复跑

- 三个题集均在**同一逻辑快照**上复跑：`snapshot_sha256 = 4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f`（`cards_snapshot_digest(evidence)`，2073 来源、2207 已发布段落、2421 目录实体）。
- **公开冻结题集**：`benchmarks/independent-20261216.json`（v1）与 `benchmarks/independent-v2-20261216.json`（v2），各 36 题，由 `benchmarks.independent_eval.load_cases` 校验 SHA 后加载；冻结文件未改动。
- **本机私有链题**：`benchmarks/independent_v3.jsonl` 的 25 条链题，通过 CLI 参数只在本地读取，manifest 快照摘要校验一致（`suite_sha256 = 4f10f074…`、`manifest_sha256 = 90a96171…`、`snapshot_sha256 = 4a060d2b…`）。该输入不在公开仓库内，产物只保留题号、计划与统计，**不写入原题面**，也不是公开可逐题复算的 benchmark。
- 固定配置：`mode=rag`、`decision=local`、`semantic=false`、`rerank=false`、`generator=extract`、`reviewer=none`、`candidate_limit=16`、`limit=4`、`endpoint_lookup=true`、`relation_lookup=true`、`save_history=false`；运行期间移除所有 `*_API_KEY` 与 `ECG_CHAIN_PLAN`，不调用模型或外部服务。`mode=rag` 是固定基线臂，不含 SAG2 补查、向量或 Neo4j。

```powershell
.\.venv\Scripts\python.exe -m benchmarks.multihop_plan_audit `
  --v3-suite E:/毕设/benchmarks/independent_v3.jsonl `
  --v3-manifest E:/毕设/benchmarks/independent_v3.manifest.json `
  --v3-db E:/毕设/runtime/knowledge.sqlite3
```

不带 `--v3-*` 时只跑公开冻结题集，并在输出中明确记录本机链题 `skipped`（本次带参数已跑）。产物：[audit.json](audit.json)，含逐题旧/新计划、span、状态、链摘要与引用编号。其字节数与 SHA-256 见下文「产物字节数与校验和」，两种口径均须以该表为准。

## 产物字节数与校验和

`audit.json` 的字节数与 SHA-256 存在 LF 与 CRLF 两种口径，**两者指向同一份实验数据**，差异只来自行尾。本报告初版只写了 Windows 检出副本的数值，2026-12-20 更正为下表，请以本表为准（实验数据本身未改动）。

| 口径 | 字节数 | SHA-256 | 说明 |
|---|---:|---|---|
| 仓库 blob（LF，权威） | 196,685 | `43d046a95cf18f43abb275aaece83a00096e25205e4580626652cb2abda250a0` | `git show <rev>:benchmarks/results/multihop-plan-39-20261218/audit.json` 的原始字节；8,598 个 LF、0 个 CRLF |
| Windows 检出副本（CRLF） | 205,283 | `aa1f3b02c267a480ee093cb141dc9bba0d27040245e15006340d626ba8a10b12` | `core.autocrlf=true` 检出后的工作树文件；8,598 个 CRLF、0 个裸 LF |

- **差异来源**：每行多一个 `\r`，8,598 行共 **+8,598 字节**（196,685 → 205,283）。把 blob 的 LF 全部换成 CRLF 可逐字节还原 205,283 / `aa1f3b02…`。
- **复算口径**：跨平台复现与归档请引用仓库 blob（LF）值；只有在 Windows 工作树直接读文件时才会得到 CRLF 值。
- **可重复校验**：在仓库根目录运行 `python -m benchmarks.verify_audit_artifact_checksums`（对应 `tests/test_multihop_plan_audit_artifact.py`）会重新读取提交 blob 与工作树文件并断言本表数字；非 Windows 的 LF 检出仍用 LF→CRLF 换算校验 CRLF 行。

## 规划变化与检索变化（分开统计）

| 题集 | 题数 | 新计划命中预期步骤 | 规划语义变化 | 规划跨度/对象变化 | 检索变化 | 旧/新回答状态 | 引用数（旧=新） |
|---|---:|---:|---:|---:|---:|---|---:|
| 公开冻结 v1 | 36 | 36 / 36 | 0 | 16 | 0 | 4 answered / 32 insufficient（不变） | 12 |
| 公开冻结 v2 | 36 | 36 / 36 | 0 | 18 | 0 | 8 answered / 28 insufficient（不变） | 25 |
| 本机 v3 链题子集 | 25 | 25 / 25 | 0 | 0 | 0 | 2 answered / 23 insufficient（不变） | 7 |

- **规划变化**：语义（步骤谓词、方向、顺序、`detail`）在 97 题上均未变化，预期步骤 97 / 97 命中。跨度变化只出现在显式步数题：v1 16 题（8 题两步、8 题三步）、v2 18 题（12 题两步、6 题三步），全部是旧实现把同一显式关系短语重复展开为 2/3 个相同 span（如 `[[7,12],[7,12]]`），新实现合并为一个候选 span 并保留 `count=2/3`（`[[7,12]]`）。v3 链题 25 题跨度与语义均无变化。
- **检索变化**：0 题。逐题签名比较回答状态、答案文本、引用编号顺序、声明与引用、`selected`、`fallback`、`entities`、`steps`、`chain`、`evidence_filter`、`candidates`；在固定配置与同一快照下旧/新签名完全一致。该结果只说明**这批题在固定 RAG 基线下**跨度去重没有改变检索输出，不代表其他检索臂、重排或真实模型下也无影响。
- 该统计是开发集回归证据，不能用于宣称新问法的泛化能力；新增解析用例与冻结题集分开存放（见下节）。

## 新增用例与验证

新增并扩展 [tests/test_chain_plan_parsing.py](../../../tests/test_chain_plan_parsing.py)（截至 Round 3：28 个测试函数、146 个参数化用例），全部使用合成实体/目录与独立断言，不改冻结数据：

- 显式步数：两张/三层/三阶、中文数字与阿拉伯数字、逗号/空白、后缀与去掉后缀对照、不同实体。
- 短表达与完整短语：`起点`、`起始波群`、`终点`、`所属的波群`、`起点所在波群`、`起点所在的波群`、`终点所在波群`，断言 span 文本与锚点不含关系字样。
- 实体目录与结构约束：合成目录下 `甲起点所在波群` 优先解析为 `所属波群`，普通目录下 `QT间期起点所在波群` 仍为 `起点位于`。
- 独立连续关系：`所属类别的直接上位表型`、`向上查两级所属类别`、`所属类别向上查两级上位表型` 保留真实顺序与次数。
- 逆向关系、锚点前置语、比较句、前导关系、无关系词、无后缀、缺少目标类型、显式层数超范围、同 span 冲突与部分重叠冲突（含 `planning.parse` 返回 `clarify` 的映射）、死路与多解通过 `chain.follow` 按计划推进。
- 旧计划回退：`_legacy_plan`、`legacy=True` 与 `ECG_CHAIN_PLAN=legacy` 恢复旧步骤/跨度，默认使用新解析。
- 连接词/边界（Round 3）：显式步数与紧随的同类上向关系之间透明忽略 Unicode 标点/空白，其余必须由闭合类连接词词素按任意顺序组成，覆盖 `后的`、`之后的`、`以后`、`然后`、`后，`、引号、斜杠、`过后`、`后来`、`后边`、`接下来`、`随后`、`接着`、`最后` 等；轻动词复述只允许合并普通上向关系，`再查上一级表型` 等新增单层步骤仍拆为两步，`所属类别` 与两个独立显式步数不合并。
- 复合中文数字（Round 3）：`壹拾`/`一十`/`拾`/`十` 为 10；`拾壹`/`壹拾壹`/`贰拾`/`壹佰`/`十一`/`一百` 仍超 1–10 范围并返回 `explicit_count_out_of_range`。
- 回退冻结与形状（Round 3）：`_legacy_cues()` 改为冻结的 `_LEGACY_CUES` 快照（`80c3faf` 的旧表逐条复制），不再从现行 `CUES` 派生；`_invalid_plan` 只接收 `Candidate` 序列；detail 级联抽为 `_detail_for_tail` 共用。
- 审计产物校验（Round 3）：`benchmarks/verify_audit_artifact_checksums.py` 与 `tests/test_multihop_plan_audit_artifact.py` 从 `git show HEAD:.../audit.json` 复算 blob 与 LF→CRLF 换算并断言上表。

旧计划回退方式：设置环境变量 `ECG_CHAIN_PLAN=legacy`（也接受 `old`、`v1`）即可让 `chain.plan` / `chain.inspect_plan` 回到旧实现；也可逐次调用 `legacy=True`。默认不设置时使用统一候选解析。回退时不产生新增的 `clarify` 原因（旧实现仅返回 `None`）。

## 测试记录（本地离线）

以下为 2026-12-18 首次正式结果的原始记录：均在本工作树 `E:/毕设/runtime/worktrees/fix-39`、Python 3.12 下执行，未配置云端密钥、未调用真实模型（不覆盖为 Round 3 当前 head 的复验；见文末验证记录）：

- `python -m pytest -q tests/test_multihop_ablation.py tests/test_chain_plan_parsing.py`：**87 passed, 2 skipped**（2 条 skip 为 `frozen v3 development suite is not in the public checkout` 与 `local v3 suite or runtime/knowledge.sqlite3 is not in the public checkout`，因公开检出不含本机 v3 文件）。
- `python -m pytest -q tests/test_chain_plan_parsing.py tests/test_chain_v2.py tests/test_multihop_ablation.py tests/test_property_evidence.py tests/test_textbooks.py`：**121 passed, 2 skipped**。
- 全量 `python -m pytest -q -rs`：**978 passed, 25 skipped in 186.16s**。25 条 skip 均为环境/材料条件项：需要 Neo4j 21 条（`test_audit_qa.py`、`test_backend.py`）、本机 E2.1-R2 runtime 材料缺失 1 条、本机 v3 题集/数据库缺失 2 条、`onnx` 未安装 1 条；未将 skip 计为通过。
- `git diff --check` 无输出；未改动 `benchmarks/independent-20261216.json`、`benchmarks/independent-v2-20261216.json` 或任何冻结文件。
- GitHub Actions CI：实现提交 `6f2b4ff` 上的 `tests` 与 `secret-scan` 均通过（`conclusion=success`）；后续仅文档更新由同一 PR 工作流复检。Round 3 受测提交 `defdcf2` 的独立验证见 [verification-defdcf2.md](verification-defdcf2.md)：推送后 `a2af87a` 的 run `50570929470` 两项检查均 success（CI 回填仅文档提交再由同一工作流复检）。其余验证均为本地离线测试与本地快照审计，不代表真实 Neo4j、向量检索或外部模型集成。

## 可复现元数据（§9.2 补充，2026-12-19）

本节按 `docs/REPOSITORY_MANAGEMENT.md` §9.2 逐项登记**本次审计运行**的元数据。可考证的项给出证据来源；无法考证的项显式标为「未知/未记录」，不做推断填补。

| §9.2 要求 | 本次审计的取值 | 来源 / 说明 |
|---|---|---|
| 代码提交 SHA | 产物入库提交 `6f2b4ffcf512618da9831970ec8b24f157bb5d55`（2026-12-18 23:45:53 +0800）；**生成审计时所处的精确提交：未知/未记录** | `git log -- benchmarks/results/multihop-plan-39-20261218/audit.json` |
| 工作树是否干净 | **未知/未记录**（生成时未保存 `git status` 输出，也未保存补丁摘要） | 报告初版仅写工作树路径 `E:/毕设/runtime/worktrees/fix-39` |
| Python 版本 | **精确版本：未知/未记录**；报告初版只写「Python 3.12」 | 本报告「测试记录」一节 |
| 依赖版本 | **未知/未记录**（未保存 `pip freeze`；`requirements.txt` 用 `==` 固定 13 个直接依赖，但不含传递依赖、也非当时实际安装快照，不能等同于运行时解析结果） | — |
| 模型名称与版本 | 不适用：`generator=extract`、`decision=local`，运行期间移除全部 `*_API_KEY`，未调用任何模型或外部服务 | `audit.json` 的 `answer_config` / `network` |
| 语料 / 索引 / schema 版本 | 语料与索引：`profile=textbooks`，2073 来源 / 2207 已发布段落 / 2421 目录实体，`snapshot_sha256=4a060d2b…c0e05f8f`；**schema 版本：未知/未记录** | `audit.json` 的 `snapshot` |
| 题集 manifest | v1 `benchmarks/independent-20261216.json`、v2 `benchmarks/independent-v2-20261216.json`（随仓冻结）；本机 v3 `suite_sha256=4f10f074…`、`manifest_sha256=90a96171…`（文件不在公开仓库） | `audit.json` 的 `public_frozen_suites` / `local_v3_snapshot` |
| 配置 | 11 项固定配置见上文「固定配置」，与 `audit.json.answer_config` 一致 | `audit.json` |
| 环境变量 | `ECG_SEED_PROFILE=textbooks`、临时 `ECG_DB`（由脚本设置）；移除全部 `*_API_KEY` 与 `ECG_CHAIN_PLAN`（脚本内部按旧/新计划切换）。**其他环境变量：未知/未记录** | `benchmarks/multihop_plan_audit.py` |
| 随机种子 | **不适用/未记录**：脚本未使用随机源，结果由固定配置与固定快照决定 | `benchmarks/multihop_plan_audit.py` |
| 执行命令 | 见上文「快照与复跑」中的完整命令（仓库根目录执行） | 本报告 |
| 执行时间 | **未知/未记录**（仅有报告日期 2026-12-18，无起止时刻与耗时） | — |
| 执行人 | **未知/未记录**（提交作者为 `R3 Delivery Agent`，审计执行人未单独登记） | `git log` |
| 产物链接 | [audit.json](audit.json) · 本报告由 [README.md](../../../README.md)、[benchmarks/README.md](../../README.md) 与 [docs/HANDOFF.md](../../../docs/HANDOFF.md) 链接 | 仓库内相对链接 |

- 上述「未知/未记录」项无法从仓库或公开克隆补齐；补齐需要作者本机的原始运行记录，不得由后续提交推断填写。
- Round 3 的独立复验与当前受测提交的验证记录见文末「验证记录」；它们不覆盖本次首次正式结果，§9.2 的「未知/未记录」项也不因复验而改写。
- 2026-12-20 的 [Round 4 修复后正式复测](../multihop-plan-39-20261220-rerun/report.md)（受测 `9bf5f20`）在新建目录完整记录 §9.2，但不替代首次：**首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。** 本表「未知/未记录」保持原值，不由复测回填。

## 验证记录

- [verification-ae13d0ab.md](verification-ae13d0ab.md)：Round 3 对第二轮复审 head `ae13d0ab`（修复前）的干净树独立复验：专项 162 passed / 2 skipped，全量 1035 passed / 25 skipped（249.44s）。
- [verification-defdcf2.md](verification-defdcf2.md)：Round 3 修复后受测提交 `defdcf2af95801682f1ad86a633b0cb231af01cd` 的干净树独立复验：专项 235 passed / 2 skipped，全量 1108 passed / 25 skipped（164.78s）。其后仅追加本页与验证记录/链接。
- [verification-bb30035.md](verification-bb30035.md)：历史实现提交 `bb30035` 的复验记录，保留不改，不代表当前 head。
- [multihop-plan-39-20261220-rerun/report.md](../multihop-plan-39-20261220-rerun/report.md)：Round 4 在干净受测提交 `9bf5f20b0fe94c17a71122612d59ad79eefd42cc` 上重跑 #39 审计的独立正式复测（2026-12-20；含 verifier 修复反例、完整 §9.2 与全量测试记录）。**首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。**
- 首次审计运行（2026-12-18）的原始测试记录仍见上文「测试记录（本地离线）」；§9.2 的「未知/未记录」项不因 Round 3/Round 4 复验而补造。

## 限制

- v1/v2 在教材种子快照的固定 RAG 臂下分别只有 4/36、8/36 answered，其余为证据不足；v3 链题在该臂下 2/25 answered。审计验证的是“同一快照、同一配置下旧/新计划与检索签名是否变化”，不是完整率提升评测。
- 本机 v3 题集、manifest 与源数据库不在公开仓库；`audit.json` 的本机部分不能从干净公开克隆独立复算，复跑命令需要本机原文件。公开 v1/v2 部分使用仓库内冻结题集与临时教材种子库，可复跑。
- 未调用真实模型、向量检索、Neo4j 或外部服务；结果不代表这些路径的表现。本机运行未执行 GitHub CI（提交后由仓库工作流检查）。
- Notion 工作记录未写入：当前环境没有 Notion 连接器/工具或授权凭据，未伪造记录。
