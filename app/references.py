"""Resolve a follow-up reference from prior cited relations, not model prose.

The resolver is deliberately local and conservative.  It uses entity kinds and
published relation edges; if more than one subject fits, the caller asks the
user to disambiguate instead of guessing.
"""

import re
from dataclasses import dataclass

from .terms import mentions

CHECK_PREDICATES = {
    "用于检查",
    "包含波形",
    "配合检查",
    "可出现于",
    "记录心律的检查",
    "记录电活动的检查",
}
WAVEFORM_PREDICATES = {"起点位于", "终点位于", "包含波形", "所属波群"}
CHECK_KIND = "检查"
WAVEFORM_KIND = "波形"
RHYTHM_KINDS = {"模型标签", "心律术语", "波形"}


@dataclass(frozen=True)
class Resolution:
    context: str | None
    sources: tuple[str, ...] = ()
    ambiguous: bool = False
    reason: str | None = None


def _kind(catalogue, ident):
    return catalogue.get(ident, {}).get("kind")


def _cards_for(previous, prior_cards, evidence, *, all_evidence=False):
    cards = [card for card in prior_cards if card]
    if all_evidence or not cards:
        cards = [
            card
            for card in evidence.values()
            if set(card["entities"]) & set(previous)
        ]
    return cards


def _relations(cards):
    for card in cards:
        for relation in card["relations"]:
            yield relation, card["id"]


def _check_parents(previous, cards, catalogue):
    found, sources = set(), set()
    for relation, pid in _relations(cards):
        subject, obj = relation["subject"], relation["object"]
        predicate = relation["predicate"]
        if relation is not None and predicate not in CHECK_PREDICATES:
            continue
        subject_kind = _kind(catalogue, subject)
        object_kind = _kind(catalogue, obj)
        if (
            subject in previous
            and subject_kind != CHECK_KIND
            and object_kind == CHECK_KIND
        ):
            found.add(obj)
            sources.add(pid)
        if (
            obj in previous
            and object_kind != CHECK_KIND
            and subject_kind == CHECK_KIND
        ):
            found.add(subject)
            sources.add(pid)
    return found, sources


def _waveform_object(previous, cards, catalogue, text, prior_question):
    if not previous:
        return set(), set()
    wanted = None
    context = text + " " + prior_question
    if re.search(r"起点|起始|开始|从哪", context):
        wanted = "起点位于"
    elif re.search(r"终点|结束|到哪", context):
        wanted = "终点位于"
    found, sources = set(), set()
    for relation, pid in _relations(cards):
        if relation["subject"] not in previous:
            continue
        if _kind(catalogue, relation["object"]) != WAVEFORM_KIND:
            continue
        if wanted and relation["predicate"] != wanted:
            continue
        found.add(relation["object"])
        sources.add(pid)
    return found, sources


def _prefer_previous(text, previous, catalogue):
    if not previous:
        return None
    if "佩戴" in text or "戴" in text:
        if "AMB" in previous:
            return "AMB"
    if "起搏" in text and "SA_NODE" in previous:
        return "SA_NODE"
    if len(previous) == 1:
        return previous[0]
    return None


def resolve(text, previous, prior_question, prior_cards, catalogue, evidence):
    previous = list(previous or [])
    cards = _cards_for(previous, prior_cards, evidence)
    all_cards = _cards_for(previous, prior_cards, evidence, all_evidence=True)
    if "所属的检查" in text:
        parents, sources = _check_parents(previous, cards, catalogue)
        if not parents:
            parents, sources = _check_parents(previous, all_cards, catalogue)
        if len(parents) == 1:
            return Resolution(parents.pop(), tuple(sorted(sources)))
        if parents:
            return Resolution(None, tuple(sorted(sources)), True, "multiple_check_parents")
        return Resolution(None, (), True, "no_check_parent")

    waveform = re.search(
        r"(?:这个|该|此|这种|这些|上述|那个)(?:波群|波形)", text
    )
    if waveform:
        if len(previous) == 1 and _kind(catalogue, previous[0]) == WAVEFORM_KIND:
            return Resolution(previous[0], (), False, "previous_waveform")
        found, sources = _waveform_object(
            previous, cards, catalogue, text, prior_question
        )
        if len(found) == 1:
            return Resolution(found.pop(), tuple(sorted(sources)))
        if found:
            return Resolution(None, tuple(sorted(sources)), True, "multiple_waveforms")
        return Resolution(None, (), False, "no_waveform_parent")

    if re.search(r"(?:这一|这个|该|这种|此)(?:心律|节律)", text):
        selected = _prefer_previous(text, previous, catalogue)
        if selected:
            return Resolution(selected, (), False, "previous_rhythm")
        if previous and any(_kind(catalogue, ident) in RHYTHM_KINDS for ident in previous):
            candidates = [
                ident for ident in previous if _kind(catalogue, ident) in RHYTHM_KINDS
            ]
            if len(candidates) == 1:
                return Resolution(candidates[0], (), False, "previous_rhythm")
        return Resolution(None, (), False, "no_rhythm_reference")

    if re.search(r"(?:这个|该|这项|这种|此)(?:检查|记录|监测)", text):
        candidates = [
            ident
            for ident in previous
            if _kind(catalogue, ident) in {CHECK_KIND, "记录"}
        ]
        if len(candidates) == 1:
            return Resolution(candidates[0], (), False, "previous_check")
        if len(candidates) > 1:
            return Resolution(None, (), True, "multiple_checks")
        return Resolution(None, (), False, "no_check_reference")

    if re.search(r"(?:这种|这个|该)(?:现象|干扰)", text):
        candidates = [
            ident for ident in previous if _kind(catalogue, ident) == "记录质量"
        ]
        if len(candidates) == 1:
            return Resolution(candidates[0], (), False, "previous_phenomenon")
        if len(candidates) > 1:
            return Resolution(None, (), True, "multiple_phenomena")
        return Resolution(None, (), False, "no_phenomenon_reference")

    if re.search(r"它|它们", text):
        selected = _prefer_previous(text, previous, catalogue)
        if selected:
            return Resolution(selected, (), False, "pronoun_single")
        if len(previous) > 1:
            return Resolution(None, (), True, "pronoun_ambiguous")
        return Resolution(None, (), False, "no_pronoun_reference")
    return Resolution(None, (), False, "no_reference")


def mention_count(text, catalogue):
    return len(mentions(text, catalogue))
