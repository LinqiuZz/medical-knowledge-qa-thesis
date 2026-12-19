# 聚合回答结构契约 v1.0（#26）

`benchmarks/aggregate_contract.py` 是不依赖生产组装函数的纯结构校验器。
它只读解码后的 `/api/qa` JSON，不导入 `app.qa` / `app.workflow`，不访问数据库、
模型或网络，也不用 `qa.assemble` 生成预期值。DSH 验收与候选分支的离线配对
验收共用这一套结构规则；各自的金标、状态目标、复核、生成器策略仍留在各自脚本。

- 契约名：`aggregate-extractive-response`
- 契约版本：`1.0`（`CONTRACT_VERSION`；与评分口径分开版本化）
- 入口：`validate(body)`；另有 `assert_valid(body)` 抛 `AggregateContractError`
- 返回值：`{"contract", "version", "ok", "failures": [{"field", "code", "detail"}], "failed_fields"}`

## 校验的公开抽取式响应格式

1. 顶层必须有 `status`、`answer`、`claims`、`citations`。`answer` 非空，
   `citations` 的 `id` 不重复；每条 claim 有非空 `text` 与至少一个引用，
   每个引用 id 必须在顶层 `citations` 中能找到卡片。顶层 `citations` 允许有
   只作支撑、不被 claim 直接引用的卡片（生产组装会保留它们）。
2. 单问（没有 `subanswers`）：`answered` 的 `answer` 必须等于顶层 claims 的
   `text` 逐行拼接；其余合法状态为 `insufficient` / `clarify` / `urgent` /
   `clinical`，必须 `claims == []` 且 `citations == []`。单问出现 `partial` 不合法。
3. 复合题（有非空 `subanswers`）：每个子问按顺序标 `id == 1..n`，必须有
   `question`、`status`、`answer`、`claims`、`citation_ids`。子问状态只能是
   `answered` / `insufficient` / `clarify` / `urgent` / `clinical`（不能是 `partial`）。
4. 顶层正文必须逐字符等于（bit-exact）：

   ```text
   "\n".join(f"{n}. {part['question']}：{part['answer']}" for n, part in enumerate(subs, 1))
   ```

   该式覆盖句首序号、子问顺序、问题归属、换行与全角冒号；追加、删除、改写或
   重排一行都会以字段 `answer` 报 `aggregate_answer_mismatch`。
5. 顶层 `claims` 必须与 `subanswers` 顺序的 claims 展平结果完全相等（含
   `subquestion_id`）。每条子问 claim 的 `subquestion_id` 必须等于所在子问的
   `id`；错绑会报 `subanswers[i].claims[j].subquestion_id`，顶层不等会报 `claims`。
6. 每个子问的 `citation_ids` 必须存在，且等于其 claims 直接引用 id 的升序去重
   集合。子问 `status == answered` 时 claims 非空且 `answer` 等于该子问 claims 的
   text 逐行拼接；非 `answered` 子问必须 `claims == []` 且 `citation_ids == []`。
7. 顶层状态必须可由子问状态推导：完成数等于子问数为 `answered`；否则有已完成
   子问为 `partial`；否则有 `clarify` 为 `clarify`；否则 `insufficient`。没有任何
   answered 子问时顶层 `citations` 必须为空。
8. `status` 必须是字符串；数组/对象等不可哈希值返回 `invalid_status` 字段失败，
   不抛 `TypeError`。子问 `id` 与 claim 的 `subquestion_id` 必须是严格 `int`
   （排除 `bool`；`True`、`1.0` 不算 1），否则报对应 id 字段。

失败记录中的 `field` 是 `answer`、`claims`、`citations[2].id`、
`subanswers[0].citation_ids`、`subanswers[0].claims[0].subquestion_id` 等可定位路径；
`failed_fields` 为去重排序后的简单列表。

## v1.0 相对旧 dsh.check 的差异

旧实现在 `benchmarks/dsh.py::check` 中先把每个子问的 `answer` 当作子串按先后
`find` 一遍（`summary_ok`），再逐子问比较 `answer` 与各自 claims。问题是：

1. 只要子问正文按顺序仍是顶层正文的子串，追加的无依据句子会通过；删除编号、
   改序号、串换问题标题等也不检查。现在用第 4 条逐字符重建顶层正文。
2. 旧 `summary_ok` 完全不比较顶层 `claims`。清空、重复、交换或改写顶层 claims，
   甚至把其 `subquestion_id` 改到别的子问，都可能仍 `ok=True`。现在做第 5 条
   的严格展平相等和归属绑定。
3. 旧代码只做 `ids != set(part.get("citation_ids", ids))` 的集合比较（字段缺失时
   回退到 claims 集合，永远相等）；新契约要求 `citation_ids` 存在且等于排序去重
   后的直接引用，并逐条报告不在顶层 `citations` 的引用。合法共享引用（多个子问
   引同一卡片）与仅支撑卡片仍通过。
4. 旧代码没有完整的合法形态检查：非 answered 子问带 claims、answered 子问为空、
   顶层状态与子问状态不一致、无 answered 却有 citations、单问 `partial` 等，
   新契约都会报出字段。正常 `insufficient` / `clarify` 拒答、`urgent` /
   `clinical` 单问安全响应不受影响。
5. 旧代码遇到结构违规可能直接抛 `ValueError`/`KeyError`（例如引用被删）。
   现在 `check` 在结构失败时返回 `ok=False` 与 `contract_failures`，并带
   `contract_ok`、`contract_version`、`contract_failed_fields`。

评分策略未改：DSH 的 gold 来源、状态目标、检索路径/生成器、复核决定、
`/api/evidence` 回读与 reviewer 检查仍在 `check` 原处执行；本契约只决定结构可信。

## 接入点

### 已接入：`benchmarks/dsh.py::check`

`check` 在拿到响应后立刻调用 `validate(body)`。结构失败直接返回一条失败的
评分行（`ok=False`、`contract_ok=False`、`contract_failures`、
`contract_failed_fields`、`contract_version`、`summary_ok=False`；形状相关
`unscored_gaps` 仍按原口径计算）。结构通过时才进入原评分；正常返回也带同样的
四个 `contract_*` 字段。`summary_ok` 以 `contract["ok"]` 为前提，所以任何后续
`holdout_acceptable` 之类的误拒宽限只要还检查 `summary_ok` 就无法覆盖结构失败。
（本分支 main 不含 #2 的 `holdout_acceptable`；合并时必须再显式加
`if not row.get("contract_ok"): return False`，见下。）

结构失败的早期行也带 #2 `holdout_acceptable` 所需的 `category`、`expected`、
`shape_ok`、`visible_ok`、`status_ok`、`aggregate_ok`、`errors`、`parts`；
已用 7237b55 的 `holdout_acceptable` 字面副本逐字段验证：不会被 KeyError，也不会
被误拒宽限放过（`summary_ok`、`visible_ok` 为失败值）。正常评分行也带这些字段。

契约通过后、进入原评分前，`check` 还做评分字段预检：每个 part 必须有 `trace`
对象及 `selected`/`generator` 键（`review` 若存在必须是对象），每张引用卡片必须
有字符串 `summary`/`source`。契约不看这些字段；预检失败返回 `ok=False` 的失败行，
保留 `contract_ok=True`，并用 `scoring_errors`、`scoring_failed_fields` 给出字段，
不再在评分里抛 `KeyError`。

### 已接入：#25 集成分支 `benchmarks/r3_acceptance.py::validate_paired`

本集成分支 `codex/conv25-plus26-20261218` 已在 `validate_paired` 的逐 case 循环接入
与 `benchmarks.dsh` 同一个 `validate`：每个 case 的 `plain`/`stream` ×
`baseline`/`candidate_off`/`candidate_on` 共 6 条，外加 `workflow` 的
`candidate_off`/`candidate_on` 共 2 条，5 个 fixture case 新增 40 条
`*:aggregate_contract` check；原 check 与 `formal_view` 比较不变。

> 最终集成修复补充：`formal_view` 默认保留 #28 additive `contract`（单问顶层/每个
> `subanswers[i]`），只有 `baseline==off` 用 `legacy_formal_view`（`include_contract=False`）
> 比对旧版正式视图；candidate 的 contract 存在性、status 一致性与 off==on 相等另有
> 显式 check（5 个 case 新增 30 条 `*:contract_present` 与 15 条 `*:contract_off==on`）。
> 详见 [R3-ACCEPTANCE-20261218.md](R3-ACCEPTANCE-20261218.md) 文末补充。

以下为候选分支的接入说明（代码形状即已接入内容）：

候选 a113218 的 `candidate_phase`（约 343 行）把 `plain` / `stream`（SSE 最后
`result`）/ `workflow` 的响应收进 `phases`，`validate_paired`（约 561 行）目前只比
较状态、formal view、节点计数等，没有结构校验。在该逐 case 循环里加以下检查即可
复用（不改已有评分 check，也不要替换 `formal_view` 比较）：

```python
from benchmarks.aggregate_contract import validate as validate_aggregate

# validate_paired(...) 的 for case in fixture["cases"] 循环内
for path in ("plain", "stream"):
    for label, phase in (("baseline", baseline), ("candidate_off", off), ("candidate_on", on)):
        report = validate_aggregate(phase[path][cid])
        add_check(
            checks,
            f"{path}:{cid}:{label}:aggregate_contract",
            report["ok"],
            report["failures"],
        )
for label, phase in (("candidate_off", off), ("candidate_on", on)):
    report = validate_aggregate(phase["workflow"][cid])
    add_check(checks, f"{cid}:workflow:{label}:aggregate_contract", report["ok"], report["failures"])
```

`r3_acceptance` 的 `formal_view` / 状态期望 / 影子开关 / 节点计数 / 预算策略均保留。
SSE 必须使用最终 `result` 对象；`plain` 与 `stream` 都调用同一个 `validate`。
额外检查会让 5 个既有 fixture case × 路径 × 阶段的 `checks` 增加布尔项；不改
fixture、旧回执或旧成绩文件。

`tests/test_r3_acceptance.py` 用合成 phases 验证上述 8 条 check 的生成位置，并验证
deepcopy 后清空顶层 `claims`、或给 `answer` 追加一行，会让对应 `aggregate_contract`
check fail。

### #2 holdout 合并注意事项（#25）

`origin/feat/dsh-holdout-eval` 的 `holdout_acceptable` 会仅凭
`shape_ok && summary_ok && visible_ok` 和「可答题被 reject」放过一道题。
本分支已令结构失败时 `summary_ok=False`，并在 `contract_ok` 单独保留结论。合并
#2 的评分行时请保留：

- `summary_ok = contract_ok and ...`（旧 `aggregate_ok` 比较可由
  `contract["ok"]` 取代）；
- `correct` 包含 `contract_ok`；
- `holdout_acceptable` 在 `if row["ok"]: return True` 之后加
  `if not row.get("contract_ok"): return False`。

这样错绑 `subquestion_id` 或 `citation_ids` 这类只有新契约能发现的结构失败，
不会被「允许误拒」的宽限覆盖。

## 验证与回归

- 纯契约：`tests/test_aggregate_contract.py`（正例、追加/删除/改写/重排、
  claims 清空/错绑/重复、引用缺失/重复、部分回答、共享引用、支撑卡片、拒答、
  单问安全响应、畸形输入、版本与独立性）。
- 真实响应：`tests/test_dsh.py` 的 S4 原始与 8 种响应副本变异、M1 部分回答、
  B1/B2 正常拒答、#2 的 HM1 字面题、`summary_ok` 门禁。
- 配对验收：`tests/test_r3_acceptance.py` 的 8 条聚合契约 check 与响应副本变异
  （清空顶层 claims / 追加正文行）。
- 测试只对 `/api/qa` 返回的 `deepcopy` 做变异，不改冻结题集或旧成绩。
