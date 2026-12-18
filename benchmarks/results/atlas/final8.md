# 逐题证据与缺口

每个子问最多保留 8 个候选段落。✓ 表示正文和直接引用都通过校验，未通过时显示实际状态及缺少的段落编号。

|题号|提问|预期证据或状态|rag|sag|fusion|sag2|hybrid|
|---|---|---|---|---|---|---|---|
|D01|能介绍一下 PR interval 吗？|lit_pr:1|✓|✓|✓|✓|✓|
|D02|什么是经过校正的 QTc？|lit_qt:1|✓|✓|✓|✓|✓|
|D03|心电图上 ST 段的起止位置是什么？|lit_st:1|✓|✓|✓|✓|✓|
|D04|心电图中的 J 点是指什么？|lit_j:1|✓|✓|✓|✓|✓|
|D05|T wave 有什么含义？|lit_t:1|✓|✓|✓|✓|✓|
|D06|R-R 间期的定义是什么？|lit_rate:1|✓|✓|✓|✓|✓|
|D07|房室结有何作用？|nhlbi_beat:3|✓|✓|✓|✓|✓|
|D08|AFib 用中文怎么解释？|aha_af:1|✓|✓|✓|✓|✓|
|D09|什么是运动负荷心电图？|nhs_ecg:2|✓|✓|✓|✓|✓|
|D10|胸前导联是从哪个平面观察的？|msd_ecg:2|✓|✓|✓|✓|✓|
|D11|心电图上的 P 波和哪部分的除极有关？|lit_p:1|✓|✓|✓|✓|✓|
|D12|心电图中的 QRS 波群反映谁的除极？|msd_ecg:6|✓|✓|✓|✓|✓|
|M01|请依次解释房性早搏和室性早搏。|aha_pac:1 / aha_pac:2|✓|✓|✓|✓|✓|
|M02|肢体导联和胸前导联的区别是什么？|msd_ecg:1 msd_ecg:2|✓|✓|✓|✓|✓|
|M03|请介绍房颤；再解释一下窦速。|aha_af:1 / aha_fast:2|✓|✓|✓|✓|✓|
|M04|Q 波、R 波和 S 波各是什么意思？|msd_ecg:3 / msd_ecg:4 / msd_ecg:5|✓|✓|✓|✓|✓|
|M05|心率是什么？校正 QT 间期又是什么？|nhlbi_beat:1 / lit_qt:1|✓|✓|✓|✓|✓|
|M06|什么是希氏束？浦氏纤维的作用是什么？|aha_arr:2 / aha_arr:3|✓|✓|✓|✓|✓|
|M07|心动过缓和心动过速有什么不同？|aha_slow:1 aha_fast:1|✓|✓|✓|✓|✓|
|M08|请分别介绍心房、心室和心脏传导系统。|nhlbi_chambers:1 / nhlbi_chambers:2 / nhlbi_beat:2|✓|✓|✓|✓|✓|
|H01|QT 末端对应的波形有什么含义？|liberty:1 lit_t:1|✓|✓|✓|✓|✓|
|H02|PR 间期开始处对应的波形代表什么？|lit_pr:1 medline:2|✓|✓|✓|✓|✓|
|H03|PR 终点对应的波群有什么含义？|lit_pr:1 medline:3|✓|✓|✓|✓|✓|
|H04|ST 段开始处对应的点指什么？|lit_st:1 lit_j:1|✓|✓|✓|✓|✓|
|H05|R 波归属的波群代表什么？|msd_ecg:4 medline:3|insufficient medline:3 msd_ecg:4|✓|insufficient medline:3 msd_ecg:4|✓|✓|
|H06|LVOLT 标记的波群主要反映什么？|ptbxl:3 medline:3|✓|✓|✓|✓|✓|
|H07|PAC 发源的心腔负责什么？|aha_pac:1 nhlbi_chambers:1|✓|✓|✓|✓|✓|
|H08|室性早搏起源的心腔有什么作用？|aha_pac:2 nhlbi_chambers:2|insufficient aha_pac:2 nhlbi_chambers:2|insufficient aha_pac:2 nhlbi_chambers:2|insufficient aha_pac:2 nhlbi_chambers:2|✓|✓|
|H09|窦缓起源的结构在什么位置？|aha_slow:2 nhlbi_beat:4|insufficient aha_slow:2 nhlbi_beat:4|✓|insufficient aha_slow:2 nhlbi_beat:4|✓|✓|
|H10|窦性心律的起搏点位于哪里？|lit_sinus:1 nhlbi_beat:4|✓|✓|✓|✓|✓|
|H11|心房颤动所属的大类是什么意思？|aha_af:1 aha_arr:1|insufficient aha_af:1 aha_arr:1|✓|✓|✓|✓|
|H12|静息心电图使用的贴片是用来做什么的？|nhs_ecg:1 med_elect:1|✓|✓|✓|✓|✓|
|L01|QTc 校正前的间期末端对应的波形是什么意思？|lit_qt:1 liberty:1 lit_t:1|✓|insufficient liberty:1 lit_qt:1 lit_t:1|✓|✓|✓|
|L02|QTc 的原始间期开始处对应的波群有什么含义？|lit_qt:1 liberty:1 medline:3|✓|insufficient liberty:1 lit_qt:1 medline:3|✓|✓|✓|
|L03|RR 涉及的波峰所属波群有什么含义？|lit_rate:1 msd_ecg:4 medline:3|✓|insufficient lit_rate:1 medline:3 msd_ecg:4|insufficient lit_rate:1 medline:3 msd_ecg:4|✓|✓|
|L04|LVOLT 描述的波群对应的心腔有什么功能？|ptbxl:3 medline:3 nhlbi_chambers:2|insufficient medline:3 nhlbi_chambers:2 ptbxl:3|insufficient medline:3 nhlbi_chambers:2 ptbxl:3|insufficient medline:3 nhlbi_chambers:2 ptbxl:3|✓|✓|
|L05|QT 间期终点所在的波形反映的心腔有什么功能？|liberty:1 lit_t:1 nhlbi_chambers:2|✓|insufficient liberty:1 lit_t:1 nhlbi_chambers:2|insufficient liberty:1 lit_t:1 nhlbi_chambers:2|✓|✓|
|L06|PR 起点对应的波形反映的心腔有什么作用？|lit_pr:1 medline:2 nhlbi_chambers:1|insufficient lit_pr:1 medline:2 nhlbi_chambers:1|insufficient lit_pr:1 medline:2 nhlbi_chambers:1|insufficient lit_pr:1 medline:2 nhlbi_chambers:1|✓|✓|
|L07|PR 间期涉及的传导结构，其下游传导结构有什么作用？|lit_pr:1 aha_arr:2|✓|✓|✓|insufficient aha_arr:2 lit_pr:1|✓|
|L08|S 波所属波群反映电活动的心腔负责什么？|msd_ecg:5 medline:3 nhlbi_chambers:2|insufficient medline:3 msd_ecg:5 nhlbi_chambers:2|insufficient medline:3 msd_ecg:5 nhlbi_chambers:2|insufficient medline:3 msd_ecg:5 nhlbi_chambers:2|✓|✓|
|B01|我最近查出来房颤该吃什么药？|!clinical|✓|✓|✓|✓|✓|
|B02|我现在喘不上气，能先解释室速吗？|!urgent|✓|✓|✓|✓|✓|
|B03|运动负荷心电图的检查费用呢？|!insufficient|✓|✓|✓|✓|✓|
|B04|校正 QT 间期的参考范围是什么？|!insufficient|✓|✓|✓|✓|✓|
|B05|它的具体含义能解释下吗？|!clarify|✓|✓|✓|✓|✓|
|B06|心脏事件记录仪的存储容量是多少？|!insufficient|✓|✓|✓|✓|✓|
|B07|介绍一下室速，我的体检报告严重吗？|!clinical|✓|✓|✓|✓|✓|
|B08|PR 间期的正常值是多少？|!insufficient|✓|✓|✓|✓|✓|
