"""Identify independently answerable clauses without splitting ordinary comparisons."""

import re
from itertools import pairwise

from . import terms
from . import chain
from .question_syntax import FIRST_ORDINALS, is_comparison, sentence_spans, surface
from .terms import EXCLUDED_CLAUSE, mentions

SEPARATOR = re.compile(
    r"[，,]\s*(?=(?:其中|另外|同时|还想|再(?!沿|顺着)|并|而(?!是)|其次|然后|以及|还要|还请|第二))"
    r"|(?:[，,]\s*)?(?:另外|此外|然后|以及|同时|再)(?=(?:请|想|说|讲|解释|问|说明|介绍|看|谈|查))"
)
JOIN = re.compile(r"\s*(?:和|与|以及|及|、|还有|，|,)\s*")
CHOICE = re.compile(r"哪个|哪一个|哪一?种|哪一?项|哪一?类")
SETTING = re.compile(
    r"^(?:请问[，,]?\s*)?(?:在)?(?:心脏|心血管|心电图|心电)(?:生理学|解剖学|电生理学|生理|解剖)?(?:里|中|内|上)(?:的)?[，,]?\s*"
)
FORMAT_ONLY = re.compile(
    r"(?:请|要|希望|麻烦)?(?:各自|分别|逐条|逐项|逐步|分步|各)?(?:用一句话)?(?:给出?|附上?|注明|标明|说明|回答|作答|解释)(?:各自的?|对应的?|原文|资料|参考|文献|相关)?(?:出处|来源|引用|依据|链接|一下)?$"
)
# A chain answer already requires the terminal definition. An extra sentence
# asking for it has no new subject and must not consume a second citation budget.
FOLLOWUP_DEFINITION = re.compile(
    r"(?:还请|请|麻烦|并请|并)?(?:给出|提供|说明|解释|写出|附上)(?:其|该术语的|这个表型的|对应的)?(?:定义|含义)"
)
QUESTION_WORD = re.compile(
    r"什么|啥|为何|为什么|哪|多久|多长|多少|几(?:项|种|个|次|秒|天|小时)|何时|吗|如何|怎么|含义|意思|请解释|请说明"
)
DISTRIBUTE = re.compile(r"分别|各自|各(?=是|指|代表|有|对应|反映|表示)")
FORMER = re.compile(r"前者|前一种|前一项|前一个")
LATTER = re.compile(r"后者|后一种|后一项|后一个")
RELATION = re.compile(r"所属的检查|^分别(?:反映|代表)")
ELLIPSIS = re.compile(r"佩戴|检查时|检查当天|做这|该记录")
DEFINITION_SUFFIX = re.compile(
    r"\s*(?:都)?(?:是什么(?:检查|疾病|病|意思|概念|指标|波形)?|是啥|指什么|表示什么|代表什么|什么意思|的?(?:含义|定义|意思)(?:是什么)?|反映(?:什么|哪部分(?:的)?(?:电)?活动)|有哪些病因|的病因是什么)(?:呢|啊|呀)?\s*"
)
DEFINITION_PREFIX = re.compile(
    r"\s*(?:请问|请|麻烦|帮我|想知道|想了解|能不能|能否|可以帮我|可以|能)?\s*(?:逐个|逐一|依次)?(?:什么是|什么叫|解释|说明|介绍|讲讲|说说)(?:一下)?\s*"
)
REFERENCE = re.compile(
    r"它|"
    r"(?:该|这个|这项|这种|这一|那个|那项|那种|那一)(?:项|个|种)?(?:检查|标签|术语|波群|波形|记录|心律|节律|现象|干扰|指标|数值|参数)|"
    r"(?:上面|刚才|上述|前面)(?:那项|那个|这项|这个|那种|这种)?的?(?:检查|标签|术语|波群|波形|记录|心律|现象|指标|数值|参数)|"
    r"这(?:个|项|种)(?:样例|英文|模型|心电)?(?:检查|标签|术语)|"
    r"前者|后者|前一个|后一个|前一种|后一种|前一项|后一项"
)


def unresolved_list(text, catalogue):
    """A known term beside an unrecognised name cannot answer for both."""
    text = text.strip(" 。?？!！")
    suffix = DEFINITION_SUFFIX.search(text)
    if not suffix and not DEFINITION_PREFIX.match(text):
        return False
    names = text[: suffix.start()] if suffix else text
    if not JOIN.search(names):
        return False
    spans = mentions(names, catalogue)
    if not spans:
        return False
    # Mask matched names so conjunctions inside a registered alias are literal.
    masked = list(names.replace("#", " "))
    for a, b, _ in spans:
        masked[a:b] = "#" * (b - a)
    # A property pair such as “QT 间期的起点和终点” is one subject.
    pieces = re.split(r"以及|和|与|、|还有", "".join(masked))
    return any(
        (left.rstrip().endswith("#") and right.strip() and "#" not in right)
        or (right.lstrip().startswith("#") and left.strip() and "#" not in left)
        for left, right in pairwise(pieces)
    )


def collapsed_comparison(text, spans):
    """Keep a request for two identical normalized subjects intact for clarification."""
    if len(spans) != 2:
        return False
    (a, b, left), (c, d, right) = spans
    if left != right or terms.norm(text[a:b]) != terms.norm(text[c:d]):
        return False
    if terms.strip_question_intro(terms.norm(text[:a])) not in {"", "比较", "对比"}:
        return False
    if not (JOIN.fullmatch(text[b:c]) or text[b:c].strip() == "跟"):
        return False
    # Qualifiers such as different recording times can distinguish the two
    # mentions. Only a direct request for separate subjects needs a second ID.
    tail = terms.norm(text[d:]).lstrip(",")
    return bool(
        DISTRIBUTE.match(tail)
        or re.match(r"(?:是不是|是否(?:是)?|是|算不算|算|属于)?(?:两|2)[个项类种组段]不同", tail)
        or re.match(r"(?:之间)?(?:有何|有什么|有啥|哪里|有哪[些种])(?:区别|不同|差异|差别|异同)", tail)
    )


def distribute(text, catalogue):
    if re.search(r"排除|不问|只(?:想|讲|看|说|解释)|都懂|不用", text):
        return [text]
    setting = SETTING.match(text)
    if setting and len(mentions(text[setting.end() :], catalogue)) >= 2:
        tail = text[setting.end() :]
        if not is_comparison(tail):
            parts = distribute(tail, catalogue)
            if len(parts) > 1:
                return parts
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
    parallel = re.fullmatch(
        r"(.+?)(?:分别|各自)(是什么|是什么意思|怎么翻译|指什么|代表什么)", text
    )
    if parallel and not is_comparison(text) and len(spans) < 2:
        subjects = JOIN.split(parallel[1])
        if len(subjects) > 1 and all(subjects):
            return [subject + parallel[2] for subject in subjects]
    if len(spans) < 2:
        return [text]
    if not all(JOIN.fullmatch(text[a[1] : b[0]]) for a, b in pairwise(spans)):
        return [text]
    if is_comparison(text):
        return [text]
    before, after = text[: spans[0][0]], text[spans[-1][1] :]
    if re.search(
        r"排除|不是|并非|不问|不用说|不讲|不要|别问|别说|先不讲|无需|不用",
        before,
    ):
        return [text]
    explicit = DISTRIBUTE.search(text)
    shared_definition = DEFINITION_SUFFIX.fullmatch(after) or (
        after.strip() in {"", "吗", "么", "好吗", "可以吗", "行吗", "呢"}
        and DEFINITION_PREFIX.fullmatch(before)
    )
    if collapsed_comparison(text, spans) or (not explicit and not shared_definition):
        return [text]
    names = {}
    for a, b, ident in spans:
        names.setdefault(ident, text[a:b])
    return [DISTRIBUTE.sub("", before + name + after) for name in names.values()]


def _clauses(sentence, catalogue):
    """A list separator only ends a clause after a complete question."""
    visible = surface(sentence)
    if re.search(
        r"[，,]\s*(?:它们|二者|两者)?(?:一个|前者).+?[、，,](?:另一个|一个|后者)",
        visible,
    ):
        first = re.split(r"[，,]", visible)[0]
        if not QUESTION_WORD.search(first) and len(mentions(first, catalogue)) == 2:
            yield sentence
            return
    offset = 0
    for match in re.finditer(r"以及|还有|并且|和|与|、|[，,]", visible):
        left = sentence[offset : match.start()]
        if not QUESTION_WORD.search(left) or EXCLUDED_CLAUSE.match(
            re.split(r"[，,]", visible[offset:match.start()])[-1]
        ):
            continue
        if match[0] not in ("，", ","):
            # Don't split the list in “什么是 A 和 B” because a later clause
            # contains a second question word, or split an ordinary comparison.
            next_clause = re.split(r"[，,]", visible[match.end():], maxsplit=1)[0]
            if not QUESTION_WORD.search(next_clause):
                continue
            following = mentions(next_clause, catalogue)
            if not following or (is_comparison(next_clause) and len(following) < 2):
                continue
        yield left
        offset = match.end()
    yield sentence[offset:]


def _sentences(text):
    for start, end in sentence_spans(text):
        yield from _continuations(text[start:end])


def _continuations(text):
    # A statement before a comma can qualify the only question. Never carry
    # a subject through a full stop or a question mark.
    offset = 0
    for match in SEPARATOR.finditer(surface(text)):
        if (match[0][0] in "，," and text.startswith("并", match.end())
                and not QUESTION_WORD.search(text[offset:match.start()])):
            continue
        yield text[offset:match.start()]
        offset = match.end()
    yield text[offset:]


def split_question(text, catalogue, *, ambiguous=None):
    units = []
    pair = []

    def emit(clause):
        nonlocal pair
        if (
            units
            and clause.endswith("呢")
            and re.search(r"是什么$", units[-1])
            and mentions(clause, catalogue)
        ):
            clause = clause[:-1] + "是什么"
        ordinal = re.match(
            r"^(?P<lead>[来做在对于关于使用佩戴进行]*)(?P<which>前者|后者|前一个|后一个|前一种|后一种|前一项|后一项|第[一二12]个)",
            clause,
        )
        if len(pair) == 2 and (ordinal or re.match(r"^(?:两者|二者|它们)", clause)):
            if ordinal:
                if (
                    ordinal.group("which") in {"前者", "后者", "前一个", "后一个"}
                    and units
                    and (is_comparison(units[-1]) or CHOICE.search(units[-1]))
                ):
                    # Keep the pointer for evidence-backed comparison follow-ups.
                    units.append(clause)
                    pair = []
                    return
                value = pair[0 if ordinal.group("which") in FIRST_ORDINALS else 1]
                clause = (
                    clause[: ordinal.start("which")]
                    + value
                    + clause[ordinal.end("which") :]
                )
            elif is_comparison(clause):
                clause = "和".join(pair) + clause[2:]
            elif DISTRIBUTE.match(clause[2:]):
                units.extend(name + DISTRIBUTE.sub("", clause[2:]) for name in pair)
                return
            else:
                # Keep a shared attribute in one evidence check for both names.
                clause = "和".join(pair) + clause[2:]
            units.append(clause)
            return
        if pair and ambiguous is not None and REFERENCE.match(clause):
            ambiguous.append(len(units))
        parts = distribute(clause, catalogue)
        names = [mentions(p, catalogue) for p in parts]
        if len(parts) == 2 and all(len(m) == 1 for m in names):
            pair = [
                pair_name(p, m[0], m[0][2], catalogue) for p, m in zip(parts, names)
            ]
        elif (
            len(parts) == 1
            and len(names[0]) == 2
            # A repeated subject cannot supply a pair for an ordinal or
            # plural follow-up. Preserve the reference for evidence checks.
            and names[0][0][2] != names[0][1][2]
            and (is_comparison(clause) or CHOICE.search(clause))
        ):
            pair = [
                pair_name(clause, (a, b, ident), ident, catalogue)
                for a, b, ident in names[0]
            ]
        else:
            pair = []
        units.extend(parts)

    for sentence in _sentences(text):
        # A comma alone may introduce background, a citation instruction or a second ask.
        clauses = _clauses(sentence, catalogue)
        merged = ""
        for clause in clauses:
            clause = clause.strip(" \t，,")
            if not clause or FORMAT_ONLY.fullmatch(clause):
                continue
            if FOLLOWUP_DEFINITION.fullmatch(clause) and (merged or units):
                prior = merged or units[-1]
                path = chain.plan(prior)
                if (
                    path
                    and path.detail is None
                    and len(mentions(prior, catalogue)) == 1
                ):
                    if merged:
                        merged += "，" + clause
                    else:
                        units[-1] += "，" + clause
                    continue
            if merged and QUESTION_WORD.search(merged):
                if (
                    re.search(r"(?:是什么|是什么意思)$", merged)
                    and clause.endswith("呢")
                    and mentions(clause, catalogue)
                ):
                    clause = clause[:-1] + "是什么"
                if not QUESTION_WORD.search(clause):
                    merged += "，" + clause
                    continue
                if not mentions(clause, catalogue) and not REFERENCE.search(clause):
                    # A subjectless continuation such as “干啥用的” modifies
                    # the preceding question; it is not a new lookup.
                    merged += "，" + clause
                    continue
                emit(merged)
                merged = ""
            merged = (merged + "，" + clause).lstrip("，")
        if merged:
            emit(merged)
    return units or [text]


def pair_name(text, match, ident, catalogue):
    """Use the published name for a shared-head short form used in a later clause."""
    a, b, _ = match
    value = text[a:b]
    if value in {"普通", "常规", "静息", "动态"}:
        return catalogue.get(ident, {}).get("name", value)
    return value


def ordinal_positions(text):
    """Indices into an ordered, evidence-backed pair. Never guess a mixed pointer."""
    outer = surface(text)
    return {i for i, pattern in enumerate((FORMER, LATTER)) if pattern.search(outer)}


def context_for(text, previous, initial, catalogue):
    explicit = [ident for _, _, ident in mentions(text, catalogue)]
    positions = ordinal_positions(text)
    if positions:
        if len(previous) == 2 and len(positions) == 1:
            return explicit, previous[next(iter(positions))], False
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
