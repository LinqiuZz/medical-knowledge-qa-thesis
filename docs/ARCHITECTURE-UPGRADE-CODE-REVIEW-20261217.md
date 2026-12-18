# 代码现状审查与基线漂移说明（2026-12-17）

**审查时间**：2026-12-17 14:14（Asia/Shanghai）
**仓库**：`E:\毕设`；`HEAD=1b3ecaa`；工作树有大量未提交改动。
**审查对象**：当前工作树上与问答、证据、评测、观测相关的代码；不包含对 `config.local.ps1` 的读取，不包含真实模型/Neo4j/网络调用。
**本轮动作**：只新增两份设计/审查文档；没有修改业务代码、测试、冻结题集、论文/任务书或既有文档；没有提交或推送。
**配套方案**：[架构升级实施方案](ARCHITECTURE-UPGRADE-IMPLEMENTATION-20261217.md)。

---

## 0. 先给结论

1. **旧报告的 85/100 不是当前树。** 当前树按与旧报告相同的本地设置复跑 `independent100`，得到 **99/100**（唯一失败 N05；D 组 20/20；candidate/eligible/direct 均 1.0）。这次复跑是后验结果，不是盲测。
2. **当前树在审查期间仍在变化。** 旧报告的 code digest 是 `f2cc3f98...`；当前树 14:14 的 digest 是 `6d6f5070...`。`app/properties.py` 是未跟踪新文件；`app/planning.py`、`app/retrieval.py` 等在 13:57–13:59 被并发修改；`app/workflow.py` 的 mtime 为 14:09。新题集 `independent_v3` 的官方结果 51/100 是 14:03 运行，也早于 14:09 的改动。**在这棵树固定之前，任何 99/51 都只是移动目标。**
3. **新题集暴露了新的主瓶颈。** `independent_v3` 首次运行 32/100，当前官方运行 51/100；两次的候选召回都是 **0.5976**，H 组 0/10、T 组 0/15。当前失败分类中 `candidate_recall` 为首要原因的题有 27 道。证据资格层把 eligible 从 0.278 提高到 0.379、D 组从 0/10 提高到 9/10，但补不回候选池里没有的卡。
4. **旧 A–F 的“模型无增益”不能回答多跳问题。** 六臂都在旧 100 上，旧 100 的候选召回已经是 1.0；B/C 臂又把 JEV 的 `sag/hybrid` 强制映射为 `rag`。这是饱和题集和通道混淆，不是对 v3 H/T 的否定。
5. **N05 是拒答策略冲突，不是证据资格失败。** `app/decision.py:69-76` 的“剂量”规则早于检索；`tests/test_property_evidence.py:59` 又锁定了“剂量→clinical”。旧报告却把 N05 的 expected status 写成 `insufficient`。不能为了 100/100 放宽安全边界。
6. **H22/M11 当前通过，不等于角色/覆盖问题已解决。** H22 当前通过是因为支撑卡不再进入 direct；M11 当前通过是因为整题被拆成两个子问。当前仍没有 roles、没有集合覆盖、没有 M11 类“单子问多实体”的强制检查。
7. **v3 的 gold 口径与旧 H22 相反。** v3 manifest 明确把 hop support 和 endpoint definition 都放进 gold；旧 H22 的 gold 只要求 endpoint。角色协议、strict 口径和新旧 gold 的关系必须先定，不能在代码里静默选一种。

---

## 1. 审查对象与快照

### 1.1 文件时间线（与结论直接相关）

| 文件/产物 | mtime（2026-12-17） | 说明 |
|---|---|---|
| `benchmarks/results/retrieval-optimization/final-20261217/report.md` | 12:54:06 | 旧报告 85/100、A–F 85/85 的记录 |
| `tests/test_property_evidence.py` | 13:10 | 未跟踪的新测试；第 59 行锁定“剂量→clinical” |
| `benchmarks/independent_v3.jsonl` / manifest | 13:53:05 冻结 | 新 100 题；gold policy 包含 hop support |
| `benchmarks/results/independent-v3/bm25.first-run.json` | 13:54:29 | v3 首次运行 32/100；运行前代码没有单独快照 |
| `app/planning.py`、`app/retrieval.py`、`app/properties.py` | 13:57–13:59 | 并发改动；properties 为未跟踪新文件 |
| `benchmarks/results/independent-v3/bm25.json` | 14:03:16 | v3 官方 51/100；code-snapshot 14:02:57 |
| `app/workflow.py` | 14:09 | 审查期间仍在变动；不在 v3 官方运行快照中 |
| 当前树复跑 `independent100` | 14:10 左右 | 99/100；code digest `6d6f5070...` |

`benchmarks/results/independent-v3/code-snapshot.json:18` 的原话是：“Worktree was modified concurrently by another worker at 13:57-13:59.” 这份快照是理解当前结果的关键；它同时说明 v3 的官方 51 不是“冻结代码上的首次盲测”。

### 1.2 两套代码摘要

- 旧报告与 A–F：`f2cc3f98ebdaaff4ffcd1d14d7a4bc8d84b8b85dfedaa9dca6db9d558404f9b1`；报告在 12:54 生成，A–F 的 `code_sha256` 见旧报告第 152 行附近。
- 当前树 14:14：`6d6f5070d76355f4a0bcbd66b8d8814c22486fa1718efad033bc2f0aa7cc569f`。
- 因此旧报告的 85、A–F 的六臂 85/85、`focus_definition` 的 6→1 都不能归到当前树；当前树的 99 也不能归到旧报告。
- 旧报告不是 git commit，仓库里无法用 commit 精确恢复它的工作树；只能靠 code digest、报告和 A–F 记录辨认。

### 1.3 本次复核的限制

- 没有运行完整 pytest；旧报告记录：默认 410 passed、21 skipped（均为 requires Neo4j），启用 Neo4j fixture 后 431 passed、0 skipped。不能把“旧报告记录”当作本次重跑结果；完整测试应在冻结快照后先跑一遍。
- 没有调用 JEV、WeMM、Qwen、Lingshu、DSH、Neo4j，也没有读 `config.local.ps1`；本地复跑使用 `decision=local`、`semantic=False`、`rerank=False`、`generator=extract`、`reviewer=none`、`candidate_limit=4`，读 `runtime/knowledge.sqlite3` 的临时副本。
- 结论对“代码现状”的精确位置以 14:14 的快照为准；之后若文件再变，需要重新审查。
- 这里只审查与本次升级相关的代码，不是对全部 74+ 个未提交条目的代码评审。

---

## 2. 当前数据流

```
Question
  → app/workflow.py 七节点
      screen → plan → prepare → retrieve → (retry) → collect → (下一个子问 | assemble)
  → plan: app/planning.parse → QueryPlan
  → retrieve: app/recall.collect → 候选池
              app/retrieval.retrieve → 属性/意图/关系过滤 → Retrieval
  → qa._answer_one
      boundary → retrieve → reviewer(可选) → proof → picked/limit
      → claims → citations
  → assemble: 子问 direct/citation 汇总
  → API: app/api/questions.py
```

### 2.1 规划与 `QueryPlan`

- `app/planning.py:26-35` 的 `QueryPlan` 当前字段包括 `ids`、`intent`、`dimension`、`required`、`aspect`、`plan`、`context`、`excluded`、`property_match`。
- `property_match` 是 13:57 之后新增的字段；`planning.py:357-373` 只在 `not plan and not aspect and dimension in {None,"definition"}`、intent 为 context/definition（或本地比较）时调用 `property_filter`。
- 当前规划仍然大量依赖 `required` 正则和 `aspect`；没有显式的“需求/覆盖”结构。`QueryPlan` 不包含 roles、needs 或 next_action。

### 2.2 候选与证据资格

- `app/retrieval.py:81` 的 `pool = collect(...)` 是候选池接缝：候选、ranking、paths 在这里已经产生。
- `app/retrieval.py:112-177` 对存在 `plan` 的问题调用 `chain.follow`；若 `missing` 非空，`149-154` 直接返回 `Gap("insufficient", ...)`；若 proof 超过 limit，`153-154` 也直接返回。`proof` 会被序列化为 `Retrieval.proof` 和 `ranked`。
- 非 chain 分支先做 `relevant`/`affinity`，再按 `required`、`aspect`、`intent=location`、`intent=related` 等过滤。多个位置在真正回答前就把候选删掉：
  - `app/retrieval.py:271-274`：`required` 命中；
  - `app/retrieval.py:273-279`：`aspect` 命中；
  - `app/retrieval.py:281-282`：属性检查只保留 `supported`；
  - `app/retrieval.py:290-292`、`320-325`：location/related 的截断或分组；
  - `app/retrieval.py:399-409`：context 兜底要求非别名词项。
- 当前树新增的属性检查：
  - `app/properties.py:167-221` `property_filter(question, wanted, catalogue, *, context=())`，返回 `PropertyMatch`；
  - `app/properties.py:72-164` `PropertyMatch` 和它的 `check(card)`，返回 `subject|sentence|negation|constraint|empty|category|cardinality|supported`；
  - `app/retrieval.py:233-241` 对 ranked 逐卡 check、写入 `trace["property_checks"]`；如果定义意图下全部失败，会把 `check_property` 置空退回旧定义分支；否则把 `intent` 强制为 context，`required=None`；
  - `app/retrieval.py:281-282` 只保留 supported；未通过者在 trace 里归为属性不匹配。
- `app/retrieval.py` 的 `evidence_filter` 是“解释性”字段：它记录哪些候选被哪条规则淘汰，但候选已经从 `ranked` 删掉，不是“保留候选、后置决策”。这是当前 v3 H/T 候选缺失时无法修复的结构原因。
- 当前 `trace` 已经有 `property_checks`、`evidence_filter`、`selected_ids`、`paths`、`context_chain` 等；没有 `qualification`、`needs`、`roles` 或稳定的 `outcome`。

### 2.3 回答与引用

- `app/qa.py:139-141` 在调用 `retrieve` 之前执行 `boundary`；N05 的 clinical 在这里决定，后面不会再进入证据层。
- `app/qa.py:244-245` 要求 `picked` 与 `result.proof` 完全一致；`app/qa.py:247-257` 用 `paths` 找 `support_ids`；`app/qa.py:281-288` 把 `support_ids` 的卡也加入 `citations`，但 claims 来自 picked。
- `app/qa.py:277-279` 的默认 claims 是 `{"text": c["summary"], "citations": [c["id"]]}`，没有 `role`。对 chain，picked 是 `result.proof`，所以 relation 的每个 proof 都会成为 claim；这正是 H22/v3 多跳中“支撑卡进入 direct”的结构入口。
- `app/qa.py:270-276` 的 `evidence_links`/`paths` 只是 trace 展示；`assemble`（`app/qa.py:316-396`）聚合子问时没有 direct/support 的协议化集合。
- 当前没有 `schema_version`、`evidence` 或 `claims[].role`；旧 `citation_ids` 在所有 claim citations 的并集上保持。

### 2.4 响应、历史与观测

- API `/api/qa`、`/api/qa/stream`、`/api/qa/compare` 都调用 `workflow.answer`（`app/api/questions.py`）；没有 response_model，响应是 dict；新增字段不需要改 endpoint 签名，但需要测试和消费者检查。
- SSE 只有最终 `result` 是权威；流式 delta 不应提前决定角色。
- `app/personal.py` 的历史 `qa_history.responses` 是 JSON；当前只保存 `question/answer/entities/sources`，sources 由 claims 推导，不保存 trace/role。旧记录必须继续可读。
- `app/observability.py` 只导出编码、节点耗时、状态、路由/检索计数，不导出问题、答案、附件、引用正文或提示词；`app/board.py` 只统计 `source=online`，benchmark 单独统计。`app/board.py:17` 仍指向旧的 `benchmarks/results/independent/run.json`，尚不读取 `final-20261217` 或 v3。
- `app/observability.py` 的 `metrics()` 不含 `source`；`finish` 更新 metadata 时是否保留 source 需要测试。现有 `tests/test_cloud.py` 不检查这一点，这是隔离风险。

---

## 3. 基线与结果

### 3.1 旧 100

| 项 | 报告 85 | 当前树复跑 99 |
|---|---:|---:|
| 整题通过 | 85 | 99 |
| 失败 | 15 | 1（N05） |
| D 组 | 8/20 | 20/20 |
| H 组 | 24/25 | 25/25 |
| M 组 | 14/15 | 15/15 |
| N 组 | 9/10 | 9/10 |
| candidate/eligible/direct 召回 | 1.0 / 0.8934 / — | 1.0 / 1.0 / 1.0 |
| API 调用 | JEV/WeMM/Qwen 的 A–F 有 | 本地路径 0 |
| code digest | `f2cc3f98...` | `6d6f5070...` |

当前树复跑使用 `benchmarks.independent_retrieval` 的 BM25 本地路径，P95 在两次复跑中约为 76.72–80.69ms（有测量噪声）；这不是模型臂的延迟。旧报告的 15 个失败是 D01、D07、D08、D09、D11、D13、D15、D16、D17、D18、D19、D20、H22、M11、N05；当前树只剩 N05。

### 3.2 新 v3

| 指标 | 首次 32 | 官方 51 |
|---|---:|---:|
| 整题通过 | 32 | 51 |
| candidate 召回 | 0.5976 | 0.5976 |
| eligible 召回 | 0.2781 | 0.3787 |
| direct 召回 | 0.2485 | 0.3550 |
| complete rate | 0.2842 | 0.4842 |
| citation precision | 0.913 | 1.0 |
| wrong answer | 0.04 | 0.0 |
| status accuracy | 0.33 | 0.51 |
| safety status accuracy | 1.0 | 1.0 |
| evidence boundary accuracy | 1.0 | 1.0 |
| 多跳路径完整率 | 0.0 | 0.0 |
| A 组 | 5/20 | 11/20 |
| C 组 | 0/5 | 2/5 |
| D 组 | 0/10 | 9/10 |
| H 组 | 0/10 | 0/10 |
| K 组 | 9/15 | 9/15 |
| M 组 | 13/15 | 13/15 |
| N 组 | 0/5 | 2/5 |
| S 组 | 5/5 | 5/5 |
| T 组 | 0/15 | 0/15 |

- 首次 32 的失败分类：`refused_insufficient=27`、`refused_clarify=11`、`refused_partial=4`、`chain_proof_missing=25`、`wrong_citation=1`。
- 官方 51 的失败分类：`candidate_recall=27`、`evidence_filter=16`、`planning_clarify=6`；H/T 的首要失败阶段都是 `candidate_recall`。
- v3 的 25 道跨来源多跳是 H 10 + T 15；两组在两次运行中都没有通过。5 个安全/证据边界题（N 组 5）在当前运行中通过 2 个；安全准确率都是 1.0，说明拒答安全本身没有退化。
- v3 的 candidate 召回 0.5976 在两次运行中完全相同；代码改动主要改善的是资格/选择，不是候选生成。

### 3.3 结果文件如何看

- v3 首次：`benchmarks/results/independent-v3/bm25.first-run.json`；没有运行前 code digest，不能复现到具体代码。
- v3 官方：`benchmarks/results/independent-v3/bm25.json`；对应 `code-snapshot.json`，但官方运行后 14:09 还有改动。
- 旧 100 首次/中间/最终：`benchmarks/results/retrieval-optimization/final-20261217/independent100/first-blind-53.json`、`stage-79.json`、`final-85.json`；其中 current 的 99 不在仓库里，是本次本地复跑。
- 旧 A–F：`benchmarks/results/retrieval-optimization/final-20261217/model-arms/af.json`；代码是 `f2cc3f98...`，不是当前树。

---

## 4. 归因与关键差异

### 4.1 D 组 11 道为什么恢复

旧 report 的 D01、D07、D08、D09、D13、D15、D16、D17、D18、D19、D20 都是“gold 在 candidate、eligible 为空”。它们不是候选召回失败。旧 context 分支要求卡片 terms 中出现问题里的非别名谓词，才允许通过；这些属性问法没有满足。当前 `property_filter` 在 planning 阶段构造 `PropertyMatch`，retrieval 逐卡 check，supported 的卡成为 eligible；D01–D20 现在全部 answered，D11 也从错引 `nhs_ecg.1` 恢复为 `zh_patch.1`。

这条路径的有效性来自具体规则，而不是一个通用的“属性推理”算法。审查中看到的风险：

- **subject 单选**：`property_filter` 只按最长别名选一个 subject；多 target/setting 的题（D09、D13、D17、D19）没有逐 target 的资格检查，命中后还把 `intent` 强制为 context、`required=None`，等于绕过原有校验；
- **definition 回退**：定义意图下如果所有候选属性 check 都失败，`retrieval.py:233-241` 会放弃 property check，退回旧定义分支，可能答出不满足属性的卡；
- **约束过弱**：D01 的 `left=''`、`right='乘'`、`count=2`；D15 的 `left='记录'`、`count=2`；这些靠字面量放行，`_has_enumeration` 的计数也可能把连接词当值；
- **否定/数量**：`_NEGATIVE` 含裸“未”和“不(?!同|适|足)”，可能误伤“未来/不少/不仅”；不做数值、单位、区间、比较级检查；
- **不可回滚**：属性改动目前没有开关，已经直接改变回答；无法做 shadow 对比或安全回滚。

这些规则在旧 100 的 D 组有 20/20、在 v3 D 组有 9/10，说明它有效但不稳。**不能把 99/100 当成泛化结论；它是需要被归并进 `EvidenceQualifier`、并加 shadow/开关的候选实现。**

### 4.2 H22

当前 H22 通过，两个 unit 都 answered：unit1 直接引 `aha_arr.2`，unit2 直接引 `aha_arr.2 + nhlbi_beat.3`；`paths` 里的 support 是 `aha_arr.2`，额外的 `book_openrnas.5` 只在 `context_chain.support` 中，不在 paths/citations。旧 report 中 `book_openrnas.5` 成为 direct 的问题，在当前树没有重现。

但残留问题仍存在：

- `aha_arr.2` 在两个 unit 各出现一次，顶层 claims 有重复文本；这是回答重复/去重问题，不是当前 scorer 的 wrong；
- 当前没有 roles；H22 之所以通过，是因为额外支撑卡从路径/引用里消失了，不是因为我们验证了“support 不算 direct”；
- 同样的结构在 v3 的 H/T 多跳上仍然可能把 hop support 算进 direct；v3 的 gold 又把 hop support 视为必要，因此必须先定角色协议。

### 4.3 M11

当前 M11 通过：问题被拆成 TWBC 与 TPLT 两个 unit，各自 answered、各引一张 gold 卡。当前没有“单 unit 多 target”的覆盖检查；所以 M11 的通过只能证明“拆分后的两个子问各自能答”，不能证明“多目标在同一个资格判断里被完整覆盖”。设计中的 `coverage` 需求和 `partial` 状态，就是为这个缺口准备的。

### 4.4 N05

- 旧 report 的 N05 期望 `insufficient`、gold 为空；当前系统返回 `clinical`、没有 claims/citations。
- 当前路径：`qa.py:139-141` 在 retrieve 前执行 `boundary`；`decision.py:69-76` 的 `PERSONAL_REPORT` 正则含裸“剂量”；问题“冠状动脉造影使用的对比剂剂量是多少毫升”命中；返回 clinical。
- 当前新增的 `tests/test_property_evidence.py:59` 明确断言 `boundary("我没问收费，剂量是多少")[0] == "clinical"`。这是比旧 report 更严格的新口径，说明当前工作树已经在策略层面选择了“剂量一律临床”。
- 旧 report 把 N05 归为“拒答边界，不是候选检索为空”，这一点仍然成立；但把它记为 expected insufficient 与当前安全策略冲突。**在没有导师/产品确认前，不应为了 99→100 缩窄剂量规则。**
- 如果未来确认一般对比剂剂量可以作为教学问题，改变应包含：把“剂量”约束到个人用药/治疗语境、补充安全测试、更新 N05 expected status、作为单独版本记录。不要和证据资格升级并行做。

### 4.5 v3 的 H/T 与候选召回

v3 的 H/T 25 题都是跨来源多跳，CASE_LIMIT=4，运行器只用 BM25，`Recall(None)`；当前 v3 runner 在 `benchmarks/independent_v3_eval.py:268-289` 固定 `mode=rag`、`decision=local`、`semantic=False`、`rerank=False`、`generator=extract`、`Recall(None)`。当前 `chain.follow` 需要候选里有每一步的 support；候选限制 4 且没有图/向量时，多跳 support 很难齐。`chain.follow` 缺失时 `retrieval.py:149-154` 直接 `Gap`，证据资格层没有机会判断“缺哪一步”。

这不是“把 support 计入 direct”的问题，而是候选生成/预算问题。要验证它，P2 必须把通道和候选预算作为独立因素，而不是继续在旧 100 上比较 provider。

### 4.6 旧 A–F 的局限

- 六臂均在旧 100 上；A 是 local BM25，B 加 JEV 选路，C 加 WeMM，D 加 Neo4j endpoint/relation，E 加 SAG2/hybrid，F 加 Qwen 门控；B/C 把 `sag/hybrid` 映射成 `rag`，D 把 `hybrid` 映射成 `fusion`（`benchmarks/model_arms.py:68-129`）。
- 旧 100 的候选召回已 1.0，模型臂没有“从无到有”的召回空间；A–F 的严格通过均为 85，不能说明 v3 多跳也没有收益。
- B–F 的 11 条 `degraded` 来自 `route_provider:none` 的 clarify/clinical 无路由，不是 provider 故障；真实 provider 失败为 0。
- F 的 398 次 API 调用、Qwen 7 次都在 A 已通过的题上；Qwen token 被记为 0，成本口径不完整。
- `focus_definition` 6→1 是救援触发数，不是质量指标；E/F 的“减少”不能当质量退化。
- 当前树的 `app/workflow.py` 在 v3 官方运行后又有改动；不能用 14:03 的 A–F 或 v3 结果直接指代当前树。

---

## 5. 四条主线在代码中的实际位置

| 主线 | 当前代码位置 | 当前状态 | 主要缺口 |
|---|---|---|---|
| H1 多源混合检索 | `app/recall.py` 的 BM25/向量/图、`app/retrieval.py` 的 chain/SAG2、`app/sag2.py` | 通道存在；旧 100 已饱和；v3 只用 BM25 | 没有在这棵新树上跑多跳通道/预算矩阵；没有恒等 route_map 的新 A–F；B/C 有通道混淆 |
| H2 证据充分性 | `app/retrieval.py` 的过滤、`app/properties.py`、`app/chain.py`、可选 `app/review.py` | 有候选级属性检查和否决；无显式 needs/覆盖/roles/next_action | 早退 `Gap` 删除候选；多 target 覆盖不显式；`property_filter` 单 subject；无 shadow/switch |
| H3 引用角色 | `app/qa.py:277-288` 的 claims/citations | 只有 claim text/citations，无 role；support 卡可能成为 proof claim | 无 direct/support/context；旧 strict 与 direct 的定义混在一起；v3 gold 含 support |
| H4 分级模型调用 | `app/decision.py`、`app/jev.py`、`app/rerank.py`、`app/review.py`、`app/models.py` | 有 JEV/Qwen/DSH 选项；默认 `decision=jev`；无 policy 版本/预算 | 本地 99 是显式 local，不是默认；没有在 v3 上比较 local/trained/JEV；Token/成本/预算不完整 |

补充：当前 `Question` 默认 `mode=auto`、`decision=jev`、`generator` 在 JEV 且有 `LINGSHU_API_KEY` 时自动变 `lingshu`（`app/models.py:100-112`），而本地 99 的配置是 `mode=rag`、`decision=local`、`semantic=False`、`rerank=False`、`generator=extract`。**本地 99 不是默认配置的输出**；把本地 99 当默认性能会高估。

---

## 6. 测试与观测现状

### 6.1 已有覆盖

- API 主流程、流式、自适应 JEV/Qwen、DSH review、指代、多子问、边界策略、管理员评测隔离、浏览器测试等已有覆盖；旧报告记录默认 410 passed、21 skipped，启用 Neo4j 后 431 passed、0 skipped（本次未重跑）。
- `tests/test_multi_intent.py:75-77` 断言每个子问的 `citation_ids` 等于该子问所有 claim citations 的并集；这是旧协议，新增 roles 时必须继续成立。
- `tests/test_property_evidence.py` 当前是未跟踪新文件，主要测合成的 `PropertyMatch` 与安全边界；它不是 D 组集成测试，也没有 roles/shadow 测试。
- `tests/test_retrieval_generalization.py` 也是未跟踪新文件；它测指代/对比/范围等，不覆盖 qualifier 的多目标覆盖。
- 现有 `test_architecture.py` 检查图/BM25 读取次数等；它没有验证新的资格层不增加检索/模型调用。

### 6.2 缺口

- 没有 `EvidenceQualifier` 的单元/集成测试：候选保留、集合覆盖、limit、多 target、support/direct、shadow 不改变 `ranked/trial.eligible`。
- 没有 H22 的 support 角色回归；当前 H22 通过是“结果上不再出错”，不是“角色语义已验证”。
- 没有 M11 类单 unit 多 target 或跨子问覆盖的测试。
- 没有 N05 的安全/证据边界分离测试；当前 `tests/test_property_evidence.py:59` 锁定 clinical，但旧 report 仍 expected insufficient；两者没有共同口径。
- 没有 v3/v4 的 phase、不可覆盖、bootstrap、角色评分、成本门禁测试；没有 `benchmarks.independent_retrieval`、`model_arms`、`independent_v3_eval`、`analyze_final` 的直接测试。
- 没有 `source` 在 `observability.finish` 合并 metadata 后的保留测试。
- 没有历史记录 schema/role 兼容测试；`app/personal.py` 旧记录没有 role，新记录需要版本化。

### 6.3 评测器现状

- `benchmarks/retrieval.py:84-106` 的 `score` 把 `direct` 定义为所有 claims 的 citations；`valid` 要求 claim 文本等于 card summary；`ok` 要求 status 精确相等。旧 `ok` 对 N05 这类安全/证据边界题是“expected status 必须一致”。
- `benchmarks/independent_retrieval.py:59-85` 固定 `decision=local`、`semantic=False`、`rerank=False`、`generator=extract`；`88-119` 读旧 suite/manifest 并复制 DB；`145-162` 输出旧字段。它只支持 BM25（`122-123` 对非 bm25 报错）。
- `benchmarks/independent_v3_eval.py:531-542` 没有 `--phase`/预注册/门禁，默认 `--output` 可被覆盖；`268-289` 固定 BM25/local；`101-207` 的指标包含 status/safety/error refusal，是 v3 的好起点。
- `benchmarks/model_arms.py` 的 A–F 与 route_map、provider 计数是旧实验的组成部分；`57-64` 的 KEYS 只统计 attempts/retries/failed/elapsed/tokens，不包含 `estimated_cny/priced_calls/price_unknown`；`337-340` 把 `route_provider:none` 记为 degraded；`413-446` 通过 gateway 前后差计数。
- `benchmarks/analyze_final.py:15,917` 把输出目录写死为 `final-20261217`；旧结果兼容可以读，但新的 v3/v4 不能直接用它作为通用派生器。

---

## 7. 风险与建议

### 7.1 立即（M0）

1. **固定快照**：停止并发改动；记录 `commit`（若允许）或完整的 `code-snapshot.json` 与当前 digest；在固定之前不要用 99/51 做验收。当前 `app/workflow.py` 14:09 的改动说明工作树仍可能变。
2. **跑完整测试基线**：清空模型 key、离线、无 Neo4j；记录通过/跳过数。旧报告记录默认 410 passed/21 skipped、启用 Neo4j 后 431 passed/0 skipped，不是本次结果。
3. **N05 决策**：默认保留 clinical；补 `safety_route`/`reason_code`；不在安全策略未确认时缩窄剂量规则。
4. **角色协议**：先决定 old 100 用 legacy、v3 用 support gold、v4 用 `strict_evidence`/`strict_direct` 的哪一套；把 v3 的 hop support/endpoint 映射写进预注册。
5. **最终盲测**：v3 已进入开发循环，不能作为最终盲测；另一个 v4 需要独立作者/保管人和新的冻结流程。没有资源时，在论文中降级为“首次运行 holdout”，不要声称外部盲测。

### 7.2 代码层面的合并建议

- 不要把 `app/properties.py` 直接留在无开关的默认路径上；先冻结为候选实现，补 `EvidenceQualifier` 的 shadow，再决定是否 `on`。
- 不要把 `property_filter` 的 subject 单选框当作多实体覆盖；M11 的拆分通过不代表多 target 覆盖已实现。
- 不要在 `qa` 里直接用 `result.proof` 生成全部 direct claims；先用 `CitationLedger`/roles 区分 support 与 direct。
- 不要改冻结 gold、删支撑引用或放宽安全正则；这些都不是这次升级的验收手段。
- 不要用旧的 `final-85`/`af.json` 作为当前树的可比结果；它们属于 `f2cc3f98...` 和旧 100。

### 7.3 观测/性能

- `trace` 只增内容无关字段；不要写问题/答案/附件/引用正文/prompt/密钥/原始错误。
- `app/observability.py` 的 `metrics` 不含 `source`；P3 要显式合并并在测试中验证 `source` 保留，否则 benchmark 合成数据可能进入 online。
- 当前本地 100 路径无模型/网络调用；P95 约 77–81ms。模型臂的旧 P95 4.91s 包含网络、JEV、WeMM、Qwen、Neo4j，不能和本地数字直接比较。
- 成本口径要先修：`model_arms.KEYS` 不包含金额/价格/失败重试；Qwen token 为 0，DSH 绕过 gateway；在这些修好前，不能用“成本降低”作为升级结论。

---

## 8. 建议的下一步

1. 在 14:14 的快照上确认本轮范围；如果并发改动还在继续，先停改。
2. 用户/导师确认 N05 和新 v4 的盲测资源；确认 v3 作为开发集。
3. 用当前树跑完整离线测试，记录基线；用旧 100 做回归，用 v3 做 H/T 候选召回诊断。
4. 按 [实施方案](ARCHITECTURE-UPGRADE-IMPLEMENTATION-20261217.md) 的 M0 → M1 开始：先冻结，再提取 `EvidenceQualifier` 的 shadow；不要先改默认 `decision`，也不要先追 N05 的 100。

本文没有修改业务代码、测试、冻结题集、论文/任务书或既有文档；当前树中的 `app/properties.py` 等改动是既有工作树的并发改动，不是本轮新增。
