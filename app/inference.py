"""Conservative local fallbacks for implicit subjects.

The online path can ask JEV for semantic roles.  The offline benchmark must still
be reproducible without a model, so these helpers only use published entity
metadata, relation edges and evidence terms.  They return a unique answer anchor
or nothing; they never invent a fact or choose between equally supported terms.
"""

import re
from collections import Counter

from .terms import alias_index, mentions, norm

GENERIC_TERMS = {
    "名称", "名字", "含义", "定义", "标签", "检查", "波形", "用途",
    "意思", "为什么记", "记录时间点", "测量范围", "英文", "中文",
}
PHENOMENON = re.compile(
    r"(?P<phrase>[^，,。！？!?；;\n]{0,36}?(?:干扰|伪差|现象))"
    r"(?P<verb>是什么|是什么意思|指什么|指啥|叫什么|代表什么|表示什么)"
)


def _entities_in_phrase(phrase, catalogue):
    return {ident for _a, _b, ident in mentions(phrase, catalogue)}


def described_definitions(question, vocabulary, evidence):
    """Resolve a naming request from a positive published 'X 是 Y 的 Z' heading.

    The lookup proposes a primary subject. Its supporting passage must still
    survive the normal bounded retrieval and eligibility checks.
    """
    text = norm(question).removeprefix("请问").rstrip("?。!")
    match = re.fullmatch(
        r"什么是([\u3400-\u9fff]{3,18})|"
        r"([\u3400-\u9fff]{3,18}?)(?:是什么|是啥|是?指什么|叫(?:什么|啥)(?:名字?)?)", text
    )
    if not match:
        return {}
    phrase = match[1] or match[2]
    owner, _, phrase = phrase.rpartition("的")
    if len(phrase) < 3 or re.search(r"不|否|非|没|若|如果|假如|可能|据|哪些|或|及|和|与|的", owner + phrase):
        return {}
    found = {}
    for pid, card in evidence.items():
        if card["kind"] != "definition" or phrase not in card["summary"]:
            continue
        first = norm(card["summary"]).split("。", 1)[0]
        heading = re.fullmatch(r"([\u3400-\u9fff]{2,24})是([\u3400-\u9fff]{2,10})的" + phrase, first)
        if not heading or (owner and owner != heading[2]):
            continue
        if re.search(r"不|非|没|若|可能|仅|部分|并|或|和|与|的", heading[2]):
            continue
        if not any(len(t) >= 2 and phrase.endswith(t) for t in card["terms"]):
            continue
        subject = card["entities"][0]
        owners = alias_index(vocabulary).lookup.get(heading[1], (None, ()))[1]
        if subject in owners and len(owners) > 1:
            return None  # Another unambiguous heading cannot resolve this one.
        if owners == (subject,):
            found.setdefault(subject, []).append(pid)
    return found


def _bigrams(text):
    chars = "".join(
        ch
        for ch in norm(text)
        if ch.isalnum() or "\u3400" <= ch <= "\u9fff"
    )
    return {chars[index : index + 2] for index in range(len(chars) - 1)}


def _mask_entities(phrase, catalogue):
    spans = mentions(phrase, catalogue)
    chars = list(phrase)
    for start, end, _ident in spans:
        for index in range(start, end):
            if index < len(chars):
                chars[index] = " "
    return "".join(chars)


def paired_waves(chambers, exam, catalogue, evidence):
    """Find complete ordered pairs within one revision and one examination."""
    groups = {}
    for pid, card in evidence.items():
        wave = card["entities"][0]
        if card["kind"] != "definition" or catalogue.get(wave, {}).get("kind") != "波形":
            continue
        # Merely mentioning a chamber (e.g. in a repolarization detail)
        # cannot establish a correspondence for generic electrical activity.
        clause = re.search(r"(?:^|[,。])反映(心房|心室)的?电活动[。]?$",
                           norm(card["summary"]))
        if not clause:
            continue
        for edge in card["relations"]:
            parent = edge["subject"]
            if (edge["predicate"] == "包含波形" and edge["object"] == wave
                    and catalogue.get(parent, {}).get("kind") == "检查"
                    and (not exam or exam == parent)):
                group = groups.setdefault((card["revision"], parent), {})
                group.setdefault(clause[1], []).append((wave, pid))
    pairs = {}
    for group in groups.values():
        for first, a in group.get(chambers[0], []):
            for second, b in group.get(chambers[1], []):
                if first != second:
                    pairs.setdefault((first, second), []).append((a, b))
    return pairs


def wave_targets(question, context, catalogue, evidence, required):
    """Resolve “哪个波群反映心室” / “所属检查里哪两种波形” conservatively."""
    atrial = "心房" in question
    ventricular = "心室" in question
    if not atrial and not ventricular:
        return ()
    linked = set()
    if context and catalogue.get(context, {}).get("kind") == "检查":
        for card in evidence.values():
            for relation in card["relations"]:
                if (
                    relation["subject"] == context
                    and relation["predicate"] == "包含波形"
                    and catalogue.get(relation["object"], {}).get("kind") == "波形"
                ):
                    linked.add(relation["object"])
    candidates = {
        ident
        for ident, entry in catalogue.items()
        if entry.get("kind") == "波形" and (not linked or ident in linked)
    }
    definitions = {}
    for card in evidence.values():
        primary = card["entities"][0]
        if primary in candidates:
            definitions.setdefault(primary, []).append(card)

    def supported(ident):
        cards = definitions.get(ident, [])
        if not cards:
            return False
        text = " ".join(card["summary"] for card in cards)
        if required and not re.search(required, text):
            return False
        if atrial and not ventricular:
            return "心房" in text
        if ventricular and not atrial:
            return "心室" in text
        return ("心房" in text) or ("心室" in text)

    found = tuple(sorted(ident for ident in candidates if supported(ident)))
    both = atrial and ventricular
    wants_two = both or bool(re.search(r"哪[两二2]种|分别|各", question))
    if (
        len(found) > 1
        and not wants_two
        and re.search(r"波群", question)
        and not re.search(r"哪[两二2]种|哪些", question)
    ):
        # “哪个波群” conventionally names the QRS complex; T/U waves are
        # described as 波 rather than 波群 and would otherwise make every
        # ventricular-activity question look ambiguous.
        complexes = tuple(
            ident for ident in found if "波群" in catalogue[ident]["name"]
        )
        if complexes:
            found = complexes
    if len(found) == 1 and not wants_two:
        return found
    if len(found) == 2 and wants_two:
        return found
    return ()


def procedure_target(question, catalogue, evidence, required):
    if not re.search(r"哪(?:项|种|个)?检查|什么检查|哪个检查", question):
        return ()
    candidates = [
        card
        for card in evidence.values()
        if card["kind"] == "procedure"
        and re.search(required or r"", card["summary"])
        and re.search(
            r"哪(?:项|种|个)?检查|什么检查|哪个检查", card["summary"] + question
        )
    ]
    # Prefer the procedure passage whose own published terms overlap the ask.
    scored = []
    for card in candidates:
        matched = {
            term
            for term in card["terms"]
            if len(norm(term)) >= 2 and norm(term) not in GENERIC_TERMS
            and norm(term) in norm(question)
        }
        term_score = sum(len(norm(term)) for term in matched)
        overlap = len(
            _bigrams(question)
            & _bigrams(card["summary"] + " " + " ".join(card["terms"]))
        )
        score = term_score * 10 + overlap
        if score:
            scored.append((score, card))
    if not scored:
        return ()
    best = max(score for score, _ in scored)
    winners = [card for score, card in scored if score == best]
    if len(winners) != 1:
        return ()
    if best < 3:
        return ()
    primary = winners[0]["entities"][0]
    if catalogue.get(primary, {}).get("kind") == "检查":
        return (primary,)
    return ()


def phenomenon_target(question, catalogue, evidence):
    """Resolve a definition whose subject is described by published terms.

    Example: “这种检查中运动引起的干扰叫什么” -> the 记录质量 entity whose
    published terms contain 干扰 and whose summary mentions 运动.
    """
    match = PHENOMENON.search(question)
    if not match:
        return ()
    phrase = match.group("phrase")
    masked = norm(_mask_entities(phrase, catalogue))
    if len(masked) < 2:
        return ()
    scored = []
    for card in evidence.values():
        matched = {
            term
            for term in card["terms"]
            if len(norm(term)) >= 2
            and norm(term) not in GENERIC_TERMS
            and norm(term) in masked
        }
        if matched:
            scored.append((sum(len(norm(term)) for term in matched), card))
    if not scored:
        return ()
    best = max(score for score, _ in scored)
    winners = [
        card
        for score, card in scored
        if score == best and card["entities"][0] not in _entities_in_phrase(phrase, catalogue)
    ]
    if len(winners) != 1:
        return ()
    return (winners[0]["entities"][0],)
