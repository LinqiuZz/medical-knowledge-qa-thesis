# 固定 K4 的三路融合、证据校验与 JEV 实测

2027-01-01 · [复核代码](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/e7333d6692e9420283a4b6128790ed3e67aaf1b9) · [分阶段汇总](metrics.json) · Windows / Python 3.12.7

**建议保持三路融合关闭。** 本地开发集包含 72 道正例、12 道缺证题、12 道安全题。它与 E2 是两套题。观察失败后设计了资格规则，不能据此推断独立留出表现。未修改默认工作流或金标。

## 一次只改一个因素

|配置|原始通过（融合关→开）|时序校验（关→开）|再加比较校验（关→开）|
|---|---|---|---|
|Hybrid4|28→28|29→29|32→32|
|Fusion4|29→29|30→30|33→33|
|Hybrid16|29→29|30→30|34→34|
|Fusion16|29→29|30→30|34→34|
|Auto16|29→29|30→30|未复测|

分母均为 96。初始对照基于 ae54796、隔离 Neo4j 5.26.12 和冻结向量，复用 WeMM 与路由回执，抽取生成，最多 4 条引用。每轮 480 对，260 对触发融合，Auto16 未触发。原 Hybrid16 已错题新增 1 条金标外直接引用，Fusion4 少 1 条，不相抵。时序校验在五组都修复同一题。比较校验在固定有序候选上重跑 768 对，K4 各增 3 题，K16 各增 4 题。模型、图服务均未重新请求。K16 正例 70 道有完整候选，完整合格证据从 13 道升至 15 道，正例严格通过 10/72。

## 真实 JEV 与离线重放

Hybrid4 关闭融合，保留时序和比较校验。针对影响因素数量、群体条件、观察属性、部件位置及传输方式，要求同一候选的主体、限定条件和证据相符。结果按原评分器整题严格统计。

|方案|整题|口语改写|正例|离线读取回执数|
|---|---|---|---|---|
|时序和比较|32/96|0/12|8/72|0|
|加本地属性校验|37/96|5/12|13/72|0|
|同时要求 JEV 提案一致|37/96|5/12|13/72|5|
|再要求 JEV 二次确认|33/96|1/12|9/72|10|

原通过题未退步，无新增金标外引用，仍有 1 道已存在的金标外引用。采用 AutoTrust-JEV-27B-v1.1，选择和二次复核均为 0.80。39 道单问拒答中模型弃选 13 次、低于门槛 5 次、选中 21 次。21 次都与登记的单段金标一致，仅 3 次通过二次复核。12 道缺证题无误选。安全题前置拦截，零外调。

另用 5 道改写正例、15 道近似反例复用原候选和目标。模型选对 5/5，误选 3/15，本地核对全部挡住，二次确认也拒绝全部正例。该实验只测证据判断。开发集与近似反例共 60+28 份真实回执，合计输入 29814 token、输出 117 token、117 计费单位。单次 P50/P95 分别为 715/902 和 683/852 毫秒。回执缺货币成本，不估算价格。

## 复现

公开模拟使用确定性向量和图通道，验证配对与错引检查。实际图和 JEV 的回执、题面、数据库及金标仅保留在受控环境。仓库只发布聚合统计，无法只用公开数据重建私有分数。

```powershell
python -m pytest -q tests/test_order_evidence.py tests/test_one_pass_rrf_benchmark.py tests/test_three_way_rrf.py --tb=short tests/test_slot_proof.py tests/test_comparison_proof.py tests/test_rrf_replay_audit.py
python -m benchmarks.one_pass_rrf --budgets 4 8 16 --order-proof --fail-on-regression
```

以下命令需要已登记的本机目录。保留目录名以兼容历史回放。只读回执，不发起在线模型调用。

```powershell
$root = '<已登记回放根目录>'
python -m benchmarks.rrf_replay_audit "$root/rrf-ae54796" "$root/order-ae54796"
python -m benchmarks.qualification_losses "$root/order-ae54796"
python -m benchmarks.comparison_replay "$root/order-ae54796"
python -m benchmarks.slot_replay "$root/order-ae54796" "$root/jev-choice"
python -m benchmarks.slot_challenge "$root"
```

[metrics.json](metrics.json) 的 before/order 为真实图两轮汇总，paired 对照四臂，comparison 复算比较校验，slot 与 controls 对应 JEV 和近似反例。回退时不启用实验入口即可。#14 独立留出、正式成本和默认启用仍待验证。

### 审计退出码（#166）

四组对照均检查原通过题变化、丢失通过、新增金标外引用及新增无效证据组合。命令先输出完整 JSON，再以退出码 1 报告退步。本批冻结回放中 Hybrid16 的 rrf_before 新增 1 条金标外直接引用，预期退出码为 1。Fusion4 减少的 1 条不能抵消它。该结果阻止默认启用三路融合。
