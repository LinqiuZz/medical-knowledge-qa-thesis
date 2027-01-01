"""Offline relation paraphrases for ranking only. No generated answer or evidence authorization."""

from app import terms
from benchmarks import path_shortlist as paths

# Development vocabulary. No case IDs, entity IDs or answer destinations.
ALIASES = {
    "主要体循环泵": ("全身供血", "把血送到全身", "向身体泵血"),
    "泵入动脉": ("把血打进动脉", "泵入的动脉"),
    "记录器官": ("记录电活动的器官",),
    "传至心腔": ("传向的心腔", "传到的心室"),
    "所在心腔": ("在哪个心房", "位于哪个心腔"),
    "所在器官": ("属于哪个器官",),
    "瓣后心腔": ("穿过后进入", "通过后到达"),
    "瓣前心腔": ("流经之前",),
    "分出冠脉": ("发出的供心血管",),
    "起搏结构异常": ("起搏点",),
    "收缩读数": ("收缩时读到的值",),
    "舒张读数": ("舒张时读到的值",),
    "成像方式": ("成像技术", "技术成像"),
    "输往": ("送到哪个器官",),
    "涉及血管": ("看到的血管",),
    "供血器官": ("供血的器官",),
    "用于检查": ("常用的检查",),
    "用于测量": ("测量的指标",),
}


# Retrospective ablation. Preserve original tie order for shared meanings.
REFINED = {
    **ALIASES,
    "传向": ALIASES["传至心腔"],
    "所在上腔": ("在哪个心房", "位于哪个心房"),
    "所在心腔": ("在哪个心腔", "位于哪个心腔"),
}


def alignment(text, labels, aliases):
    """Maximum ordered character matches. Each query position can be used once."""
    scores = [0] * (len(text) + 1)
    for label in labels:
        options = []
        for form in (label, *aliases.get(label, ())):
            prev = scores[:]
            for ch in form:
                curr = [prev[0]]
                for i, char in enumerate(text):
                    curr.append(max(curr[-1], prev[i + 1], prev[i] + int(ch == char)))
                prev = curr
            options.append([v - 1 for v in prev])
        scores = list(map(max, zip(*options)))
    return scores[-1]


def rank(text, vocab, graph):
    anchor, menu = paths.shortlist(text, vocab, graph)
    if not menu:
        return anchor, [[], [], [], []]
    a, b, _ = terms.spans(text, vocab)[0]
    query = text[:a] + text[b:]
    menus = [menu]
    for dictionary in ({}, ALIASES, REFINED):
        menus.append(sorted(menu, key=lambda p: -alignment(query, p, dictionary)))
    return anchor, menus
