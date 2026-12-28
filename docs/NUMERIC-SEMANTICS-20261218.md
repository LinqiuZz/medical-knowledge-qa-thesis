# 结构化数值语义与统一比较器（Issue #47）

## 主线集成（2026-12-28）

#107 已将共享解析器接入证据资格与子问复核。#61 在该版本上保留科学计数法的完整系数，补齐全角圆括号、方括号和百分号的一对一转换，原文位置不变。缺少指数数字的 `10⁺`、`10⁻` 按信息不足处理。括号单位 `5 (mg)` 暂不支持，不能据此确认与 `5 mg` 等价。

以下为 Round 32–33 历史记录，测试数量与已知限制对应当时的提交。

- 历史状态：Round 32 的实现、测试与文档已完成，提交为独立 Draft PR（stacked on PR #31）；Round 2 复审后于本地 `r3-fix-61` 完成 Round 33 修复（S-P2-1..4 与 #31 否定作用域移植，未 push）。
- 基线：原 Issue 开发起点为 PR #31 head `7a659a602a5968b0534a26fe94b8c8cba1f9087a`；PR #31 随后前进到
  `3a78904bcecec7f4f791e10a2e7d576f371261d0` 后已重定基并重跑全部测试。Round 2 复审 head 为 PR #61 的
  `3c31e30afd715d20d6bc5fbbf748255ded8bceba`；Round 33 本地修复基于该提交。
- 分支：原开发分支 `codex/47-structured-numeric-semantics`；本轮本地修复分支 `r3-fix-61`（worktree `runtime/wt-r2/pr-61`）。
- 关联：[#47](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/47)、#8、#11、#31。
- 评测纪律：所有新增样例均为公开合成字符串或既有离线测试；未修改冻结题集、金标、评分器、benchmark 夹具或其摘要；未调用真实模型。

## 1. 背景与范围

在开发起点 `7a659a6`，#8（证据资格 `app/qualification.py`）与 #11（子问引用复核 `app/subquestion_review.py`）
各自维护了一套“提取纯数字 token 再集合比对”的逻辑：单位、量纲、比较符、区间开闭和数值归属都没有建模，
导致 `7mg` 与 `7g`、`7mg/mL` 与 `7mg`、`7mV` 与裸数字 `7` 这类回答被错误放行，
区间 `5-7` 与负数 `-7` 也容易被纯 token 集合混淆。

本次改动新增单一共享实现 `app/numeric_semantics.py`，把“词法数字识别”留在 `app/numeric.py`，
把“单位/量纲、比较符、区间、主体/属性绑定、统一比较结果”全部移到结构化对象上，
并让 #8 与 #11 都只调用这一个模块。没有新增第三方依赖。

```text
证据/断言文本
  -> app.numeric.normalize_numeric_text / NUMBER_TOKEN（只做 1:1 词法归一化）
  -> app.numeric_semantics.parse_quantity / parse_mentions
        Quantity / QuantityMention（值、区间、开闭界、比较符、容差、单位、量纲、主体、属性）
  -> compare_quantities -> Comparison(EQUIVALENT | CONFLICT | INSUFFICIENT)
  -> assess_value_text (#8) / check_claim_text (#11)
  -> #8 value_conflict | value_insufficient | supported
     #11 numeric_conflict | numeric_insufficient
```

`app/numeric.py` 的 `_NUMERIC_TRANSLATE` 在原有全角数字/符号与 Unicode 减号基础上，补充了全角 `＜＞＝`
与全角拉丁字母的 1:1 翻译（偏移保持不变）；`NUMBER_TOKEN`、`canonical_number` 等旧 API 不变。

## 2. 数据模型（`app/numeric_semantics.py`）

- `Outcome`：`EQUIVALENT`、`CONFLICT`、`INSUFFICIENT`。
- `Comparator`：`=`、`<`、`<=`、`>`、`>=`、`≈`、`range`（区间）。
- `Unit(symbol, dimension, factor, offset, exact_factor, exact_offset)`：
  `dimension=None` 表示未知单位；已知单位用 `value * factor + offset` 换到量纲基准单位。
  数值与 `factor`/`offset` 为 `Decimal`；换算、容差比较还保留精确有理数 `Fraction`，
  避免 `bpm`/`次/分`（1/60 Hz）与 `mL/min` 等非有限小数舍入造成假冲突。
- `Quantity(low, high, low_inclusive, high_inclusive, comparator, unit, raw, tolerance, well_formed)`：
  单值、区间、开闭界、比较符、容差与原始字面量；`is_point` / `is_range` 区分点与区间。
- `QuantityMention(quantity, start, end, text, subject, attribute, subject_ambiguous, attribute_ambiguous)`：
  在文本中的 span 与归属信息。
- `Comparison(outcome, code, detail, evidence, claim)`、`ValueAssessment`、`ClaimMismatch`、
  `NumericClaimCheck(claim_mentions, mismatches)`（带 `checked`、`outcome`、`numbers`、`codes`）。
- 公共函数：`lookup_unit`、`parse_quantity`、`parse_mentions`、`compare_quantities`、
  `assess_value_text`、`check_claim_text`。

## 3. 词法、比较符与区间规则

- 数字规范化：全角/Unicode 数字与符号、全角拉丁字母、千分位 `1,000`、Unicode 减号/全角减号、`+` 号、
  小数继续由 `app.numeric` 做 1:1 归一化；`4` 不会命中 `14`、`40`、`4.5`。数值上标幂（`10²`、`10³`、`10⁴`）
  由 `parse_mentions` 在词法归一化后折叠为十进制值（`10²` = 100）；`10²` 对 `10` 因此是 `CONFLICT`，不再按旧纯 token 子串放行。
- 区间：`5-7`、`5mg-7mg`、`5mg~7mg`、`5到7mg`、`5次-7次`、`-5--3`、`-5mg--3mg`、
  `[5,7)mg` / `(5,7)mg` 方括号形式；`5mg-7g` 会换算为 `5..7000 mg`；
  `5mg-7mL` 因区间内量纲不一致标记 `well_formed=False` 并保守判 `INSUFFICIENT`。
- 比较符前缀：`>`、`>=`、`<`、`<=`、`=`、`≈`、`≥`、`≤`、`＞`、`＜`、`＝`，
  以及“大于等于/不低于/至少/不超过/至多/超过/高于/低于/不足/约/约等于/约为/大约/接近/等于”等中文表达；
  后缀：“以上/及以上/以下/及以下/以内/左右/上下”。
- 开闭边界：`>`/`<` 为开边界；`>=`/`<=`、`以上`/`以下` 等按语义为闭边界；`[`/`]` 与 `(`/`)` 显式开闭。
- 比较方向（`compare_quantities(evidence, claim)`）：只有**声称集合包含于证据集合**才是 `EQUIVALENT`；
  不相交才是 `CONFLICT`；部分重叠、不可判定或证据比声称更窄都是 `INSUFFICIENT`。
  因此 `5-7mg` 支持 `6mg`，但不支持反过来用 `6mg` 证明整个 `5-7mg`。
- 近似值 `≈`/`约`：容差为字面量末位半个 ULP（`7` → 0.5，`7.4` → 0.05），两侧近似时取较大容差；
  差值大于容差为 `CONFLICT`，否则 `EQUIVALENT`。
- 单位兼容规则（`_check_units`）：
  - 任一侧未知单位 → `INSUFFICIENT unknown_unit`，绝不退回裸数字匹配；
  - 一侧无单位、另一侧是物理量纲 → `INSUFFICIENT missing_unit`（`7mV` 对 `7` 两个方向都不放行）；
  - 两侧量纲不同 → `CONFLICT dimension_conflict`（如 `mg` 对 `mL`、`mg` 对 `mg/mL`）；
  - 两者都无单位 → 按 `Decimal` 面值比较；
  - `count` 与 `percent` 同属无量纲族，按面值兼容（保留旧计数模板 `50%` 对 `50`/`50个` 的行为）；
    计数（`4个亚基` 对 `4`）和无单位数值兼容，物理量纲与裸数字仍不兼容。
- 温度：`K` 与 `℃` 使用 `value + 273.15` 的绝对温度仿射换算（`-5℃` == `268.15K`，`-40℃` == `233.15K`）。

## 4. 单位白名单（完整定义在 `_ATOM_ROWS`）

| 量纲 | 白名单示例 |
|---|---|
| mass | kg、g、mg、μg/µg/ug/mcg、ng、pg（含千/毫/微/纳克） |
| volume | L、mL、dL、cL、μL、nL |
| time | h/hr、min、s、ms、μs、ns、d、周 |
| amount | mol、mmol、μmol、nmol、pmol、kmol |
| amount/volume | mmol/L、μmol/L、nmol/L、pmol/L、mol/L；简写 mM、μM、nM、pM、M |
| equivalent | Eq、mEq、μEq；当量 |
| voltage | kV、V、mV、μV |
| length | km、m、dm、cm、mm、μm、nm |
| frequency | Hz、kHz、MHz、GHz、bpm、次/分、次/分钟 |
| pressure | kPa、Pa、mmHg |
| temperature | K、℃、°C |
| iu | IU、mIU、U、mU |
| dimensionless | %、‰；multiplier：倍；count：个、只、条、项、例、人、名、枚、粒、片、支、组、次等 |

复合单位由 `/` 与 `*` 组合通用构造（如 `mg/mL`、`mmol/L`、`mm/s`、`IU/L`、`mg/kg`、`mL/min`、`mg/kg/d`、`mV·s`、`mg·h/L`），
并要求各原子均在白名单；`mg/100mL`、`mg*xyz` 这类白名单无法精确表达的单位保持 `known=False`，判 `INSUFFICIENT`。
`×`/`＊`/`∙`/`・`/`·`/`•`/`⋅`/`*` 与空白分隔的 `x/X` 保留乘法量纲，`/`/`／` 保留除法量纲（因此 `mV·s` 与 `mV/s` 判量纲冲突；`5 mg×s`、`5 mg x s` 与 `5 mg*s` 等价）。
未知后缀（`xyz`、`7mg/100mL`、`7cmH2O`）不会退化为裸数字；无法解析的括号/残尾（`5 mg·(s)`、`5 mg/(kg·d)`、`5 mg/`、`5 mg（秒）`、`5 mg x`）消费到组尾并标 unknown unit（fail-closed），不再静默截断为 `5mg`。

- CJK 复合单位：`7个小时`/`7个钟头` 归 `h`（与 `7小时`/`7h` 等价），`7个星期`/`7个礼拜` 归 `周`；`7周岁`、`7个月` 在短原子之前作为 unknown compound 匹配（不取 `7周`/`7个` 的短命中），保持 `unknown_unit` insufficient。`4个亚基` 仍为 count。

- 上标单位幂：白名单中的非仿射原子后接上标指数（如 `mm²`、`m²`、`cm²`，指数 1–4）由 `lookup_unit`
  通用生成 `dimension^N` 与 `factor^N`；`5mm²-7mm²` 与 `7mm²` 走同一区间/量纲比较，`m²` 与 `mm²` 可换算。
  带 offset 的温度单位、未知原子或 `^` 插入写法不在此列（`4×10^9/L` 等仍走既有词法兼容路径）。

## 5. 主体与属性绑定

- `parse_mentions(text, subjects=...)` 从文本中提取每个 `QuantityMention` 并尽力绑定 `subject` / `attribute`：
  - 显式主体：`A 为 7mg，B 为 10mg`（`subjects` 词表来自子问 target/required 实体与候选实体/`subject`）；
  - 属性与继承：`A 的剂量为 7mg，半衰期为 10h`（第二项继承同一主体 `A`、独立属性 `半衰期`）；
  - 同一子句内 `A 的剂量为7mg和10mg` 继承 `A/剂量`；
  - 连接词 `和/与/及/或/、` 命中的并列结构不猜测：`A 和 B 分别为 7mg 和 10mg` 的数值 mention 均标
    `subject_ambiguous=True`，`attribute_ambiguous` 同理；
  - 仅标点/空白/数字的上下文不会成为主体；带数字的实体名（`CD4+`、`IL-6`、`2型糖尿病`）不当作纯数值表达式——Round 33 在 `parse_mentions` 用 `_filter_identifier_tokens` 过滤紧邻 ASCII 字母/下划线的数字（`CD4+`、`IL-6`、`SpO2`、`HbA1c`、`p53`、`25-OH-VD` 等），`SpO2 98%` 只保留 `98%`，但保留 `5mg-7mg` 的单位后区间带符号界与 `CD4+ 4个` 的空格后裸数；
    `第` 等序数助词与 `测得` 等测量动词不误当主体，`第1次测得-0.5mV` 中的 `-0.5mV` 继承前面的 `甲酶`。
- `check_claim_text(claim_text, evidence_texts, subjects=...)`：逐条声称中的数值 mention 与证据 mentions 比较：
  - 声称带主体/属性时，优先限制到相同主体/属性的证据；`A 为 10mg` 不会被证据 `B 为 10mg` 救回；
  - 声称未标主体但证据存在多个不同主体，或多个可能属性 → `INSUFFICIENT binding_ambiguous`；
  - 证据侧歧义 mention 不参与匹配；空池、未知/缺失单位、歧义都保守返回 `INSUFFICIENT` 而不是通过；
  - `NumericClaimCheck.numbers` 只列出未获证明的声称值（如跨主体错误声称 `A 为 10mg` → `("10",)`）；
    `codes` 列出对应结构原因（`value_conflict`、`dimension_conflict`、`missing_unit`、`unknown_unit`、`binding_ambiguous`、`no_evidence_numeric`、`subject_binding_mismatch` 等）。

## 6. 与 #8 / #11 的集成

### #8 `app/qualification.py`

- `_value_present(value, text)` 先调用 `_assess_value_text`，只有 `Outcome.EQUIVALENT` 才算存在；
  返回 `None`（值中没有任何数值表达式）时才保留旧 `_numeric_phrase_present` 词法匹配。
- `_clause_reasons` 的 value 分支改为结构化：`EQUIVALENT` 通过；若仅在谓词前（`left`）等价则 `direction_conflict`；
  `CONFLICT` → `value_conflict`；其余（缺单位、未知单位、量纲不可证明、仅部分重叠）→ **新 hard reason `value_insufficient`**（rank 88）。
- 因为共享 `terms.norm()` 会对全文 casefold（`mV`→`mv`、`℃`→`°c`、`mM`→`mm` 会与毫米冲突），
  qualification 另外维护一个 **仅保留大小写、不改位置的** `_text_cased` 镜像，只供数值语义判断使用；
  `_passive_orientation` / `_crosses_boundary` 也传入 cased 文本；若 NFKC/casefold 导致长度不等则保守回退到归一化文本。
- `value_insufficient` 进入 `HARD_REASONS` 与 `REASON_DESCRIPTIONS`，不在 `REVIEWABLE_REASONS`；
  `may_override_with_semantic_review("value_insufficient") == False`，不进入语义复核候选池。

### #11 `app/subquestion_review.py`

- `hard_limit_reasons(claim_text=...)` 不再做 `numeric_tokens(claim) - numeric_tokens(summary)` 的纯数字差集，
  改用 `check_claim_text`：冲突 → `numeric_conflict`，其余无法证明 → `numeric_insufficient`；支持显式候选标记
  `numeric_insufficient=True`。
- `_verify_subquestion` 用同一 `check_claim_text` 校验全部可用候选摘要的数值提及；issue 带
  `numbers`、`outcome`、`codes` 以便追溯。`numeric_insufficient` 加入 `HARD_LIMITS`、`_MIS_CITATION_REASONS`，
  硬限制候选不会进入 `reviewable_candidate_ids`/`build_request`，`select` 选择被硬限制候选时返回 `invalid/hard_limit`。
- 原 `numeric_conflict` flag 与 `numeric_insufficient` flag 可同时保留；即使提供 `claim_text` 也会执行结构化检查。

## 7. 旧行为迁移（已同步更新既有参数化行）

旧测试中“纯数字集合相同就算支持”的若干行按新契约收紧（原因：物理量纲缺单位是 hard insufficient，
同量纲数值不等是 hard conflict，而不是可语义复核的 `semantic_uncertain`）：

| 模块 / 用例 | 旧预期 | 新预期 |
|---|---|---|
| qualification `-5℃` vs `-5` | supported / eligible | `value_insufficient` / 不可复核 |
| qualification `-5℃` vs `5` | value_conflict | `value_insufficient` |
| qualification `10mg` vs `10` | supported / eligible | `value_insufficient` |
| qualification `10mg` vs `1` | value_conflict | `value_insufficient` |
| qualification `－７mg` vs `7mg` | semantic_uncertain | `value_conflict` / hard |
| qualification `5-7mg` vs `-7mg` | semantic_uncertain | `value_conflict` / hard |
| qualification `14mg` vs `4mg` | semantic_uncertain | `value_conflict` / hard |
| review `-5℃` vs `-5` | answered | insufficient（`numeric_insufficient`） |
| qualification `5mg-7mg` vs `-7mg`、`−7mg` vs `−7mg`、`5次-7次` vs `-7次`、`-7mg` vs `7mg`、`-0.5mV` vs `0.5mV`、`-10℃至-5℃` vs `5℃`、`0.12s-0.20s` vs `-0.20s`、`13:20` vs `3:2`、`1.5%` vs `5%`、`第1次测得-0.5mV` vs `0.5mV` | semantic_uncertain | `value_conflict` / hard |
| qualification `5mg-7mg` vs `7`、`5mg-7mg` vs `-7` | supported / value_conflict | `value_insufficient` / 不可复核 |
| qualification `10²` vs `10` | supported / eligible | `value_conflict` / hard（`10²` = 100） |
| review 对应旧数值行（`5mg-7mg` 区间、负号/温度/时间/比例/百分比/上标 etc.） | answered | insufficient（`numeric_conflict`）；`10²` vs `10` 同 |

保留的既有行为：`7mg`↔`7mg`、`-7mg`↔`-7mg`、`5-7`↔`7`、`1,000mg`↔`1000mg`、`50%`↔`50`、
`4/14`↔`4`/`14`、`-5--3`↔`-3`、`5 7` 两个独立 token、`-10℃至-5℃` 区间、
`4×10^9/L-10×10^9/L`↔`10^9/L` 等继续通过；`10²` 改为数值 100（`10²` vs `10` 冲突），
`5mm²-7mm²`/`10³-10⁴` 等 #31 新增上标边界在结构化区间/幂语义下通过。
`app/qualification.py` 中已不再使用的 `_NUMERIC_TOKEN`/`_canonical_number`/`_numeric_tokens`/`_numeric_value` 导入已移除。

**重定基说明（PR #31 `7a659a6` → `3a78904`）**：PR #31 在本分支开发期间前进了 1 个提交
（`fix(pr31): fix unit-bearing numeric range parsing and strict bool/safety eval gates`），带入了
`tests/test_numeric.py`（105 条）、qualification 单位区间 42 行、review 单位区间/布尔边界 31 行等。
本提交已重定基到 `3a78904`，自动合并 `app/numeric.py`、`app/qualification.py`、`app/subquestion_review.py`
中的 #31 区间解析与严格布尔校验，仅在同一批旧“纯数字集合”期望上按 #47 契约迁移（见上表）；
`test_subquestion_review_rejects_bool_budgets_and_max_options` 与 #47 新增的 review 测试同时保留。

## 8. 测试与验证

Round 32 初版新增 `tests/test_numeric_semantics.py`（129 条）：单位/量纲真值表、区间与开闭边界、比较符前缀/后缀、
全角与大写单位、复合单位、Decimal 精确换算、主体/属性绑定、claim 检查；以及标准库 `random.Random(20261219)`
驱动的属性测试（不依赖 hypothesis）：同量纲换算等价不变性、异量纲必冲突、自反/对称性、负数/全角/千分位规范化、
区间包含与负数区间、比较符开闭边界、未知单位恒不足。

Round 32 初版计数：`tests/test_qualification_contract.py` 147 条（本 PR 新增 16 条；重定基带入 PR #31 的 42 条单位/符号区间与上标行）；
`tests/test_subquestion_review.py` 163 条（本 PR 新增 18 条；#31 带入 31 条）；`tests/test_numeric.py` 105 条（#31 新增）；
`tests/test_qualification_replay.py` 19 条。Round 2 复审 head `3c31e30` 实测：`test_numeric_semantics.py` 154、
`test_qualification_contract.py` 168、`test_subquestion_review.py` 163、`test_numeric.py` 105；全量 1591 passed, 25 skipped（429.60s）。

Round 33 本地修复后当前：`test_numeric_semantics.py` **171**（+17：乘积符号/失败残尾、CJK 复合单位、标识符数字与区间带符号界）；
`test_qualification_contract.py` **190**（+22：方括号区间 10 行 + 乘积/标识符/CJK 12 行）；`test_subquestion_review.py` **174**（+11）；
`test_qualification_negation_scope.py` **5**（#31 `add17ef` 移植）；`test_numeric.py` **105**；`test_qualification_replay.py` 19。
18 个架构升级测试文件合计 **1099** 条（全仓库 `--collect-only -q` 为 **1671** 条）。

验证命令（在 PR #61 本地 worktree `runtime/wt-r2/pr-61`、分支 `r3-fix-61`，Windows，Python 3.12.7；`.venv` 在仓库根）：

```powershell
.venv/Scripts/python.exe -m pytest -q tests/test_numeric.py tests/test_numeric_semantics.py `
  tests/test_qualification_contract.py tests/test_qualification_negation_scope.py tests/test_subquestion_review.py --tb=short
# 645 passed in 0.60s

.venv/Scripts/python.exe -m pytest -q -rs --tb=short
# 1671 tests collected；1646 passed, 25 skipped in 220.83s
```

Round 32 当轮（重定基后，历史记录）相关 8 文件 **614 passed**（1.99s）；全量 **1544 passed, 25 skipped in 93.55s（0:01:33）**。
重定基前同工作树 `7a659a6` 的基线为 1190 passed / 25 skipped（119.27s）；PR #31 的 `3a78904` 带入 191 条测试，与 Round 32 初版 163 条新增合计为 1544。
Round 33 全量 1671 collected / 1646 passed / 25 skipped（220.83s）；skip 原因与基线同类：Neo4j 21、onnx 1、本地 E2.1-R2 1、冻结 v3/本地库 2，未计为通过。本轮只在本地 worktree 验证，未 push。

## 9. 回退、依赖与局限

- 无新依赖；`requirements*.txt` 未变；不触网、不调用模型。
- 运行路径仍是 #8 的 `HEARTQA_EVIDENCE_QUALIFY=shadow` 与 #11 的 `HEARTQA_SUBQUESTION_REVIEW=shadow` 既有 opt-in；
  本次没有新增/切换任何默认开关，也没有开启 enforce。回退到旧行为需回退本提交（或使用旧开关路径/旧版本）。
- 白名单不是全量医学单位词典：`cmH2O`、`mg/100mL` 等未识别单位保守 `INSUFFICIENT`；仅支持白名单原子的简单上标幂
  （²/³/⁴，如 `mm²`、`m²`）与数值上标幂（`10³`/`10⁴`），不做一般指数表达式、密度换算、跨量纲/复合幂换算；
  `4×10^9/L` 等 `^` 写法仍依赖旧词法兼容。
- 绑定基于词面线索与 target/required 实体词表，不是通用指代解析；并列、多属性、多主体不能唯一定位时保守降级；
  该保守性会降低 recall，符合数值安全优先。
- Round 32 基于 PR #31 `3a78904` 栈式开发（原起点 `7a659a6`）；Round 2 复审 head `3c31e30`，Round 33 本地修复基于该提交并已移植 #31 `add17ef` 的否定作用域线索；最终合并预演基于 #31 最新 head `e11a0ec`（见 Round 33 报告）。
  不改 PR #31 分支、不改 main、不修改冻结题集/金标/夹具摘要；待 #31 合入后由维护者最终重放并解决文档合并。
- Round 33 未修 S-P3：全角括号区间 `（5，7）mg` 仍不进 bracket parser（ASCII 括号内全角逗号 `[5，7]` 已支持）、全角 `％` 未统一为 `%`、`5 (mg)` 仍不识别括号单位、悬挂上标 `10⁻` 仍被当 10；`4×10^9/L` 等 `^` 旧路径未改。

## 10. 相关文件

- `app/numeric_semantics.py`（新增，共享实现）
- `app/numeric.py`（1:1 全角翻译扩展）
- `app/qualification.py`、`app/subquestion_review.py`（集成）
- `tests/test_numeric_semantics.py`（新增）、`tests/test_qualification_contract.py`、`tests/test_subquestion_review.py`、`tests/test_qualification_negation_scope.py`（#31 移植）
- `docs/NUMERIC-SEMANTICS-20261218.md`（本文）、`docs/HANDOFF.md`、`docs/ARCHITECTURE-UPGRADE-PROGRESS-20261218.md`
