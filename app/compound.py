"""Identify independently answerable clauses without splitting ordinary comparisons."""

import re
from itertools import pairwise

SEPARATOR = re.compile(
    r"[？?；;。！!\n]+|[，,]\s*(?=(?:其中|另外|同时|还想|再|并|而|其次|然后|以及|还要|还请|第二))"
    r"|(?:[，,]\s*)?(?:另外|此外|然后|以及|同时|再)(?=(?:请|想|说|讲|解释|问|说明|介绍|看|谈|查))"
)
JOIN = re.compile(r"\s*(?:和|与|及|以及|、|还有)\s*")
FORMAT_ONLY = re.compile(
    r"(?:请|要|希望|麻烦)?(?:各自|分别|逐条|逐项|各)?(?:用一句话)?(?:给出?|附上?|注明|标明|说明|回答|作答|解释)(?:各自的?|对应的?|原文|资料|参考|文献|相关)?(?:出处|来源|引用|依据|链接|一下)?$"
)
QUESTION_WORD = re.compile(
    r"什么|为何|为什么|哪|多久|吗|如何|怎么|含义|意思|请解释|请说明"
)
DISTRIBUTE = re.compile(r"分别|各自|各(?=是|指|代表|有|对应|反映|表示)")
FORMER = re.compile(r"前者|前一种|前一项|前一个")
LATTER = re.compile(r"后者|后一种|后一项|后一个")
RELATION = re.compile(r"所属的检查|^分别(?:反映|代表)")
ELLIPSIS = re.compile(r"佩戴|检查时|检查当天|做这|该记录")
REFERENCE = re.compile(
    r"它|该(?:项|检查|标签)|(?:上面|刚才|上述)的?(?:检查|标签|术语)|"
    r"这(?:个|项|种)(?:样例|英文|模型|心电)?(?:检查|标签|术语)|"
    r"前者|后者|前一种|后一种|前一项|后一项|前一个|后一个"
)


def mentions(text, catalogue):
    """Original character spans, longest alias wins; preserve order of mention."""
    candidates = []
    for ident, entry in catalogue.items():
        for alias in entry["aliases"]:
            if not alias.strip():
                continue
            pattern = r"\s*".join(re.escape(c) for c in re.sub(r"\s+", "", alias))
            if alias[0].isascii() and alias[0].isalnum():
                pattern = r"(?<![A-Za-z0-9])" + pattern
            if alias[-1].isascii() and alias[-1].isalnum():
                pattern += r"(?![A-Za-z0-9])"
            for match in re.finditer(pattern, text, re.IGNORECASE):
                candidates.append((*match.span(), ident))
    spans = []
    for start, end, ident in sorted(candidates, key=lambda v: (v[0] - v[1], v[0])):
        if any(start < b and a < end for a, b, _ in spans):
            continue
        spans.append((start, end, ident))
    return sorted(spans)


def distribute(text, catalogue):
    spans = mentions(text, catalogue)
    # Two named subjects may be followed by two different predicates.
    paired = re.search(
        r"[，,]\s*(?:它们|二者|两者)?(?:一个|前者)(.+?)[、，,](?:另一个|一个|后者)(.+)$",
        text,
    )
    if paired and len(spans) == 2 and spans[1][1] <= paired.start():
        return [
            text[a:b] + " " + predicate
            for (a, b, _), predicate in zip(spans, paired.groups(), strict=True)
        ]
    if len(spans) < 2 or not DISTRIBUTE.search(text):
        return [text]
    if not all(JOIN.fullmatch(text[a[1] : b[0]]) for a, b in pairwise(spans)):
        return [text]
    if re.search(r"比较|区别|不同|异同|差别|对比", text):
        return [text]
    before, after = text[: spans[0][0]], text[spans[-1][1] :]
    return [DISTRIBUTE.sub("", before + text[a:b] + after) for a, b, _ in spans]


def split_question(text, catalogue):
    units = []
    for sentence in SEPARATOR.split(text):
        # A comma alone may introduce background, a citation instruction or a second ask.
        clauses = re.split(r"[，,]", sentence)
        merged = ""
        for clause in clauses:
            clause = clause.strip(" \t，,")
            if not clause or FORMAT_ONLY.fullmatch(clause):
                continue
            if merged and QUESTION_WORD.search(merged) and QUESTION_WORD.search(clause):
                units.extend(distribute(merged, catalogue))
                merged = ""
            merged = (merged + "，" + clause).lstrip("，")
        if merged:
            units.extend(distribute(merged, catalogue))
    return units or [text]


def context_for(text, previous, initial, catalogue):
    explicit = [ident for _, _, ident in mentions(text, catalogue)]
    former = FORMER.search(text)
    if former or LATTER.search(text):
        if len(previous) == 2:
            return explicit, previous[0 if former else 1], False
        return explicit, None, True
    if REFERENCE.search(text):
        if len(previous) == 1:
            return explicit, previous[0], False
        if not previous and initial:
            return explicit, initial, False
        if not explicit:
            return explicit, None, True
    if (
        not explicit
        and len(previous) == 1
        and ELLIPSIS.search(text)
    ):
        return explicit, previous[0], False
    return explicit, None, False


def needs_previous(text, catalogue):
    """Whether a subquestion depends on an earlier answer or subject."""
    explicit, _, _ = context_for(text, [], None, catalogue)
    return bool(
        RELATION.search(text)
        or REFERENCE.search(text)
        or (not explicit and ELLIPSIS.search(text))
    )
