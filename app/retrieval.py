"""Select and order directly supported evidence from bounded candidates."""

import re
from contextvars import ContextVar
from dataclasses import dataclass

from . import chain, entity_roles, store
from .planning import Gap, parse
from .recall import collect
from .terms import norm

# Only the offline experiment runner sets this. Never selected by request JSON.
experiment = ContextVar("retrieval_experiment", default=None)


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


def retrieve(q, recall, trace):
    if q._plan:
        q = q.model_copy(update={"question": q._plan["query"]})
    with store.database() as db:
        articles, catalogue, evidence, vocabulary = store.snapshot(db)
    query = parse(q, catalogue, evidence, vocabulary)
    if isinstance(query, Gap):
        return query
    trial = experiment.get()
    pool = collect(q, recall, query, articles, catalogue, evidence, trace, trial=trial)
    if trial and hasattr(trial, "channels"):
        trace["retrieved_by"] = trial.channels
        trace["reranked"] = trial.reranked
        trace["evidence_filter"] = {
            pid: "INCOMPLETE_OR_AMBIGUOUS" for pid in trial.channels["fusion"]
        }
    if isinstance(pool, Gap):
        return pool
    ids, intent, plan = query.ids, query.intent, query.path
    dimension, required, aspect = query.dimension, query.required, query.aspect
    candidates, ranking, paths = pool.cards, pool.ranking, pool.paths
    budget = q.candidate_limit
    wanted = set(ids)
    question = norm(q.question)

    if plan:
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
        proof, edges, missing = chain.follow(plan, ids[0], candidates)
        trace["candidates"] = {
            "budget": budget,
            "retrieved": len(candidates),
            "eligible": len(proof),
        }
        trace["chain"] = {
            "steps": len(plan.steps),
            "proven": len(edges),
            "complete": missing is None,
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
            trace["evidence_filter"].update({pid: "eligible" for pid in links})
        return Retrieval(
            intent, ids, catalogue, evidence, links, proof, {}, tuple(links)
        )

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

    def relevant(c):
        if not wanted:
            return matches_terms(c)
        return wanted.intersection(c["entities"]) or (
            intent == "related" and paths.get(c["id"])
        )

    # A new attribute can independently resolve to the same subject (e.g. a
    # Holter diary after excluding duration). Stale context is filtered before parse.
    excluded = entity_roles.excluded_entities(q._plan) - wanted
    ranked = sorted(
        (c for c in candidates if relevant(c) and c["entities"][0] not in excluded),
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
    if (
        len(ids) == 1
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
        len(ids) == 1
        and re.search(
            r"干什么的|做什么的|有什么作用|作用是什么|什么功能|负责什么|有何作用|起源于哪|来自哪|哪一面|哪个平面|哪些导联|向上还是向下|哪里开始|到哪里结束|怎么校正",
            question,
        )
        and not aspect
    ):
        intent = "definition"
        required = r"用于|来自|经过|起源|电信号|传递|传导|调节|接收|泵向|作用|额面|水平面|偏转|开始|起点|终点|校正|估计|显示|测量|监测|输送|评估"
        if re.search(r"作用|功能|负责|干什么的|做什么的", question):
            required += r"|泵血|送往|输往|运送|负责|承担|起搏点"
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
    if intent == "process":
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
                r["subject"] in wanted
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
        if re.search(r"哪[两二2]种波形", question):
            # Use the pair described together by one primary source.
            grouped = {}
            for c in ranked:
                grouped.setdefault(c["source"], []).append(c)
            ranked = next((g[:2] for g in grouped.values() if len(g) >= 2), ranked[:2])
    elif intent == "comparison":
        if len(ids) < 2 and dimension != "comparison":
            return Gap("clarify", "想比较哪两个概念？请给出两个名称。")
        shared = [
            c
            for c in ranked
            if c["kind"] == "comparison" and wanted and wanted <= set(c["entities"])
        ]
        if shared:
            ranked = shared
        elif (
            dimension == "comparison"
            or aspect
            or all(catalogue[i]["kind"] == "检查" for i in ids)
        ):
            ranked = []
        else:
            # Only compare independently supported definitions; never infer a missing difference.
            definitions = {
                c["entities"][0]: c
                for c in reversed(ranked)
                if c["kind"] == "definition"
            }
            ranked = [definitions[i] for i in ids if i in definitions]
            if len(ranked) != len(ids):
                ranked = []
    elif intent == "definition":
        definitions = [
            c
            for c in ranked
            if c["kind"] == "definition" and (not ids or c["entities"][0] in wanted)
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

    if trial:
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
                else "NON_ALIAS_TERM"
                if intent == "context"
                else "PRIMARY_ENTITY"
                if intent == "definition" and c["kind"] == "definition"
                else "INTENT_OR_COVERAGE"
            )
            for c in candidates
        }
        trial.eligible.update(c["id"] for c in ranked)
    trace["candidates"] = {
        "budget": budget,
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
