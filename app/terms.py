"""Shared alias matching for question splitting, context and retrieval."""

import re
import unicodedata
from functools import cached_property

from . import db_trace

# Published spelling variants that are safe to normalize on the question side.
# These are terminology aliases, not question-specific mappings: the canonical
# spelling still has to exist in the current catalogue.
SPELLING_VARIANTS = {
    "霍尔特": "Holter",
    "心电途": "心电图",
    "心电伪叉": "心电伪差",
}


def norm(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text).casefold())


_QUESTION_INTRO = re.compile(
    r"^(?:"
    r"(?P<learning>我?想(?:请问|请教|咨询|确认|核查|知道|了解|看懂|弄懂|"
    r"问一问|问问|问)(?:一下|下)?)"
    r"|(?:麻烦(?:请问|问)?|请问)(?:一下|下)?"
    r")[,:]?"
)
SOURCE_NOUN_PATTERN = (
    r"字典|词典|说明书|文档|资料|手册|指南|标准|规范|"
    r"论文|报告|文章|教材|编码|数据集|数据库|知识库"
)
_SOURCE_NOUN = re.compile(SOURCE_NOUN_PATTERN)
_SCOPE_LOCATIVES = "中里内上"
_SCOPE_PREPOSITIONS = ("按照", "根据", "依据", "按", "据")


def leading_scope_source(text):
    """Return the source named by a whole leading scope clause, or ``None``.

    ``text`` must already be normalized. The accepted forms match the planner's
    explicit source restrictions: ``在…里/中/内/上``, ``按照/根据…`` and
    ``《…》``; a bare ``…字典里`` or ``…编码中`` is accepted only when the
    clause names a source kind, so ordinary locatives are not treated as scopes.
    """
    value = text.strip(" ,:")
    if not value:
        return None
    quoted = re.fullmatch(
        r"(?:在|按照|根据|依据|按|据)?《([^《》,。;?!]{1,80})》(?:[中里内上])?",
        value,
    )
    if quoted:
        return quoted[1]
    if value.startswith("在") and value[-1] in _SCOPE_LOCATIVES:
        return value[1:-1] or None
    for preposition in _SCOPE_PREPOSITIONS:
        if not value.startswith(preposition):
            continue
        source = value[len(preposition) :]
        if source and source[-1] in _SCOPE_LOCATIVES:
            source = source[:-1]
        if source and (_SOURCE_NOUN.search(source) or source.startswith("《")):
            return source.strip("《》") or None
        return None
    if value[-1] in _SCOPE_LOCATIVES and _SOURCE_NOUN.search(value[:-1]):
        return value[:-1]
    return None


def has_leading_locative(clause):
    """Recognize a standalone scope clause, even after a conversational lead-in."""
    text = _QUESTION_INTRO.sub("", norm(clause), count=1)
    return leading_scope_source(text) is not None


def strip_question_intro(text):
    """Remove a conversational lead-in from an already normalized question."""
    intro = _QUESTION_INTRO.match(text)
    if not intro:
        return text
    remainder = text[intro.end() :]
    first, comma, question = remainder.partition(",")
    if intro["learning"] and comma and not has_leading_locative(first):
        return question
    return remainder


EXCLUDED_CLAUSE = re.compile(
    r"^\s*(?:请问[，,]?\s*)?(?:(?:我)?没问|不是|并非|不问|不用说|不讲|不要问|不要解释|"
    r"不必解释|无需解释|先不讲|排除|别讲|别说|不谈|不讨论|不考虑|不用问)"
)


def active_text(question):
    """Drop explicitly excluded clauses before intent/attribute matching."""
    pieces = re.split(r"[，,；;]", question)
    kept = [piece for piece in pieces if not EXCLUDED_CLAUSE.match(piece)]
    if not kept or len(kept) == len(pieces):
        return question
    return "，".join(kept)


def _derived_aliases(entry):
    """Short names such as 动态检查 for a published 动态心电图 entity.

    Only check entities whose published name/aliases end in 心电图 are eligible.
    The head noun remains visible in the question, so this does not turn a bare
    modifier such as 动态 into an entity mention.
    """
    forms = [entry.get("name", ""), *entry.get("aliases", [])]
    result = []
    for form in forms:
        value = norm(form)
        if entry.get("kind") == "检查" and value.endswith("心电图"):
            prefix = value[: -len("心电图")]
            if prefix and re.fullmatch(r"[\u3400-\u9fff]{1,4}", prefix):
                result.append(prefix + "检查")
    return tuple(dict.fromkeys(result))


def _forms(entry):
    forms = list(entry.get("aliases", []))
    for variant, canonical in SPELLING_VARIANTS.items():
        if canonical in forms:
            forms.append(variant)
    forms.extend(_derived_aliases(entry))
    return tuple(dict.fromkeys(forms))


def _word(char):
    return char.isascii() and char.isalnum()


class AliasIndex:
    """Index spellings, never query strings or retrieval results."""

    def __init__(self, catalogue):
        db_trace.count("alias_index_builds")
        names = {}
        self.lengths = {}
        self.spellings = {
            a for entry in catalogue.values() for a in entry.get("aliases", ())
        }
        for ident, entry in catalogue.items():
            for alias in _forms(entry):
                if (
                    alias in SPELLING_VARIANTS
                    and alias in self.spellings
                    and alias not in entry.get("aliases", ())
                ):
                    continue
                if key := norm(alias):
                    names.setdefault(key, set()).add(ident)
                    self.lengths.setdefault(key[0], set()).add(len(key))
        self.lookup = {
            key: (order, tuple(sorted(ids)))
            for order, (key, ids) in enumerate(names.items())
        }
        self.prefixes = _prefix_map(catalogue)
        choices = "|".join(map(re.escape, sorted(self.prefixes, key=len, reverse=True)))
        self.coordination = (
            re.compile(
                rf"(?P<a>{choices})(?P<join>和|与|、|及|跟|比)(?P<b>{choices})心电图"
            )
            if len(self.prefixes) > 1
            else None
        )

    def hits(self, text):
        chars, offsets = [], []
        for index, raw in enumerate(text):
            if "①" <= raw <= "⑳":
                continue
            for char in unicodedata.normalize("NFKC", raw).casefold():
                if not char.isspace():
                    chars.append(char)
                    offsets.append(index)
        compact = "".join(chars)
        matches = []
        for pos, first in enumerate(compact):
            start = offsets[pos]
            for size in self.lengths.get(first, ()):
                end = pos + size
                if end > len(compact):
                    continue
                hit = self.lookup.get(compact[pos:end])
                if hit is None:
                    continue
                # Spaces are optional inside a name, but delimit ASCII words.
                if (
                    _word(first)
                    and pos
                    and offsets[pos - 1] + 1 >= start
                    and _word(compact[pos - 1])
                ):
                    continue
                stop = offsets[end - 1] + 1
                if (
                    end < len(compact)
                    and _word(compact[end - 1])
                    and offsets[end] <= stop
                    and _word(compact[end])
                ):
                    continue
                order, ids = hit
                matches.append((-size, order, start, stop, ids))
        # Preserve longest-first precedence and stable ties from publication.
        for _, _, start, stop, ids in sorted(matches):
            yield start, stop, ids


class PublishedCatalogue(dict):
    """One alias index per immutable store snapshot."""

    @cached_property
    def alias_index(self):
        return AliasIndex(self)


def alias_index(catalogue):
    # Ad-hoc dictionaries (editor previews, tests) can be mutable.
    return (
        catalogue.alias_index
        if isinstance(catalogue, PublishedCatalogue)
        else AliasIndex(catalogue)
    )


def _prefix_map(catalogue):
    prefixes = {}
    for ident, entry in catalogue.items():
        if entry.get("kind") != "检查":
            continue
        for form in [entry.get("name", ""), *entry.get("aliases", [])]:
            value = norm(form)
            if not value.endswith("心电图"):
                continue
            prefix = value[: -len("心电图")]
            if prefix and re.fullmatch(r"[\u3400-\u9fff]{1,4}", prefix):
                prefixes.setdefault(prefix, set()).add(ident)
    return {prefix: ids for prefix, ids in prefixes.items() if len(ids) == 1}


def _coordination(text, index):
    """Expand “普通和动态心电图” into two entity mentions without rewriting text."""
    if not index.coordination:
        return []
    prefixes = index.prefixes
    result = []
    for match in index.coordination.finditer(text):
        left, right = prefixes.get(match.group("a")), prefixes.get(match.group("b"))
        if not left or not right:
            continue
        result.append(
            (match.start("a"), match.end("a"), tuple(sorted(left)), None, None)
        )
        result.append(
            (
                match.start("b"),
                match.end("b"),
                tuple(sorted(right)),
                match.end("b"),
                match.end(),
            )
        )
    return result


def _spans(text, catalogue):
    index = alias_index(catalogue)
    occupied = set()
    spans = []
    # Shared-head coordination must run first so the long form (动态心电图) is
    # split into the two coordinated modifiers and the shared head is consumed.
    for start, end, ids, head_start, head_end in _coordination(text, index):
        if not occupied.isdisjoint(range(start, end)):
            continue
        spans.append((start, end, ids))
        occupied.update(range(start, end))
        # Consume the shared 心电图; otherwise it would become a third (ECG) mention.
        if head_start is not None and head_end is not None:
            occupied.update(range(head_start, head_end))
    for start, end, ids in index.hits(text):
        positions = range(start, end)
        if occupied.isdisjoint(positions):
            spans.append((start, end, ids))
            occupied.update(positions)
    return sorted(spans)


def spans(text, catalogue):
    """Expose raw mention spans for role analysis and diagnostics."""
    return _spans(text, catalogue)


def mentions(text, catalogue):
    return [(a, b, ids[0]) for a, b, ids in _spans(text, catalogue) if len(ids) == 1]


def resolve(text, entities, *, plan=None, evidence=None, active=None):
    spans = _spans(text, entities)
    if plan and plan.spans and spans and spans[0][1] <= plan.spans[0][0]:
        # A term entirely inside a relation phrase is not a second anchor.
        spans = [
            (a, b, ids)
            for a, b, ids in spans
            if not any(x <= a and b <= y for x, y in plan.spans)
        ]
        if len(spans) == 1 and len(spans[0][2]) > 1 and hasattr(evidence, "targets"):
            choices = spans[0][2]
            # Do not silently route a retired alias to a remaining namesake.
            if active is not None and all(key in active for key in choices):
                linked = [
                    key for key in choices if evidence.targets(key, plan.steps[0])
                ]
                if len(linked) == 1:
                    return linked, False
    if any(len(ids) != 1 for _, _, ids in spans):
        return [], True
    return list(dict.fromkeys(ids[0] for _, _, ids in spans)), False
