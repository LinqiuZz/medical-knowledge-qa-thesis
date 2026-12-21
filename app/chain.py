"""Resolve directed, source-backed questions against retrieved passages only."""

import re
from dataclasses import dataclass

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
    (r"起点所在的?波群|起点|开始处|起始处|起始位置|起始波群|开始波群", Step("起点位于")),
    (r"终点所在的?波群|终点|结束处|末端|结束位置", Step("终点位于")),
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


@dataclass(frozen=True)
class Plan:
    steps: tuple[Step, ...]
    detail: str | None
    spans: tuple[tuple[int, int], ...] = ()


def plan(question, *, leading=False):
    if re.search(r"起点(?:和|与|及|、)终点|起止|比较|区别|不同|各自|分别", question):
        return None
    matches = sorted(
        (match.start(), match.end(), step)
        for pattern, step in CUES
        for match in re.finditer(pattern, question)
    )
    # With a verb-first measurement the anchor sits between the verb and
    # the instrument cue. Keep its span visible to the entity resolver.
    instrument = re.match(
        r"^(?:请问[，, ]*)?(?:评估|测量)[^，,。？?；;]+?(?<!测量)(?<!评估)"
        r"(时(?:所)?(?:采用|使用|用)的?检查)",
        question,
    )
    if instrument:
        matches.append((*instrument.span(1), Step("可通过测量")))
    for m in re.finditer(
        r"(?:向上|往上|上溯|上推|上查|上数|上移|回溯)(?:查|追溯|找|推|数)?([两二三23])(?:级|层)",
        question,
    ):
        # The adjacent relation names the counted steps, not one more hop.
        end = m.end()
        for start, stop, step in matches:
            if start == end and step == Step(UP):
                matches.remove((start, stop, step))
                end = stop
                break
        matches.extend([(m.start(), end, Step(UP))] * (3 if m[1] in "三3" else 2))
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
        and not (
            taxonomic
            and re.search(
                "指的是|归入|哪一类|哪类|哪种|定义|叫什么|哪个表型|哪项|哪个类别", tail
            )
        )
        and not re.search(
            r"反映|代表|含义|作用|功能|负责|用来|做什么|指什么|有什么用|什么意思|位于|在哪里|在哪个|什么位置|在哪儿|如何定义|怎么定义|有何意义|表示什么|是什么|怎样定义|怎么理解|什么含义|对应|记录(?:什么|哪些)|观察(?:什么|哪些)|检查(?:什么|哪些)|监测(?:什么|哪些)|采集|之间的时间|间的时间|间隔|时程|时长|有什么(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)|(?:英文名|别名|中文名|名称|名字|简称|全称|缩写|代码|标签)(?:是什么|叫什么)?",
            tail,
        )
    ):
        return None
    if not re.search(
        r"方式|检查|阶段|时相|读数|器官|分支|组织|间期|方法|上位表型|父类|父级|上一级|上一层|[两二三23][层级]|所在|对应|涉及|所指|所属|波形|波群|波之间的|波之间|波峰|心腔|结构|类别|大类|类型|贴片|传感器|电极片|起搏点|心律问题|配合|部位|位置|在哪里|在哪个|测量的|校正前|动脉|血管|瓣膜|设备|指标|物质|成分|参数|静息阶段|心室|蛋白|气体",
        question,
    ):
        return None
    if re.search(r"位置|位于|在哪里|在哪个|在哪儿", tail):
        detail = r"位于|上方|下方|交界"
    elif re.search(r"反映|代表|表示什么", tail):
        detail = r"反映|代表|表示"
    elif re.search(r"作用|功能|负责|用来|做什么|有什么用", tail):
        detail = r"传递|传导|接收|泵向|采集|记录|调节|起搏|对照|校正|输送|估计|用于|方向|生成"
    else:
        detail = None
    if re.search("除极|去极化", tail):
        detail = "除极"
    elif "复极" in tail:
        detail = "复极"
    return Plan(
        tuple(step for _, _, step in matches),
        detail,
        tuple((start, end) for start, end, _ in matches),
    )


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
        if not c.get("entities") or c["entities"][0] != current or c["kind"] not in ("definition", "context"):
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
