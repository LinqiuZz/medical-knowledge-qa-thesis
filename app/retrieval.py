"""Select and order directly supported evidence from bounded candidates."""

import re
from .request_context import experiment
from dataclasses import dataclass, replace

from . import chain, context_proof, db_trace, entity_roles, hierarchy, qualification_adapter, retrieval_tools, store
from .focus import FUNCTION_EVIDENCE
from .planning import Gap, QueryPlan, parse, quoted_scope
from .recall import collect
from .terms import norm

# Only the offline experiment runner sets this. Never selected by request JSON.


@dataclass
class Retrieval:
    intent: str
    ids: list[str]
    catalogue: dict
    evidence: dict
    paths: dict
    ranked: list[dict]
    scores: dict
    proof: tuple[str, ...] = ()
    endpoint: str | None = None


_SCOPE_NEGATION = re.compile(r"(?:不属于|并非|不是|未收录于|不在|不包括|非)$")
_SCOPE_PREPOSITION = re.compile(r"^(?:按照|根据|依据|按|据|在)")


def _parse_scope(scope):
    """Return (needle, is_explicit_scope) from a leading scope or modifier."""
    raw = norm(scope).strip(" ,，。;；")
    if not raw:
        return "", False
    stripped = _SCOPE_PREPOSITION.sub("", raw, count=1)
    explicit = stripped != raw or raw.endswith(("中", "里", "内", "上"))
    needle = stripped
    if needle and needle[-1] in "中里内上":
        needle = needle[:-1]
    if needle.startswith("《") and needle.endswith("》"):
        needle = needle[1:-1]
    return needle, explicit


def _mentions_positively(text, needle):
    start = 0
    while True:
        pos = text.find(needle, start)
        if pos < 0:
            return False
        before = text[max(0, pos - 6) : pos]
        if not _SCOPE_NEGATION.search(before):
            return True
        start = pos + len(needle)


def _card_matches_scope(card, scope, articles):
    """Bind an explicit scope/modifier to this single published citable card.

    Eligibility depends only on this card and its own active published revision
    metadata; adding, editing or removing any unrelated card (inside or outside
    the candidate pool) cannot change whether this card qualifies.
    """
    needle, explicit = _parse_scope(scope)
    if not needle:
        return True
    revision = card.get("revision")
    article = articles.get(revision)
    if (
        article is None
        or article.source != card.get("source")
        or not str(card.get("id", "")).startswith(f"{revision}.")
    ):
        return False
    summary = norm(card.get("summary", ""))
    if scope.startswith("在《"):
        # A book title can also be an ordinary word in the answer. Require
        # active source metadata or explicit attribution, not word overlap.
        return needle in {norm(article.source), norm(article.title), norm(article.publisher)} or bool(
            re.match(rf"^在(?:《{re.escape(needle)}》|{re.escape(needle)})[中里内上][,。]", summary)
        )
    if _mentions_positively(summary, needle):
        return True
    if not explicit:
        return False
    metadata = (
        norm(article.source),
        norm(article.title),
        norm(article.publisher),
    )
    return any(
        needle == value or (len(needle) >= 2 and needle in value)
        for value in metadata
        if value
    )


def _filter_trace(candidates, eligible, *, wanted, required, aspect, excluded, paths):
    """Explain why each bounded candidate did or did not survive filtering."""
    eligible_ids = {c["id"] for c in eligible}
    rows = []
    for c in candidates:
        entity_match = bool(wanted.intersection(c["entities"])) or bool(
            paths.get(c["id"])
        )
        required_match = not required or bool(re.search(required, c["summary"]))
        aspect_match = not aspect or bool(re.search(aspect, c["summary"]))
        blocked = bool(excluded.intersection(c["entities"]))
        reasons = []
        if not entity_match:
            reasons.append("entity_mismatch")
        if not required_match:
            reasons.append("required_mismatch")
        if not aspect_match:
            reasons.append("aspect_mismatch")
        if blocked:
            reasons.append("excluded_entity")
        if c["id"] not in eligible_ids:
            reasons.append("filtered_out")
        rows.append(
            {
                "id": c["id"],
                "kind": c["kind"],
                "entities": c["entities"],
                "entity_match": entity_match,
                "required_match": required_match,
                "aspect_match": aspect_match,
                "excluded": blocked,
                "eligible": c["id"] in eligible_ids,
                "reasons": reasons,
            }
        )
    return {
        "retrieved": len(candidates),
        "eligible": len(eligible),
        "candidates": rows,
    }


def _comparison_evidence(ranked, ids, catalogue, *, dimension, aspect):
    """Prefer shared evidence, otherwise require a definition for each target."""
    if len(ids) < 2 and dimension != "comparison":
        return Gap("clarify", "想比较哪两个概念？请给出两个名称。")
    wanted = set(ids)
    shared = [
        card for card in ranked
        if card["kind"] == "comparison" and wanted and wanted <= set(card["entities"])
    ]
    if shared:
        return shared
    if dimension == "comparison" or aspect or all(catalogue[i]["kind"] == "检查" for i in ids):
        return []
    # Keep the highest ranked definition per target, then restore question order.
    definitions = {}
    for card in ranked:
        if card["kind"] == "definition":
            definitions.setdefault(card["entities"][0], card)
    if not wanted.issubset(definitions):
        return []
    return [definitions[i] for i in ids]


def retrieve(q, recall, trace, *, shadow=None, contract=None):
    original = q
    source = quoted_scope(original.question)
    if isinstance(source, Gap):
        return source
    if q._plan:
        update = {"question": q._plan["query"]}
        if q.context_entity in entity_roles.excluded_entities(q._plan):
            update["context_entity"] = None
        q = q.model_copy(update=update)
    shadow_on = qualification_adapter.shadow_enabled()
    retired: frozenset[str] = frozenset()
    retired_error = None
    articles, catalogue, evidence, vocabulary = store.request_snapshot()
    if shadow_on:
        try:
            retired = store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)
        except Exception as exc:  # noqa: BLE001 - shadow must not break answer
            retired_error = qualification_adapter.failure_record(
                "retired",
                exc,
                subquestion_id=q._plan.get("subquestion_id"),
                question=q.question,
            )
    query = parse(q, catalogue, evidence, vocabulary)
    protected = original._plan.get("_context_target")
    if protected and (isinstance(query, Gap) or query.ids != [protected]):
        return Gap("clarify", "排除条件与解析出的查询对象不一致，请明确目标。")
    proof = original._plan.get("_context_proof")
    if isinstance(proof, context_proof.Proof):
        if (experiment.get() is not None or q.decision != "local" or q.generator != "extract"
                or q.reviewer != "none" or q.mode != "sag2" or q.semantic or q.rerank
                or q.attachments or q.reply_to or proof.target not in catalogue
                or not context_proof.verified(original._plan, proof, evidence, store.request_active_ids())):
            return Gap("insufficient", "当前无法核对问题所需的出处。")
        query = QueryPlan([proof.target], "definition", None, None, None, None)
    if isinstance(query, Gap):
        return query
    if source:
        query = replace(query, scope=source)
    if query.definition_support:
        trace["target_reason"] = "published_definition"
    if contract is not None:
        contract["entities"] = [str(item) for item in query.ids]
        contract["intent"] = query.intent
    trial = experiment.get()
    with db_trace.stage("recall"):
        pool = collect(
            q, recall, query, articles, catalogue, evidence, trace, trial=trial
        )
    if trial and hasattr(trial, "channels"):
        trace["retrieved_by"] = trial.channels
        trace["reranked"] = trial.reranked
        trace["evidence_filter"] = {
            pid: "INCOMPLETE_OR_AMBIGUOUS" for pid in trial.channels["fusion"]
        }
    if isinstance(pool, Gap):
        return pool
    candidates = pool.cards
    if isinstance(proof, context_proof.Proof):
        # A matched graph edge is a proposal. Only the bounded pool may supply proof.
        picked = [c for c in candidates if c["id"] == proof.passage]
        if (len(candidates) > q.candidate_limit or len(picked) != 1
                or (source and not _card_matches_scope(picked[0], source, articles))
                or picked[0] != evidence[proof.passage]):
            return Gap("insufficient", "候选中缺少完整的直接依据。")
        card = picked[0]
        trace["context_proof"] = dict(reason=proof.reason)
        trace["filter"] = _filter_trace(
            candidates, [card], wanted={proof.target}, required=None, aspect=None, excluded=set(), paths={}
        )
        trace["candidates"] = dict(budget=q.candidate_limit, retrieved=len(candidates), eligible=1)
        return Retrieval(query.intent, query.ids, catalogue, evidence, {}, [card],
                         {proof.passage: (1,)}, proof=(proof.passage,))
    if not trial:
        alternative = retrieval_tools.inspect(original, query, catalogue, evidence, candidates, trace)
        if alternative and retrieval_tools.offline_replay.get():
            plan, candidates = alternative
            query = replace(
                query, ids=query.ids[:1], path=plan, intent="chain", property_match=None
            )
            trace.update(entities=query.ids, steps=len(plan.steps), intent=query.intent)
            trace["retrieval_tools"]["initial_count"] = len(pool.cards)
            trace["final_candidates"] = [c["id"] for c in candidates]
            if contract is not None:
                contract.update(intent=query.intent, entities=query.ids)

    # Issue #19: default-off, read-only qualification of the same ordered
    # candidate snapshot, before the legacy filter starts.  The candidate
    # list, its order and every legacy decision below stay untouched.
    if shadow_on:
        if retired_error is not None:
            record = retired_error
        else:
            try:
                with db_trace.stage("qualification"):
                    record = qualification_adapter.shadow_record(
                        query,
                        q.question,
                        candidates,
                        articles=articles,
                        catalogue=catalogue,
                        evidence=evidence,
                        withdrawn=retired,
                        subquestion_id=q._plan.get("subquestion_id"),
                        reference=q._plan.get("reference") if q._plan.get("context_sources") else None,
                        budget=q.candidate_limit,
                    )
            except Exception as exc:  # noqa: BLE001 - must not change the answer
                record = qualification_adapter.failure_record(
                    "retrieve",
                    exc,
                    subquestion_id=q._plan.get("subquestion_id"),
                    question=q.question,
                )
        trace["qualification_shadow"] = record
        if isinstance(shadow, dict):
            shadow["qualification"] = record

    if (hierarchy.offline_comparison.get() and not source and not trial and q.generator == "extract"
            and q.reviewer == "none" and q.decision == "local" and not q.context_entity
            and hierarchy.match(original.question, q._plan, query, vocabulary)):
        if retired_error:
            return Gap("insufficient", "无法核对版本。")
        if not shadow_on:
            retired = store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)
        decision = hierarchy.prove(original.question, query.ids, candidates, articles,
                                   catalogue, evidence, retired, q.candidate_limit)
        return _hierarchy_evidence(query, candidates, decision, trace, q.candidate_limit, catalogue, evidence)

    if query.path:
        return _chain_evidence(
            q, query, candidates, pool.paths, catalogue, evidence, trace,
            trial=trial, articles=articles,
        )
    result = _rank_evidence(
        q, query, pool, articles, catalogue, evidence, trace, trial=trial
    )
    if original._plan.get("_require_test") and not isinstance(result, Gap):
        if not any(any(catalogue[e]["kind"] == "检查" for e in card["entities"])
                   for card in result.ranked):
            return Gap("insufficient", "现有定义没有直接说明所问的检查。")
    return result


def _hierarchy_evidence(query, candidates, decision, trace, budget, catalogue, evidence):
    """Keep a single verified relationship and let QA recheck its citation."""
    ids = query.ids
    picked = [c for c in candidates if decision.passage and c["id"] == decision.passage]
    trace["hierarchy"] = dict(reason=decision.reason, reasons=list(decision.reasons))
    trace["intent"] = "comparison"
    trace["filter"] = _filter_trace(
        candidates, picked, wanted=set(ids), required=None, aspect=None, excluded=set(), paths={}
    )
    trace["candidates"] = dict(budget=budget, retrieved=len(candidates), eligible=len(picked))
    trace["evidence_filter"] = {c["id"]: "eligible" if c in picked else "UNPROVEN_RELATION"
                                for c in candidates}
    qualification_adapter.note_legacy(trace)
    if decision.reason == "conflicting_direction":
        return Gap("clarify", "资料中的层级方向相互冲突，请核对所指的分类。")
    if len(picked) != 1:
        return Gap("insufficient", "未找到能直接证明这两个表型层级关系的段落。")
    pid = decision.passage
    edge = {"from": decision.child, "to": decision.parent,
            "predicate": hierarchy.UP, "support": pid}
    return Retrieval("comparison", ids, catalogue, evidence, {pid: [edge]}, picked,
                     {pid: (1,)}, proof=(pid,))


def _chain_evidence(q, query, candidates, paths, catalogue, evidence, trace, *, trial, articles=None):
    """Resolve a single path using only the active candidates, including offline replay."""
    plan, ids = query.path, query.ids
    expansion = trace.get("expansion", {})
    if expansion.get("ambiguous_step"):
        options = expansion.get("branch_choices", [])
        if options:
            names = "、".join(catalogue[i]["name"] for i in options[:5])
            return Gap(
                "clarify",
                f"第{expansion['ambiguous_step']}步有多条可继续的路径，请指定要沿哪个分支查询（{names}）。",
            )
        return Gap(
            "clarify", "这一步关系有多个可能的目标，请补充要查询的具体术语。"
        )
    allowed = candidates
    if query.scope:
        allowed = [c for c in candidates if _card_matches_scope(c, query.scope, articles or {})]
    proof, edges, missing = chain.follow(plan, ids[0], allowed)
    prior = q._plan.get("context_sources")
    if prior and missing is None:
        alternative = chain.reuse_bridge(
            plan, ids[0], allowed, edges, prior, catalogue
        )
        if alternative:
            plan, proof, edges = alternative
            trace["reused_bridge"] = edges[0]["support"]
    trace["candidates"] = {
        "budget": q.candidate_limit,
        "retrieved": len(candidates),
        "eligible": len(proof),
    }
    trace["chain"] = {
        "steps": len(plan.steps),
        "proven": len(edges),
        "complete": missing is None,
    }
    trace["filter"] = _filter_trace(
        candidates,
        proof,
        wanted=set(ids),
        required=query.required,
        aspect=query.aspect,
        excluded=set(),
        paths=paths,
    )
    qualification_adapter.note_legacy(trace)
    if not trial:
        trace["evidence_filter"] = {
            row["id"]: (
                "eligible"
                if row["eligible"]
                else (row["reasons"][0] if row["reasons"] else "filtered_out")
            )
            for row in trace["filter"]["candidates"]
        }
    if missing:
        return Gap(
            "insufficient", "缺少中间关系或目标术语的直接出处，无法完整回答。"
        )
    if len(proof) > q.limit:
        return Gap("insufficient", "完整解释需要更多直接引用，请调高引用上限。")
    # A trace edge is retained only if its own cited passage is in the proof.
    links = {c["id"]: [p for p in edges if p["support"] == c["id"]] for c in proof}
    if trial:
        trial.eligible.update(links)
        trace.setdefault("evidence_filter", {}).update(
            {pid: "eligible" for pid in links}
        )
    endpoint = (
        edges[-1]["from"]
        if plan.steps and plan.steps[-1].reverse
        else edges[-1]["to"]
    )
    return Retrieval(
        query.intent,
        ids,
        catalogue,
        evidence,
        links,
        proof,
        {},
        tuple(links),
        endpoint,
    )


def _rank_evidence(q, query, pool, articles, catalogue, evidence, trace, *, trial):
    """Rank non-chain evidence and record why candidates were filtered."""
    ids, intent = query.ids, query.intent
    local_exclusions = set(query.excluded)
    excluded = local_exclusions.copy()
    dimension, required, aspect = query.dimension, query.required, query.aspect
    candidates, ranking, paths = pool.cards, pool.ranking, pool.paths
    wanted = set(ids)
    question = norm(q.question)

    def matches_terms(c):
        generic = {"含义", "名称", "标签", "区别", "比较", "用途", "时间点"}
        return any(
            norm(t) in question
            for t in c["terms"]
            if norm(t) and (wanted or norm(t) not in generic)
        )

    def affinity(c):
        anchors = wanted.intersection(c["entities"])
        primary = c["entities"][0] in wanted
        return (
            len(anchors),
            int(c["kind"] == intent),
            int(primary),
            int(matches_terms(c)),
            -ranking.get(c["id"], 999),
        )

    support = {pid for proof in query.definition_support for pid in proof}

    def relevant(c):
        if support:
            return c["id"] in support and evidence.get(c["id"]) == c
        if not wanted:
            return matches_terms(c)
        return wanted.intersection(c["entities"]) or (
            intent == "related" and paths.get(c["id"])
        )

    # A new attribute can independently resolve to the same subject (e.g. a
    # Holter diary after excluding duration). Stale context is filtered before parse.
    excluded |= entity_roles.excluded_entities(q._plan) - wanted
    ranked = sorted(
        (
            c
            for c in candidates
            if relevant(c)
            and c["entities"][0] not in excluded
            and not local_exclusions.intersection(c["entities"])
        ),
        key=affinity,
        reverse=True,
    )
    if q._plan.get("linked"):
        ranked = [
            c
            for c in ranked
            if any(
                {r["subject"], r["object"]} == {q._plan["reference"], c["entities"][0]}
                for r in c["relations"]
            )
        ]
    relevant_ids = {c["id"] for c in ranked}
    if trial and trial.reranked:
        ranked.sort(key=lambda c: ranking[c["id"]])
    # Verify the whole predicate first. A matching sentence can be more
    # specific than a broad definition cue inside a named argument.
    check_property = query.property_match
    scope_modifier = None
    if check_property:
        verdicts = {c["id"]: check_property.check(c) for c in ranked}
        trace["property_checks"] = verdicts
        if (
            intent == "definition"
            and "supported" not in verdicts.values()
            and not check_property.qualifier
            and (not check_property.quantity or required)
        ):
            scope_modifier = check_property.modifier or None
            check_property = None
        else:
            intent = trace["intent"] = "context"
            required = None
    functional = bool(re.search(r"作用|功能|负责|干什么的|做什么的", question))
    if (
        not query.direct
        and not check_property
        and len(ids) == 1
        and re.search(r"在哪里|位于|在哪个|什么位置|位置是", question)
        and not re.search("起点|终点", question)
        and not aspect
    ):
        intent = "location"
        ranked = [
            c
            for c in ranked
            if c["entities"][0] in wanted
            and re.search("位于|交界|上方|下方", c["summary"])
        ]
    if (
        not query.direct
        and not check_property
        and len(ids) == 1
        and re.search(
            r"干什么的|做什么的|有什么作用|作用是什么|什么功能|负责什么|有何作用|起源于哪|来自哪|哪一面|哪个平面|哪些导联|向上还是向下|哪里开始|到哪里结束|怎么校正",
            question,
        )
        and not aspect
    ):
        intent = "definition"
        required = r"用于|来自|经过|起源|电信号|传递|传导|调节|接收|泵向|作用|额面|水平面|偏转|开始|起点|终点|校正|估计|显示|测量|监测|输送|评估"
        if functional:
            required += r"|泵血|送往|输往|运送|负责|承担|起搏|起搏点|电脉冲|信号|" + FUNCTION_EVIDENCE
        dimension = intent
    if required and dimension == intent:
        ranked = [c for c in ranked if re.search(required, c["summary"])]
    if aspect:
        ranked = [c for c in ranked if re.search(aspect, c["summary"])]
        # A different route cannot recover an attribute absent from the publication.
        if not ranked and not any(
            re.search(aspect, c["summary"]) for c in evidence.values()
        ):
            trace["gap"] = "unsupported_aspect"
    attribute_ids = {c["id"] for c in ranked}
    active_scope = scope_modifier or (
        query.scope if not (check_property and check_property.modifier) else None
    )
    if active_scope:
        ranked = [
            c for c in ranked if _card_matches_scope(c, active_scope, articles)
        ]
    # A property modifier is an additional constraint, never a substitute
    # for a named publication in the original question.
    if query.scope and query.scope.startswith("在《") and active_scope != query.scope:
        ranked = [c for c in ranked if _card_matches_scope(c, query.scope, articles)]
        active_scope = query.scope
    scope_ids = {c["id"] for c in ranked}
    if query.direct:
        # Use only the retrieved card containing both the directed edge and
        # its explicit value. Never expand to an unrequested endpoint.
        ranked = [c for c in ranked if query.direct.supports(c)][:1]
    elif check_property:
        ranked = [c for c in ranked if verdicts[c["id"]] == "supported"]
    elif intent == "process":
        ranked = [
            c
            for c in ranked
            if c["entities"][0] in wanted
            and catalogue[c["entities"][0]]["kind"] in {"波形", "测量指标"}
        ][:1]
    elif intent == "location":
        ranked.sort(key=lambda c: c["kind"] != "definition")
        ranked = ranked[:1]
    elif intent == "related":
        # Use outgoing, cited relationships; for a waveform question constrain the neighbor type.
        ranked = [
            c
            for c in ranked
            if any(
                (
                    r["subject"] in wanted
                    or (
                        "波形" in question
                        and r["object"] in wanted
                        and r["predicate"] == "包含波形"
                        and catalogue.get(r["subject"], {}).get("kind") == "检查"
                    )
                )
                and ("波形" not in question or c["entities"][0] == r["object"])
                and ("波形" not in question or catalogue[r["object"]]["kind"] == "波形")
                for r in c["relations"]
            )
            or any(
                p["from"] in wanted
                and ("波形" not in question or catalogue[p["to"]]["kind"] == "波形")
                and p["to"] == c["entities"][0]
                and c["kind"] == "definition"
                for p in paths.get(c["id"], [])
            )
        ]
        if query.definition_support:
            # No substitution across revisions, no completion from outside K.
            eligible = {c["id"]: c for c in ranked}
            ranked = next(([eligible[pid] for pid in pair] for pair in query.definition_support
                           if all(pid in eligible for pid in pair)), [])
        elif re.search(r"哪[两二2]种波形", question):
            # Use the pair described together by one primary source.
            grouped = {}
            for c in ranked:
                grouped.setdefault(c["source"], []).append(c)
            ranked = next((g[:2] for g in grouped.values() if len(g) >= 2), ranked[:2])
    elif intent == "comparison":
        ranked = _comparison_evidence(
            ranked, ids, catalogue, dimension=dimension, aspect=aspect
        )
        if isinstance(ranked, Gap):
            return ranked
    elif intent == "definition":
        definitions = [
            c
            for c in ranked
            if c["kind"] == "definition" and (not ids or c["entities"][0] in wanted)
        ]
        if not definitions and len(ids) == 1 and (functional or required):
            # A requested property often lives in a context passage even when
            # the same term has a purely structural definition elsewhere.
            definitions = [
                c
                for c in ranked
                if c["kind"] == "context"
                and c["entities"][0] in wanted
                and (not required or re.search(required, c["summary"]))
            ]
        # A bare term lookup may use a description that opens with this term.
        # Never relax a request for a specific property or a different concept.
        if not definitions and len(ids) == 1 and not aspect and not dimension:
            entry = catalogue[ids[0]]
            if any(
                question.rstrip("。?！!")
                in {
                    norm(alias) + "是什么意思",
                    norm(alias) + "是什么",
                    "什么是" + norm(alias),
                }
                for alias in entry["aliases"]
            ):
                definitions = [
                    c
                    for c in ranked
                    if c["kind"] == "comparison"
                    and norm(c["summary"]).startswith(norm(entry["name"]))
                ]
        # Keep specialized HPO parent-chain resolution unchanged, but prefer a
        # native-language definition for the same term in a Chinese lookup.
        if len(ids) == 1 and re.search(r"[\u3400-\u9fff]", question):
            definitions.sort(key=lambda c: c["source"].startswith("hpo_"))
        ranked = definitions
    elif intent == "procedure":
        ranked = [
            c
            for c in ranked
            if c["kind"] == "procedure"
            and (matches_terms(c) or (wanted and dimension == "procedure"))
        ]
    else:
        # Entity-only overlap is insufficient evidence for an arbitrary question about it.
        alias_terms = {norm(a) for i in ids for a in catalogue[i]["aliases"]}
        ranked = [
            c
            for c in ranked
            if any(
                norm(term) in question and norm(term) not in alias_terms
                for term in c["terms"]
            )
        ]

    eligible_ids = {c["id"] for c in ranked}
    trace["evidence_filter"] = {
        c["id"]: (
            "eligible"
            if c["id"] in eligible_ids
            else "EXCLUDED"
            if c["entities"][0] in excluded
            else "ENTITY_OR_RELATION"
            if c["id"] not in relevant_ids
            else "ATTRIBUTE_MISMATCH"
            if c["id"] not in attribute_ids
            else "SCOPE_MISMATCH"
            if active_scope and c["id"] not in scope_ids
            else "PROPERTY_MISMATCH"
            if check_property
            else "NON_ALIAS_TERM"
            if intent == "context"
            else "PRIMARY_ENTITY"
            if intent == "definition" and c["kind"] == "definition"
            else "INTENT_OR_COVERAGE"
        )
        for c in candidates
    }
    if trial:
        trial.eligible.update(c["id"] for c in ranked)
    trace["filter"] = _filter_trace(
        candidates,
        ranked,
        wanted=wanted,
        required=required,
        aspect=aspect,
        excluded=excluded,
        paths=paths,
    )
    qualification_adapter.note_legacy(trace)
    trace["candidates"] = {
        "budget": q.candidate_limit,
        "retrieved": len(candidates),
        "eligible": len(ranked),
    }
    return Retrieval(
        intent,
        ids,
        catalogue,
        evidence,
        paths,
        ranked,
        {c["id"]: affinity(c) for c in ranked},
    )
