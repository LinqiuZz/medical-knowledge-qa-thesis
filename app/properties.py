"""Match an open property question against one published sentence at a time."""

import re
import unicodedata
from dataclasses import dataclass, field

from .compound import REFERENCE
from .question_syntax import SITE_KIND
from .terms import norm, strip_question_intro

# Interrogative syntax is independent of the subject and of the corpus.
_SLOT = re.compile(
    r"什么时候|什么样的|什么|哪些|哪儿|哪里|何处|怎样"
    r"|(?P<quantity>几[个种项条类次]|多少次)"
    r"|哪一侧|哪(?:[一几][个种项条类]|(?P<count>[两二三四234])?[种项个条类]?)"
)
_PROPERTY_SLOT = re.compile(_SLOT.pattern + r"|(?<!任)何种")
_COORD = re.compile(r"、|(?<!参)与|或|和|及|左右|乘")
_NEGATIVE = re.compile(r"不(?!同|适|足)|无法|并非|无需|未|禁止")
# A parenthetical note after the subject can name a term that itself contains
# a negative character (e.g. "甲（不良反应）"). Only an explicit denial in the
# note negates the relation; otherwise the note is an annotation, not a denial.
_NOTE_NEGATION = re.compile(
    r"不是|并非|而非|而不是|不属于|不为|不在|不含|不包括|不包含|没有|"
    r"未见|未发现|未包含|未包括|未出现|未提及|排除|除外|禁止"
)
# Normalize lexical variants on BOTH sides. Never fill in the requested value.
_EQUIVALENTS = (
    ("构成", "组成"),
    ("之后", "后"),
    ("之前", "前"),
    ("一般用", "常用"),
    ("通常使用", "常用"),
    ("分布在", "分布于"),
    ("存在于", "分布于"),
    ("乘以", "乘"),
    ("相乘", "乘"),
    ("乘积", "乘"),
    ("×", "乘"),
    ("等于", "是"),
    ("能够", "能"),
    ("可以", "能"),
    ("可", "能"),
)
_FILLERS = re.compile(r"通常|常见|一般|主要|,它们?|[的了,]")
_TYPES = (
    "类型",
    "种类",
    "内容",
    "结构",
    "指标",
    "设备",
    "仪器",
    "部位",
    "位置",
    "变化",
)
# Category nouns are constraints on the missing span, never evidence by themselves.
_CATEGORY = {"心腔": ("心室", "心房"), "血管": ("动脉", "静脉")}


def _quantity_value(value, classifier):
    # Check the value, not an unrelated digit elsewhere in the passage.
    for part in re.split("[或至到、]", value):
        number = part.removesuffix(classifier)
        if not number or not all(
            ch.isdecimal() or ch in "一二两三四五六七八九十百千万" for ch in number
        ):
            return False
    return True


def _normalize(text):
    for before, after in _EQUIVALENTS:
        text = text.replace(before, after)
    return _FILLERS.sub("", text)


def _modifier_key(text):
    """Compare a leading scope such as '在X中' and '在X里' equally."""
    value = _normalize(text)
    return value[:-1] if value.endswith(("中", "里", "内", "上")) else value


def _norm_with_spans(text):
    if not text:
        return "", []
    chars = []
    spans = []

    def emit(nfkc_chunk, start, end):
        for char in nfkc_chunk.casefold():
            if not char.isspace():
                chars.append(char)
                spans.append((start, end))

    chunk_start = 0
    chunk = text[0]
    chunk_nfkc = unicodedata.normalize("NFKC", chunk)
    for index in range(1, len(text)):
        raw = text[index]
        raw_nfkc = unicodedata.normalize("NFKC", raw)
        combined_nfkc = unicodedata.normalize("NFKC", chunk + raw)
        continues_cluster = (
            combined_nfkc != chunk_nfkc + raw_nfkc
            or unicodedata.combining(raw) != 0
            or (raw_nfkc and unicodedata.combining(raw_nfkc[0]) != 0)
            or 0x1160 <= ord(raw) <= 0x11FF
        )
        if continues_cluster:
            chunk += raw
            chunk_nfkc = combined_nfkc
        else:
            emit(chunk_nfkc, chunk_start, index)
            chunk_start = index
            chunk = raw
            chunk_nfkc = raw_nfkc
    emit(chunk_nfkc, chunk_start, len(text))
    compact = "".join(chars)
    if compact != norm(text):
        return norm(text), None
    return compact, spans


def _normalize_with_spans(text, spans):
    if spans is None:
        return _normalize(text), None
    cur_text = text
    cur_spans = list(spans)
    for before, after in _EQUIVALENTS:
        if before not in cur_text:
            continue
        next_chars = []
        next_spans = []
        pos = 0
        step = len(before)
        while True:
            idx = cur_text.find(before, pos)
            if idx < 0:
                next_chars.append(cur_text[pos:])
                next_spans.extend(cur_spans[pos:])
                break
            next_chars.append(cur_text[pos:idx])
            next_spans.extend(cur_spans[pos:idx])
            merged = (cur_spans[idx][0], cur_spans[idx + step - 1][1])
            next_chars.append(after)
            next_spans.extend([merged] * len(after))
            pos = idx + step
        cur_text = "".join(next_chars)
        cur_spans = next_spans
    out_chars = []
    out_spans = []
    pos = 0
    for match in _FILLERS.finditer(cur_text):
        out_chars.append(cur_text[pos : match.start()])
        out_spans.extend(cur_spans[pos : match.start()])
        pos = match.end()
    out_chars.append(cur_text[pos:])
    out_spans.extend(cur_spans[pos:])
    return "".join(out_chars), out_spans


def _strip_prefix(text, spans, prefix):
    if not text.startswith(prefix):
        return text, spans
    cut = len(prefix)
    return text[cut:], None if spans is None else spans[cut:]


def _consume(text, fragment):
    """Require ordered, contiguous word fragments, not scattered characters."""
    offset = 0
    while fragment:
        pos = text.find(fragment[:2], offset)
        if pos < 0:
            return None
        length = min(2, len(fragment))
        while length < len(fragment) and text.startswith(
            fragment[length], pos + length
        ):
            length += 1
        offset = pos + length
        fragment = fragment[length:]
    return offset


@dataclass(frozen=True)
class PropertyMatch:
    subject: str
    aliases: tuple[str, ...]
    setting: tuple[str, ...]
    left: str
    right: str
    count: int
    category: tuple[str, ...]
    setting_id: str | None
    catalogue: dict = field(repr=False, compare=False)
    modifier: str
    quantity: str
    qualifier: str
    right_span: tuple[int, int] | None = None

    def _answer_aliases(self, card):
        """A passage indexed under the answer must also link both entities."""
        primary = card["entities"][0]
        edges = [
            edge
            for edge in card.get("relations", ())
            if {edge["subject"], edge["object"]} == {self.subject, primary}
        ]
        # Do not reverse a directed predicate. Different surface forms
        # (including inverse descriptions) still need an exact textual binding.
        literal = [e for e in edges if norm(e["predicate"]) in self.left]
        if not edges or (
            literal and not any(e["subject"] == self.subject for e in literal)
        ):
            return ()
        return tuple(
            norm(alias)
            for alias in self.catalogue.get(primary, {}).get("aliases", ())
            if alias
        )

    def check(self, card):
        primary = card["entities"][0]
        if (
            card["kind"] not in {"definition", "context"}
            or self.subject not in card["entities"]
        ):
            return "subject"
        answers = ()
        if primary not in (self.subject, self.setting_id):
            answers = self._answer_aliases(card)
            if not answers:
                return "subject"
        reason = "sentence"
        sentences = re.split(r"[。;!?]", norm(card["summary"]))
        for i, sentence in enumerate(sentences):
            previous = sentences[i - 1] if i else ""
            if self.setting and not any(
                name in sentence or name in previous for name in self.setting
            ):
                continue
            mentions = [sentence.partition(a) for a in self.aliases if a in sentence]
            if mentions:
                before, _, tail = min(mentions, key=lambda m: (len(m[0]), -len(m[1])))
                # A literal modifier must bind the same mention. For an inverted
                # index entry require an explicit grammatical subject as well.
                modifier_matches = before == self.modifier or (
                    bool(self.modifier)
                    and _modifier_key(before) == _modifier_key(self.modifier)
                )
                if (self.modifier or answers) and not modifier_matches:
                    reason = "subject"
                    continue
                if self.qualifier:
                    # A topic statement and its follow-up may appear in
                    # opposite order. Require both in one sentence.
                    first, comma, second = tail.partition(",")
                    if before or not comma or "," in second or _NEGATIVE.search(tail):
                        reason = "constraint"
                        continue
                    if _normalize(first) == self.qualifier:
                        tail = second.removeprefix("它")
                    elif _normalize(second) == self.qualifier:
                        tail = first
                    else:
                        reason = "constraint"
                        continue
                    if not tail.startswith("是"):
                        reason = "subject"
                        continue
                if self.quantity and not (answers or self.modifier):
                    # A later clause may continue the same subject with a
                    # repeated predicate. Never search across a new subject.
                    first, *rest = tail.split(",")
                    tail = next(
                        (
                            part
                            for part in rest
                            if len(self.left) >= 3
                            and _normalize(part)
                            .removeprefix("是")
                            .startswith(self.left)
                            and self.left not in _normalize(first)
                            and not _NEGATIVE.search(first)
                        ),
                        first,
                    )
                elif answers or self.modifier:
                    tail = tail.partition(",")[0]
            elif (
                not (self.modifier or self.qualifier or self.quantity)
                and self.category
                and len(self.left) >= 4
                and primary == self.subject
                and any(a in previous for a in self.aliases)
                and any(
                    norm(term) in sentence
                    for term in card.get("terms", ())
                    if norm(term) not in self.aliases
                )
            ):
                # Only inherit the primary subject for a typed continuation
                # anchored by a second published term from this same passage.
                tail = sentence
            else:
                continue
            if _NEGATIVE.search(tail):
                # A preceding negative description can coexist with a positive
                # fact in the next clause. Require the entire requested predicate
                # and value to remain together in the latter.
                _, separator, clause = tail.rpartition(",")
                if not separator or len(self.left) < 4 or _NEGATIVE.search(clause):
                    reason = "negation"
                    continue
                tail = clause
            body = _normalize(tail)
            if answers and not (
                self.left and body.startswith(self.left) and body.endswith(self.right)
            ):
                reason = "constraint"
                continue
            start = _consume(body, self.left)
            end = _consume(body[::-1], self.right[::-1])
            if start is None or end is None or start + end >= len(body):
                reason = "constraint"
                continue
            gap = body[start : len(body) - end]
            if answers and not any(a == gap for a in answers):
                reason = "answer_binding"
                continue
            if self.quantity and not _quantity_value(gap, self.quantity):
                reason = "cardinality"
                continue
            if not any(ch.isalnum() for ch in gap):
                reason = "empty"
                continue
            # A conjunction in a later clause cannot establish the size of an
            # earlier list. Keep the original punctuation for this check.
            if self.category:
                # A shared noun can denote two explicitly coordinated sides.
                matches = sum(
                    gap.count(word) + gap.count("左右" + word) for word in self.category
                )
                if matches < max(1, self.count):
                    reason = "category"
                    continue
            elif self.count and not self._has_enumeration(tail):
                reason = "cardinality"
                continue
            return "supported"
        return reason

    def _has_enumeration(self, text):
        for clause in text.split(","):
            body = _normalize(clause)
            # The final predicate can be repeated with a more specific list.
            anchor = self.left[-2:]
            if anchor and anchor not in body:
                continue
            values = body.partition(anchor)[2] if anchor else body
            if len(self.right) >= 2 and self.right in values:
                values = values.rpartition(self.right)[0]
            if len(_COORD.findall(values)) + 1 >= self.count:
                return True
        return False

    def __call__(self, card):
        return self.check(card) == "supported"


@dataclass(frozen=True)
class DirectProperty:
    """A single requested relation, distinct from a question about its endpoint."""

    subject: str
    predicate: str
    target: str
    subject_names: tuple[str, ...]
    names: tuple[str, ...]

    def supports(self, card):
        if card["entities"][0] != self.subject or not any(
            (e["subject"], e["predicate"], e["object"])
            == (self.subject, self.predicate, self.target)
            for e in card["relations"]
        ):
            return False
        for sentence in re.split(r"[。;!?]", norm(card["summary"])):
            before, found, value = sentence.partition(norm(self.predicate))
            if not found:
                continue
            # The exact subject and object checks below consume full aliases.
            # A negative character within an alias is not a negated relation.
            # Keep checking any subsequent clause for an explicit denial.
            if _NEGATIVE.search(value.partition(",")[2]):
                continue
            head = before.removesuffix("的")
            if (
                head not in self.subject_names
                and head.endswith(")")
                and "(" in head
            ):
                head, _, note = head.rpartition("(")
                if _NOTE_NEGATION.search(note):
                    continue
            # Do not bind a different subject or pick up a value in a later clause.
            answer = value.removeprefix("为").removeprefix("是").lstrip(":")
            if head in self.subject_names and answer.partition(",")[0] in self.names:
                return True
        return False


def direct_property(question, subject, catalogue, evidence):
    """Match a complete interrogative frame against published outgoing labels.

    No extra clause, restriction, number or endpoint attribute may be dropped.
    """
    if subject not in getattr(evidence, "predicates", {}):
        return None
    text = norm(question).rstrip("?!。呢").removeprefix("请问")
    aliases = sorted(
        (norm(a) for a in catalogue[subject]["aliases"] if a), key=len, reverse=True
    )
    name = next((a for a in aliases if text.startswith(a)), None)
    if not name:
        return None
    tail = text[len(name) :].removeprefix("的")
    slot = _SLOT.search(tail)
    if not slot or slot["quantity"] or slot["count"] or _SLOT.search(tail, slot.end()):
        return None
    left = tail[: slot.start()].removesuffix("是").removesuffix("为")
    right = tail[slot.end() :]
    matches = []
    for label in evidence.predicates[subject]:
        predicate = norm(label)
        if len(predicate) < 3:
            continue
        for phrase in {predicate, predicate.removeprefix("直接")}:
            if left == phrase and (
                not right or (len(right) >= 2 and phrase.endswith(right))
            ):
                matches.append(label)
                break
    if len(matches) != 1:
        return None
    predicate = matches[0]
    targets = evidence.by_relation[(subject, predicate, False)]
    if len(targets) != 1:
        return None
    obj = next(iter(targets))
    if obj not in catalogue:
        return None
    return DirectProperty(
        subject,
        predicate,
        obj,
        tuple(aliases),
        tuple(norm(a) for a in catalogue[obj]["aliases"] if a),
    )


def property_filter(question, wanted, catalogue, *, context=()):
    """Build one subject + two literal constraints around the unknown value."""
    compact, spans = _norm_with_spans(question)
    stripped = strip_question_intro(compact)
    text_start = len(compact) - len(stripped) if compact.endswith(stripped) else 0
    text = stripped.rstrip("?!。呢")
    text_end = text_start + len(text)
    aliases = {
        ident: tuple(norm(a) for a in catalogue[ident]["aliases"] if a)
        for ident in set(context) | wanted
    }
    names = sorted(
        ((name, ident) for ident in wanted for name in aliases[ident]),
        # Prefer the syntactic subject, not a longer name inside its object.
        key=lambda pair: (text.find(pair[0]), -len(pair[0]), pair[1]),
    )
    for name, ident in names:
        prefix, found, tail = text.partition(name)
        if not found:
            continue
        tail_start = text_start + len(prefix) + len(name)
        setting = ()
        setting_id = None
        modifier = ""
        if prefix:
            settings = [
                (i, a)
                for i, a in aliases.items()
                if i != ident and prefix.endswith("的") and prefix[:-1] in a
            ]
            if len(settings) == 1:
                setting_id, setting = settings[0]
            elif (
                not settings
                and not any(
                    a in prefix for nameset in aliases.values() for a in nameset
                )
                and not prefix.endswith("的")
                and not REFERENCE.search(prefix)
                and not _NEGATIVE.search(prefix)
                and not _SLOT.search(prefix)
            ):
                # Preserve an unregistered leading modifier verbatim. Do not
                # discard it or reinterpret a different named subject.
                modifier = prefix
            else:
                continue
        qualifier = ""
        statement, comma, followup = tail.partition(",")
        if (
            comma
            and followup.startswith("它是")
            and not prefix
            and not _NEGATIVE.search(statement)
            and not _SLOT.search(statement)
            and len(_normalize(statement)) >= 4
        ):
            qualifier = _normalize(statement)
            tail = followup.removeprefix("它")
            tail_start += len(statement) + len(comma) + 1
        slot = _PROPERTY_SLOT.search(tail)
        if not slot:
            continue
        # Only skip the nested interrogative while looking for a second
        # request. Its literal text must still be present in the right side.
        site = SITE_KIND.match(tail, slot.start())
        if _PROPERTY_SLOT.search(tail, site.end() if site else slot.end()):
            continue
        left = _normalize(tail[: slot.start()]).lstrip("是能可").rstrip("能可")
        right_start = tail_start + slot.end()
        right, right_spans = _normalize_with_spans(
            tail[slot.end() :],
            None if spans is None else spans[right_start:text_end],
        )
        if slot["quantity"] and (not left or left.endswith(("这", "那"))):
            # Demonstratives such as “这几个字母” name something rather than
            # asking for a count. Bare quantities use the existing focus plan.
            continue
        category = ()
        for label, words in _CATEGORY.items():
            if right.startswith(label):
                category = words
                right, right_spans = _strip_prefix(right, right_spans, label)
                right, right_spans = _strip_prefix(right, right_spans, "之间")
                break
        if left.startswith("时") and len(left) > 4:
            left = left[1:]
        if not slot["quantity"]:
            if right in _TYPES:
                right = ""
                right_spans = [] if right_spans is not None else None
            else:
                right, right_spans = _strip_prefix(right, right_spans, "类型")
                right, right_spans = _strip_prefix(right, right_spans, "过程")
        number = slot["count"]
        count = {"两": 2, "二": 2, "三": 3, "四": 4}.get(
            number, int(number) if number and number.isascii() else 0
        )
        if count:
            right, right_spans = _strip_prefix(right, right_spans, "量")
        if len(left) + len(right) < 2 and not (count and right == "乘"):
            continue
        right_span = (
            (right_spans[0][0], right_spans[-1][1])
            if right and right_spans
            else None
        )
        return PropertyMatch(
            ident,
            aliases[ident],
            setting,
            left,
            right,
            count,
            category,
            setting_id,
            catalogue,
            modifier,
            (slot["quantity"] or "")[-1:],
            qualifier,
            right_span=right_span,
        )
    return None
