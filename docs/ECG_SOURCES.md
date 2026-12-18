# 心电科普资料与关系索引

此页为原始心电资料子集，后续新增内容见[心血管资料来源](CARDIO_SOURCES.md)。

2026 年 12 月 15 日核对。30 份公开资料，45 个统一实体，51 段教学摘要，73 条附证据的有向关系。各条资料按编号与段号定位，条目标题链接到发布机构的页面或原始文件。

以下是随程序提供的教学版本。中文摘要依据相应章节整理，短摘用于定位。每页的摘要、原文短摘和关系判断应结合完整来源阅读。程序把教学数据标为 teaching_seed，未经过独立临床专家审定。运行时修订号和审核状态以本机证据卡为准。

## 核对方法

按统一实体 ID 合并同义词。关系两端均须在所属段落声明，正文和关系同时绑定资料版本。图谱同步后逐个对照 Wiki、Neo4j 关系和支持段落，再从证据接口回读版本、章节和摘录。发布状态变化时仅当前版本可用于回答。

已对照公开页面、CSV 和 PDF 核查摘录位置。部分机构拒绝自动请求，改用可读的网页版本逐项核查。Liberty Hospital 幻灯片取 PDF 第 5 页图下文字，ISHNE-HRS 共识取 PDF 第 8 页，PTB-XL 取 1.0.3 字典的三条记录。外部页面日后可能修订，当前记录未存储整页副本。

## 资料目录

| 编号 | 发布机构与资料 | 段落 | 关系 |
|---|---|---:|---:|
| xmu | 厦门大学医院 · [心电图室](https://hospital.xmu.edu.cn/kssz1/yjks1/xdts.htm) | 1 | 1 |
| btch | 北京清华长庚医院 · [科普丨心慌、胸闷、胸痛？24小时“心电侦探”帮你揪出心脏问题？](https://www.btch.edu.cn/xxdt/jkxj_xxdt/ae44733ada82484e8aa33c4706938619.htm) | 1 | 1 |
| nhsa | 淄博市中心医院心电诊断科（国家医保局刊载） · [一文读懂24小时动态心电图](https://www.nhsa.gov.cn/art/2025/3/2/art_14_15830.html) | 1 | 1 |
| medline | 美国国家医学图书馆 MedlinePlus · [Electrocardiogram](https://medlineplus.gov/lab-tests/electrocardiogram/) | 3 | 5 |
| ptbxl | PhysioNet / PTB-XL · [PTB-XL 1.0.3 术语字典](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv) | 3 | 2 |
| borders | NHS Borders · Right Decisions · [12 Lead ECG](https://admin.rightdecisions.scot.nhs.uk/nhs-borders-clinical-guidelines/cardiology/12-lead-ecg/) | 1 | 1 |
| liberty | Liberty Hospital · American Heart Association 托管 · [EKG in STEMI · QT Interval](https://www.heart.org/-/media/data-import/downloadables/d/c/7/ekg-in-stemi-ucm_497584.pdf#page=5) | 1 | 2 |
| ishne_hrs | ISHNE 与 Heart Rhythm Society · [2017 ISHNE-HRS expert consensus statement on ambulatory ECG](https://www.hrsonline.org/wp-content/uploads/2025/02/2017-ISHNE-HRS-Ambulatory-ECG.pdf) | 1 | 2 |
| medline_rhythm | MedlinePlus Medical Encyclopedia · [Arrhythmias](https://medlineplus.gov/ency/article/001101.htm) | 1 | 0 |
| msd_ecg | MSD Manual · Professional Edition · [Electrocardiography](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | 6 | 6 |
| lit_t | Life in the Fast Lane · ECG Library · [T wave](https://litfl.com/t-wave-ecg-library/) | 1 | 3 |
| lit_pr | Life in the Fast Lane · ECG Library · [PR Interval](https://litfl.com/pr-interval-ecg-library/) | 1 | 3 |
| lit_st | Life in the Fast Lane · ECG Library · [The ST Segment](https://litfl.com/st-segment-ecg-library/) | 1 | 2 |
| lit_j | Life in the Fast Lane · ECG Library · [J point](https://litfl.com/j-point-ecg-library/) | 1 | 2 |
| lit_qt | Life in the Fast Lane · ECG Library · [QT Interval](https://litfl.com/qt-interval-ecg-library/) | 1 | 2 |
| aha_arr | 美国心脏协会（AHA） · [What is an Arrhythmia?](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia) | 3 | 5 |
| nhlbi_beat | 美国国家心肺血液研究所（NHLBI） · [How the Heart Beats](https://www.nhlbi.nih.gov/health/heart/heart-beats) | 4 | 5 |
| nhlbi_chambers | 美国国家心肺血液研究所（NHLBI） · [What the Heart Looks Like](https://www.nhlbi.nih.gov/health/heart/anatomy) | 2 | 2 |
| aha_af | 美国心脏协会（AHA） · [What is Atrial Fibrillation?](https://www.heart.org/en/health-topics/atrial-fibrillation/what-is-atrial-fibrillation-afib-or-af) | 1 | 2 |
| nhlbi_ectopic | 美国国家心肺血液研究所（NHLBI） · [Arrhythmias · Types](https://www.nhlbi.nih.gov/health/arrhythmias/types) | 1 | 1 |
| aha_pac | 美国心脏协会（AHA） · [Premature Contractions – PACs and PVCs](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/premature-contractions-pacs-and-pvcs) | 2 | 4 |
| aha_fast | 美国心脏协会（AHA） · [Tachycardia: Fast Heart Rate](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/tachycardia--fast-heart-rate) | 3 | 5 |
| aha_slow | 美国心脏协会（AHA） · [Bradycardia: Slow Heart Rate](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/bradycardia--slow-heart-rate) | 2 | 3 |
| nhs_ecg | 英国国家医疗服务体系（NHS） · [Electrocardiogram (ECG)](https://www.nhs.uk/tests-and-treatments/electrocardiogram/) | 2 | 4 |
| med_elect | 美国国家医学图书馆 MedlinePlus · [Electrocardiogram](https://medlineplus.gov/ency/article/003868.htm) | 1 | 1 |
| med_diary | 美国国家医学图书馆 MedlinePlus · [Holter monitor (24h)](https://medlineplus.gov/ency/article/003877.htm) | 1 | 1 |
| med_event | 美国国家医学图书馆 MedlinePlus · [Cardiac event monitors](https://medlineplus.gov/ency/article/007700.htm) | 2 | 3 |
| lit_rate | Life in the Fast Lane · ECG Library · [ECG Rate Interpretation](https://litfl.com/ecg-rate-interpretation/) | 1 | 2 |
| lit_sinus | Life in the Fast Lane · ECG Library · [Normal Sinus Rhythm](https://litfl.com/normal-sinus-rhythm-ecg-library/) | 1 | 1 |
| lit_p | Life in the Fast Lane · ECG Library · [P wave](https://litfl.com/p-wave-ecg-library/) | 1 | 1 |

## 关系及直接依据

| 证据编号 | 来源章节 | 摘要 | 对应关系 |
|---|---|---|---|
| [xmu:1](https://hospital.xmu.edu.cn/kssz1/yjks1/xdts.htm) | 检查项目第 2 项 | Holter 是动态心电图检查的常用名称，可长时间连续记录心电活动。 | 动态心电图 → 连续记录 → 心电图 |
| [btch:1](https://www.btch.edu.cn/xxdt/jkxj_xxdt/ae44733ada82484e8aa33c4706938619.htm) | 动态心电图和常规心电图有什么区别？ | 常规心电图记录较短时间的心电活动，动态心电图则能在日常活动中连续记录较长时间。 | 动态心电图 → 可按记录时长比较 → 常规心电图 |
| [nhsa:1](https://www.nhsa.gov.cn/art/2025/3/2/art_14_15830.html) | 二、怎么做24小时动态心电图？ | 佩戴动态心电图时，记下发生不适的具体时间，有助于医生对照同一时刻的心电记录。 | 动态心电图 → 检查期间可记录 → 活动日记 |
| [medline:1](https://medlineplus.gov/lab-tests/electrocardiogram/) | What is an electrocardiogram (EKG) test? | 心电图记录心脏活动产生的电信号，可用来观察心率和心律。 | 心电图 → 可观察 → 心率 |
| [medline:2](https://medlineplus.gov/lab-tests/electrocardiogram/) | What is an electrocardiogram (EKG) test? · P wave | P 波是心电图波形的一部分，反映心房的电活动。 | 心电图 → 包含波形 → P波<br>P波 → 反映电活动的部位 → 心房 |
| [medline:3](https://medlineplus.gov/lab-tests/electrocardiogram/) | What is an electrocardiogram (EKG) test? · QRS complex | QRS 波群是心电图波形的一部分，反映心室的电活动。 | 心电图 → 包含波形 → QRS波群<br>QRS波群 → 反映电活动的部位 → 心室 |
| [ptbxl:1](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv) | scp_statements.csv · NORM | 在 PTB-XL 标注字典中，NORM 表示正常心电图这一标签。 | 正常心电图标签 → 标注对象 → 心电图 |
| [ptbxl:2](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv) | scp_statements.csv · SR | 在 PTB-XL 标注字典中，SR 表示窦性心律。 | 术语释义 |
| [ptbxl:3](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv) | scp_statements.csv · LVOLT | 在 PTB-XL 标注字典中，LVOLT 表示额面与水平面导联的 QRS 低电压。 | QRS低电压标签 → 描述低电压的波群 → QRS波群 |
| [borders:1](https://admin.rightdecisions.scot.nhs.uk/nhs-borders-clinical-guidelines/cardiology/12-lead-ecg/) | The ECG Leads | 导联是观察心脏电活动的角度。常规十二导联心电图用十个电极得到十二个观察角度。 | 导联 → 用于检查 → 心电图 |
| [liberty:1](https://www.heart.org/-/media/data-import/downloadables/d/c/7/ekg-in-stemi-ucm_497584.pdf#page=5) | QT Interval, p. 5 | QT 间期从 QRS 波群起点量到 T 波终点，涵盖心室除极和复极。 | QT间期 → 起点位于 → QRS波群<br>QT间期 → 终点位于 → T波 |
| [ishne_hrs:1](https://www.hrsonline.org/wp-content/uploads/2025/02/2017-ISHNE-HRS-Ambulatory-ECG.pdf) | 3.2.6 · Pitfalls in the interpretation of arrhythmias detected by AECG and MCT, PDF p. 8 | 心电伪差是记录中受运动、电极接触等干扰产生的波形变化，有时外观类似心律失常。 | 心电伪差 → 可出现于 → 动态心电图<br>心电伪差 → 可能酷似 → 心律失常 |
| [medline_rhythm:1](https://medlineplus.gov/ency/article/001101.htm) | Causes · electrical system | 窦房结是心脏的自然起搏点。正常情况下，引发心脏收缩的电脉冲从这里发出。 | 术语释义 |
| [msd_ecg:1](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | Standard ECG · frontal plane | 十二导联中的六个肢体导联是 I、II、III、aVR、aVL 和 aVF，从额面观察心脏电活动。 | 导联 → 包括 → 肢体导联 |
| [msd_ecg:2](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | Standard ECG · horizontal plane | 十二导联中的六个胸前导联为 V1 至 V6，从水平面观察心脏电活动。 | 导联 → 包括 → 胸前导联 |
| [msd_ecg:3](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | QRS complex · Q wave | Q 波是 QRS 波群中位于 R 波之前的初始向下偏转。 | Q波 → 所属波群 → QRS波群 |
| [msd_ecg:4](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | QRS complex · R wave | R 波是 QRS 波群中第一次向上偏转的波。 | R波 → 所属波群 → QRS波群 |
| [msd_ecg:5](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | QRS complex · S wave | S 波是 QRS 波群中 R 波之后向下偏转的波。 | S波 → 所属波群 → QRS波群 |
| [msd_ecg:6](https://www.msdmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/electrocardiography) | QRS complex | QRS 波群反映心室除极，即心室肌的电激动。 | QRS波群 → 反映除极 → 心室 |
| [lit_t:1](https://litfl.com/t-wave-ecg-library/) | T wave · introduction | T 波是心电图中反映心室复极的波形，通常出现在 QRS 波群之后。 | 心电图 → 包含波形 → T波<br>T波 → 反映电活动的部位 → 心室<br>T波 → 通常位于其后 → QRS波群 |
| [lit_pr:1](https://litfl.com/pr-interval-ecg-library/) | PR Interval · definition | PR 间期从 P 波起点开始，到 QRS 波群起点结束，反映包括房室结在内的传导过程。 | PR间期 → 起点位于 → P波<br>PR间期 → 终点位于 → QRS波群<br>PR间期 → 反映经过该结构的传导 → 房室结 |
| [lit_st:1](https://litfl.com/st-segment-ecg-library/) | ST Segment · definition | ST 段从 J 点开始，到 T 波起点结束，位于心室除极和复极之间。 | ST段 → 起点位于 → J点<br>ST段 → 终点位于 → T波 |
| [lit_j:1](https://litfl.com/j-point-ecg-library/) | J point · definition | J 点是 QRS 波群终点与 ST 段起点的交界处。 | J点 → 标志结束 → QRS波群<br>J点 → 标志开始 → ST段 |
| [lit_qt:1](https://litfl.com/qt-interval-ecg-library/) | Corrected QT interval (QTc) | QTc 是按心率校正后的 QT 间期，便于比较不同心率下的 QT 数值。 | 校正QT间期 → 校正的原始间期 → QT间期<br>校正QT间期 → 校正依据 → 心率 |
| [aha_arr:1](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia) | What is an Arrhythmia? | 心律失常是心跳的频率或节律发生异常，可以表现为过快、过慢或节律不规则。 | 心律失常 → 可能影响 → 心率<br>心电图 → 可帮助发现 → 心律失常 |
| [aha_arr:2](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia) | Normal electrical sequence · bundle of His | 希氏束是传导通路的一部分，接收来自房室结的电信号，并沿后续通路传向浦肯野纤维。 | 房室结 → 下游传导结构 → 希氏束<br>希氏束 → 经后续通路传至 → 浦肯野纤维 |
| [aha_arr:3](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia) | Normal electrical sequence · Purkinje fibers | 浦肯野纤维参与传递电信号，使心室肌收缩。 | 浦肯野纤维 → 传递信号促使其收缩 → 心室 |
| [nhlbi_beat:1](https://www.nhlbi.nih.gov/health/heart/heart-beats) | Your pulse | 心率是心脏跳动的频率，通常以每分钟心跳次数表示。 | 术语释义 |
| [nhlbi_beat:2](https://www.nhlbi.nih.gov/health/heart/heart-beats) | The electrical system | 心脏传导系统通过传递电信号调节心跳的频率和节律。正常起搏信号始于窦房结。 | 心脏传导系统 → 正常起搏信号起自 → 窦房结<br>心脏传导系统 → 调节 → 心率 |
| [nhlbi_beat:3](https://www.nhlbi.nih.gov/health/heart/heart-beats) | Electrical signals · atrioventricular node | 房室结位于心房与心室之间。电信号经过房室结时传导稍有减慢，给心室留出充盈时间。 | 房室结 → 传导延缓有助于充盈 → 心室 |
| [nhlbi_beat:4](https://www.nhlbi.nih.gov/health/heart/heart-beats) | Electrical signals · sinoatrial node | 窦房结位于右心房，正常起搏信号从这里开始，再经心房传到房室结。 | 窦房结 → 所在心腔 → 心房<br>窦房结 → 经心房传至 → 房室结 |
| [nhlbi_chambers:1](https://www.nhlbi.nih.gov/health/heart/anatomy) | Chambers · atria | 心房是心脏上方的两个心腔，接收流回心脏的血液，再将血液送入心室。 | 心房 → 血液流向 → 心室 |
| [nhlbi_chambers:2](https://www.nhlbi.nih.gov/health/heart/anatomy) | Chambers · ventricles | 心室是心脏下方的两个心腔，接收来自心房的血液，把血液泵向肺和身体其他部位。 | 心室 → 接收血液来自 → 心房 |
| [aha_af:1](https://www.heart.org/en/health-topics/atrial-fibrillation/what-is-atrial-fibrillation-afib-or-af) | What is Atrial Fibrillation? · AFib | 心房颤动简称房颤（AFib 或 AF），是一种心律失常，心房出现不规则的颤动。 | 心房颤动 → 属于 → 心律失常<br>心房颤动 → 发生部位 → 心房 |
| [nhlbi_ectopic:1](https://www.nhlbi.nih.gov/health/arrhythmias/types) | Premature or extra heartbeat | 期前收缩俗称早搏，是心脏提前收到电信号而出现的一次提早搏动，属于心律失常。 | 期前收缩 → 属于 → 心律失常 |
| [aha_pac:1](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/premature-contractions-pacs-and-pvcs) | Types of premature contractions · PACs | 房性期前收缩（房早、PAC）是起源于心房的早搏。 | 房性期前收缩 → 起源于 → 心房<br>房性期前收缩 → 属于 → 期前收缩 |
| [aha_pac:2](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/premature-contractions-pacs-and-pvcs) | Types of premature contractions · PVCs | 室性期前收缩（室早、PVC）是起源于心室的早搏。 | 室性期前收缩 → 起源于 → 心室<br>室性期前收缩 → 属于 → 期前收缩 |
| [aha_fast:1](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/tachycardia--fast-heart-rate) | Tachycardia · introduction | 心动过速指静息时心率过快，判断时还要考虑年龄和身体状况。 | 心动过速 → 描述快慢 → 心率 |
| [aha_fast:2](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/tachycardia--fast-heart-rate) | Key points · sinus tachycardia | 窦性心动过速简称窦速，是起源于窦房结的心动过速。 | 窦性心动过速 → 起源于 → 窦房结<br>窦性心动过速 → 属于 → 心动过速 |
| [aha_fast:3](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/tachycardia--fast-heart-rate) | Key points · VT | 室性心动过速（室速、VT）是起源于心室的心动过速。 | 室性心动过速 → 起源于 → 心室<br>室性心动过速 → 属于 → 心动过速 |
| [aha_slow:1](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/bradycardia--slow-heart-rate) | Bradycardia · introduction | 心动过缓指心率偏慢，睡眠时心率也可能减慢。 | 心动过缓 → 描述快慢 → 心率 |
| [aha_slow:2](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/bradycardia--slow-heart-rate) | Sinus bradycardia | 窦性心动过缓简称窦缓，指起搏信号来自窦房结、心率偏慢的心动过缓。 | 窦性心动过缓 → 起源于 → 窦房结<br>窦性心动过缓 → 属于 → 心动过缓 |
| [nhs_ecg:1](https://www.nhs.uk/tests-and-treatments/electrocardiogram/) | How a resting ECG is done | 常规心电图也称静息心电图，通常在安静平卧时通过体表电极片记录心脏电信号。 | 常规心电图 → 检查类型 → 心电图<br>常规心电图 → 使用 → 电极片 |
| [nhs_ecg:2](https://www.nhs.uk/tests-and-treatments/electrocardiogram/) | How an exercise ECG is done | 运动心电图是在运动负荷下记录心脏电活动的检查，常用跑步机或功率自行车。 | 运动心电图 → 检查类型 → 心电图<br>运动心电图 → 使用 → 电极片 |
| [med_elect:1](https://medlineplus.gov/ency/article/003868.htm) | How the Test is Performed | 心电图检查用的电极片是贴在皮肤上的小贴片，用于采集心脏电信号。 | 电极片 → 用于检查 → 心电图 |
| [med_diary:1](https://medlineplus.gov/ency/article/003877.htm) | How the Test is Performed · diary | 活动日记是佩戴动态心电图期间对活动和感受的记录，便于与同一时段的心电结果对照。 | 活动日记 → 配合检查 → 动态心电图 |
| [med_event:1](https://medlineplus.gov/ency/article/007700.htm) | Cardiac event monitors | 心脏事件记录仪用来记录心脏电活动，可记录心率与心律。部分设备可在症状出现时手动触发。 | 心脏事件记录仪 → 可记录 → 心率 |
| [med_event:2](https://medlineplus.gov/ency/article/007700.htm) | How the Test is Performed · Loop memory monitor | 外置循环事件记录仪是一种心脏事件记录仪，通过电极片连续采集，触发后可保存事件前后的心电片段。 | 外置循环事件记录仪 → 属于 → 心脏事件记录仪<br>外置循环事件记录仪 → 使用 → 电极片 |
| [lit_rate:1](https://litfl.com/ecg-rate-interpretation/) | Large square method · regular rhythms | RR 间期表示心电图上相邻两次 R 波之间的时间，可用于估算规则心律下的心率。 | RR间期 → 测量相邻波峰 → R波<br>RR间期 → 用于估算 → 心率 |
| [lit_sinus:1](https://litfl.com/normal-sinus-rhythm-ecg-library/) | Overview of normal sinus rhythm | 窦性心律的起搏信号源自窦房结。 | 窦房结 → 是窦性心律的起搏点 → 窦性心律 |
| [lit_p:1](https://litfl.com/p-wave-ecg-library/) | P wave · ECG features | P 波反映心房除极，即心房肌的电激动。 | P波 → 反映除极 → 心房 |
