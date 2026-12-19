"""Role labels for explicit entity mentions.

The same mention can be the requested target, a background/possessive qualifier,
or an explicitly excluded object.  Retrieval only treats ``targets`` as the
answer anchor; context is still available to the relation resolver.
"""

import re
from dataclasses import dataclass

from . import terms
from .question_syntax import FIRST_ORDINALS


@dataclass(frozen=True)
class MentionRole:
    start: int
    end: int
    text: str
    entity: str
    role: str


@dataclass(frozen=True)
class RolePlan:
    targets: tuple[str, ...]
    contexts: tuple[str, ...]
    excluded: tuple[str, ...]
    mentions: tuple[MentionRole, ...]


NEGATIVE = re.compile(
    r"(?:不是|并非|不问|不用说|不讲|不要解释|不必解释|无需解释|先不讲|排除|"
    r"别讲|别说|不用问|不要问|不考虑|不讨论|不谈|不解释|不用|无需)"
    r"(?:问|解释|讲|说|了解|介绍|谈|考虑)?"
    r"[^，,。！？!?；;\n]{0,32}"
)
TARGET = re.compile(
    r"(?:只|仅|只想|只要|只问|只解释|只讲|只说|只比较|只了解|只关注|"
    r"只想知道|想知道|想问|要问|想了解|想弄明白|关心|关注|请问|问)"
    r"(?:问|解释|讲|说|了解|比较|知道)?"
    r"(?P<obj>[^，,。！？!?；;\n]{0,36})"
)
ORDINAL = re.compile(
    r"前者|后者|前一个|后一个|前一种|后一种|前一项|后一项|"
    r"第[一二12]个"
)
NEGATIVE_TAIL = re.compile(
    r"(?:不|不是|别|不要|不用|无需|先不|排除|并非|不问|不讲|不说|"
    r"不解释|不考虑|不必)(?:是|问|解释|讲|说|用|要|想|考虑)?$"
)
# “不问Holter时长” excludes the duration attribute, not every card that happens
# to mention Holter.  Only a bare “不问Holter” excludes the entity itself.
ATTRIBUTE_TAIL = re.compile(
    r"时长|时间|中文名|英文名|名称|名字|价格|费用|型号|原理|机制|作用|功能|"
    r"位置|距离|长度|重量|速度|宽度|直径|数量|大小|范围|参考值|正常值|病因|"
    r"风险|阈值|振幅|电压|年龄|发明者|含义|意思|定义"
)
BACKGROUND = (
    re.compile(
        r"(?:看|说到|提到|谈到|围绕|关于)"
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:时|的时候)"
    ),
    re.compile(
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:都|均)"
        r"(?:懂|知道|明白|清楚|了解|提到|提过|出现|说起)"
    ),
    re.compile(
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:旁边|附近)(?:另有|有|是)"
    ),
    re.compile(
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:同时出现|一起出现|同时提到|一起提到)"
    ),
    re.compile(
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)"
        r"(?:这个词|这个术语|这个代码|这个标签|这几个字母)?"
        r"我(?:懂|知道|明白|清楚|了解)"
    ),
    re.compile(
        r"(?:做|佩戴|戴|进行|使用)"
        r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:时|的时候)"
    ),
)
CONTAINER = re.compile(
    r"(?P<obj>[^，,。！？!?；;\n]{0,32}?)(?:里|中|内)(?=(?:只|仅|想|问|说|讲|解释))"
)
HARD_LINK = re.compile(
    r"^(?:的|里提到的|中提到的|内提到的|时提的|时说的|上说的|里说的|"
    r"起搏的|引起的|形成的|产生的|导致的)$"
)


def _spans(text, catalogue, plan):
    spans = terms.spans(text, catalogue)
    if plan and plan.spans:
        spans = [
            (a, b, ids)
            for a, b, ids in spans
            if not any(x <= a and b <= y for x, y in plan.spans)
        ]
    return spans


def _covered(items, start, end):
    return {
        index
        for index, (a, b, _ident) in enumerate(items)
        if start <= a and b <= end
    }


def analyze(text, spans):
    """Classify unambiguous spans.  Ambiguous spans are handled by resolve()."""
    items = [(a, b, ids[0]) for a, b, ids in spans if len(ids) == 1]
    if not items:
        return RolePlan((), (), (), ())
    excluded, hard, soft, cued = set(), set(), set(), set()
    for match in NEGATIVE.finditer(text):
        for index in _covered(items, *match.span()):
            tail = text[items[index][1] : match.end()]
            if ATTRIBUTE_TAIL.search(tail):
                # The clause negates a requested attribute, not the entity.
                soft.add(index)
            else:
                excluded.add(index)
    for regex in BACKGROUND:
        for match in regex.finditer(text):
            covered = _covered(items, *match.span("obj"))
            if covered:
                soft.update(covered)
    for match in CONTAINER.finditer(text):
        covered = _covered(items, *match.span("obj"))
        if len(covered) >= 2:
            soft.update(covered)
    # A possessor/qualifier before another explicit mention is context, not a
    # second answer target.  Example: 动态心电图的伪差 / LVOLT里提到的QRS.
    for index, ((a1, b1, _), (a2, _b2, _)) in enumerate(zip(items, items[1:])):
        between = text[b1:a2].strip()
        if HARD_LINK.fullmatch(between):
            hard.add(index)
    # Target cues override soft background (e.g. “P波跟QT同时出现，只说QT”),
    # but never a possessive/modifier context or an explicit exclusion.
    for match in TARGET.finditer(text):
        if NEGATIVE_TAIL.search(text[: match.start()]):
            continue
        covered = _covered(items, *match.span("obj"))
        if covered:
            cued.update(covered)
            soft.difference_update(covered)
    # Ordinals select one of the preceding mentions.  Other mentions in the same
    # clause remain background context.
    for match in ORDINAL.finditer(text):
        before = [i for i, (_a, b, _ident) in enumerate(items) if b <= match.start()]
        if not before:
            continue
        chosen = (
            before[0]
            if match.group(0) in FIRST_ORDINALS
            else before[-1]
        )
        cued.add(chosen)
        for index in before:
            if index != chosen and index not in hard and index not in excluded:
                soft.add(index)
    roles = []
    targets, contexts = [], []
    for index, (_a, _b, ident) in enumerate(items):
        if index in excluded:
            roles.append("excluded")
        elif index in hard:
            roles.append("context")
            contexts.append(ident)
        elif index in cued:
            roles.append("target")
            targets.append(ident)
        elif index in soft:
            roles.append("context")
            contexts.append(ident)
        else:
            roles.append("target")
            targets.append(ident)
    # “做动态心电图时为什么记录不适时间” has only a soft temporal mention.
    # With no other target, that mention is the subject rather than background.
    if not targets and not cued and soft and not hard and not excluded:
        targets = [ident for index, (_a, _b, ident) in enumerate(items) if index in soft]
        contexts = [ident for index, (_a, _b, ident) in enumerate(items) if index not in soft]
        roles = ["target" if index in soft else "context" for index in range(len(items))]
    mentions = tuple(
        MentionRole(a, b, text[a:b], ident, role)
        for (a, b, ident), role in zip(items, roles)
    )
    return RolePlan(
        tuple(dict.fromkeys(targets)),
        tuple(dict.fromkeys(contexts)),
        tuple(dict.fromkeys(items[i][2] for i in sorted(excluded))),
        mentions,
    )


def analyze_with_catalogue(text, catalogue, *, plan=None, selected=None):
    spans = _spans(text, catalogue, plan)
    if selected:
        chosen = set(selected)
        narrowed = []
        for a, b, ids in spans:
            if len(ids) == 1:
                narrowed.append((a, b, ids))
                continue
            matching = tuple(ident for ident in ids if ident in chosen)
            if len(matching) == 1:
                narrowed.append((a, b, matching))
            else:
                narrowed.append((a, b, ids))
        spans = narrowed
    return analyze(text, spans)
