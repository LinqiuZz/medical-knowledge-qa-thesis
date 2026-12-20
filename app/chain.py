"""Resolve directed, source-backed questions against retrieved passages only."""

import os
import re
import unicodedata
from dataclasses import dataclass
from functools import lru_cache

from .phenotypes import UP
from .store import Evidence


@dataclass(frozen=True)
class Step:
    predicate: str
    reverse: bool = False


# Cues describe relationships, not the entity that should answer a question.
CUES = [
    (
        r"(?:直接)?上位表型|上一级(?:表型|分类)|上一层(?:表型|分类)|直接父类|父级表型",
        Step(UP),
    ),
    (r"增加负荷的?上部心腔", Step("增加负荷的上腔")),
    (r"增加负荷的?下部心腔", Step("增加负荷的下腔")),
    (r"可评估的?缺血性疾病", Step("可评估疾病")),
    (r"瓣前心腔|瓣前的心腔|血流通过前的心腔", Step("瓣前心腔")),
    (r"瓣后心腔|瓣后的心腔|血流通过后的心腔", Step("瓣后心腔")),
    (r"反流进入的?心腔|返流至的?心腔", Step("反流进入")),
    (r"反流发生的?阶段|反流的?时相", Step("反流时相")),
    (r"膨向的?心腔", Step("膨向")),
    (r"血流受阻时原本流入的?部位", Step("阻碍流入")),
    (r"分隔的?心腔", Step("分隔的心腔")),
    (r"射血进入的?动脉|泵入的?动脉", Step("泵入动脉")),
    (r"(?:把|将)?血(?:液)?(?:送往|送到|输往|输送到)(?:哪一?个|什么)器官", Step("输往")),
    (r"送血到的?器官|送达的?器官", Step("输往")),
    (r"回流进入的?心腔|回流入的?心腔", Step("回流入")),
    (r"回心的?血管", Step("回心血管")),
    (r"连接的?体循环动脉", Step("连接体循环动脉")),
    (r"连接的?肺循环动脉", Step("连接肺循环动脉")),
    (
        r"(?:分出|发出)(?:哪些|哪几条|哪类|哪种)(?:为|给)心脏供血的(?:动脉|血管)",
        Step("分出冠脉"),
    ),
    (r"发出的?供心血管|分出的?供心血管", Step("分出冠脉")),
    (r"供血的?器官", Step("供血器官")),
    (r"包裹的?器官", Step("包裹器官")),
    (r"累及的?组织", Step("累及组织")),
    (r"所在的?器官", Step("所在器官")),
    (
        r"(?:主要)?负责(?:把|将)血(?:液)?(?:泵|送|输送)(?:到|向)全身的是?(?:哪一?个|什么)心腔",
        Step("主要体循环泵"),
    ),
    (r"承担体循环泵血的?心腔", Step("主要体循环泵")),
    (r"主要参与泵血的?心腔", Step("参与泵血的心腔")),
    (r"主要充盈的?心腔", Step("主要充盈心腔")),
    (r"主要与之相关的?瓣膜|主要关闭的?瓣膜", Step("主要关闭瓣膜")),
    (r"通常先关闭的?瓣膜", Step("通常先关闭")),
    (r"通常后关闭的?瓣膜", Step("通常后关闭")),
    (r"涉及的?指标", Step("涉及指标")),
    (r"动态监测方法|动态监测方式", Step("动态监测方法")),
    (r"收缩时的?读数", Step("收缩读数")),
    (r"舒张时的?读数", Step("舒张读数")),
    (r"对应的?阶段", Step("对应阶段")),
    (r"延长的?间期", Step("延长间期")),
    (r"出现异常的?起搏组织", Step("起搏结构异常")),
    (r"可替代的?天然起搏组织|替代的?天然起搏组织", Step("替代起搏功能")),
    (r"兼具其功能的?装置|包含其功能的?设备", Step("包含设备功能")),
    (r"记录心律的?检查", Step("记录心律的检查")),
    (r"记录电活动的?器官", Step("记录器官")),
    (r"所在的?上部心腔", Step("所在上腔")),
    (r"受阻的?分支", Step("受阻分支")),
    (r"可能增宽的?波群", Step("可增宽的波群")),
    (r"左侧分支", Step("左侧分支")),
    (r"右侧分支", Step("右侧分支")),
    (r"传至的?心腔|传向的?心腔", Step("传至心腔")),
    (r"采用的?成像方式", Step("成像方式")),
    (r"采用的?断层检查", Step("成像检查")),
    (r"可选的?超声检查方式", Step("超声评估")),
    (r"观察的?组织", Step("观察组织")),
    (r"运动负荷时同步做的?检查", Step("运动时配合")),
    (r"运动负荷时测量的?压力指标", Step("运动时测压")),
    (r"所在的?心腔", Step("所在心腔")),
    (r"血液流向的?心腔|血液送往的?心腔", Step("血液流向")),
    (r"接收血液来自的?心腔|来血的?上游心腔", Step("接收血液来自")),
    (r"发生的?部位", Step("发生部位")),
    (r"所描述快慢的?指标|描述快慢的?指标", Step("描述快慢")),
    (r"可能影响的?指标", Step("可能影响")),
    (r"可记录的?指标", Step("可记录")),
    (r"常用于的检查|(?<!常)用于的检查", Step("用于检查")),
    (r"可出现于的?检查", Step("可出现于")),
    (r"可观察的?指标", Step("可观察")),
    (r"(?:经过|经)心房(?:传至|传到|传向)", Step("经心房传至")),
    (r"沿后续通路传至的?结构", Step("经后续通路传至")),
    (r"原始间期|校正前的间期|校正的间期|原始的间期", Step("校正的原始间期")),
    (r"(?:它)?校正的是?哪(?:个|一)?间期", Step("校正的原始间期")),
    (
        r"起点(?:所在)?的?波群|起点|开始处|起始处|起始位置|起始波群|开始波群",
        Step("起点位于"),
    ),
    (
        r"终点(?:所在)?的?波群|终点|结束处|末端|结束位置",
        Step("终点位于"),
    ),
    (r"标志哪(?:个|一)?波群结束", Step("标志结束")),
    (r"所属的?波群|所在的?波群|归属的?波群", Step("所属波群")),
    (r"描述的?波群|标记的?波群|涉及的?波群", Step("描述低电压的波群")),
    (r"起源(?:于)?的|发源(?:于)?的|源自的", Step("起源于")),
    (r"(?<!窦性)起搏点|起搏结构", Step("是窦性心律的起搏点", True)),
    (r"(?:归入|属于)(?:哪一?类|哪一?种)心腔", Step("属于")),
    (r"所?属(?:于)?的?(?:大类|类别|类型|心律问题|节律问题|早搏类型)", Step("属于")),
    (r"使用的?贴片|用到的?贴片|使用的?传感器", Step("使用")),
    (r"使用的?电极片|使用(?:什么|哪种|哪类)?电极片", Step("使用")),
    (r"涉及的?瓣膜|受影响的?瓣膜", Step("涉及瓣膜")),
    (r"涉及的?血管|受影响的?血管", Step("涉及血管")),
    (r"相邻的?血管|邻接的?血管", Step("邻接血管")),
    (r"检测的?指标|检测的?物质|测定的?成分", Step("检测指标")),
    (r"监测的?指标|监测的?参数", Step("监测")),
    (r"静息阶段使用的?检查", Step("静息阶段使用")),
    (r"使用的?设备|用到的?设备", Step("使用")),
    (r"观察的?血管|观察的?结构", Step("可观察")),
    (r"评估的?心律问题", Step("用于评估")),
    (r"配合的?检查|对应的?检查", Step("配合检查")),
    (r"通常位于其后的?波群", Step("通常位于其后")),
    (r"涉及的?传导结构|经过的?传导结构", Step("反映经过该结构的传导")),
    (r"下游(?:的)?传导结构", Step("下游传导结构")),
    (r"测量的?波峰|涉及的?波峰", Step("测量相邻波峰")),
    (r"测量相邻哪(?:两|二|2)?(?:个|次)?波", Step("测量相邻波峰")),
    (r"对照的是?哪(?:个|一)?间期", Step("对照")),
    # Textbook terms use the same directed, cited relations as other sources.
    # Keep the target type inside the cue so it is not parsed as a new anchor.
    (r"(?:把|将)?(?:电信号|电脉冲|冲动)?传(?:向|至|到)的?心室", Step("传向")),
    (
        r"(?:接收|收到)电信号的?来源结构|接收(?:来自|自)|上游的?传导结构",
        Step("接收来自"),
    ),
    (r"(?:血液)?(?:回流至|回到|流回)的?心腔", Step("回流至")),
    (r"(?:所)?容纳的?器官", Step("容纳")),
    (
        r"(?:评估|测量)(?:时)?(?:所)?(?:用|采用)的?检查|可通过哪种检查测量",
        Step("可通过测量"),
    ),
    (r"(?:描述|反映)射血比例的?心室", Step("描述射血比例")),
    (r"(?:用于|用来)(?:测量|测定)的?(?:压力)?指标", Step("用于测量")),
    (r"(?:标志|提示)(?:其)?开始的?(?:阶段|时相)", Step("标志开始")),
    (r"(?:反映|描述)牵伸(?:程度)?的?组织", Step("反映牵伸")),
    (r"(?:所)?影响的?泵血指标", Step("影响")),
    (r"(?:所)?(?:富含|含有)的?重要成分", Step("含有")),
    (r"(?:所)?结合的?气体", Step("结合")),
    (r"释放它的?蛋白质", Step("释放自")),
    (r"(?:所)?参与收缩的?组织", Step("参与收缩")),
    (r"(?:所)?供血的?肌肉组织", Step("供血")),
    (r"(?:分支来自|由其分出|发出这一分支)的?结构", Step("分支来源")),
    (r"(?:起始|起自|起源于)的?心室", Step("起自")),
    (r"正常起搏信号起自", Step("正常起搏信号起自")),
    (r"反映的?心腔|对应的?心腔|反映电活动的心腔", Step("反映电活动的部位")),
]


# Frozen snapshot of CUES as of 80c3faf (before #39's unified span resolver).
# The rollback path must not drift when live CUES change; keep this table verbatim
# and add a new snapshot instead of editing it.
_LEGACY_CUES = [
    (
        r"(?:直接)?上位表型|上一级(?:表型|分类)|上一层(?:表型|分类)|直接父类|父级表型",
        Step(UP),
    ),
    (r"增加负荷的?上部心腔", Step("增加负荷的上腔")),
    (r"增加负荷的?下部心腔", Step("增加负荷的下腔")),
    (r"可评估的?缺血性疾病", Step("可评估疾病")),
    (r"瓣前心腔|瓣前的心腔|血流通过前的心腔", Step("瓣前心腔")),
    (r"瓣后心腔|瓣后的心腔|血流通过后的心腔", Step("瓣后心腔")),
    (r"反流进入的?心腔|返流至的?心腔", Step("反流进入")),
    (r"反流发生的?阶段|反流的?时相", Step("反流时相")),
    (r"膨向的?心腔", Step("膨向")),
    (r"血流受阻时原本流入的?部位", Step("阻碍流入")),
    (r"分隔的?心腔", Step("分隔的心腔")),
    (r"射血进入的?动脉|泵入的?动脉", Step("泵入动脉")),
    (r"(?:把|将)?血(?:液)?(?:送往|送到|输往|输送到)(?:哪一?个|什么)器官", Step("输往")),
    (r"送血到的?器官|送达的?器官", Step("输往")),
    (r"回流进入的?心腔|回流入的?心腔", Step("回流入")),
    (r"回心的?血管", Step("回心血管")),
    (r"连接的?体循环动脉", Step("连接体循环动脉")),
    (r"连接的?肺循环动脉", Step("连接肺循环动脉")),
    (
        r"(?:分出|发出)(?:哪些|哪几条|哪类|哪种)(?:为|给)心脏供血的(?:动脉|血管)",
        Step("分出冠脉"),
    ),
    (r"发出的?供心血管|分出的?供心血管", Step("分出冠脉")),
    (r"供血的?器官", Step("供血器官")),
    (r"包裹的?器官", Step("包裹器官")),
    (r"累及的?组织", Step("累及组织")),
    (r"所在的?器官", Step("所在器官")),
    (
        r"(?:主要)?负责(?:把|将)血(?:液)?(?:泵|送|输送)(?:到|向)全身的是?(?:哪一?个|什么)心腔",
        Step("主要体循环泵"),
    ),
    (r"承担体循环泵血的?心腔", Step("主要体循环泵")),
    (r"主要参与泵血的?心腔", Step("参与泵血的心腔")),
    (r"主要充盈的?心腔", Step("主要充盈心腔")),
    (r"主要与之相关的?瓣膜|主要关闭的?瓣膜", Step("主要关闭瓣膜")),
    (r"通常先关闭的?瓣膜", Step("通常先关闭")),
    (r"通常后关闭的?瓣膜", Step("通常后关闭")),
    (r"涉及的?指标", Step("涉及指标")),
    (r"动态监测方法|动态监测方式", Step("动态监测方法")),
    (r"收缩时的?读数", Step("收缩读数")),
    (r"舒张时的?读数", Step("舒张读数")),
    (r"对应的?阶段", Step("对应阶段")),
    (r"延长的?间期", Step("延长间期")),
    (r"出现异常的?起搏组织", Step("起搏结构异常")),
    (r"可替代的?天然起搏组织|替代的?天然起搏组织", Step("替代起搏功能")),
    (r"兼具其功能的?装置|包含其功能的?设备", Step("包含设备功能")),
    (r"记录心律的?检查", Step("记录心律的检查")),
    (r"记录电活动的?器官", Step("记录器官")),
    (r"所在的?上部心腔", Step("所在上腔")),
    (r"受阻的?分支", Step("受阻分支")),
    (r"可能增宽的?波群", Step("可增宽的波群")),
    (r"左侧分支", Step("左侧分支")),
    (r"右侧分支", Step("右侧分支")),
    (r"传至的?心腔|传向的?心腔", Step("传至心腔")),
    (r"采用的?成像方式", Step("成像方式")),
    (r"采用的?断层检查", Step("成像检查")),
    (r"可选的?超声检查方式", Step("超声评估")),
    (r"观察的?组织", Step("观察组织")),
    (r"运动负荷时同步做的?检查", Step("运动时配合")),
    (r"运动负荷时测量的?压力指标", Step("运动时测压")),
    (r"所在的?心腔", Step("所在心腔")),
    (r"血液流向的?心腔|血液送往的?心腔", Step("血液流向")),
    (r"接收血液来自的?心腔|来血的?上游心腔", Step("接收血液来自")),
    (r"发生的?部位", Step("发生部位")),
    (r"所描述快慢的?指标|描述快慢的?指标", Step("描述快慢")),
    (r"可能影响的?指标", Step("可能影响")),
    (r"可记录的?指标", Step("可记录")),
    (r"常用于的检查|(?<!常)用于的检查", Step("用于检查")),
    (r"可出现于的?检查", Step("可出现于")),
    (r"可观察的?指标", Step("可观察")),
    (r"(?:经过|经)心房(?:传至|传到|传向)", Step("经心房传至")),
    (r"沿后续通路传至的?结构", Step("经后续通路传至")),
    (r"原始间期|校正前的间期|校正的间期|原始的间期", Step("校正的原始间期")),
    (r"(?:它)?校正的是?哪(?:个|一)?间期", Step("校正的原始间期")),
    (r"起点|开始处|起始处|起始位置|起始波群|起点所在波群|开始波群", Step("起点位于")),
    (r"终点|结束处|末端|结束位置", Step("终点位于")),
    (r"标志哪(?:个|一)?波群结束", Step("标志结束")),
    (r"所属的?波群|(?<!起点)(?<!终点)所在的?波群|归属的?波群", Step("所属波群")),
    (r"描述的?波群|标记的?波群|涉及的?波群", Step("描述低电压的波群")),
    (r"起源(?:于)?的|发源(?:于)?的|源自的", Step("起源于")),
    (r"(?<!窦性)起搏点|起搏结构", Step("是窦性心律的起搏点", True)),
    (r"(?:归入|属于)(?:哪一?类|哪一?种)心腔", Step("属于")),
    (r"所?属(?:于)?的?(?:大类|类别|类型|心律问题|节律问题|早搏类型)", Step("属于")),
    (r"使用的?贴片|用到的?贴片|使用的?传感器", Step("使用")),
    (r"使用的?电极片|使用(?:什么|哪种|哪类)?电极片", Step("使用")),
    (r"涉及的?瓣膜|受影响的?瓣膜", Step("涉及瓣膜")),
    (r"涉及的?血管|受影响的?血管", Step("涉及血管")),
    (r"相邻的?血管|邻接的?血管", Step("邻接血管")),
    (r"检测的?指标|检测的?物质|测定的?成分", Step("检测指标")),
    (r"监测的?指标|监测的?参数", Step("监测")),
    (r"静息阶段使用的?检查", Step("静息阶段使用")),
    (r"使用的?设备|用到的?设备", Step("使用")),
    (r"观察的?血管|观察的?结构", Step("可观察")),
    (r"评估的?心律问题", Step("用于评估")),
    (r"配合的?检查|对应的?检查", Step("配合检查")),
    (r"通常位于其后的?波群", Step("通常位于其后")),
    (r"涉及的?传导结构|经过的?传导结构", Step("反映经过该结构的传导")),
    (r"下游(?:的)?传导结构", Step("下游传导结构")),
    (r"测量的?波峰|涉及的?波峰", Step("测量相邻波峰")),
    (r"测量相邻哪(?:两|二|2)?(?:个|次)?波", Step("测量相邻波峰")),
    (r"对照的是?哪(?:个|一)?间期", Step("对照")),
    # Textbook terms use the same directed, cited relations as other sources.
    # Keep the target type inside the cue so it is not parsed as a new anchor.
    (r"(?:把|将)?(?:电信号|电脉冲|冲动)?传(?:向|至|到)的?心室", Step("传向")),
    (
        r"(?:接收|收到)电信号的?来源结构|接收(?:来自|自)|上游的?传导结构",
        Step("接收来自"),
    ),
    (r"(?:血液)?(?:回流至|回到|流回)的?心腔", Step("回流至")),
    (r"(?:所)?容纳的?器官", Step("容纳")),
    (
        r"(?:评估|测量)(?:时)?(?:所)?(?:用|采用)的?检查|可通过哪种检查测量",
        Step("可通过测量"),
    ),
    (r"(?:描述|反映)射血比例的?心室", Step("描述射血比例")),
    (r"(?:用于|用来)(?:测量|测定)的?(?:压力)?指标", Step("用于测量")),
    (r"(?:标志|提示)(?:其)?开始的?(?:阶段|时相)", Step("标志开始")),
    (r"(?:反映|描述)牵伸(?:程度)?的?组织", Step("反映牵伸")),
    (r"(?:所)?影响的?泵血指标", Step("影响")),
    (r"(?:所)?(?:富含|含有)的?重要成分", Step("含有")),
    (r"(?:所)?结合的?气体", Step("结合")),
    (r"释放它的?蛋白质", Step("释放自")),
    (r"(?:所)?参与收缩的?组织", Step("参与收缩")),
    (r"(?:所)?供血的?肌肉组织", Step("供血")),
    (r"(?:分支来自|由其分出|发出这一分支)的?结构", Step("分支来源")),
    (r"(?:起始|起自|起源于)的?心室", Step("起自")),
    (r"正常起搏信号起自", Step("正常起搏信号起自")),
    (r"反映的?心腔|对应的?心腔|反映电活动的心腔", Step("反映电活动的部位")),
]


# Frozen copies of the pre-#39 decision regexes used by the legacy path.
# Keep them verbatim alongside the cue snapshot; live constants may evolve.
_LEGACY_SUFFIX_RE = re.compile(
    r"反映|代表|含义|作用|功能|负责|用来|做什么|指什么|有什么用|什么意思|位于|在哪里|"
    r"在哪个|什么位置|在哪儿|如何定义|怎么定义|有何意义|表示什么|是什么|怎样定义|怎么理解|"
    r"什么含义|对应|记录(?:什么|哪些)|观察(?:什么|哪些)|检查(?:什么|哪些)|"
    r"监测(?:什么|哪些)|采集|之间的时间|间的时间|间隔|时程|时长|"
    r"有什么(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)|"
    r"(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)(?:是什么|叫什么)?"
)
_LEGACY_COMPARISON_RE = re.compile(
    r"起点(?:和|与|及|、)终点|起止|比较|区别|不同|各自|分别"
)
_LEGACY_TAXONOMY_SUFFIX_RE = re.compile(
    r"指的是|归入|哪一类|哪类|哪种|定义|叫什么|哪个表型|哪项|哪个类别"
)
_LEGACY_INSTRUMENT_RE = re.compile(
    r"^(?:请问[，, ]*)?(?:评估|测量)[^，,。？?；;]+?(?<!测量)(?<!评估)"
    r"(时(?:所)?(?:采用|使用|用)的?检查)"
)


PLAN_MODE_ENV = "ECG_CHAIN_PLAN"
_LEGACY_MODES = {"legacy", "old", "v1"}

REASON_COMPARISON = "comparison"
REASON_NO_CUE = "no_relation_cue"
REASON_LEADING = "leading_relation"
REASON_SUFFIX = "unsupported_suffix"
REASON_TARGET = "missing_target_type"
REASON_RELATION_CONFLICT = "relation_conflict"
REASON_EXPLICIT_CONFLICT = "explicit_conflict"
REASON_EXPLICIT_RANGE = "explicit_count_out_of_range"

CLARIFY_MESSAGES = {
    REASON_RELATION_CONFLICT: "关系短语存在重叠且语义冲突，请明确要查询的关系。",
    REASON_EXPLICIT_CONFLICT: "显式层数与关系短语的含义冲突，请明确要查询几级关系。",
    REASON_EXPLICIT_RANGE: "显式层数超出支持范围，请填写 1 到 10 之间的级数。",
}
CLARIFY_REASONS = frozenset(CLARIFY_MESSAGES)

_CHINESE_DIGITS = {
    "零": 0,
    "一": 1,
    "二": 2,
    "两": 2,
    "三": 3,
    "四": 4,
    "五": 5,
    "六": 6,
    "七": 7,
    "八": 8,
    "九": 9,
}
_CHINESE_UNITS = {"十": 10, "百": 100, "千": 1000}
_CHINESE_SECTIONS = {"万": 10_000, "亿": 100_000_000}
_CHINESE_FINANCIAL_TO_STANDARD = str.maketrans(
    {
        "壹": "一",
        "贰": "二",
        "叁": "三",
        "肆": "四",
        "伍": "五",
        "陆": "六",
        "柒": "七",
        "捌": "八",
        "玖": "九",
        "拾": "十",
        "佰": "百",
        "仟": "千",
        "两": "二",
        "〇": "零",
    }
)
_MAX_EXPLICIT = 10
_ARABIC_COUNT_RE = r"\d+(?:[,，]\d{3})*(?:[.．]\d+)?"
_CHINESE_COUNT_RE = (
    r"[零〇一两二三四五六七八九十百千万亿壹贰叁肆伍陆柒捌玖拾佰仟]+"
    r"(?:点[零〇一二三四五六七八九]+)?"
)
_EXPLICIT_COUNT_RE = (
    rf"(?:(?:[+＋\-－−–—负]\s*)?(?:{_ARABIC_COUNT_RE}|{_CHINESE_COUNT_RE}|半))"
)
_EXPLICIT_RE = re.compile(
    r"(?:向上|往上|上溯|上推|上查|上数|上移|回溯)"
    r"(?:查|追溯|找|推|数)?\s*"
    rf"({_EXPLICIT_COUNT_RE})\s*"
    r"(?:级|层|阶)(?:半)?"
)
_SINGLE_LEVEL_PREFIXES = ("直接", "上一级", "上一层", "父级")

# Connector gaps are recognised compositionally instead of as a list of whole
# phrases: punctuation/whitespace is ignored, then the remainder must be
# consumable by closed-class discourse morphemes in any order.  Anything left
# over (a relation cue, a level word, an entity or a negation) is content and
# prevents the explicit count and the following cue from being merged.
_CONNECTOR_PUNCTUATION = frozenset("PZS")
_MAX_CONNECTOR_GAP = 24
_CONNECTOR_TOKENS = (
    "与此同时",
    "接下来",
    "换句话说",
    "简单来说",
    "具体来说",
    "也就是说",
    "然后",
    "接着",
    "随后",
    "随即",
    "继而",
    "最后",
    "最终",
    "后来",
    "过后",
    "之后",
    "以后",
    "后面",
    "后边",
    "后头",
    "首先",
    "于是",
    "那么",
    "这个",
    "那个",
    "这些",
    "那些",
    "的话",
    "的时候",
    "时候",
    "也就是",
    "就是说",
    "而言",
    "来说",
    "具体",
    "总之",
    "换言之",
    "先",
    "再",
    "又",
    "也",
    "还",
    "就",
    "便",
    "才",
    "则",
    "而",
    "并",
    "且",
    "后",
    "的",
    "之",
    "地",
    "得",
    "了",
    "着",
    "过",
    "时",
    "即",
    "是",
    "为",
    "到",
    "至",
    "达",
    "到达",
    "得到",
    "归入",
    "对应",
    "那",
    "这",
    "其",
    "它",
    "该",
    "此",
    "里",
    "中",
    "内",
    "面",
    "边",
    "头",
    "上",
    "下",
    "吧",
    "呢",
    "啊",
    "吗",
    "呀",
    "嘛",
)
# Light verbs and politeness fillers still restate the same lookup ("接下来再看
# 它的上位表型"), but they may introduce a further step when paired with a
# single-level cue ("后再查上一级表型").  They are therefore only allowed to
# bridge an explicit count to a plain upward cue, never to a single-level one.
_CONNECTOR_FILLER_TOKENS = (
    "告诉",
    "帮忙",
    "请问",
    "继续",
    "进一步",
    "想要",
    "需要",
    "可以",
    "一下",
    "帮",
    "请",
    "看",
    "查",
    "找",
    "问",
    "说",
    "讲",
    "提",
    "去",
    "来",
    "要",
    "想",
    "能",
    "会",
    "我",
    "我们",
    "你",
    "您",
)


def _connector_tokens_re(tokens):
    return re.compile("|".join(re.escape(token) for token in sorted(tokens, key=len, reverse=True)))


_PURE_CONNECTOR_RE = _connector_tokens_re(_CONNECTOR_TOKENS)
_ANY_CONNECTOR_RE = _connector_tokens_re((*_CONNECTOR_TOKENS, *_CONNECTOR_FILLER_TOKENS))


def _consume_connector_tokens(residual, regex):
    while residual:
        match = regex.match(residual)
        if match is None:
            return False
        residual = residual[match.end() :]
    return True


def _connector_gap_kind(text):
    """Classify what sits between an explicit count and a following upward cue.

    Returns ``pure`` for punctuation and discourse connectives only, ``filler``
    when light verbs or politeness restate the same lookup, and ``None`` when
    any content word (a relation cue, level word, entity or negation) remains.
    """
    residual = "".join(
        ch
        for ch in text
        if not ch.isspace() and unicodedata.category(ch)[0] not in _CONNECTOR_PUNCTUATION
    )
    if len(residual) > _MAX_CONNECTOR_GAP:
        return None
    if not residual or _consume_connector_tokens(residual, _PURE_CONNECTOR_RE):
        return "pure"
    if _consume_connector_tokens(residual, _ANY_CONNECTOR_RE):
        return "filler"
    return None


def _is_connector_gap(text):
    return _connector_gap_kind(text) == "pure"
_LEADING_ANCHOR_RE = re.compile(
    r"^(?:请问[，,\s]*|请列出|请说明|请解释|请|那么|那|对于|关于|针对|"
    r"在[^，,；;。]*?中[，,\s]*|按[^，,；;。]*?[，,\s]+|"
    r"从|由|自|把|将|对|在|评估|测量)\s*"
)
_TRAILING_ANCHOR_RE = re.compile(
    r"(?:的|之|出发|来说|而言|正常|异常|主要|通常|一般|查一下|查其|查询|查|问|\s)+$"
)

TARGET_RE = re.compile(
    r"方式|检查|阶段|时相|读数|器官|分支|组织|间期|方法|上位表型|父类|父级|上一级|上一层|"
    r"[一两二三四五六七八九十\d]\s*[层级阶]|所在|对应|涉及|所指|所属|波形|波群|波之间的|波之间|"
    r"波峰|心腔|结构|类别|大类|类型|贴片|传感器|电极片|起搏点|心律问题|配合|部位|位置|"
    r"在哪里|在哪个|测量的|校正前|动脉|血管|瓣膜|设备|指标|物质|成分|参数|静息阶段|心室|"
    r"蛋白|气体"
)
_LEGACY_TARGET_RE = re.compile(
    r"方式|检查|阶段|时相|读数|器官|分支|组织|间期|方法|上位表型|父类|父级|上一级|上一层|"
    r"[两二三23][层级]|所在|对应|涉及|所指|所属|波形|波群|波之间的|波之间|波峰|心腔|结构|"
    r"类别|大类|类型|贴片|传感器|电极片|起搏点|心律问题|配合|部位|位置|在哪里|在哪个|"
    r"测量的|校正前|动脉|血管|瓣膜|设备|指标|物质|成分|参数|静息阶段|心室|蛋白|气体"
)
SUFFIX_RE = re.compile(
    r"反映|代表|含义|作用|功能|负责|用来|做什么|指什么|有什么用|什么意思|位于|在哪里|"
    r"在哪个|什么位置|在哪儿|如何定义|怎么定义|有何意义|表示什么|是什么|怎样定义|怎么理解|"
    r"什么含义|对应|记录(?:什么|哪些)|观察(?:什么|哪些)|检查(?:什么|哪些)|"
    r"监测(?:什么|哪些)|采集|之间的时间|间的时间|间隔|时程|时长|"
    r"有什么(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)|"
    r"(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)(?:是什么|叫什么)?"
)
COMPARISON_RE = re.compile(
    r"起点(?:和|与|及|、)终点|起止|比较|区别|不同|各自|分别"
)
TAXONOMY_SUFFIX_RE = re.compile(
    r"指的是|归入|哪一类|哪类|哪种|定义|叫什么|哪个表型|哪项|哪个类别"
)
INSTRUMENT_RE = re.compile(
    r"^(?:请问[，, ]*)?(?:评估|测量)[^，,。？?；;]+?(?<!测量)(?<!评估)"
    r"(时(?:所)?(?:采用|使用|用)的?检查)"
)


@dataclass(frozen=True)
class Candidate:
    """One relation interpretation with exact question coordinates."""

    start: int
    end: int
    relation: str
    reverse: bool = False
    count: int = 1
    kind: str = "relation"
    text: str = ""

    @property
    def span(self):
        return (self.start, self.end)

    @property
    def direction(self):
        return "reverse" if self.reverse else "forward"


@dataclass(frozen=True)
class Plan:
    steps: tuple[Step, ...]
    detail: str | None
    spans: tuple[tuple[int, int], ...] = ()
    anchor: str | None = None
    anchor_span: tuple[int, int] | None = None
    reason: str | None = None
    candidates: tuple[Candidate, ...] = ()

    @property
    def hop_count(self):
        return len(self.steps)

    @property
    def predicates(self):
        return tuple(step.predicate for step in self.steps)

    @property
    def directions(self):
        return tuple(step.reverse for step in self.steps)


@lru_cache(maxsize=None)
def _cue_branches(pattern):
    """Split top-level regex alternatives so short prefixes cannot hide long cues."""
    branches = []
    depth = 0
    in_class = False
    start = 0
    i = 0
    while i < len(pattern):
        ch = pattern[i]
        if ch == "\\":
            i += 2
            continue
        if in_class:
            if ch == "]":
                in_class = False
        elif ch == "[":
            in_class = True
        elif ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        elif ch == "|" and depth == 0:
            branch = pattern[start:i]
            if branch:
                branches.append(branch)
            start = i + 1
        i += 1
    branch = pattern[start:]
    if branch:
        branches.append(branch)
    return tuple(re.compile(branch) for branch in branches)


def _parse_chinese_number(raw):
    """Return the integer value of a Chinese numeral, or None when malformed.

    Both ordinary (一/十/百) and financial (壹/拾/佰) digits are supported,
    including place-value composition such as 壹拾 (= 10) or 拾壹 (= 11).
    Decimal markers are rejected so fractional explicit counts stay out of
    range instead of being truncated.
    """
    if not raw or "点" in raw:
        return None
    text = raw.translate(_CHINESE_FINANCIAL_TO_STANDARD)
    if any(
        ch not in _CHINESE_DIGITS
        and ch not in _CHINESE_UNITS
        and ch not in _CHINESE_SECTIONS
        for ch in text
    ):
        return None
    if all(ch == "零" for ch in text):
        return 0
    if text.startswith("零"):
        return None
    total = section = number = 0
    last_unit = None
    zero_pending = False
    for ch in text:
        if ch in _CHINESE_DIGITS:
            value = _CHINESE_DIGITS[ch]
            if value == 0:
                if zero_pending or number:
                    return None
                zero_pending = True
                continue
            if number:
                return None
            number = value
            zero_pending = False
        elif ch in _CHINESE_UNITS:
            unit = _CHINESE_UNITS[ch]
            if last_unit is not None and unit >= last_unit:
                return None
            if number == 0:
                if unit != 10 or section != 0 or last_unit is not None:
                    return None
                number = 1
            section += number * unit
            number = 0
            last_unit = unit
            zero_pending = False
        else:
            if zero_pending or (number == 0 and section == 0):
                return None
            section += number
            number = 0
            total += section * _CHINESE_SECTIONS[ch]
            section = 0
            last_unit = None
    if zero_pending:
        return None
    value = total + section + number
    return value if value > 0 else None


def _parse_count(match):
    if match.group(0).endswith("半"):
        return None
    raw = unicodedata.normalize("NFKC", match.group(1)).strip()
    if re.fullmatch(r"[0-9]+", raw):
        return int(raw)
    return _parse_chinese_number(raw)


def _catalogue_mentions(question, catalogue):
    if not catalogue:
        return ()
    from .terms import spans as mention_spans

    return tuple((a, b) for a, b, _ids in mention_spans(question, catalogue))


def _inside_mention(candidate, mentions):
    return any(
        a <= candidate.start
        and candidate.end <= b
        and (candidate.start, candidate.end) != (a, b)
        for a, b in mentions
    )


def _splits_mention(candidate, mentions):
    return any(
        (a < candidate.start < b) or (a < candidate.end < b) for a, b in mentions
    )


def _anchor_hit(question, start, mentions):
    return any(
        b <= start and _is_connector_gap(question[b:start]) for a, b in mentions
    )


def _anchor(question, span_start, mentions=()):
    """Return the cleaned subject surface before the first relation phrase."""
    best = None
    for a, b in mentions:
        if b <= span_start and _is_connector_gap(question[b:span_start]):
            if best is None or b >= best[1]:
                best = (a, b)
    if best is not None:
        return question[best[0] : best[1]], best
    start, end = 0, span_start
    trimmed = question[:end]
    trail = re.search(r"[\s，,。；;：:、！!?？]+$", trimmed)
    if trail:
        end = trail.start()
    segment = question[start:end]
    last_sep = -1
    for sep in (",", "，", "；", ";", "。", "\n"):
        pos = segment.rfind(sep)
        if pos > last_sep:
            last_sep = pos
    if last_sep >= 0:
        new_start = start + last_sep + 1
        while new_start < end and question[new_start].isspace():
            new_start += 1
        if new_start < end:
            start = new_start
    changed = True
    while changed and start < end:
        changed = False
        chunk = question[start:end]
        lead = _LEADING_ANCHOR_RE.match(chunk)
        if lead and lead.end() > 0:
            start += lead.end()
            changed = True
        if start < end:
            chunk = question[start:end]
            tail = _TRAILING_ANCHOR_RE.search(chunk)
            if tail and tail.start() > 0:
                end -= len(chunk) - tail.start()
                changed = True
    while start < end and question[start].isspace():
        start += 1
    while end > start and (
        question[end - 1].isspace() or question[end - 1] in "，,。；;：:、的"
    ):
        end -= 1
    if start >= end:
        return None, None
    return question[start:end], (start, end)


def _collect_candidates(question):
    items = []
    priority = 0
    for pattern, step in CUES:
        for regex in _cue_branches(pattern):
            for match in regex.finditer(question):
                if match.group(0):
                    items.append(
                        (
                            priority,
                            Candidate(
                                match.start(),
                                match.end(),
                                step.predicate,
                                step.reverse,
                                1,
                                "relation",
                                match.group(0),
                            ),
                        )
                    )
        priority += 1
    explicit_bad = None
    for match in _EXPLICIT_RE.finditer(question):
        count = _parse_count(match)
        if count is None or not 1 <= count <= _MAX_EXPLICIT:
            explicit_bad = REASON_EXPLICIT_RANGE
            continue
        items.append(
            (
                priority + 1000,
                Candidate(
                    match.start(),
                    match.end(),
                    UP,
                    False,
                    count,
                    "explicit",
                    match.group(0),
                ),
            )
        )
    instrument = INSTRUMENT_RE.match(question)
    if instrument:
        start, end = instrument.span(1)
        items.append(
            (
                priority + 2000,
                Candidate(
                    start,
                    end,
                    "可通过测量",
                    False,
                    1,
                    "instrument",
                    instrument.group(1),
                ),
            )
        )
    items.sort(key=lambda item: (item[1].start, item[1].end, item[0]))
    return items, explicit_bad


def _merge_explicit(items, question):
    """Let one explicit count own a directly following compatible relation name."""
    relations = [(priority, c) for priority, c in items if c.kind == "relation"]
    explicit = [c for priority, c in items if c.kind == "explicit"]
    others = [c for priority, c in items if c.kind not in ("relation", "explicit")]
    consumed = set()
    merged = []
    for candidate in sorted(explicit, key=lambda c: (c.start, c.end)):
        following = [
            (priority, c)
            for priority, c in relations
            if c.start >= candidate.end and id(c) not in consumed
        ]
        if following:
            priority, relation = min(
                following,
                key=lambda item: (
                    item[1].start,
                    -(item[1].end - item[1].start),
                    item[1].end,
                    item[0],
                ),
            )
            gap = question[candidate.end : relation.start]
            compatible = (
                relation.relation == candidate.relation
                and relation.reverse == candidate.reverse
            )
            gap_kind = _connector_gap_kind(gap) if compatible else None
            single_level = relation.text.startswith(_SINGLE_LEVEL_PREFIXES)
            if gap_kind == "pure" and single_level and candidate.count != 1:
                return None, REASON_EXPLICIT_CONFLICT
            if gap_kind == "pure" or (gap_kind == "filler" and not single_level):
                consumed.add(id(relation))
                merged.append(
                    Candidate(
                        candidate.start,
                        relation.end,
                        candidate.relation,
                        candidate.reverse,
                        candidate.count,
                        "explicit",
                        question[candidate.start : relation.end],
                    )
                )
                continue
        merged.append(candidate)
    result = [(0, c) for c in others]
    result.extend((priority, c) for priority, c in relations if id(c) not in consumed)
    result.extend((0, c) for c in merged)
    result.sort(key=lambda item: (item[1].start, item[1].end))
    return result, None


def _resolve_candidates(items, question, mentions):
    """Interpret each overlapping semantic fragment once; keep disjoint steps."""
    ordered = []
    seen = set()
    for priority, candidate in items:
        key = (
            candidate.start,
            candidate.end,
            candidate.relation,
            candidate.reverse,
            candidate.count,
            candidate.kind,
        )
        if key in seen:
            continue
        seen.add(key)
        ordered.append(candidate)
    ordered.sort(key=lambda c: (c.start, c.end))
    components = []
    for candidate in ordered:
        if components and candidate.start < components[-1][1]:
            component = components[-1]
            component[2].append(candidate)
            component[1] = max(component[1], candidate.end)
        else:
            components.append([candidate.start, candidate.end, [candidate]])
    selected = []
    for _, _, group in components:
        remaining = [
            candidate
            for candidate in group
            if not _inside_mention(candidate, mentions)
        ]
        if not remaining:
            continue
        viable = [
            candidate
            for candidate in remaining
            if not _splits_mention(candidate, mentions)
        ] or remaining
        by_span = {}
        for candidate in viable:
            key = (candidate.start, candidate.end)
            previous = by_span.get(key)
            signature = (
                candidate.relation,
                candidate.reverse,
                candidate.count,
            )
            if previous is not None and previous != signature:
                return [], REASON_RELATION_CONFLICT
            by_span[key] = signature
        if len(viable) == 1:
            selected.append(viable[0])
            continue

        def score(candidate):
            return (
                _anchor_hit(question, candidate.start, mentions),
                candidate.end - candidate.start,
            )

        best = max(viable, key=score)
        for candidate in viable:
            if candidate is best:
                continue
            if best.start <= candidate.start and candidate.end <= best.end:
                continue
            return [], REASON_RELATION_CONFLICT
        selected.append(best)
    selected.sort(key=lambda c: (c.start, c.end))
    return selected, None


def _invalid_plan(reason, question, candidates, mentions):
    """Build a clarify plan from one uniform Candidate sequence."""
    candidates = list(candidates)
    earliest = min(candidates, key=lambda c: (c.start, c.end), default=None)
    if earliest is None:
        return Plan((), None, reason=reason)
    anchor, anchor_span = _anchor(question, earliest.start, mentions)
    return Plan(
        (),
        None,
        (),
        anchor=anchor,
        anchor_span=anchor_span,
        reason=reason,
        candidates=tuple(candidates),
    )


def _detail_for_tail(tail):
    """Map the interrogative suffix to the definition-detail filter."""
    if re.search(r"位置|位于|在哪里|在哪个|在哪儿", tail):
        detail = r"位于|上方|下方|交界"
    elif re.search(r"反映|代表|表示什么", tail):
        detail = r"反映|代表|表示"
    elif re.search(r"作用|功能|负责|用来|做什么|有什么用", tail):
        detail = (
            r"传递|传导|接收|泵向|采集|记录|调节|起搏|对照|校正|输送|估计|用于|方向|生成"
        )
    else:
        detail = None
    if re.search("除极|去极化", tail):
        detail = "除极"
    elif "复极" in tail:
        detail = "复极"
    return detail


def _legacy_plan(question, *, leading=False):
    """Pre-20261218 plan implementation kept for rollback comparisons."""
    if _LEGACY_COMPARISON_RE.search(question):
        return None
    matches = sorted(
        (match.start(), match.end(), step)
        for pattern, step in _LEGACY_CUES
        for match in re.finditer(pattern, question)
    )
    # With a verb-first measurement the anchor sits between the verb and
    # the instrument cue. Keep its span visible to the entity resolver.
    instrument = _LEGACY_INSTRUMENT_RE.match(question)
    if instrument:
        matches.append((*instrument.span(1), Step("可通过测量")))
    for match in re.finditer(
        r"(?:向上|往上|上溯|上推|上查|上数|上移|回溯)(?:查|追溯|找|推|数)?([两二三23])(?:级|层)",
        question,
    ):
        matches.extend(
            [(match.start(), match.end(), Step(UP))]
            * (3 if match[1] in "三3" else 2)
        )
    matches.sort(key=lambda item: item[:2])
    if not matches or (matches[0][0] == 0 and not leading):
        return None
    tail = question[matches[-1][1] :]
    taxonomic = any(step.predicate == UP for _, _, step in matches)
    # The interrogative may be inside the last relation phrase rather
    # than a separate definition suffix, e.g. “把血送往哪个器官”.
    last = question[matches[-1][0] : matches[-1][1]]
    embedded = re.search(r"哪|什么", last) and not tail.strip("？?。！! ")
    if (
        not embedded
        and not (taxonomic and _LEGACY_TAXONOMY_SUFFIX_RE.search(tail))
        and not _LEGACY_SUFFIX_RE.search(tail)
    ):
        return None
    if not _LEGACY_TARGET_RE.search(question):
        return None
    detail = _detail_for_tail(tail)
    return Plan(
        tuple(step for _, _, step in matches),
        detail,
        tuple((start, end) for start, end, _ in matches),
    )


def inspect_plan(question, *, leading=False, catalogue=None, legacy=None):
    """Parse a chain question into a testable plan, including a failure reason."""
    if legacy is None:
        legacy = os.getenv(PLAN_MODE_ENV, "").strip().lower() in _LEGACY_MODES
    if legacy:
        previous = _legacy_plan(question, leading=leading)
        if previous is None:
            return Plan((), None, reason="legacy_no_plan")
        return previous
    if COMPARISON_RE.search(question):
        return Plan((), None, reason=REASON_COMPARISON)
    mentions = _catalogue_mentions(question, catalogue)
    items, explicit_bad = _collect_candidates(question)
    if explicit_bad:
        return _invalid_plan(explicit_bad, question, [c for _, c in items], mentions)
    merged, conflict = _merge_explicit(items, question)
    if conflict:
        return _invalid_plan(conflict, question, [c for _, c in items], mentions)
    selected, conflict = _resolve_candidates(merged, question, mentions)
    if conflict:
        return _invalid_plan(conflict, question, [c for _, c in merged], mentions)
    if not selected:
        return Plan((), None, reason=REASON_NO_CUE)
    selected_spans = tuple(sorted({candidate.span for candidate in selected}))
    if selected_spans[0][0] == 0 and not leading:
        return Plan(
            (),
            None,
            selected_spans,
            reason=REASON_LEADING,
            candidates=tuple(selected),
        )
    tail = question[selected_spans[-1][1] :]
    taxonomic = any(candidate.relation == UP for candidate in selected)
    last_start, last_end = selected_spans[-1]
    last = question[last_start:last_end]
    embedded = bool(re.search(r"哪|什么", last)) and not tail.strip("？?。！! ")
    if (
        not embedded
        and not (taxonomic and TAXONOMY_SUFFIX_RE.search(tail))
        and not SUFFIX_RE.search(tail)
    ):
        return _invalid_plan(REASON_SUFFIX, question, selected, mentions)
    if not TARGET_RE.search(question):
        return _invalid_plan(REASON_TARGET, question, selected, mentions)
    anchor, anchor_span = _anchor(question, selected_spans[0][0], mentions)
    detail = _detail_for_tail(tail)
    steps = []
    for candidate in selected:
        steps.extend(
            [Step(candidate.relation, candidate.reverse)] * candidate.count
        )
    return Plan(
        tuple(steps),
        detail,
        selected_spans,
        anchor=anchor,
        anchor_span=anchor_span,
        candidates=tuple(selected),
    )


def plan(question, *, leading=False, catalogue=None, legacy=None):
    parsed = inspect_plan(
        question, leading=leading, catalogue=catalogue, legacy=legacy
    )
    if parsed.reason or not parsed.steps:
        return None
    return parsed


def branches(index, current, steps):
    """Prune only dead ends. A missing definition never breaks a tie between paths."""
    choices = index.targets(current, steps[0])
    if len(choices) <= 1 or len(steps) == 1:
        return choices

    def reaches_end(start):
        frontier = {start}
        for step in steps[1:]:
            frontier = {
                dst for src in frontier for dst in index.targets(src, step)
            }
            if not frontier:
                return False
        return True

    return {dst: pids for dst, pids in choices.items() if reaches_end(dst)}


def reuse_bridge(plan, anchor, cards, edges, prior, catalogue):
    """Reuse a prior citation only for an independently proven, identical hop.

    A downstream edge alone does not imply a direct input. Require an explicit
    statement of the requested relation as well, and report the stored edge in
    its real direction. Neither a missing hop nor a branch can be resolved here.
    """
    if plan.steps != (Step("接收来自"),) or len(edges) != 1:
        return None
    if edges[0]["support"] in prior:
        return None
    target = edges[0]["to"]
    inverse = Plan((Step("下游传导结构", reverse=True),), plan.detail, plan.spans)
    proof, links, missing = follow(inverse, anchor, cards)
    if missing is not None or links[0]["from"] != target:
        return None
    bridge = proof[0]
    if bridge["id"] not in prior or bridge["entities"][0] != anchor:
        return None
    if not any(
        f"接收来自{name}的电信号" in bridge["summary"]
        for name in catalogue[target]["aliases"]
    ):
        return None
    return inverse, proof, links


def follow(plan, anchor, cards):
    """Return the proven prefix, its directed edges, and the next missing entity."""
    current = anchor
    proof, edges = [], []
    index = Evidence({c["id"]: c for c in cards})
    for i, step in enumerate(plan.steps):
        choices = branches(index, current, plan.steps[i:])
        if len(choices) != 1:
            return proof, edges, current
        previous = current
        current, supports = next(iter(choices.items()))
        c = index[supports[0]]
        if c not in proof:
            proof.append(c)
        edges.append(
            {
                "from": current if step.reverse else previous,
                "to": previous if step.reverse else current,
                "predicate": step.predicate,
                "support": c["id"],
            }
        )
    taxonomy_end = bool(plan.steps) and plan.steps[-1].predicate == UP
    if taxonomy_end:
        # Stable within kind. A primary definition does not need a further parent.
        cards = sorted(cards, key=lambda card: card["kind"] != "definition")
    for c in cards:
        if c["entities"][0] != current or c["kind"] not in ("definition", "context"):
            continue
        if plan.detail and not re.search(plan.detail, c["summary"]):
            continue
        if taxonomy_end and c["kind"] == "context" and not any(
            r["predicate"] == UP and r["subject"] == current for r in c["relations"]
        ):
            continue
        if (
            not taxonomy_end
            and c["kind"] != "definition"
            and plan.detail
            not in {
                "位于|上方|下方|交界",
                "除极",
                "复极",
            }
        ):
            continue
        if c not in proof:
            proof.append(c)
        return proof, edges, None
    return proof, edges, current