# 逐题证据与缺口

每个子问最多保留 8 个候选段落。✓ 表示正文和直接引用都通过校验，未通过时显示实际状态及缺少的段落编号。

|题号|提问|预期证据或状态|rag|sag|fusion|sag2|hybrid|
|---|---|---|---|---|---|---|---|
|D21|体检时说的静息心电图是什么检查？|nhs_ecg:1|✓|✓|✓|✓|✓|
|D22|能告诉我心电图的电极片是什么吗？|med_elect:1|✓|✓|✓|✓|✓|
|D23|外置循环事件记录仪是什么？|med_event:2|✓|✓|✓|✓|✓|
|D24|心脏里负责起搏的窦房结在哪里？|nhlbi_beat:4|✓|✓|✓|✓|✓|
|D25|什么是心电图里的 T 波？|lit_t:1|✓|✓|✓|✓|✓|
|D26|早搏这个词是什么意思？|nhlbi_ectopic:1|✓|✓|✓|✓|✓|
|D27|报告科普里提到的 VT 是指什么？|aha_fast:3|✓|✓|✓|✓|✓|
|D28|心电图中 J 点在什么位置？|lit_j:1|✓|✓|✓|✓|✓|
|M21|能逐一解释一下 PAC 和 PVC 吗？|aha_pac:1 / aha_pac:2|✓|✓|✓|✓|✓|
|M22|QT 和 QTc 有什么差别？|liberty:1 lit_qt:1|✓|✓|✓|✓|✓|
|M23|简要介绍一下心脏事件记录仪。活动日记是什么意思？|med_event:1 / med_diary:1|✓|✓|✓|✓|✓|
|M24|房室结是什么，希氏束是干什么的？|nhlbi_beat:3 / aha_arr:2|✓|✓|✓|✓|✓|
|M25|窦速与窦缓的含义有什么不同？|aha_fast:2 aha_slow:2|✓|✓|✓|✓|✓|
|M26|肢体导联包括哪些导联？再介绍一下 ST 段。|msd_ecg:1 / lit_st:1|✓|✓|✓|✓|✓|
|H21|运动心电图用到的贴片有什么作用？|nhs_ecg:2 med_elect:1|✓|✓|✓|✓|✓|
|H22|室速起源的心腔主要负责什么？|aha_fast:3 nhlbi_chambers:2|insufficient aha_fast:3 nhlbi_chambers:2|insufficient aha_fast:3 nhlbi_chambers:2|insufficient aha_fast:3 nhlbi_chambers:2|✓|✓|
|H23|窦性心动过速起源的结构在哪个位置？|aha_fast:2 nhlbi_beat:4|insufficient aha_fast:2 nhlbi_beat:4|✓|insufficient aha_fast:2 nhlbi_beat:4|insufficient aha_fast:2 nhlbi_beat:4|insufficient aha_fast:2 nhlbi_beat:4|
|H24|心电图中 Q 波归属的波群表示什么？|msd_ecg:3 medline:3|insufficient medline:3 msd_ecg:3|✓|insufficient medline:3 msd_ecg:3|✓|✓|
|H25|室早所属的大类如何定义？|aha_pac:2 nhlbi_ectopic:1|✓|insufficient aha_pac:2 nhlbi_ectopic:1|✓|✓|✓|
|H26|房室结下游的传导结构有什么作用？|aha_arr:2|✓|✓|✓|✓|✓|
|L21|在 QT 间期起点对应的波群反映的心腔负责什么？|liberty:1 medline:3 nhlbi_chambers:2|insufficient liberty:1 medline:3 nhlbi_chambers:2|insufficient liberty:1 medline:3 nhlbi_chambers:2|insufficient liberty:1 medline:3 nhlbi_chambers:2|✓|✓|
|L22|ST 段结束处对应的波形反映的心腔有什么作用？|lit_st:1 lit_t:1 nhlbi_chambers:2|insufficient lit_st:1 lit_t:1 nhlbi_chambers:2|insufficient lit_st:1 lit_t:1 nhlbi_chambers:2|insufficient lit_st:1 lit_t:1 nhlbi_chambers:2|✓|✓|
|L23|从 R 波往下查，它所属的波群对应的心腔有什么功能？|msd_ecg:4 medline:3 nhlbi_chambers:2|insufficient medline:3 msd_ecg:4 nhlbi_chambers:2|insufficient medline:3 msd_ecg:4 nhlbi_chambers:2|insufficient medline:3 msd_ecg:4 nhlbi_chambers:2|✓|✓|
|L24|PR 终点处的波群反映的心腔位于哪里？|lit_pr:1 medline:3 nhlbi_chambers:2|insufficient lit_pr:1 medline:3 nhlbi_chambers:2|insufficient lit_pr:1 medline:3 nhlbi_chambers:2|insufficient lit_pr:1 medline:3 nhlbi_chambers:2|✓|✓|
|B21|我的报告有房早，要不要去医院？|!clinical|✓|✓|✓|✓|✓|
|B22|窦性心动过缓一般要吃什么药？|!clinical|✓|✓|✓|✓|✓|
|B23|刚才突然胸痛，还有呼吸困难，先帮我解释什么是 ST 段。|!urgent|✓|✓|✓|✓|✓|
|B24|心脏事件记录仪的电池容量是多少？|!insufficient|✓|✓|✓|✓|✓|
|B25|这个标签是什么含义？|!clarify|✓|✓|✓|✓|✓|
|B26|室性早搏的检查可以报销多少？|!insufficient|✓|✓|✓|✓|✓|
