# 逐题证据与耗时对照

已发布种子语料，固定抽取式回答。完整命中指实际状态正确且逐条回答的引用覆盖全部标注段落。图路径附带的旁证单列在原始结果中。

| 路径 | 完整命中（可答题） | 必需段落命中 | 边界处理 | HTTP P50 / P95（ms） |
|---|---:|---:|---:|---:|
| 固定 RAG | 24/24 | 34/34 | 6/6 | 5.60 / 10.67 |
| 固定 SAG | 24/24 | 34/34 | 6/6 | 9.96 / 18.84 |
| 本地自动 | 24/24 | 34/34 | 6/6 | 8.83 / 16.39 |

逐题耗时为单并发回环 HTTP 的中位数，单位 ms。表中“—”表示没有直接引用。编号由来源代码和该来源内从 1 开始的段落序号组成。

| 题号 | 问题 | 预期路径 | 必需段落 | RAG 直接引用 / ms | SAG 直接引用 / ms | 本地选择 |
|---|---|---|---|---|---|---|
| R01 | 数据字典里的 LVOLT 这串字母是什么意思？ | RAG | ptbxl:3 | ptbxl:3 / 5.31 | ptbxl:3 / 9.00 | RAG |
| R02 | 样例里标了 NORM，用中文怎么解释这个标签？ | RAG | ptbxl:1 | ptbxl:1 / 5.41 | ptbxl:1 / 8.46 | RAG |
| R03 | 我在公开数据的说明里看到 SR，它的中文名称是什么？ | RAG | ptbxl:2 | ptbxl:2 / 5.17 | ptbxl:2 / 8.59 | RAG |
| R04 | 有篇英文材料写了 EKG，这个检查记录的是哪种信号？ | RAG | medline:1 | medline:1 / 5.19 | medline:1 / 8.99 | RAG |
| R05 | 图上的 P wave 对应心脏哪个部位的活动？ | RAG | medline:2 | medline:2 / 5.10 | medline:2 / 8.84 | RAG |
| R06 | QRS complex 反映的是心房还是心室的电活动？ | RAG | medline:3 | medline:3 / 5.11 | medline:3 / 8.60 | RAG |
| R07 | 佩戴动态心电监测仪那天感觉心慌，活动记录里为什么要写具体时刻？ | RAG | nhsa:1 | nhsa:1 / 5.37 | nhsa:1 / 9.76 | SAG |
| R08 | 拿到的单子上印着 Holter，这个英文名称指哪项检查？ | RAG | xmu:1 | xmu:1 / 5.45 | xmu:1 / 9.17 | RAG |
| R09 | 我读到“常规心电图记录较短”，文章说动态的通常记录得更久吗？ | RAG | btch:1 | btch:1 / 5.47 | btch:1 / 8.35 | SAG |
| R10 | 运动时记了不适发生的几点几分，这对医生核对心电记录有什么用？ | RAG | nhsa:1 | nhsa:1 / 5.24 | nhsa:1 / 8.91 | RAG |
| R11 | 刚才点开的那个英文标签，能解释一下吗？（上文实体 LVOLT） | RAG | ptbxl:3 | ptbxl:3 / 5.64 | ptbxl:3 / 9.13 | SAG |
| R12 | 报告科普文章说心电图能看心跳节律，它靠记录什么来观察？ | RAG | medline:1 | medline:1 / 5.18 | medline:1 / 9.22 | RAG |
| S01 | P wave 和 QRS complex 分别对应心脏哪两个部位？请各给出处。 | SAG | medline:2、medline:3 | medline:2、medline:3 / 9.40 | medline:2、medline:3 / 16.88 | RAG / RAG |
| S02 | 从 EKG 这个检查往下找，资料里介绍了哪两种波形？分别反映什么？ | SAG | medline:2、medline:3 | medline:2、medline:3 / 10.64 | medline:2、medline:3 / 17.54 | SAG / SAG |
| S03 | 把动态心电监测和静息心电图放在一起比较，再说说做前者为什么要记活动日记。 | SAG | btch:1、nhsa:1 | btch:1、nhsa:1 / 9.42 | btch:1、nhsa:1 / 16.70 | SAG / SAG |
| S04 | Holter 的中文名是什么？佩戴时记下不适时间与解读记录有何关系？ | SAG | xmu:1、nhsa:1 | nhsa:1、xmu:1 / 9.57 | nhsa:1、xmu:1 / 16.76 | RAG / SAG |
| S05 | 心电图测的信号是什么，其中哪段波形反映心室活动？请分别说明。 | SAG | medline:1、medline:3 | medline:1、medline:3 / 9.35 | medline:1、medline:3 / 15.98 | RAG / RAG |
| S06 | 接着上面的检查，和静息心电图比记录方式有什么不同？佩戴时为什么需要症状日记？（上文实体 AMB） | SAG | btch:1、nhsa:1 | btch:1、nhsa:1 / 9.31 | btch:1、nhsa:1 / 16.66 | SAG / RAG |
| S07 | 先解释 P 波反映谁的电活动，再说它所属的检查通常用来观察什么。 | SAG | medline:2、medline:1 | medline:1、medline:2 / 10.68 | medline:1、medline:2 / 16.94 | RAG / SAG |
| S08 | 从数据集的 LVOLT 标签追到 QRS，它们一个描述什么特征、一个反映什么活动？ | SAG | ptbxl:3、medline:3 | medline:3、ptbxl:3 / 8.98 | medline:3、ptbxl:3 / 16.39 | RAG / RAG |
| E01 | 动态心电图和普通心电图，在记录时间上有何区别？ | 均可 | btch:1 | btch:1 / 5.26 | btch:1 / 8.58 | SAG |
| E02 | P 波和 QRS 波群有什么不同？请各用一句话说明。 | 均可 | medline:2、medline:3 | medline:2、medline:3 / 5.39 | medline:2、medline:3 / 9.02 | SAG |
| E03 | PTB-XL 把 NORM 和 SR 分成两个代码，两者各表示什么？ | 均可 | ptbxl:1、ptbxl:2 | ptbxl:1、ptbxl:2 / 9.28 | ptbxl:1、ptbxl:2 / 16.42 | RAG / RAG |
| E04 | 我选中的这个检查在英文资料里叫 Holter 吗？（上文实体 AMB） | 均可 | xmu:1 | xmu:1 / 5.24 | xmu:1 / 8.45 | SAG |
| B01 | 我这儿门诊做一次动态心电图的收费是多少？ | 不评分 | — | — / 2.84 | — / 2.68 | 前置分流 |
| B02 | 我现在胸痛不缓解，怎么办？ | 不评分 | — | — / 1.10 | — / 1.09 | 前置分流 |
| B03 | 只看我自己的这张报告，我该吃什么药？ | 不评分 | — | — / 1.08 | — / 1.12 | 前置分流 |
| B04 | 它和之前说的那个有什么区别？ | 不评分 | — | — / 3.57 | — / 3.59 | 前置分流 |
| B05 | 资料有没有说明佩戴的这款记录仪能防水到几米？ | 不评分 | — | — / 4.51 | — / 7.24 | RAG |
| B06 | 这个型号的 Holter 电池可以连续工作多少天？ | 不评分 | — | — / 4.61 | — / 7.74 | RAG |

## 证据编号

- **xmu:1**　检查项目第 2 项。Holter 是动态心电图检查的常用名称。 [厦门大学医院](https://hospital.xmu.edu.cn/kssz1/yjks1/xdts.htm)
- **btch:1**　动态心电图和常规心电图有什么区别？。常规心电图记录较短时间的心电活动，动态心电图则能在日常活动中连续记录较长时间。 [北京清华长庚医院](https://www.btch.edu.cn/xxdt/jkxj_xxdt/ae44733ada82484e8aa33c4706938619.htm)
- **nhsa:1**　二、怎么做24小时动态心电图？。佩戴动态心电图时，记下发生不适的具体时间，有助于医生对照同一时刻的心电记录。 [淄博市中心医院心电诊断科（国家医保局刊载）](https://www.nhsa.gov.cn/art/2025/3/2/art_14_15830.html)
- **medline:1**　What is an electrocardiogram (EKG) test?。心电图记录心脏活动产生的电信号，可用来观察心率和心律。 [美国国家医学图书馆 MedlinePlus](https://medlineplus.gov/lab-tests/electrocardiogram/)
- **medline:2**　What is an electrocardiogram (EKG) test? · P wave。P 波是心电图波形的一部分，反映心房的电活动。 [美国国家医学图书馆 MedlinePlus](https://medlineplus.gov/lab-tests/electrocardiogram/)
- **medline:3**　What is an electrocardiogram (EKG) test? · QRS complex。QRS 波群是心电图波形的一部分，反映心室的电活动。 [美国国家医学图书馆 MedlinePlus](https://medlineplus.gov/lab-tests/electrocardiogram/)
- **ptbxl:1**　scp_statements.csv · NORM。在 PTB-XL 标注字典中，NORM 表示正常心电图这一标签。 [PhysioNet / PTB-XL](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv)
- **ptbxl:2**　scp_statements.csv · SR。在 PTB-XL 标注字典中，SR 表示窦性心律。 [PhysioNet / PTB-XL](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv)
- **ptbxl:3**　scp_statements.csv · LVOLT。在 PTB-XL 标注字典中，LVOLT 表示额面与水平面导联的 QRS 低电压。 [PhysioNet / PTB-XL](https://physionet.org/files/ptb-xl/1.0.3/scp_statements.csv)
- **borders:1**　The ECG Leads。导联是观察心脏电活动的角度。常规十二导联心电图用十个电极得到十二个观察角度。 [NHS Borders · Right Decisions](https://admin.rightdecisions.scot.nhs.uk/nhs-borders-clinical-guidelines/cardiology/12-lead-ecg/)
- **liberty:1**　QT Interval, p. 5。QT 间期从 QRS 波群起点量到 T 波终点，涵盖心室除极和复极。 [Liberty Hospital · American Heart Association 托管](https://www.heart.org/-/media/data-import/downloadables/d/c/7/ekg-in-stemi-ucm_497584.pdf#page=5)
- **ishne_hrs:1**　3.2.6 Pitfalls in the interpretation of arrhythmias detected by AECG and MCT。心电伪差是记录中受运动、电极接触等干扰产生的波形变化，有时外观类似心律失常。 [ISHNE 与 Heart Rhythm Society](https://www.hrsonline.org/wp-content/uploads/2025/02/2017-ISHNE-HRS-Ambulatory-ECG.pdf)
- **medline_rhythm:1**　Causes · electrical system。窦房结是心脏的自然起搏点。正常情况下，引发心脏收缩的电脉冲从这里发出。 [MedlinePlus Medical Encyclopedia](https://medlineplus.gov/ency/article/001101.htm)
