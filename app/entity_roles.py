"""Constrained question plans. All entity candidates come from the current catalogue."""

import itertools
import re
import unicodedata

from . import subquestion_result
from .compound import DISTRIBUTE, QUESTION_WORD, REFERENCE, mentions
from .decision import detect_intent
from .focus import focus
from .question_syntax import (
    background_groups,
    clauses as clause_spans,
    groups,
    is_comparison,
    listed_scope,
    surface,
)
from .terms import SPELLING_VARIANTS, alias_index, has_leading_locative

NEGATIVE = re.compile(
    r"排除|(?:先|暂时)?不(?:是问|要|用|需要|想|考虑|谈|问|讲|说|讨论|解释|看)|别(?:说|讲|问|提)|无需|撇开|没问"
)
LIMIT = re.compile(
    r"(?:仅|只|单)(?:想|需要|要)?(?:请|问|看|说|解释|介绍|了解|讲|比较|谈|翻译)"
)
POINTER = re.compile(r"前者|后者|前一个|后一个|前一项|后一项|前一种|后一种")
DEICTIC = re.compile(
    r"那个|这个(?:缩写|波群)|该波群|起点所在波群|起始波群|这一心律|该心律|这种现象|这种检查|对应的(?:动态)?检查|所属的检查|动态检查"
)
REF = re.compile(f"(?:{REFERENCE.pattern})|(?:{DEICTIC.pattern})|(?:{POINTER.pattern})")
TERM_SUFFIX = re.compile(r"这(?:个|一)(?:缩写|术语)\s*[。？！?!]*$")


def ambiguous_pair_reference(text, plan):
    """Offline guard for a singular possessive following two active subjects."""
    mentions = plan.get("mentions", ())
    if (len(mentions) != 2 or plan.get("reference") or plan.get("antecedent") is not None
            or plan.get("ambiguous") or POINTER.search(text)
            or any(m["role"] not in {"target", "comparison"} for m in mentions)):
        return False
    subjects = [m["entity_id"] for m in mentions]
    if subjects != plan.get("targets") or subjects[0] == subjects[1]:
        return False
    a, b = mentions
    if not 0 <= a["start"] < a["end"] < b["start"] < b["end"] <= len(text):
        return False
    join = text[a["end"]:b["start"]].strip()
    tail = text[b["end"]:].lstrip()
    return bool(re.fullmatch(r"和|与|跟|、|或|以及", join) and re.match(
        r"(?:相比|比较|对比|这两个(?:概念|术语|表型))?(?:时|中|之间)?[，,：:]\s*它的", tail
    ))


def excluded_entities(plan):
    """Only an explicit positive mention can override an exclusion, never history."""
    mentions = plan.get("mentions", [])
    return {m["entity_id"] for m in mentions if m["role"] == "excluded"} - {
        m["entity_id"] for m in mentions if m["role"] in {"target", "comparison"}
    }


def normalize(text, catalogue):
    text = unicodedata.normalize("NFKC", re.sub("[①-⑳]", " ", text))
    index = alias_index(catalogue)
    aliases = index.spellings
    for source, target in SPELLING_VARIANTS.items():
        if target in aliases and source not in aliases:
            text = text.replace(source, target)
    # Canonicalize informal question endings once, before splitting and
    # intent detection. Preserve the original input for safety screening.
    for colloquial, canonical in (
        ("是咋回事", "是什么意思"),
        ("是查啥的", "是看啥的"),
    ):
        text = text.replace(colloquial, canonical)
    # Recover the shared noun before resolving ordered comparison references.
    if index.coordination:
        text = index.coordination.sub(r"\g<a>心电图\g<join>\g<b>心电图", text)
    return text


def _question_scope(text, spans):
    """Keep a unique standalone ask, preserving the coordinates of every mention."""
    if (
        not spans
        or is_comparison(text, [ident for _, _, ident in spans])
        or DISTRIBUTE.search(text)
        or POINTER.search(surface(text))
    ):
        return None
    clauses = list(clause_spans(text))
    if len(clauses) != 2:
        return None
    asks = [(a, b) for a, b in clauses if QUESTION_WORD.search(text[a:b])]
    if len(asks) != 1:
        return None
    ask = asks[0]
    other = clauses[1] if ask == clauses[0] else clauses[0]
    local = [(a, b) for a, b, _ in spans if ask[0] <= a and b <= ask[1]]
    if len(local) != 1 or text[ask[0] : local[0][0]].strip():
        return None
    if not QUESTION_WORD.search(text[local[0][1] : ask[1]]):
        return None
    # Never discard a conditional, a second request, a correction or a bare
    # coordinated subject. Treat unknown qualifiers as constraints.
    sibling = text[other[0]:other[1]].strip()
    if has_leading_locative(sibling):
        return None
    if any(
        c in sibling
        for c in (
            "如果",
            "假如",
            "若",
            "当",
            "伴有",
            "合并",
            "条件",
            "情况下",
            "期间",
            "之后",
            "之前",
            "患者",
            "因为",
            "导致",
            "而是",
            "请",
            "分别",
        )
    ):
        return None
    has_topic = any(other[0] <= a and b <= other[1] for a, b, _ in spans)
    negated = NEGATIVE.search(sibling) or sibling.startswith(
        ("除去", "除了", "撇开", "抛开", "略过", "先放下")
    )
    discourse = any(
        w in sibling
        for w in (
            "提到",
            "看到",
            "说到",
            "知道",
            "了解",
            "背景",
            "资料",
            "文章",
            "教材",
            "学过",
            "一旁",
            "顺带",
            "已有",
            "刚才",
            "讨论",
            "谈到",
            "说起",
            "提及",
            "提过",
        )
    )
    if not (negated or discourse) or (
        not negated and sibling.startswith(("想了解", "想知道", "还想", "需要", "再问"))
    ):
        return None
    if not has_topic and not discourse:
        return None
    return ask, other if negated else None


def scope(text, catalogue):
    spans = mentions(text, catalogue)
    cut = 0
    excluded = []
    stop = len(text)
    outer = surface(text)
    group_spans = list(groups(text))
    # A quoted or parenthetical background example can mention another
    # catalogue entity without making it a target. Only a direct note whose
    # own text starts with an explicit negation is an exclusion; a negation
    # inside a quotation is quoted content, not the user's instruction.
    quote_openers = "“‘「『\"'"
    wrapper_left = len(text) - len(text.lstrip())
    wrapper_right = len(text.rstrip())
    exclusion_groups = [
        (a, b)
        for a, b in group_spans
        if text[a] not in quote_openers
        and not (a == wrapper_left and b == wrapper_right)
        and NEGATIVE.match(text[a + 1:b - 1].lstrip())
    ]
    background_spans = [
        (a, b)
        for a, b in background_groups(
            text, [(start, end) for start, end, _ in spans]
        )
        if (a, b) not in exclusion_groups
    ]
    excluded.extend(exclusion_groups)
    for start, end in clause_spans(text):
        value = outer[start:end]
        if NEGATIVE.search(value):
            excluded.append((start, end))
            if any(a >= cut and b <= start for a, b, _ in spans):
                stop = start
            else:
                cut = end
        elif re.search(r"都懂|我懂|已(?:经)?明白|我了解了|都提到时|同时出现", value):
            cut = end
    limit = list(LIMIT.finditer(outer))
    if limit and cut <= limit[-1].start() < stop:
        cut = limit[-1].start()
    if len(spans) > 1 and not cut and not excluded:
        # Locative framing introduces the topic, not a second definition request.
        for (_, end, _), (start, _, _) in itertools.pairwise(spans):
            if re.search(
                r"时(?:说|提|遇|看到)|里(?:提|说)|中(?:提到|说)|旁边|描述里|报告里",
                text[end:start],
            ):
                cut = start
    condition = None
    listing = listed_scope(text, spans)
    if listing is not None:
        index, kind = listing
        bounds = list(clause_spans(text))
        cut, stop = bounds[1 - index]
        if kind == "condition":
            a, b = bounds[index]
            condition = text[a:b].strip()
    elif scoped := _question_scope(text, spans):
        (cut, stop), rejected = scoped
        if rejected:
            excluded.append(rejected)
    query = text[cut:stop].strip("，, ")
    # In “X 不是 …，而是 …？” the rejected alternative is neither a
    # separate question nor the subject of the positive clause.
    correction = re.fullmatch(r"(.+?)不是([^,，]+)[,，]而是(.+)", text)
    if (
        correction
        and QUESTION_WORD.search(correction[3])
        and any(a == 0 and b == correction.end(1) for a, b, _ in spans)
    ):
        excluded.append(correction.span(2))
        query = correction[1] + correction[3]
    roles = []
    active_ids = [
        ident for a, b, ident in spans
        if cut <= a and b <= stop and not any(x <= a < y for x, y in excluded)
    ]
    intent = detect_intent(query, active_ids)
    dimension, required = focus(query)
    if intent not in {"related", "comparison"} and dimension:
        intent = dimension
    for a, b, ident in spans:
        role = "comparison" if intent == "comparison" else "target"
        if a < cut or a >= stop or any(x <= a < y for x, y in excluded):
            role = "excluded" if any(x <= a < y for x, y in excluded) else "context"
        roles.append({"start": a, "end": b, "entity_id": ident, "role": role})
    pointer = POINTER.search(outer)
    if pointer and len(spans) == 2:
        idx = 0 if pointer[0].startswith("前") else 1
        for j, role in enumerate(roles):
            if role["role"] != "excluded":
                role["role"] = "target" if j == idx else "context"
    # Background entities inside balanced groups keep their offsets but
    # cannot become targets; explicit exclusion notes still win.
    for role in roles:
        if role["role"] in {"target", "comparison"} and any(
            a <= role["start"] and role["end"] <= b
            for a, b in background_spans
        ):
            role["role"] = "context"
    targets = list(
        dict.fromkeys(
            m["entity_id"] for m in roles if m["role"] in {"target", "comparison"}
        )
    )
    if (
        intent == "definition"
        and len(targets) > 1
        and re.search("干扰|伪差|电极接触", query)
    ):
        focus_ids = [i for i in targets if catalogue[i]["kind"] == "记录质量"]
        if len(focus_ids) == 1:
            targets = focus_ids
            for m in roles:
                if m["entity_id"] not in targets and m["role"] == "target":
                    m["role"] = "context"
    near = []
    if not spans and intent == "definition":
        # One substitution is a prompt for confirmation, never an automatic correction.
        word = re.sub(r"^(?:请问|请解释|请介绍|什么是)", "", query)
        word = re.split("是啥|是什么|指什么|的含义|的意思|什么意思|怎么理解", word)[
            0
        ].strip()
        if 3 <= len(word) <= 10:
            near = [
                i
                for i, c in catalogue.items()
                if any(
                    len(a) == len(word)
                    and sum(x != y for x, y in zip(a.casefold(), word.casefold())) == 1
                    for a in c["aliases"]
                )
            ]
    term_suffix = bool(TERM_SUFFIX.search(query))
    return {
        "query": text if condition else query,
        **({"cooccurrence_condition": condition} if condition else {}),
        "named_term": term_suffix and len(targets) == 1,
        "mentions": roles,
        "targets": targets,
        "intent": intent,
        "dimension": dimension,
        "required": required,
        "candidates": near,
        "ambiguous": bool(near)
        or not query
        or bool(re.search(r"这两个.{0,6}那个|哪个是那个", query))
        or (term_suffix and len(targets) != 1),
    }


def _resolve_waveform(plan, catalogue, evidence):
    """Use the chamber as a constraint on a cited examination's waveform."""
    ref = plan["reference"]
    if (
        plan.get("_e2") or plan.get("planner", {}).get("provider") == "jev"
        or plan["intent"] != "definition" or len(plan["targets"]) != 1
        or catalogue.get(ref, {}).get("kind") != "检查"
    ):
        return
    chamber = plan["targets"][0]
    if catalogue.get(chamber, {}).get("kind") != "心脏结构":
        return
    text = plan["query"]
    match = re.search(r"哪一?(?:个|种|段)?波(群|形)?(?:反映|对应|代表)的?", text)
    if not match or re.search(r"不|非|否|排除|除了|而是|分别|还是|或者", text):
        return
    mentions = [m for m in plan["mentions"] if m["entity_id"] == chamber]
    if len(mentions) != 1 or mentions[0]["role"] != "target":
        return
    mention = mentions[0]
    if mention["start"] != match.end() or not re.fullmatch(
        r"(?:的)?(?:电?活动)?[呢吗？?。]*", text[mention["end"]:]
    ):
        return
    excluded = excluded_entities(plan)
    matches = set()
    for card in evidence.values():
        wave = card["entities"][0]
        entry = catalogue.get(wave, {})
        if card["kind"] != "definition" or entry.get("kind") != "波形" or wave in excluded:
            continue
        if match[1] == "群" and "波群" not in entry["name"]:
            continue
        edges = {(r["subject"], r["predicate"], r["object"]) for r in card["relations"]}
        if (ref, "包含波形", wave) in edges and (wave, "反映电活动的部位", chamber) in edges:
            matches.add(wave)
    if not matches:
        plan["missing_context"] = True
    elif len(matches) > 1:
        plan["ambiguous"] = True
    else:
        plan["mentions"] = [
            dict(m, role="context") if m is mention else m for m in plan["mentions"]
        ]
        plan.update(targets=sorted(matches), linked=True, target_reason="waveform_relation")


def _current_sources(part, evidence):
    """Validate the selected antecedent, including an older focus after comparison."""
    sources = sorted({
        pid for claim in part.get("claims") or [] for pid in claim.get("citations") or []
    })
    revisions = subquestion_result.view(part).get("source_revisions") or {}
    for pid in sources:
        if pid not in evidence:
            return []
        # Legacy answers may record only passage IDs.
        revision = revisions.get(pid)
        if revision is not None and revision != evidence[pid].get("revision"):
            return []
    return sources


def follow(plan, parts, catalogue, evidence):
    """Resolve a dependency only from previous direct evidence and published relations."""
    text = plan["query"]
    explicit = plan["targets"]
    pointer = POINTER.search(surface(text))
    continuation = (
        not explicit
        and text.startswith("并")
        and QUESTION_WORD.search(text) is not None
    )
    implicit = (
        continuation
        or not explicit
        and re.search(r"佩戴|检查时|检查当天|做这|该记录|分别(?:反映|代表)", text)
    )
    comparison = plan["intent"] == "comparison" and len(explicit) < 2
    if (
        plan.get("named_term")
        or not parts
        or not (REF.search(text) or implicit or comparison)
    ):
        return
    prior = parts[-1]
    if prior["status"] != "answered":
        plan["missing_context"] = True
        return
    sources = _current_sources(prior, evidence)
    if not sources:
        plan["missing_context"] = True
        return
    previous = subquestion_result.view(prior).get("entities") or []
    cards = [evidence[p] for p in sources]
    edges = [e for c in cards for e in c["relations"]]
    parents = {
        i
        for c in cards
        for i in c["entities"]
        if catalogue.get(i, {}).get("kind") == "检查"
    }
    candidates = set(previous)
    if pointer and len(explicit) < 2:
        candidates = (
            {previous[0 if pointer[0].startswith("前") else 1]}
            if len(previous) == 2
            else set()
        )
    elif "所属的检查" in text:
        candidates = set()
        for edge in edges:
            src, dst = edge["subject"], edge["object"]
            if edge["predicate"] == "包含波形" and dst in previous and src in parents:
                candidates.add(src)
            if edge["predicate"] == "用于检查" and src in previous and dst in parents:
                candidates.add(dst)
    elif re.search(r"(?:起点所在|起始|这个|该|那个)波群", text):
        if any(e["subject"] in previous and e["object"] not in catalogue for e in edges):
            plan["missing_context"] = True
            return
        candidates = {
            e["object"]
            for e in edges
            if e["subject"] in previous and catalogue[e["object"]]["kind"] == "波形"
        }
        if not candidates:
            candidates = {i for i in previous if catalogue.get(i, {}).get("kind") == "波形"}
    elif re.search(r"动态检查|对应的检查|该检查|这项检查|这种检查", text):
        candidates = parents
        if "动态检查" in text:
            candidates = {i for i in parents if catalogue[i]["name"].startswith("动态")}
            if plan["intent"] == "comparison":
                peers = {
                    i
                    for i, c in catalogue.items()
                    if c["kind"] == "检查"
                    and any(
                        a.endswith("心电图") and len(a) > 3 and a[:-3] + "检查" in text
                        for a in c["aliases"]
                    )
                }
                explicit = sorted(peers - candidates)
                for m in plan["mentions"]:
                    if m["entity_id"] not in peers:
                        m["role"] = "context"
                if len(explicit) != 1:
                    plan["ambiguous"] = True
                    return
    elif len(previous) > 1 and "佩戴" in text:
        # Use an earlier explicit focus only if it is one of the compared entities.
        candidates = set()
        for old in reversed(parts[:-1]):
            old_entities = subquestion_result.view(old).get("entities") or []
            if old["status"] == "answered" and len(old_entities) == 1:
                candidates = set(old_entities) & set(previous)
                if candidates:
                    sources = _current_sources(old, evidence)
                    if not sources:
                        plan["missing_context"] = True
                        return
                    prior = old
                break
    candidates -= excluded_entities(plan)
    if len(candidates) != 1:
        plan["ambiguous"] = True
        return
    ref = next(iter(candidates))
    if ref not in catalogue:
        plan["missing_context"] = True
        return
    plan.update(reference=ref, context_sources=sources, depends_on=prior["id"])
    if plan["intent"] == "comparison":
        plan["targets"] = list(dict.fromkeys([ref, *explicit]))
    elif explicit:
        _resolve_waveform(plan, catalogue, evidence)
    else:
        plan["targets"] = [ref]
        if continuation:
            plan["query"] = catalogue[ref]["name"] + text.removeprefix("并")


def inferred_target(plan, evidence):
    """Find a unique published connected concept for a requested relation."""
    ref = plan.get("reference")
    text = plan["query"]
    if not ref or plan["targets"] != [ref]:
        return
    pattern = None
    if re.search("起搏点", text):
        pattern = "起搏点"
    elif re.search("干扰", text):
        pattern = "干扰"
    elif re.search("间期", text):
        pattern = "间期"
    elif re.search("心房|心室", text) and re.search(r"哪个波|哪种波", text):
        pattern = "心房" if "心房" in text else "心室"
    if not pattern:
        return
    matched = {
        c["entities"][0]
        for c in evidence.values()
        if c["kind"] == "definition"
        and pattern in c["summary"]
        and any(
            {r["subject"], r["object"]} == {ref, c["entities"][0]}
            for r in c["relations"]
        )
    }
    if len(matched) == 1:
        plan["targets"] = sorted(matched)
        plan["intent"] = "definition"
        plan["linked"] = True
    elif len(matched) > 1:
        plan["ambiguous"] = True
    else:
        plan["missing_context"] = True
