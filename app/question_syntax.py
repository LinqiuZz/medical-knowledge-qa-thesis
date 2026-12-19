"""Offset-preserving structure for question planning. Never rewrite user input."""

import re

FIRST_ORDINALS = {"前者", "前一个", "前一种", "前一项", "第一个", "第1个"}

PAIRS = dict(zip("（(【[《〈「『〔{｛“‘", "）)】]》〉」』〕}｝”’", strict=True))
CLOSERS = set(PAIRS.values())
SENTENCE_END = re.compile(r"[？?。!！；;\n]+")
COMMA = re.compile("[，,]")


def _pairs(text):
    stack = []
    pairs = {}
    for i, char in enumerate(text):
        if char in PAIRS:
            stack.append((i, PAIRS[char]))
        elif char in CLOSERS or char == '"':
            if stack and stack[-1][1] == char:
                start, _ = stack.pop()
                pairs[start] = i
            elif char == '"':
                stack.append((i, char))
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
                i = pairs[i] + 1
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
    if any(join in objects for join in ("与", "和", "、", "跟", "以及")):
        return True
    if objects.startswith(("两", "这两", "它们", "二者", "一下", "下")):
        return True
    if any(word in objects for word in ("是什么", "什么是", "指什么", "含义", "吗", "的")):
        return False
    return not objects or not verb.strip() or verb.endswith(("请", "再", "做", "来", "想"))
