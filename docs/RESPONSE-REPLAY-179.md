# 属性回放的配对口径与 #178 联合复核

关联 #8、#85、#173、#178、#179。使用主线 c23a527 和叠加 #178 的 be06e49 改动的独立工作树。#178 原始基线为 2aedca5，六份变更文件在其原基线上重建的文件树与该 PR 一致。以下均为开发集离线回放，不代表默认服务或真实在线模型成绩。

## 回放修复

使用同一份原 E2 密封材料，在两个工作树中分别执行以下命令。两边都使用本次修订的回放器。测试时可先将 #179 合入临时集成分支再叠加 #178。

~~~powershell
python -m pytest -q tests/test_response_replay.py tests/test_attribute_evidence.py
python -m benchmarks.response_replay --runtime <原E2目录>
~~~

保留四组预测。每题检查有序候选、有效性、错答、先前通过题的答案摘要和未解决题的输出。旧脚本把 actual 与 controlled 相邻比较，一次切换两个条件。新脚本沿下表逐项比较，任一边退步仍报错。输出 pairs 明确各项分母的来源。

|计数项|参照组|被测组|唯一变化|
|---|---|---|---|
|baseline|baseline|baseline|原始计数|
|actual|baseline|actual|开启两种响应属性证据规则|
|controlled|baseline|controlled|注入受控计划|
|controlled_evidence|controlled|controlled_evidence|开启两种响应属性证据规则|
|plan_with_evidence|actual|controlled_evidence|在新证据规则下切换到受控计划|

最后一行复用第四组预测，不新增取证，不能重复累加。每个版本内部固定有序 K4 和最多 4 条直接引用。跨版本在取证前重新规划并重新召回，使用 74 份历史提案，新增模型调用 0。

## 离线结果

|工作树|baseline|actual|controlled|controlled_evidence|actual 对照组|
|---|---:|---:|---:|---:|---:|
|c23a527|79/96|79/96|79/96|81/96|5/8|
|叠加 be06e49|78/96|80/96|78/96|80/96|6/8|

主线原四组按题型计数与 [#173](E2-RESPONSE-173.json) 一致。叠加 #178 后，两个受控计划实验不再额外增加通过数。actual 跨版本按同一题配对，新增通过 2、丢失 1、错答 0。有序候选变化 1 题，属于新增通过题。其他 93 题答案与直接引用摘要不变。排除仍为 7/16，回指仍为 9/12。表内的 78 → 80 是同版本证据规则收益，不代表跨版本净增 2。

## 交给规划侧的退步

一题属于既有 shape_site 句式。可用公开合成例“甲表现为哪个部位的何种形态改变”检查。旧版识别一个问槽，存在属性计划。新版 properties._SLOT 还识别“何种”，第二个问槽使单属性解析退出。失败题在两个版本均为 context，有序候选相同，但 property_match 从有值变为空，资格层拒绝，无直接引用。需区分同一形态属性的部位与形状和两个真正独立的请求。不能在资格层忽略缺失的计划。未修改 #178 的分支。
