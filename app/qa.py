import json
import os
import re
from time import perf_counter

import httpx

from . import store, subquestion_result, textbooks
from .decision import boundary
from .focus import requested_detail
from .planning import Gap
from .recall import Recall
from .retrieval import retrieve
from .terms import norm, resolve


def public_card(c):
    result = {
        k: c[k]
        for k in (
            "id",
            "revision",
            "source",
            "title",
            "publisher",
            "url",
            "section",
            "excerpt",
            "summary",
        )
    }
    result.update(textbooks.locator(c))
    return result


def local_generate(question, cards):
    lookup = {c["id"]: c for c in cards}
    schema = {
        "type": "object",
        "properties": {
            "claims": {
                "type": "array",
                "maxItems": len(cards),
                "items": {
                    "type": "object",
                    "properties": {
                        "text": {"type": "string"},
                        "citation": {"type": "string", "enum": list(lookup)},
                        "support": {"type": "string"},
                    },
                    "required": ["text", "citation", "support"],
                    "additionalProperties": False,
                },
            }
        },
        "required": ["claims"],
    }
    payload = {
        "model": os.getenv("OLLAMA_MODEL", "qwen3.5:4b"),
        "stream": False,
        "think": False,
        "format": schema,
        "messages": [
            {
                "role": "system",
                "content": "用中文回答医疗科普问题。仅使用所给资料，标注 citation，support 逐字摘自该编号的中文摘要。比较题在同一条 text 内写全双方名称和共同的比较维度。不得诊断或给出治疗建议。资料不足返回空 claims。",
            },
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "question": question,
                        "evidence": [[c["id"], c["summary"]] for c in cards],
                    },
                    ensure_ascii=False,
                ),
            },
        ],
        "options": {"temperature": 0, "num_ctx": 2048, "num_predict": 500},
    }
    try:
        r = httpx.post(
            "http://127.0.0.1:11434/api/chat",
            json=payload,
            timeout=httpx.Timeout(120, connect=3),
            trust_env=False,
        )
        r.raise_for_status()
        generated = json.loads(r.json()["message"]["content"])["claims"]
        if not isinstance(generated, list) or len(generated) > len(cards):
            raise ValueError("invalid claims")
        claims = []
        sources = {}
        for item in generated:
            c = lookup[item["citation"]]
            support = item["support"].strip()
            text = item["text"].strip()
            if (
                len(support) < 3
                or support not in c["summary"]
                or not 1 <= len(text) <= 500
            ):
                raise ValueError("unverified support")
            if set(re.findall(r"\d+(?:\.\d+)?", text)) - set(
                re.findall(r"\d+(?:\.\d+)?", c["summary"])
            ):
                raise ValueError("unsupported quantity")
            claims.append(
                {"text": text, "citations": [c["id"]], "support_in_summary": support}
            )
            sources[c["id"]] = c
        return list(sources.values()), claims, "ollama_grounded"
    except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError):
        return cards, [], "extract_ollama_unavailable_or_invalid"


def _answer_one(q, recall: Recall, *, reviewer, compound=False):
    start = perf_counter()
    trace = {
        "requested": q.mode,
        "selected": None,
        "decision": {"provider": "none"},
        "generator": "none",
        "retrieval_ms": None,
        "entities": [],
        "paths": [],
    }
    contract = subquestion_result.blank()
    shadow_inputs: dict = {}

    def done(status, text, claims=None, citations=None):
        trace["elapsed_ms"] = round((perf_counter() - start) * 1000, 2)
        contract["status"] = status
        contract["selected"] = trace.get("selected")
        contract["gap"] = trace.get("gap")
        contract["citation_ids"] = sorted(
            {
                str(pid)
                for claim in claims or ()
                for pid in claim.get("citations") or ()
            }
        )
        contract["source_revisions"] = subquestion_result.revision_map(citations)
        contract["candidate_ids"] = subquestion_result.candidate_ids(trace)
        contract.update(subquestion_result.route_fields(trace))
        return {
            "status": status,
            "answer": text,
            "claims": claims or [],
            "citations": citations or [],
            "trace": trace,
            "contract": contract,
            "_shadow_inputs": shadow_inputs,
        }

    guard = boundary(q.question)
    if guard:
        return done(*guard)
    result = retrieve(q, recall, trace, shadow=shadow_inputs, contract=contract)
    if isinstance(result, Gap):
        return done(result.status, result.reason)
    ids, intent = result.ids, result.intent
    contract["entities"] = [str(item) for item in ids]
    contract["intent"] = intent
    catalogue, evidence, paths = result.catalogue, result.evidence, result.paths
    contract["chain_endpoint"] = result.endpoint
    mode = trace["selected"]
    wanted = set(ids)
    question = norm(q.question)
    picked = result.ranked
    if intent == "definition" and len(wanted) > 1:
        trace["gap"]="ambiguous_targets"
        return done("clarify", "请说明要查询哪些术语的定义，或分别写出每项要了解的内容。")
    if picked and reviewer is not None:
        with store.database() as db:
            if not {c["revision"] for c in picked} <= store.active_ids(db):
                return done("insufficient", "复核前来源已更新，请重新查询。")
        context = catalogue[q.context_entity]["name"] if q.context_entity else None
        picked, trace["review"] = reviewer.select(q.question, context, picked)
        if not picked and trace["review"]["decision"] != "reject":
            return done("insufficient", "本次证据复核未完成，请稍后重试。")
    detail = None if result.proof else requested_detail(q._plan.get("query",q.question))
    # In “提到的 X 是什么” X itself may be an alias. Only exempt an
    # exact match for the single resolved definition, never a partial name.
    if (
        detail
        and intent == "definition"
        and len(ids) == 1
        and norm(detail) in {norm(alias) for alias in catalogue[ids[0]]["aliases"]}
    ):
        detail = None
    if detail:
        picked = [
            c
            for c in picked
            if any(norm(detail) in norm(t) for t in [c["summary"], *c["terms"]])
        ]
        if not picked:
            trace.setdefault("gap", "attribute")
            return done("insufficient", "已发布资料缺少该属性的直接依据。")
    single = intent == "definition" or (
        intent == "comparison" and picked and picked[0]["kind"] == "comparison"
    )
    picked = picked[: 1 if single else q.limit]
    if "evidence_filter" in trace:
        trace["selected_ids"]=[c["id"] for c in picked]
    if intent == "related" and re.search("哪[两二2]种波形", question):
        waveform_ids = {
            c["entities"][0]
            for c in picked
            if catalogue[c["entities"][0]]["kind"] == "波形"
        }
        if len(waveform_ids) < 2:
            picked = []
    if (
        intent == "comparison"
        and picked
        and not wanted <= set().union(*(set(c["entities"]) for c in picked))
    ):
        picked = []
    if not picked:
        return done("insufficient", "当前已发布资料未覆盖足以回答这个问题的证据。")
    trace["generator"] = "extract"
    generated_claims = []
    # A chain must keep every bridge in order. Generative paraphrasing is
    # intentionally disabled for this mode, even when a generator is requested.
    if result.proof and q.generator in {"lora","ollama"}:
        trace["generator_reason"] = "ordered_source_chain"
    if q.generator == "lora" and not result.proof:
        from .lora import grounded

        picked, trace["generator"] = grounded(q.question, picked)
    if q.generator == "ollama" and not result.proof:
        inputs = picked
        picked, generated_claims, trace["generator"] = local_generate(
            q.question, inputs
        )
        if (compound and not generated_claims) or (
            generated_claims
            and (
                any(
                    claim["text"] != evidence[claim["citations"][0]]["summary"]
                    for claim in generated_claims
                )
                or {c["id"] for c in picked} != {c["id"] for c in inputs}
            )
        ):
            picked, generated_claims = inputs, []
            trace["generator"] = "extract_verified_summary"
        if generated_claims and intent == "comparison":
            mentioned, _ = resolve(
                "。".join(x["text"] for x in generated_claims), catalogue
            )
            if not wanted <= set(mentioned):
                picked, generated_claims = inputs, []
                trace["generator"] = "extract_incomplete_comparison"
    if not picked or (
        intent == "comparison"
        and not wanted <= set().union(*(set(c["entities"]) for c in picked))
    ):
        return done("insufficient", "所选段落不足以支持完整回答。")
    if result.proof and tuple(c["id"] for c in picked) != result.proof:
        return done("insufficient", "复核后证据链不完整，请单独查询。")
    # A model call may outlive a source revision. Recheck evidence and traversal support.
    support_paths = [
        p
        for c in picked
        for p in paths.get(c["id"], [])
        if result.proof
        or (
            (p["from"] in wanted or p["to"] in wanted)
            and (p["support"] == c["id"] or not wanted.intersection(c["entities"]))
        )
    ]
    support_ids = list(dict.fromkeys(p["support"] for p in support_paths))
    with store.database() as db:
        available = store.active_ids(db)
    if any(c["revision"] not in available for c in picked) or any(
        pid.split(".")[0] not in available for pid in support_ids
    ):
        trace.pop("expansion", None)
        return done("insufficient", "生成期间来源已更新，请重新查询。")
    support_rows = list(
        {
            (p["from"], p["predicate"], p["to"], p["support"]): p for p in support_paths
        }.values()
    )
    trace["paths"] = support_rows
    contract["support_paths"] = [dict(edge) for edge in support_rows]
    if mode in {"sag", "fusion", "hybrid"}:
        trace["evidence_links"] = [
            {"entity": i, "passage": c["id"]}
            for c in picked
            for i in ids
            if i in c["entities"]
        ]
    claims = generated_claims or [
        {"text": c["summary"], "citations": [c["id"]]} for c in picked
    ]
    cited = {c["id"]: c for c in picked}
    for pid in support_ids:
        if pid in evidence:
            cited[pid] = evidence[pid]
    return done(
        "answered",
        "\n".join(claim["text"] for claim in claims),
        claims,
        [public_card(c) for c in cited.values()],
    )


def _gap(status, message):
    return {
        "status": status,
        "answer": message,
        "claims": [],
        "citations": [],
        "trace": {
            "selected": None,
            "decision": {"provider": "none"},
            "generator": "none",
            "entities": [],
            "paths": [],
            "retrieval_ms": None,
        },
        "contract": subquestion_result.blank(status),
    }


def call_totals(items):
    return {
        key: sum(
            (((item.get("trace") or {}).get("retrieval_api_calls") or {}).get(key, 0))
            for item in items if item
        )
        for key in ("jev_route", "jev_rerank", "qwen")
    }


SUBQUESTION_REVIEW_ENV = "HEARTQA_SUBQUESTION_REVIEW"


def subquestion_review_shadow_enabled():
    """Only the exact ``shadow`` value opts into the #11 trace-only view."""

    return os.getenv(SUBQUESTION_REVIEW_ENV) == "shadow"


def _subquestion_shadow_record(part, index, question, evidence, cards, shadow=None):
    """Project one assembled subanswer into the issue #11 plain record.

    Business fields come from the subquestion result contract (or its legacy
    trace view for old inputs).  The qualification result is passed separately
    by the caller; it is never read back from the public trace.
    """
    view = subquestion_result.view(part)
    candidate_order = [str(candidate_id) for candidate_id in view.get("candidate_ids") or ()]

    claims = []
    direct = set()
    for claim in part.get("claims") or ():
        if not isinstance(claim, dict):
            continue
        cited = [str(candidate_id) for candidate_id in (claim.get("citations") or ())]
        direct.update(cited)
        item = {"text": claim.get("text") or "", "citations": cited}
        if "subquestion_id" in claim:
            item["subquestion_id"] = claim["subquestion_id"]
        claims.append(item)

    paths = []
    support = set()
    for edge in view.get("support_paths") or ():
        if not isinstance(edge, dict):
            continue
        if edge.get("from") is None or edge.get("to") is None:
            continue
        row = {"from": str(edge["from"]), "to": str(edge["to"])}
        if edge.get("support") is not None:
            row["support"] = str(edge["support"])
            support.add(row["support"])
        paths.append(row)

    reviewable = set()
    qualification = (shadow or {}).get("qualification") if isinstance(shadow, dict) else None
    if isinstance(qualification, dict) and qualification.get("status") == "ok":
        reviewable = {
            str(candidate_id) for candidate_id in qualification.get("reviewable_ids") or ()
        }
        for verdict in qualification.get("verdicts") or ():
            if isinstance(verdict, dict) and verdict.get("reviewable"):
                reviewable.add(str(verdict.get("candidate_id")))

    candidates = []
    for candidate_id in candidate_order:
        info = evidence.get(candidate_id) if isinstance(evidence, dict) else None
        card = cards.get(candidate_id) if isinstance(cards, dict) else None
        info = info if isinstance(info, dict) else {}
        card = card if isinstance(card, dict) else {}
        entities = info.get("entities") or ()
        candidates.append(
            {
                "id": candidate_id,
                "revision": info.get("revision") or card.get("revision"),
                "summary": info.get("summary") or card.get("summary") or "",
                "entities": [str(entity) for entity in entities],
                "role": (
                    "direct"
                    if candidate_id in direct
                    else "support"
                    if candidate_id in support
                    else "background"
                ),
                "reviewable": candidate_id in reviewable,
            }
        )

    target_entities = [
        str(entity)
        for entity in (view.get("target_entities") or view.get("entities") or ())
    ]
    excluded_entities = [str(entity) for entity in view.get("excluded_entities") or ()]
    required_entities = (
        target_entities
        if view.get("intent") == "comparison" and len(target_entities) > 1
        else []
    )
    # The legacy chain trace exposes the proof edges, not the plan's node
    # sequence.  Each proven edge is therefore its own required path.
    required_paths = (
        [[edge["from"], edge["to"]] for edge in paths if "support" in edge]
        if view.get("chain") and paths
        else []
    )

    depends_on = [str(item) for item in view.get("depends_on") or ()]

    reason = part.get("reason")
    if reason is None and part.get("status") != "answered":
        reason = view.get("gap") or view.get("reason")
        if not reason:
            reason = str(part.get("answer") or "").strip()[:200] or None

    return {
        "id": str(part.get("id") or index),
        "question": part.get("question") or (question if index == 1 else ""),
        "required": part.get("required", True),
        "status": part.get("status") or ("answered" if claims else "insufficient"),
        "reason": reason,
        "target_entities": target_entities,
        "excluded_entities": excluded_entities,
        "required_entities": required_entities,
        "required_paths": required_paths,
        "candidates": candidates,
        "claims": claims,
        "paths": paths,
        "depends_on": depends_on,
        "reference_failed": bool(view.get("reference_failed")),
    }


def subquestion_review_shadow(q, result, *, evidence, active_ids, shadow_inputs=None):
    """Build the opt-in, trace-only #11 subquestion review view.

    No model call is made: every subquestion is reviewed with decision=None,
    so a reviewable conflict is recorded as ``not_called`` rather than
    applied.  The view reuses the assembled claims, citation cards, support
    paths and the request's existing citation budget.  Callers only attach
    the returned dict to ``trace``; the answer itself is never touched.
    """

    from . import subquestion_review as review

    rows = result.get("subanswers")
    if not isinstance(rows, list) or not rows:
        rows = [result]
    cards = {
        str(card.get("id")): card
        for card in result.get("citations") or ()
        if isinstance(card, dict) and card.get("id") is not None
    }
    records = []
    shadows = list(shadow_inputs or ())
    for index, part in enumerate(rows, 1):
        shadow = shadows[index - 1] if index - 1 < len(shadows) else None
        records.append(
            _subquestion_shadow_record(
                part, index, q.question, evidence, cards, shadow
            )
        )
    aggregated = review.review_subquestions(
        records,
        None,
        enabled=True,
        active_ids=active_ids,
        citation_budget=q.limit,
    )
    reviewable_requests = sum(
        1
        for part in aggregated.get("subanswers") or ()
        if (part.get("review") or {}).get("status") == "not_called"
    )
    return {
        "mode": "shadow",
        "status": "ok",
        "applied": False,
        "citation_budget": q.limit,
        "coverage": aggregated["coverage"],
        "extra_requests": aggregated["extra_requests"],
        "reviewable_requests": reviewable_requests,
        "terminal_signature": review.terminal_signature(aggregated),
        "projected_status": aggregated["status"],
        "actual_status": result.get("status"),
        "subanswers": aggregated["subanswers"],
        "review": aggregated,
    }


def assemble(q, parts, start):
    # A later retrieval can outlive an earlier revision. Check once more at assembly.
    with store.database() as db:
        published = store.active_ids(db)
    allowed = set()
    cards = {}
    paths = []
    for item in parts:
        contract = subquestion_result.ensure(item)
        claims = item.get("claims") or []
        direct = {pid for claim in claims for pid in claim.get("citations") or ()}
        local_cards = {c["id"]: c for c in (item.pop("citations", None) or ())}
        if item.get("status") == "answered":
            issue = None
            sources = contract.get("context_sources") or ()
            revisions = contract.get("source_revisions") or {}
            if (
                not direct
                or not direct <= local_cards.keys()
                or any(pid not in cards for pid in sources)
                or any(revision not in published for revision in revisions.values())
                or any(c.get("revision") not in published for c in local_cards.values())
            ):
                issue = "来源已更新或缺少可核对的直接出处，请重新查询。"
            elif len(allowed | direct) > q.limit:
                issue = "本次回答的直接引用数量已达上限，请单独查询这个子问。"
            if issue:
                item.update(status="insufficient", answer=issue, claims=[])
                contract["status"] = "insufficient"
                contract["citation_ids"] = []
                contract["context_sources"] = []
                contract["support_paths"] = []
                contract["source_revisions"] = {}
                trace = item.get("trace")
                if isinstance(trace, dict):
                    trace["paths"] = []
                    trace.pop("evidence_links", None)
                    trace.pop("context_sources", None)
                    trace.pop("expansion", None)
                direct.clear()
            else:
                allowed.update(direct)
                cards.update(local_cards)
                paths.extend(contract.get("support_paths") or ())
        item["citation_ids"] = sorted(direct)
    completed = sum(p.get("status") == "answered" for p in parts)
    status = (
        "answered"
        if completed == len(parts)
        else "partial"
        if completed
        else (
            "clarify"
            if any(p.get("status") == "clarify" for p in parts)
            else "insufficient"
        )
    )

    def common(values, empty):
        values = {v for v in values if v not in ("none", None)}
        return (values.pop() if len(values) == 1 else "mixed") if values else empty

    traces = [
        p.get("trace") if isinstance(p.get("trace"), dict) else {} for p in parts
    ]
    measured = [t["retrieval_ms"] for t in traces if t.get("retrieval_ms") is not None]
    return {
        "status": status,
        "answer": "\n".join(
            f"{n}. {p['question']}：{p['answer']}" for n, p in enumerate(parts, 1)
        ),
        "claims": [c for p in parts for c in (p.get("claims") or ())],
        "citations": list(cards.values()),
        "subanswers": parts,
        "trace": {
            "requested": q.mode,
            "selected": common((t.get("selected") for t in traces), None),
            "retrieval_api_calls": call_totals(parts),
            "decision": {
                "provider": common(
                    ((t.get("decision") or {}).get("provider") for t in traces),
                    "none",
                ),
                "reason": "per_subquestion",
            },
            "generator": common((t.get("generator") for t in traces), "none"),
            "entities": list(
                dict.fromkeys(
                    entity
                    for part in parts
                    for entity in subquestion_result.view(part).get("entities") or ()
                )
            ),
            "paths": list(
                {
                    (p["from"], p["predicate"], p["to"], p["support"]): p for p in paths
                }.values()
            ),
            "retrieval_ms": round(sum(measured), 3) if measured else None,
            "elapsed_ms": round((perf_counter() - start) * 1000, 2),
        },
    }
