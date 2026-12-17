"""Constrained question plans. All entity candidates come from the current catalogue."""

import itertools
import re
import unicodedata

from .compound import REFERENCE, mentions
from .decision import detect_intent
from .focus import focus

# Only reviewed spelling variants can be rewritten without confirmation.
VARIANTS = {"霍尔特": "Holter", "心电途": "心电图", "心电伪叉": "心电伪差"}
NEGATIVE = re.compile(
    r"排除|(?:先|暂时)?不(?:是问|要|用|需要|想|考虑|谈|问|讲|说|讨论|解释|看)|别(?:说|讲|问|提)|无需|撇开|没问"
)
LIMIT = re.compile(
    r"(?:仅|只|单)(?:想|需要|要)?(?:请|问|看|说|解释|介绍|了解|讲|比较|谈|翻译)"
)
POINTER = re.compile(r"前者|后者|前一个|后一个")
DEICTIC = re.compile(
    r"那个|这个(?:缩写|波群)|该波群|起点所在波群|起始波群|这一心律|该心律|这种现象|这种检查|对应的(?:动态)?检查|所属的检查|动态检查"
)
REF = re.compile(f"(?:{REFERENCE.pattern})|(?:{DEICTIC.pattern})|(?:{POINTER.pattern})")
TERM_SUFFIX = re.compile(r"这(?:个|一)(?:缩写|术语)\s*[。？！?!]*$")


def excluded_entities(plan):
    """Only an explicit positive mention can override an exclusion, never history."""
    mentions = plan.get("mentions", [])
    return {m["entity_id"] for m in mentions if m["role"] == "excluded"} - {
        m["entity_id"] for m in mentions if m["role"] in {"target", "comparison"}
    }


def normalize(text, catalogue):
    text = unicodedata.normalize("NFKC", re.sub("[①-⑳]", " ", text))
    aliases = {s for c in catalogue.values() for s in c["aliases"]}
    for source, target in VARIANTS.items():
        if target in aliases and source not in aliases:
            text = text.replace(source, target)
    # Recover the shared noun before resolving ordered comparison references.
    for alias in sorted(aliases, key=lambda s: (-len(s), s)):
        if alias.endswith("心电图") and len(alias) > 3:
            text = re.sub(
                re.escape(alias[:-3])
                + r"(?=(?:与|和|跟|、|比)(?:普通|静息|常规|动态)心电图)",
                alias,
                text,
            )
    return text


def scope(text, catalogue):
    spans = mentions(text, catalogue)
    cut = 0
    excluded = []
    stop = len(text)
    for clause in re.finditer(r"[^,，]+", text):
        value = clause[0]
        if NEGATIVE.search(value):
            excluded.append(clause.span())
            if any(a >= cut and b <= clause.start() for a, b, _ in spans):
                stop = clause.start()
            else:
                cut = clause.end()
        elif re.search(r"都懂|我懂|已(?:经)?明白|我了解了|都提到时|同时出现", value):
            cut = clause.end()
    limit = list(LIMIT.finditer(text))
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
    query = text[cut:stop].strip("，, ")
    roles = []
    intent = detect_intent(query)
    dimension, required = focus(query)
    if intent not in {"related", "comparison"} and dimension:
        intent = dimension
    for a, b, ident in spans:
        role = "comparison" if intent == "comparison" else "target"
        if a < cut or a >= stop:
            role = "excluded" if any(x <= a < y for x, y in excluded) else "context"
        roles.append({"start": a, "end": b, "entity_id": ident, "role": role})
    pointer = POINTER.search(text)
    if pointer and len(spans) == 2:
        idx = 0 if pointer[0].startswith("前") else 1
        for j, role in enumerate(roles):
            if role["role"] != "excluded":
                role["role"] = "target" if j == idx else "context"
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
        word = re.split("是啥|是什么|指什么|的含义|什么意思|怎么理解", word)[0].strip()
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
        "query": query,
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


def follow(plan, parts, catalogue, evidence):
    """Resolve a dependency only from previous direct evidence and published relations."""
    text = plan["query"]
    explicit = plan["targets"]
    pointer = POINTER.search(text)
    implicit = not explicit and re.search(
        r"佩戴|检查时|检查当天|做这|该记录|分别(?:反映|代表)", text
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
    sources = sorted({p for c in prior["claims"] for p in c["citations"]})
    if not sources or not all(p in evidence for p in sources):
        plan["missing_context"] = True
        return
    previous = prior["trace"]["entities"]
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
        candidates = {
            e["object"]
            for e in edges
            if e["subject"] in previous and catalogue[e["object"]]["kind"] == "波形"
        }
        if not candidates:
            candidates = {i for i in previous if catalogue[i]["kind"] == "波形"}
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
            if old["status"] == "answered" and len(old["trace"]["entities"]) == 1:
                candidates = set(old["trace"]["entities"]) & set(previous)
                if candidates:
                    sources = sorted(
                        {pid for c in old["claims"] for pid in c["citations"]}
                    )
                    prior = old
                break
    candidates -= excluded_entities(plan)
    if len(candidates) != 1:
        plan["ambiguous"] = True
        return
    ref = next(iter(candidates))
    plan.update(reference=ref, context_sources=sources, depends_on=prior["id"])
    if plan["intent"] == "comparison":
        plan["targets"] = list(dict.fromkeys([ref, *explicit]))
    elif not explicit:
        plan["targets"] = [ref]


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
