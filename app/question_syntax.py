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


# Direct instructions about what to ask, distinct from a negative predicate
# such as “甲不是乙吗”. Inputs have balanced groups masked by surface().
_DISMISS = re.compile(
    r"(?:我)?(?:暂时|暂且|先)?(?:不问|不是(?:要|想)?问|没问|不想(?:知道|了解|问)|"
    r"(?:别|不要|不必|无需|不用)(?:问|解释|说明|介绍|讲|谈|提|说|回答)|"
    r"不(?:讨论|解释|讲|谈|考虑)|别管|撇开|略过|排除)|先放下"
    r"|(?:我)?(?:想)?(?:问|说|了解|知道)的不是"
)
_RESUME = re.compile(
    r"(?:只|仅|单)(?:想|需要|要)?(?:问|看|解释|说|讲|介绍|了解|知道|比较|谈|翻译)|而是"
)
_TRAILING = re.compile(r"(?:先)?(?:不必|无需|不用|别|不要)(?:解释|介绍|回答|说明|讲|提|说)\s*$")


def exclusion_span(visible, start, end):
    """Return a dismissed interval within one outer clause, in input offsets."""
    clause = visible[start:end]
    prefix = clause.lstrip()
    if match := _DISMISS.match(prefix):
        reopen = _RESUME.search(prefix, match.end())
        if reopen and prefix[match.end():reopen.start()].strip():
            return start, end - len(prefix) + reopen.start()
        return start, end
    if _TRAILING.search(clause):
        return start, end
    # “除了甲，还问乙” is additive. Only an explicit exclusive request
    # in the next clause establishes a contrast here.
    if prefix.startswith(("除了", "除去")) and _RESUME.match(visible[end:].lstrip("，, ")):
        return start, end
    # A correction may follow the question across a comma. A contrast
    # within a factual question (“为什么是甲而不是乙”) is not a dismissal.
    if match := re.search(r"而不是|而非|不问|不要解释", clause):
        pos = start + match.start()
        left = re.split(r"[,，]", visible[:pos].rstrip("，, "))[-1].strip()
        lead = re.match(r"只问|请解释|我(?:想)?问的是", left)
        if match[0].startswith("而") and lead:
            # Keep both sides of a proposition inside “请解释为什么…” or
            # “请解释甲是乙而非丙的原因”, even after a request verb.
            if re.search(r"为什么|为何|怎么|如何|是否|能否|是(?!什么)", left[lead.end():]):
                return None
        if lead or left.endswith(("是什么", "什么意思", "的含义", "的定义")):
            return pos, end
    return None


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
