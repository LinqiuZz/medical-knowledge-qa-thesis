"""Offline ordered phrase coverage. Never authorize a citation from text alone."""
import re

from app import terms

# Only intermediate relations may consume connective language. The final
# relation must account for the question slot, including its requested type.
_LINKS = {
    "用于检查": r"(?:常用|做|进行)的(?:那种)?检查",
    "记录器官": r"(?:所)?记录(?:电活动)?的(?:那个)?器官(?:里面|里|中)?",
    "可观察": r"(?:里|所)?(?:可见|看到|能看到)的血管",
    "供血器官": r"(?:给(?:某个|一个)器官供血,?这个器官|(?:负责|所)?供血的(?:那个)?器官)(?:中|里)?",
    "供血": r"(?:负责)?(?:供血|滋养)的(?:肌肉|心肌)",
    "起源于": r"(?:的)?(?:源头的|起源处的)?(?:起搏点|起搏结构)",
    "涉及瓣膜": r"(?:牵涉到|涉及到?|相关)的(?:那扇|那个)?(?:瓣膜|瓣)",
    "瓣后心腔": r"(?:下游|后方)(?:那个|的)?(?:腔室|心腔)",
    "泵入动脉": r"(?:把血(?:液)?(?:推入|泵入)|泵入)的动脉",
    "用于测量": r"(?:测出来|测量|测得|测)的(?:那个)?指标(?:中|里)?",
}
_END = {
    "主要体循环泵": (
        r"(?:(?:负责)?(?:给|向)全身(?:泵血|供血)的(?:腔室|心腔|腔)是哪(?:一个|个)"
        r"|(?:是)?(?:依)?靠哪个(?:腔室|心腔)把血(?:液)?送(?:往|到)全身的?)"
    ),
    "所在上腔": r"(?:究竟|到底)?(?:位于|在)哪(?:一侧的|一个|个)心房(?:里)?",
    "所在器官": r"(?:属于哪个器官|(?:算)?是哪个器官的(?:一部分|组成部分))",
    "分出冠脉": r"分出(?:什么|哪条)血管给心肌供血",
    "瓣后心腔": r"(?:在)?正常(?:情况下)?(?:血流|血液)(?:穿过|越过|通过)它(?:接着|[以之]?后)(?:会)?(?:流进|进入|进)哪一?个(?:心腔|腔|心室)",
    "收缩读数": r"(?:在)?(?:心脏)?收缩(?:时|那一刻)(?:读到|得到)的(?:数值|值|读数)(?:叫|是)什么",
    "舒张读数": r"(?:在)?(?:心脏)?舒张(?:时|那一刻)(?:读到|得到)的(?:数值|值|读数)(?:叫|是)什么",
}


def covers(text, start, path):
    if not start or not 2 <= len(path) <= 3 or path[-1] not in _END:
        return False
    if any(label not in _LINKS for label in path[:-1]):
        return False
    head = re.escape(terms.norm(start))
    if path[0] == "用于检查":
        head = "用?" + head
    parts = [_LINKS[label] for label in path[:-1]] + [_END[path[-1]]]
    pattern = head + ",?".join(f"(?:{part})" for part in parts) + r"[?。]?"
    return bool(re.fullmatch(pattern, terms.norm(text)))


# Some previously accepted paths start with a verb or ask for the next hop
# after the pump. Keep these separate from the frozen #174 recovery grammar.
_EXTENDED = {
    ("记录器官", "主要体循环泵", "泵入动脉"): (
        r"{start}(?:所)?记录电活动的(?:那个)?器官(?:里|中),?"
        r"(?:负责)?把血(?:液)?送到全身的(?:心腔|腔室)(?:收缩时)?(?:先)?把血(?:液)?"
        r"(?:打进|泵入)哪条(?:大)?动脉"
    ),
    ("用于检查", "记录器官", "主要体循环泵"): (
        r"{start}常用的检查记录电活动的器官(?:里|中),?"
        r"(?:负责)?向全身供血的是哪一?个(?:腔室|心腔)"
    ),
    ("瓣后心腔", "泵入动脉", "分出冠脉"): (
        r"正常血流通过{start}后到达的(?:心腔|腔室)泵入的动脉,?"
        r"(?:发出|分出)的供心血管叫什么"
    ),
    ("可通过测量", "成像方式"): (
        r"测(?:量)?{start}时常用的(?:那种)?检查,?靠什么技术成像"
    ),
}


def _extended(text, start, path):
    pattern = _EXTENDED.get(tuple(path))
    if not pattern or not start:
        return False
    full = pattern.format(start=re.escape(terms.norm(start))) + r"[?。]?"
    return bool(re.fullmatch(full, terms.norm(text)))


def resolve(text, proposal, original_reason, confirm, *, strict=False):
    """Strict mode rechecks legacy approvals before retrieval."""
    if original_reason == "accepted" and not strict:
        return 0, "legacy"
    if original_reason not in ("accepted", "uncovered_character") or proposal is None:
        return None, original_reason
    if len(set(proposal.nodes)) != len(proposal.paths):
        return None, "same_nodes"
    start = proposal.selection["state"]["start"]
    matches = [
        i for i, labels in enumerate(proposal.paths)
        if covers(text, start, labels)
        or (original_reason == "accepted" and _extended(text, start, labels))
    ]
    if len(matches) != 1:
        return None, "unresolved_scope"
    index, = matches
    if original_reason == "accepted" and index != 0:
        return None, "different_path"
    if confirm(index) != (proposal.anchor, proposal.paths[index]):
        return None, "unverified"
    return index, "ordered_scope"
