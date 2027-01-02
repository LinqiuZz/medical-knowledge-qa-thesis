"""Offset-preserving structure for question planning. Never rewrite user input."""

import re

FIRST_ORDINALS = {"前者", "前一个", "前一种", "前一项", "第一个", "第1个"}

PAIRS = dict(zip("（(【[《〈「『〔{｛“‘", "）)】]》〉」』〕}｝”’", strict=True))
CLOSERS = set(PAIRS.values())
QUOTE_OPENERS = set("“‘「『\"'")
SENTENCE_END = re.compile(r"[？?。!！；;\n]+")
COMMA = re.compile("[，,]")
_ASK = re.compile(
    r"什么|啥|为何|为什么|哪|多久|多长|多少|几(?:项|种|个|次|秒|天|小时)|"
    r"何时|吗|如何|怎么|含义|意思|请解释|请说明"
)
_CONTINUES = "的这那该其此它他她是即也又而并或及和与跟同"


def _pairs(text):
    stack = []
    pairs = {}
    for i, char in enumerate(text):
        if char in {'"', "'"}:
            if stack and stack[-1][1] == char:
                start, _ = stack.pop()
                pairs[start] = i
            else:
                stack.append((i, char))
        elif char in PAIRS:
            stack.append((i, PAIRS[char]))
        elif char in CLOSERS:
            if stack and stack[-1][1] == char:
                start, _ = stack.pop()
                pairs[start] = i
    return pairs


def groups(text):
    """Outermost balanced intervals, in source order."""
    pairs = _pairs(text)
    i = 0
    while i < len(text):
        if i in pairs:
            yield i, pairs[i] + 1
            i = pairs[i] + 1
        else:
            i += 1


def surface(text):
    """Separators can match only outside balanced groups. Keep every offset."""
    chars = list(text)
    for start, end in groups(text):
        chars[start:end] = ["\0"] * (end - start)
    return "".join(chars)


def without_quotes(text):
    """Mask all quoted content (including nested quotes) while keeping offsets."""
    chars = list(text)
    for start, end in _pairs(text).items():
        if text[start] in QUOTE_OPENERS:
            chars[start : end + 1] = ["\0"] * (end - start + 1)
    return "".join(chars)


_GROUP_FILLERS = re.compile(r"(?:以及|[\s,，、和与及跟同或/？?。!！])+")


def background_groups(text, mention_spans=()):
    """Yield balanced groups whose mention is an aside rather than the subject."""
    spans = tuple(mention_spans)
    group_spans = tuple(groups(text))
    has_top_level_mention = any(
        not any(a <= start and end <= b for a, b in group_spans)
        for start, end in spans
    )
    for a, b in group_spans:
        inside = [(start, end) for start, end in spans if a <= start and end <= b]
        if not inside:
            continue
        residue = list(text[a + 1 : b - 1])
        for start, end in inside:
            residue[start - a - 1 : end - a - 1] = ["\0"] * (end - start)
        leftover = _GROUP_FILLERS.sub("", "".join(residue)).replace("\0", "")
        if not leftover:
            continue  # A quoted term or coordinated list remains a subject.
        if not has_top_level_mention and _ASK.search(text[a:b]):
            continue  # An explained/repeated question is the subject itself.
        yield a, b


def sentence_spans(text, *, skip_aside=None):
    """Unwrap standalone groups, but preserve groups embedded in a question."""
    pairs = _pairs(text)
    pending = [(0, len(text))]
    while pending:
        a, b = pending.pop()
        while a < b:
            if text[a].isspace() or text[a] in "，,、":
                a += 1
            elif text[b - 1].isspace() or text[b - 1] in "，,、":
                b -= 1
            elif pairs.get(a) == b - 1:
                if skip_aside and skip_aside(text[a:b]):
                    a = b
                    break
                a, b = a + 1, b - 1
            else:
                break
        if a >= b:
            continue
        # Work on the original coordinates, skipping whole groups in one step.
        start = i = a
        parts = []
        while i < b:
            if i in pairs:
                close = pairs[i] + 1
                inner = text[i + 1 : close - 1].rstrip()
                rest = text[close:b].lstrip()
                # A quoted question can be followed directly by the next
                # question. Split at the closing quote only when the quote
                # itself ends a sentence and the remainder starts a new ask.
                if (
                    rest
                    and inner
                    and inner[-1] in "？?。!！；;"
                    and rest[0] not in "，,、。！？!?；;\n"
                    and rest[0] not in _CONTINUES
                    and (_ASK.search(rest) or SENTENCE_END.search(rest))
                ):
                    if start < close:
                        parts.append((start, close))
                    start = i = close
                else:
                    i = close
            elif end := SENTENCE_END.match(text, i, b):
                if start < i:
                    parts.append((start, i))
                start = i = end.end()
            else:
                i += 1
        if start == a:
            if any(char.isalnum() for char in text[a:b]):
                yield a, b
        else:
            if start < b:
                parts.append((start, b))
            pending.extend(reversed(parts))


def clauses(text, separator=COMMA):
    """Yield original clause bounds even when a group contains a comma."""
    start = 0
    for match in separator.finditer(surface(text)):
        if start < match.start():
            yield start, match.start()
        start = match.end()
    if start < len(text):
        yield start, len(text)


_EXPLICIT = re.compile(r"区别|异同|差别|差异|对比|相比|哪一?个.{0,12}更")
_ATTRIBUTIVE = re.compile(r"不同的?(?:类型|种类|情况)")
_DEGREE = re.compile(
    r"^(?:高|低|大|小|多|少|长|短|快|慢|早|晚|强|弱|好|坏|轻|重|难|易|"
    r"远|近|新|旧|深|浅|厚|薄|宽|窄|粗|细|冷|热|干|湿|优|差|明显|常见|少见|"
    r"适合|适用|容易|简单|复杂|重要|危险|严重|稳定|频繁|罕见|普遍|典型|特殊|"
    r"清楚|准确|敏感|特异|安全|有效|方便|经济|突出|显著|难以)"
    r"(?=$|[\s，,。！？!?；;、]|的|吗|呢|是|和|与|及|以及|或|跟)"
)


def is_comparison(text, targets=()):
    """A comparison needs a contrast cue or objects for the ambiguous verb 比较."""
    outer = surface(text)
    if any(c.isalnum() for c in outer):
        text = outer
    if _EXPLICIT.search(text):
        return True
    # “不同类型” modifies a noun. “有什么不同” asks for a contrast,
    # including follow-ups without two names in the current turn.
    rest = _ATTRIBUTIVE.sub("", text)
    if "不同" in rest and (
        len(set(targets)) >= 2
        or rest.rstrip("？?。!！呢吗呀啊 ").endswith("不同")
        or any(word in rest for word in ("有何不同", "有什么不同", "哪里不同", "哪些不同"))
    ):
        return True
    verb, marker, objects = text.partition("比较")
    if not marker:
        return False
    objects = objects.lstrip()
    # Accept coordinated objects and unresolved requests (“请比较两种检查”).
    # A degree modifier in a definition is not an instruction to compare.
    if objects.startswith(("适合", "适用", "容易", "常见", "明显", "难以", "少见")):
        return False
    if _DEGREE.match(objects):
        return False
    if any(join in objects for join in ("与", "和", "、", "跟", "以及")):
        return True
    if objects.startswith(("两", "这两", "它们", "二者", "一下", "下")):
        return True
    if any(word in objects for word in ("是什么", "什么是", "指什么", "含义", "吗", "的")):
        return False
    # The verb 比较 after coordinated objects: “P波和T波比较，哪个高？”
    if any(join in verb for join in ("与", "和", "、", "跟", "以及")):
        return True
    return not objects or not verb.strip() or verb.endswith(("请", "再", "做", "来", "想"))


def listed_scope(text, spans):
    """Return the clause index and kind of a list framing a separate request.

    Match the *whole* list and request so a condition, source restriction or
    unresolved subject cannot be discarded just because it contains a cue.
    """
    if not spans:
        return None
    bounds = list(clauses(text))
    if len(bounds) != 2:
        return None
    for index, (start, end) in enumerate(bounds):
        left, right = bounds[1 - index]
        focus = [(a, b, ident) for a, b, ident in spans if left <= a and b <= right]
        if len(focus) != 1:
            continue
        (a, b, target), = focus
        intro = text[left:a].strip()
        tail = text[b:right].strip().rstrip("？?。！!")
        request = re.fullmatch(r"(?:我?想(?:了解|知道|问)|请(?:问|解释|说明|介绍))", intro)
        if intro and not request:
            continue
        if (tail or not request) and not re.fullmatch(
            r"(?:是什么(?:意思)?|指什么|代表什么|的?(?:含义|定义|名称|测量范围)(?:是什么)?)呢?",
            tail,
        ):
            continue

        # Conditional language still binds when a name is missing or retired.
        # Never infer an ID for that name or drop the clause as background.
        setup = text[start:end].strip().rstrip("。！!")
        joint = re.fullmatch(
            r"(?P<lead>如果|假如|当|若|一旦|在)?(?P<names>.+?)"
            r"(?:都|均|同时|一起)出现(?:了)?(?P<end>的时候|时|的情况下)?",
            setup,
        )
        if (
            joint
            and (joint["end"] or joint["lead"] not in (None, "在"))
            and re.search(r".[和与跟及、].", joint["names"])
        ):
            return index, "condition"

        # Background may be dropped only when every item is recognized.
        items = [(x, y, ident) for x, y, ident in spans if start <= x and y <= end]
        if len(items) < 2 or target not in {item[2] for item in items}:
            continue
        if text[start:items[0][0]].strip():
            continue
        between = [text[x[1]:y[0]].strip() for x, y in zip(items, items[1:])]
        if not all(join in {"和", "与", "跟", "及", "以及", "、"} for join in between):
            continue
        suffix = text[items[-1][1]:end].strip().rstrip("。！!")
        if re.fullmatch(r"(?:都|均|同时|一起)(?:(?:出现|提到|提及)(?:过|了)?|提过)", suffix):
            return index, "background"
    return None
