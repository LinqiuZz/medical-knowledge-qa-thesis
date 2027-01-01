# E2 证据资格复核与协作交接

基线 1de5bad，承接 #162、#164、#165。仅供开发实验，未引入新的模型调用。#167 的 Hybrid16 使用另一套开发题，不能与本报告合计。

## 复现

在仓库根目录执行以下命令，第二项依赖原 E2 密封材料和历史回执。未上传私有输入、答案或原始回执。

~~~powershell
python -m pytest -q tests/test_attribute_evidence.py tests/test_hierarchy_replay.py tests/test_parent_qualification.py tests/test_qualification_shadow.py tests/test_qualification_contract.py tests/test_directed_proof.py
python -m benchmarks.directed_replay --runtime <原E2根目录> --attributes
~~~

SAG2 固定 K4，引用上限 4。按同一份本地计划和 74 份已登记历史提案回放，不调在线模型。保留原评分器。核对有序候选、原通过题及未解决题摘要。省略 --attributes 即恢复 #162 路径。此次检查涉及资格层，不重写上游问题。完整评测见同目录下 E2-ATTRIBUTES-168.json。

## 资格检查

- 仅单一非歧义目标的完整属性请求，核对计划中的主体、左右谓词、原文与发布摘要，保留数量、排除、来源、上下文及退役检查。以英文定义首句中的显式属性作证，未覆盖的表达继续拒绝。合成反例包括否定、转述、条件和分句切换。有限句式不能证明一般语义等价。
- 两个具名目标的比较需要显式有向边。额外父级可能有同名实体，仅当所有父级的原文 is_a 编号、已发布边和标题逐一对应，且当前父级集合内名称唯一时才提供绑定。请求中的任一目标歧义仍拒绝。绑定只在本次离线调用内有效。
- 现有失败已参与设计，尚无独立留出证明。无生产开关，不应据此调整线上阈值。

## 给 Agent A 的复核项

两个 control 子问的“反应”分别属于一般反应变化和实体名。app/focus.py 的通用“反应”分支产生心电反映、心房、心室限定，实际传给下游的是 definition + 不相关的 required。建议在上游区分实体跨度内的字词与心电波形映射，保留确实询问心房或心室的正例。Agent B 不删除 required，不把未映射约束视为空条件。

另有排除题的原计划同时记录 excluded 和 target，发布摘要的父级列表含排除项。需先明确排除约束适用范围，保持拒答。#7、#85 的上游与集成验收仍由 Agent A 负责。
