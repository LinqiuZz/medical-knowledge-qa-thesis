# HeartQA E2 关系证据复测 · 2027-01-01

[实验基线 91aff74](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/91aff741df1fd38f507c5d0279db7f5f1609ec9c) ｜ [#161 资格审计](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/161) ｜ [#8 证据资格](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/8)

[实验代码](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/ab3935e3205c2904ef1a5d657c6fc138df6cf3ca) · [汇总数据](metrics.json) · Windows / Python 3.12.7

**E2 开发集严格通过 72/96（75%）。** 基线是 #161 的历史 JEV 加本地校验回放 62/96。此前关系实验 70/96，本次再新增 2 题。已通过题的答案、主张和引用摘要未变，未通过题没有新增部分作答。背景和回指均超过原定开发目标。没有独立留出结果。

|分层|题数|主线回放|前次关系实验|本次|
|---|---:|---:|---:|---:|
|背景|20|16|18|18|
|回指|12|9|9|9|
|比较|12|11|11|11|
|并列|12|3|8|9|
|排除|16|7|7|7|
|对照|8|0|1|2|
|歧义、缺证、安全合计|16|16|16|16|
|总计|96|62|70|72|

## 收益来自哪里

- 并列题新增 1 题。反向查询仅接受发布图中唯一的直接下位实体。候选必须包含原文的上位关系编码，并经正向完整列表校验。缺边、多解、方向冲突、旧版本和下架证据均不采用。
- 对照题新增 1 题。只验证设备是否具有其他设备的功能。必须同时具备单向关系、唯一设备名称、相符的摘要与原文片段。禁止据此推断两个设备相同。
- 层级比较仍有 1 题拒答。同一中文上位名称对应两个实体，完整列表无法唯一绑定。保留原门槛。

## 去重后的资格损失

|#161 原阻塞题去向|整题|子问|原可语义复核|原未评估|
|---|---:|---:|---:|---:|
|此前关系校验解决|6|11|6|5|
|本轮新增|2|2|0|2|
|仍阻塞|10|10|7|3|

此前另有 2 道背景题首因是规划，不计入这 18 道资格题。原先 13 个可语义复核子问现剩 7 个，主要涉及中英文定义里的具体属性，仍需逐项核实。其余 3 个中有 2 个约束未映射，1 个涉及多实体比较。未让模型覆盖硬性冲突。

## 复现与限制

本次按已观察到的开发集失败调整了离线规则。结果绑定 96 道本机密封 E2 开发题和 74 份历史 JEV 回执，未接入在线回答，不作为 #14 独立留出。使用原 E2 评分器、SAG2、本地计划、抽取生成、K4 候选，无新模型请求。先保存全部预测，再读取金标。任何候选顺序、原通过输出或仍未通过的答案变化均使复算失败。复测两次，分组与原因一致。

在仓库根目录运行。前三项不依赖密封数据的专项文件为 test_directed_proof、test_parent_qualification 和 test_target_stages。复算需要此前 context_replay 使用的同一受控目录，包含 e2-blind-1217、e2-r2-1218 和 e2-prep-1217。私有原始记录未上传。

```powershell
python -m pytest -q tests/test_directed_proof.py tests/test_parent_qualification.py tests/test_target_stages.py tests/test_context_replay.py tests/test_context_qualification_audit.py --tb=short tests/test_hierarchy_replay.py tests/test_qualification_contract.py tests/test_qualification_negation_scope.py tests/test_qualification_numeric_conflict.py tests/test_qualification_replay.py tests/test_qualification_shadow.py
python -m benchmarks.directed_replay --runtime '<原 E2 运行目录>'
```

逐项核对 [metrics.json](metrics.json) 中的 paired.groups、paired.blocked 和 paired.after_stages。剩余 24 题分为规划 10、证据资格 10、切分或提及 4。尚未解决中英文细节校验、限定范围及独立验证。停用时使用原 context_replay 入口即可。
