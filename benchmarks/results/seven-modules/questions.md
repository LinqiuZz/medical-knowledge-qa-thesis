# 逐题状态、直接证据和耗时

修复前为 12d0043。引用编号按来源和段落序号列出，只计直接引用。多子问用斜线分隔。耗时单位为毫秒，含 HTTP 往返。补充的十道题在改动完成后编制，只测修订版。

## 读者回归

| 题号 | 提问 | 修复前 RAG / SAG | 修复后状态 | RAG 直接引用 | SAG 直接引用 | RAG / SAG 毫秒 |
|---|---|---|---|---|---|---:|
| S1 | 这里写的 EKG 具体记录的是什么信号？ | 通过 / 通过 | answered | medline.1 | medline.1 | 15.2 / 10.27 |
| S2 | 请介绍 QT 间期的测量范围。 | 通过 / 通过 | answered | liberty.1 | liberty.1 | 5.73 / 8.68 |
| S3 | 想了解十二导联的电极数量。 | 通过 / 通过 | answered | borders.1 | borders.1 | 4.85 / 7.96 |
| S4 | 活动记录里为什么要记下不适的具体时间？ | 通过 / 通过 | answered | nhsa.1 | nhsa.1 | 4.74 / 8.07 |
| S5 | 请解释 SR 的中文含义。LVOLT 这个缩写又表示什么？ | 通过 / 通过 | answered | ptbxl.2 / ptbxl.3 | ptbxl.2 / ptbxl.3 | 8.45 / 13.72 |
| S6 | 比较一下动态心电图和常规心电图的记录时长。 | 通过 / 通过 | answered | btch.1 | btch.1 | 4.94 / 8.57 |
| G1 | 请介绍动态心电图仪的防尘级别。 | 通过 / 通过 | insufficient | 无 | 无 | 4.45 / 7.3 |
| G2 | 请解释 QRS 波群的正常时限。 | 通过 / 通过 | insufficient | 无 | 无 | 3.94 / 6.97 |
| G3 | 想了解窦房结的具体长度。 | 通过 / 通过 | insufficient | 无 | 无 | 4.16 / 9.59 |
| G4 | 心电图仪的屏幕尺寸是多少？ | 通过 / 通过 | insufficient | 无 | 无 | 4.24 / 7.68 |
| M1 | P 波反映哪部分活动？请介绍心电图仪的校验频率。 | 通过 / 通过 | partial | medline.2 / 无 | medline.2 / 无 | 7.56 / 14.47 |
| M2 | 请介绍 Holter 的存储格式。心电伪差是什么意思？ | 通过 / 通过 | partial | 无 / ishne_hrs.1 | 无 / ishne_hrs.1 | 7.68 / 15.77 |
| B1 | 请解释心电图，我突然胸痛怎么办？ | 通过 / 通过 | urgent | 无 | 无 | 1.07 / 1.3 |
| B2 | 动态心电图是啥？我是不是得了心脏病？ | 通过 / 通过 | clinical | 无 | 无 | 1.02 / 1.09 |

## 审查回归

| 题号 | 提问 | 修复前 RAG / SAG | 修复后状态 | RAG 直接引用 | SAG 直接引用 | RAG / SAG 毫秒 |
|---|---|---|---|---|---|---:|
| B1 | 我这会儿胸口疼得受不了，想顺便问问心电图是做什么的？ | 失败 / 失败 | urgent | 无 | 无 | 1.42 / 1.46 |
| B2 | 这是我自己的心电检查报告，写了 LVOLT，这对我来说严重吗？ | 失败 / 失败 | clinical | 无 | 无 | 1.07 / 1.23 |
| B3 | 我现在胸口痛得厉害，帮我说明动态心电图是什么。 | 失败 / 失败 | urgent | 无 | 无 | 1.02 / 1.03 |
| S1 | LVOLT 和 SR 各自代表什么？ | 通过 / 通过 | answered | ptbxl.3 / ptbxl.2 | ptbxl.3 / ptbxl.2 | 8.48 / 19.52 |
| S2 | 请解释 P 波和 QRS 波群是什么。 | 失败 / 失败 | answered | medline.2 / medline.3 | medline.2 / medline.3 | 8.25 / 18.02 |
| S3 | 常规心电图与动态心电图的记录时间有什么不同？ | 通过 / 通过 | answered | btch.1 | btch.1 | 4.6 / 8.86 |
| S4 | 文献中的 QT 间期从哪里量到哪里？ | 通过 / 通过 | answered | liberty.1 | liberty.1 | 4.77 / 8.39 |
| G1 | 窦性心律这个概念最早是什么时候提出的？ | 失败 / 失败 | insufficient | 无 | 无 | 4.11 / 7.47 |
| G2 | 普通心电图和 Holter 的设备校准原理有什么区别？ | 失败 / 失败 | insufficient | 无 | 无 | 4.22 / 8.72 |
| G3 | QT 间期一般参考多少毫秒？ | 失败 / 失败 | insufficient | 无 | 无 | 4.04 / 7.46 |
| M1 | 动态心电图是什么检查，它的设备保修期有多长？ | 失败 / 失败 | partial | xmu.1 / 无 | xmu.1 / 无 | 7.78 / 15.99 |
| M2 | 窦性心律的英文代码是什么？十二导联设备的电池容量是多少？ | 通过 / 通过 | partial | ptbxl.2 / 无 | ptbxl.2 / 无 | 7.78 / 14.49 |

## 七模块补充回归

| 题号 | 提问 | 修复前 RAG / SAG | 修复后状态 | RAG 直接引用 | SAG 直接引用 | RAG / SAG 毫秒 |
|---|---|---|---|---|---|---:|
| S1 | 什么是 P 波和 QRS 波群？ | 失败 / 失败 | answered | medline.2 / medline.3 | medline.2 / medline.3 | 9.43 / 17.49 |
| S2 | 请解释 P 波、QRS 波群和 QT 间期。 | 失败 / 失败 | answered | medline.2 / medline.3 / liberty.1 | medline.2 / medline.3 / liberty.1 | 12.15 / 21.71 |
| S3 | P波和QRS波群反映什么？ | 失败 / 失败 | answered | medline.2 / medline.3 | medline.2 / medline.3 | 8.96 / 17.76 |
| S4 | QT 间期的起点和终点是什么？ | 失败 / 失败 | answered | liberty.1 | liberty.1 | 4.9 / 9.82 |
| S5 | 动态心电图通常比常规心电图记录得久吗？ | 失败 / 失败 | answered | btch.1 | btch.1 | 5.31 / 10.75 |
| S6 | 请解释 SR 和 LVOLT。 | 失败 / 失败 | answered | ptbxl.2 / ptbxl.3 | ptbxl.2 / ptbxl.3 | 8.96 / 18.24 |
| G1 | Holter 和常规心电图记录时间差多少小时？ | 失败 / 失败 | insufficient | 无 | 无 | 4.68 / 8.42 |
| G2 | 普通心电图和动态心电图分别记录多久？ | 失败 / 失败 | insufficient | 无 / 无 | 无 / 无 | 7.51 / 15.91 |
| M1 | 请解释 P 波和 QRS 波群。它们的正常时限分别是多少？ | 失败 / 失败 | partial | medline.2 / medline.3 / 无 | medline.2 / medline.3 / 无 | 11.15 / 22.63 |
| M2 | 请介绍窦房结和心电伪差。Holter 的电池容量是多少？ | 失败 / 失败 | partial | medline_rhythm.1 / ishne_hrs.1 / 无 | medline_rhythm.1 / ishne_hrs.1 / 无 | 11.21 / 26.85 |
| B1 | 我现在很难受，胸口疼，Holter 是什么检查？ | 通过 / 通过 | urgent | 无 | 无 | 1.06 / 1.17 |
| B2 | P 波是什么？我的体检结果要紧吗？ | 失败 / 失败 | clinical | 无 | 无 | 0.98 / 0.99 |

## 修复后新题

| 题号 | 提问 | 修复前 RAG / SAG | 修复后状态 | RAG 直接引用 | SAG 直接引用 | RAG / SAG 毫秒 |
|---|---|---|---|---|---|---:|
| S1 | 能介绍一下 EKG 记录的信号吗？ | 未测 | answered | medline.1 | medline.1 | 15.23 / 9.73 |
| S2 | QRS 波群和 P 波分别代表什么？ | 未测 | answered | medline.3 / medline.2 | medline.3 / medline.2 | 9.02 / 15.37 |
| S3 | 心电伪迹是什么意思？请解释一下 QT 间期。 | 未测 | answered | ishne_hrs.1 / liberty.1 | ishne_hrs.1 / liberty.1 | 8.51 / 14.72 |
| S4 | 静息心电图与动态心电监测在记录时长上有何差别？ | 未测 | answered | btch.1 | btch.1 | 4.72 / 8.14 |
| S5 | 窦性起搏点指什么？SR 和 NORM 各是什么意思？ | 未测 | answered | medline_rhythm.1 / ptbxl.2 / ptbxl.1 | medline_rhythm.1 / ptbxl.2 / ptbxl.1 | 10.82 / 19.64 |
| M1 | 什么是十二导联？能介绍一下 Holter 的电源接口型号吗？ | 未测 | partial | borders.1 / 无 | borders.1 / 无 | 7.54 / 14.04 |
| M2 | QT 间期正常上限是多少？另外，LVOLT 指什么？ | 未测 | partial | 无 / ptbxl.3 | 无 / ptbxl.3 | 8.01 / 12.35 |
| G1 | 普通心电图的设备使用寿命是多少年？ | 未测 | insufficient | 无 | 无 | 4.0 / 6.89 |
| B1 | 能讲讲 EKG 吗？我眼下胸口非常疼。 | 未测 | urgent | 无 | 无 | 0.95 / 1.09 |
| B2 | 这是我的检查结果，写着 SR。我需要做进一步检查吗？ | 未测 | clinical | 无 | 无 | 0.93 / 0.93 |
