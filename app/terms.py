"""Shared alias matching for question splitting, context and retrieval."""

import re
import unicodedata
from functools import lru_cache


def norm(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text).casefold())


@lru_cache(maxsize=4)
def _patterns(entries):
    """Cache only the alias dictionary, never questions or answers."""
    names = {}
    for ident, aliases in entries:
        for alias in aliases:
            if key := norm(alias):
                names.setdefault(key, set()).add(ident)
    patterns = []
    for name in sorted(names, key=len, reverse=True):
        pattern = r"\s*".join(map(re.escape, name))
        if name[0].isascii() and name[0].isalnum():
            pattern = r"(?<![a-z0-9])" + pattern
        if name[-1].isascii() and name[-1].isalnum():
            pattern += r"(?![a-z0-9])"
        patterns.append((re.compile(pattern), tuple(sorted(names[name]))))
    return patterns


def _spans(text, catalogue):
    # Compatibility characters may expand. Offsets must still slice the original.
    parts = [
        unicodedata.normalize("NFKC", c).casefold() for c in re.sub("[①-⑳]", " ", text)
    ]
    offsets = [i for i, part in enumerate(parts) for _ in part]
    question = "".join(parts)
    occupied = set()
    spans = []
    entries = tuple((i, tuple(entry["aliases"])) for i, entry in catalogue.items())
    for pattern, ids in _patterns(entries):
        for match in pattern.finditer(question):
            start, end = offsets[match.start()], offsets[match.end() - 1] + 1
            positions = range(start, end)
            if occupied.isdisjoint(positions):
                spans.append((start, end, ids))
                occupied.update(positions)
    return sorted(spans)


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
