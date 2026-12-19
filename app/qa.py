from collections import Counter
import json
import os
import re
from time import perf_counter

import httpx

from . import store, textbooks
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

    def done(status, text, claims=None, citations=None):
        trace["elapsed_ms"] = round((perf_counter() - start) * 1000, 2)
        return {
            "status": status,
            "answer": text,
            "claims": claims or [],
            "citations": citations or [],
            "trace": trace,
        }

    guard = boundary(q.question)
    if guard:
        return done(*guard)
    result = retrieve(q, recall, trace)
    if isinstance(result, Gap):
        return done(result.status, result.reason)
    ids, intent = result.ids, result.intent
    catalogue, evidence, paths = result.catalogue, result.evidence, result.paths
    if result.endpoint:
        trace["chain_endpoint"] = result.endpoint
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
    trace["paths"] = list(
        {
            (p["from"], p["predicate"], p["to"], p["support"]): p for p in support_paths
        }.values()
    )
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
    }


def call_totals(items):
    return {
        key: sum(item["trace"].get("retrieval_api_calls", {}).get(key, 0) for item in items if item)
        for key in ("jev_route", "jev_rerank", "qwen")
    }


SUBQUESTION_REVIEW_ENV = "HEARTQA_SUBQUESTION_REVIEW"

_QUALIFICATION_HARD_LIMIT_MAP = {
    "withdrawn": "unpublished",
    "unpublished": "unpublished",
    "revision_mismatch": "unpublished",
    "subject_conflict": "subject_conflict",
    "ambiguous_subject": "subject_conflict",
    "explicit_exclusion": "excluded",
    "quantity_conflict": "numeric_conflict",
    "value_conflict": "numeric_conflict",
    "direction_conflict": "direction_conflict",
    "negation_conflict": "negation_conflict",
    "qualifier_conflict": "qualifier_conflict",
    "ambiguous_relation": "ambiguous_relation",
    "cross_sentence": "cross_sentence",
}
_VALID_ROLES = frozenset({"direct", "support", "background"})


def subquestion_review_shadow_enabled():
    """Only the exact ``shadow`` value opts into the #11 trace-only view."""

    return os.getenv(SUBQUESTION_REVIEW_ENV) == "shadow"


def _subquestion_shadow_record_with_meta(part, index, question, evidence, cards):
    """Project one assembled subanswer into the issue #11 record plus audit metadata.

    Separately records ``direct_eligible`` (qualified as direct evidence) and
    ``legacy_cited`` (already cited by the legacy answer).  Uncited candidates
    are never uniformly promoted to ``direct``; only explicitly qualified or
    soft-reviewable non-background/non-support candidates enter direct scope.
    """
    trace = part.get("trace") or {}
    filter_rows = (trace.get("filter") or {}).get("candidates") or ()
    qualification = trace.get("qualification_shadow")
    qual_ok = isinstance(qualification, dict) and qualification.get("status") == "ok"
    qual_status = (
        str(qualification.get("status"))
        if isinstance(qualification, dict) and qualification.get("status") is not None
        else "absent"
    )

    verdicts_by_id = {}
    qual_eligible_ids = set()
    qual_reviewable_ids = set()
    if qual_ok:
        qual_eligible_ids = {
            str(candidate_id)
            for candidate_id in qualification.get("eligible_ids") or ()
            if candidate_id is not None
        }
        qual_reviewable_ids = {
            str(candidate_id)
            for candidate_id in qualification.get("reviewable_ids") or ()
            if candidate_id is not None
        }
        for verdict in qualification.get("verdicts") or ():
            if isinstance(verdict, dict) and verdict.get("candidate_id") is not None:
                cid = str(verdict["candidate_id"])
                verdicts_by_id[cid] = verdict
                if verdict.get("eligible"):
                    qual_eligible_ids.add(cid)
                if verdict.get("reviewable") and not verdict.get("hard"):
                    qual_reviewable_ids.add(cid)

    candidate_order = []
    seen = set()

    def remember(candidate_id):
        if candidate_id is None:
            return
        candidate_id = str(candidate_id)
        if not candidate_id.strip():
            return
        if candidate_id not in seen:
            seen.add(candidate_id)
            candidate_order.append(candidate_id)

    for row in filter_rows:
        if isinstance(row, dict):
            remember(row.get("id"))
    if qual_ok:
        for verdict in qualification.get("verdicts") or ():
            if isinstance(verdict, dict):
                remember(verdict.get("candidate_id"))
    for candidate_id in trace.get("selected_ids") or ():
        remember(candidate_id)
    for edge in trace.get("paths") or ():
        if isinstance(edge, dict):
            remember(edge.get("support"))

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
    for edge in trace.get("paths") or ():
        if not isinstance(edge, dict):
            continue
        if edge.get("from") is None or edge.get("to") is None:
            continue
        row = {"from": str(edge["from"]), "to": str(edge["to"])}
        if edge.get("support") is not None:
            row["support"] = str(edge["support"])
            support.add(row["support"])
        paths.append(row)

    candidates = []
    candidate_meta = []
    for candidate_id in candidate_order:
        info = evidence.get(candidate_id) if isinstance(evidence, dict) else None
        card = cards.get(candidate_id) if isinstance(cards, dict) else None
        info = info if isinstance(info, dict) else {}
        card = card if isinstance(card, dict) else {}
        source_row = next(
            (
                row
                for row in filter_rows
                if isinstance(row, dict) and str(row.get("id")) == candidate_id
            ),
            {},
        )
        verdict = verdicts_by_id.get(candidate_id)
        legacy_cited = candidate_id in direct
        in_support_path = candidate_id in support

        explicit_role = None
        for source in (info, source_row, card):
            raw_role = source.get("role")
            if isinstance(raw_role, str) and raw_role in _VALID_ROLES:
                explicit_role = raw_role
                break
        is_pure_background = (
            explicit_role == "background"
            or info.get("kind") == "background"
            or source_row.get("kind") == "background"
        )

        verdict_reasons = set()
        if isinstance(verdict, dict):
            if verdict.get("reason") is not None:
                verdict_reasons.add(str(verdict["reason"]))
            for reason_code in verdict.get("seen_reasons") or ():
                if reason_code is not None:
                    verdict_reasons.add(str(reason_code))

        qual_eligible = (
            bool(verdict.get("eligible"))
            if isinstance(verdict, dict)
            else candidate_id in qual_eligible_ids
        )
        qual_hard = bool(verdict.get("hard")) if isinstance(verdict, dict) else False
        qual_reviewable = (
            bool(verdict.get("reviewable"))
            if isinstance(verdict, dict)
            else candidate_id in qual_reviewable_ids
        ) and not qual_hard
        qual_reason = (
            str(verdict.get("reason"))
            if isinstance(verdict, dict) and verdict.get("reason") is not None
            else (
                "semantic_uncertain"
                if qual_reviewable
                else ("supported" if qual_eligible else None)
            )
        )
        qual_hard_limits = sorted(
            {
                _QUALIFICATION_HARD_LIMIT_MAP[r]
                for r in verdict_reasons
                if r in _QUALIFICATION_HARD_LIMIT_MAP
            }
        )

        is_support_only = explicit_role == "support" or (
            in_support_path and not legacy_cited and explicit_role != "direct"
        )
        direct_eligible = (
            not is_pure_background
            and not is_support_only
            and not qual_hard
            and (qual_eligible if qual_ok else legacy_cited)
        )
        reviewable_for_direct = (
            qual_reviewable
            and not is_pure_background
            and not is_support_only
            and not qual_hard
        )
        provisional_direct = (
            reviewable_for_direct and not legacy_cited and not direct_eligible
        )

        if is_pure_background:
            role = "background"
        elif is_support_only:
            role = "support"
        elif qual_hard:
            # A qualification hard reject is unusable as direct evidence even
            # when the legacy answer already cited it.  Keeping the hard limits
            # on the candidate lets the review layer explain and enforce the
            # specific rejection reason instead of silently accepting the legacy
            # citation.
            role = "background"
        elif legacy_cited or direct_eligible or reviewable_for_direct:
            role = "direct"
        elif in_support_path:
            role = "support"
        else:
            role = "background"

        revision = info.get("revision") or card.get("revision")
        if revision is None and isinstance(verdict, dict) and verdict.get("revision"):
            revision = verdict.get("revision")
        published = True
        if (
            info.get("published") is False
            or card.get("published") is False
            or source_row.get("published") is False
            or "unpublished" in qual_hard_limits
        ):
            published = False

        entities = info.get("entities") or source_row.get("entities") or ()
        candidate_entry = {
            "id": candidate_id,
            "revision": revision,
            "summary": info.get("summary") or card.get("summary") or "",
            "entities": [str(entity) for entity in entities],
            "role": role,
            "direct_eligible": direct_eligible,
            "legacy_cited": legacy_cited,
            "reviewable": reviewable_for_direct,
            "published": published,
        }
        if qual_hard_limits:
            candidate_entry["hard_limits"] = qual_hard_limits
        if provisional_direct:
            candidate_entry["provisional_direct"] = True
        candidates.append(candidate_entry)

        adapter_drop_reason = None
        if is_pure_background:
            adapter_drop_reason = "background_only"
        elif is_support_only:
            adapter_drop_reason = "support_only"
        elif qual_hard:
            adapter_drop_reason = qual_reason or (
                qual_hard_limits[0] if qual_hard_limits else "qualification_hard_reject"
            )
        elif not legacy_cited and not direct_eligible and not reviewable_for_direct:
            filter_reasons = source_row.get("reasons") or ()
            if filter_reasons:
                adapter_drop_reason = str(filter_reasons[0])
            else:
                adapter_drop_reason = "not_direct_eligible"

        candidate_meta.append(
            {
                "candidate_id": candidate_id,
                "qualification": {
                    "status": qual_status,
                    "eligible": qual_eligible,
                    "reviewable": qual_reviewable,
                    "hard": qual_hard,
                    "reason": qual_reason,
                    "seen_reasons": sorted(verdict_reasons),
                },
                "adapter": {
                    "direct_eligible": direct_eligible,
                    "legacy_cited": legacy_cited,
                    "role": role,
                    "reviewable": reviewable_for_direct,
                    "provisional_direct": provisional_direct,
                    "hard_limits": qual_hard_limits,
                    "drop_reason": adapter_drop_reason,
                },
            }
        )

    target_entities = [
        str(entity)
        for entity in (trace.get("target_entities") or trace.get("entities") or ())
    ]
    excluded_entities = [
        str(mention.get("entity_id"))
        for mention in (trace.get("roles") or ())
        if isinstance(mention, dict)
        and mention.get("role") == "excluded"
        and mention.get("entity_id") is not None
    ]
    required_entities = (
        target_entities
        if trace.get("intent") == "comparison" and len(target_entities) > 1
        else []
    )
    # The legacy chain trace exposes the proof edges, not the plan's node
    # sequence.  Each proven edge is therefore its own required path.
    required_paths = (
        [[edge["from"], edge["to"]] for edge in paths if "support" in edge]
        if trace.get("chain") and paths
        else []
    )

    depends = trace.get("depends_on")
    if depends is None:
        depends_on = []
    elif isinstance(depends, (list, tuple, set)):
        depends_on = [str(item) for item in depends]
    else:
        depends_on = [str(depends)]

    reason = part.get("reason")
    if reason is None and part.get("status") != "answered":
        reason = trace.get("gap") or trace.get("reason")
        if not reason:
            reason = str(part.get("answer") or "").strip()[:200] or None

    record = {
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
        "reference_failed": bool(trace.get("reference_failed")),
    }
    return record, candidate_meta


def _subquestion_shadow_record(part, index, question, evidence, cards):
    """Project one assembled subanswer into the issue #11 plain record."""
    record, _ = _subquestion_shadow_record_with_meta(
        part, index, question, evidence, cards
    )
    return record


def subquestion_review_shadow(
    q,
    result,
    *,
    evidence,
    active_ids,
    decisions=None,
    reviewer=None,
):
    """Build the opt-in, trace-only #11 subquestion review view.

    No model call is made by default: when both ``decisions`` and ``reviewer``
    are None, every subquestion is reviewed with decision=None, so a reviewable
    conflict is recorded as ``not_called`` rather than applied.  Tests may pass
    an offline simulated ``reviewer(request)`` callback or ``decisions`` map to
    verify that reviewable direct candidates reach the review layer even when
    legacy claims are empty.  Callers only attach the returned dict to
    ``trace``; the real answer itself is never touched.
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
    meta_by_sid = {}
    pool_by_sid = {}
    requests_by_sid = {}
    resolved_decisions = dict(decisions or {})

    for index, part in enumerate(rows, 1):
        record, candidate_meta = _subquestion_shadow_record_with_meta(
            part, index, q.question, evidence, cards
        )
        sid = record["id"]
        records.append(record)
        meta_by_sid[sid] = candidate_meta
        pool_by_sid[sid] = review.explain_review_pool(record, active_ids=active_ids)
        request = review.build_request(record, active_ids=active_ids)
        requests_by_sid[sid] = request
        if sid not in resolved_decisions and reviewer is not None and request is not None:
            resolved_decisions[sid] = reviewer(request)

    aggregated = review.review_subquestions(
        records,
        resolved_decisions or None,
        enabled=True,
        active_ids=active_ids,
        citation_budget=q.limit,
    )

    audit = []
    overall_rejections = Counter()
    for part in aggregated.get("subanswers") or ():
        sid = str(part["id"])
        meta_rows = meta_by_sid.get(sid) or []
        pool_rows = pool_by_sid.get(sid) or ()
        pool_map = {row["candidate_id"]: row for row in pool_rows}
        pool_ids = {
            row["candidate_id"] for row in pool_rows if row.get("in_review_pool")
        }
        request = requests_by_sid.get(sid)
        # A candidate in the frozen review pool is only "sent" when a review
        # call actually happened.  Building a request while no reviewer or
        # decision was supplied stays confined to the pool (not_called).
        review_called = int((part.get("review") or {}).get("calls") or 0) > 0
        sent_ids = (
            set(request["candidate_ids"]) if request and review_called else set()
        )
        direct_cites = set(part.get("direct_citations") or ())
        support_cites = set(part.get("support_citations") or ())
        background_ids = set(part.get("background") or ())
        part_status = part.get("status")
        part_reason = part.get("reason")
        issue_by_cid = {}
        for issue in part.get("issues") or ():
            cid = issue.get("citation")
            if cid is not None and str(cid) not in issue_by_cid:
                issue_by_cid[str(cid)] = str(issue.get("reason"))

        part_rejections = Counter()
        audited_candidates = []
        for item in meta_rows:
            cid = item["candidate_id"]
            qual = item["qualification"]
            adap = item["adapter"]
            pool = pool_map.get(cid) or {
                "in_review_pool": False,
                "hard_limits": [],
                "drop_reason": "not_in_record",
            }
            cited_direct = cid in direct_cites
            cited_support = cid in support_cites
            in_bg = cid in background_ids

            agg_drop = None
            if not cited_direct:
                if cid in issue_by_cid:
                    agg_drop = issue_by_cid[cid]
                elif cited_support:
                    agg_drop = "support_only"
                elif in_bg:
                    agg_drop = "background_only"
                elif pool["hard_limits"]:
                    agg_drop = pool["hard_limits"][0]
                elif part_status != "answered":
                    agg_drop = part_reason or "subquestion_insufficient"
                else:
                    agg_drop = "not_cited_in_aggregate"

            elimination_stage = None
            elimination_reason = None
            if cited_direct:
                final_disposition = "direct_cited"
            elif cited_support:
                final_disposition = "support_cited"
            elif cid in pool_ids:
                final_disposition = "review_pool"
            elif adap["direct_eligible"]:
                final_disposition = "eligible_uncited"
                elimination_stage = "aggregate"
                elimination_reason = agg_drop
            else:
                final_disposition = "eliminated"
                if qual["hard"] and qual["reason"]:
                    elimination_stage = "qualification"
                    elimination_reason = qual["reason"]
                elif pool["hard_limits"]:
                    elimination_stage = "review_entry"
                    elimination_reason = pool["hard_limits"][0]
                elif adap["drop_reason"]:
                    elimination_stage = "adapter"
                    elimination_reason = adap["drop_reason"]
                elif pool["drop_reason"]:
                    elimination_stage = "review_entry"
                    elimination_reason = pool["drop_reason"]
                else:
                    elimination_stage = "aggregate"
                    elimination_reason = agg_drop

            if elimination_reason is not None:
                part_rejections[elimination_reason] += 1
                overall_rejections[elimination_reason] += 1

            audited_candidates.append(
                {
                    "candidate_id": cid,
                    "qualification": qual,
                    "adapter": adap,
                    "review_entry": {
                        "in_review_pool": bool(pool["in_review_pool"]),
                        "sent_to_review": cid in sent_ids,
                        "hard_limits": list(pool["hard_limits"]),
                        "drop_reason": pool["drop_reason"],
                    },
                    "aggregate": {
                        "cited_direct": cited_direct,
                        "cited_support": cited_support,
                        "background": in_bg,
                        "subquestion_status": part_status,
                        "subquestion_reason": part_reason,
                        "drop_reason": agg_drop,
                    },
                    "final_disposition": final_disposition,
                    "elimination_stage": elimination_stage,
                    "elimination_reason": elimination_reason,
                }
            )

        audit.append(
            {
                "subquestion_id": sid,
                "question": part.get("question") or "",
                "status": part_status,
                "reason": part_reason,
                "candidate_ids": [item["candidate_id"] for item in meta_rows],
                "counts": {
                    "candidate_count": len(meta_rows),
                    "eligible_count": sum(
                        1 for item in meta_rows if item["adapter"]["direct_eligible"]
                    ),
                    "legacy_cited_count": sum(
                        1 for item in meta_rows if item["adapter"]["legacy_cited"]
                    ),
                    "review_pool_count": sum(
                        1 for item in audited_candidates if item["review_entry"]["in_review_pool"]
                    ),
                    "sent_to_review_count": len(sent_ids),
                    "review_calls": int((part.get("review") or {}).get("calls") or 0),
                    "aggregate_direct_count": len(direct_cites),
                },
                "rejection_reasons": dict(sorted(part_rejections.items())),
                "candidates": audited_candidates,
            }
        )

    # "reviewable" means a non-empty frozen pool (a request could be built),
    # not that the request was dispatched.  The dispatched counts are
    # sent_to_review_count / review_calls / extra_requests.
    reviewable_requests = sum(
        1 for item in audit if item["counts"]["review_pool_count"] > 0
    )
    summary = {
        "candidate_count": sum(item["counts"]["candidate_count"] for item in audit),
        "eligible_count": sum(item["counts"]["eligible_count"] for item in audit),
        "legacy_cited_count": sum(item["counts"]["legacy_cited_count"] for item in audit),
        "review_pool_count": sum(item["counts"]["review_pool_count"] for item in audit),
        "sent_to_review_count": sum(
            item["counts"]["sent_to_review_count"] for item in audit
        ),
        "review_calls": aggregated["extra_requests"],
        "rejection_reasons": dict(sorted(overall_rejections.items())),
    }
    return {
        "mode": "shadow",
        "status": "ok",
        "applied": False,
        "citation_budget": q.limit,
        "coverage": aggregated["coverage"],
        "extra_requests": aggregated["extra_requests"],
        "reviewable_requests": reviewable_requests,
        "summary": summary,
        "audit": audit,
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
        direct = {pid for claim in item["claims"] for pid in claim["citations"]}
        local_cards = {c["id"]: c for c in item.pop("citations")}
        if item["status"] == "answered":
            issue = None
            if (
                not direct
                or not direct <= local_cards.keys()
                or any(
                    pid not in cards for pid in item["trace"].get("context_sources", [])
                )
                or any(c["revision"] not in published for c in local_cards.values())
            ):
                issue = "来源已更新或缺少可核对的直接出处，请重新查询。"
            elif len(allowed | direct) > q.limit:
                issue = "本次回答的直接引用数量已达上限，请单独查询这个子问。"
            if issue:
                item.update(status="insufficient", answer=issue, claims=[])
                item["trace"]["paths"] = []
                item["trace"].pop("evidence_links", None)
                item["trace"].pop("context_sources", None)
                item["trace"].pop("expansion", None)
                direct.clear()
            else:
                allowed.update(direct)
                cards.update(local_cards)
                paths.extend(item["trace"]["paths"])
        item["citation_ids"] = sorted(direct)
    completed = sum(p["status"] == "answered" for p in parts)
    status = (
        "answered"
        if completed == len(parts)
        else "partial"
        if completed
        else (
            "clarify"
            if any(p["status"] == "clarify" for p in parts)
            else "insufficient"
        )
    )

    def common(values, empty):
        values = {v for v in values if v not in ("none", None)}
        return (values.pop() if len(values) == 1 else "mixed") if values else empty

    traces = [p["trace"] for p in parts]
    measured = [t["retrieval_ms"] for t in traces if t["retrieval_ms"] is not None]
    return {
        "status": status,
        "answer": "\n".join(
            f"{n}. {p['question']}：{p['answer']}" for n, p in enumerate(parts, 1)
        ),
        "claims": [c for p in parts for c in p["claims"]],
        "citations": list(cards.values()),
        "subanswers": parts,
        "trace": {
            "requested": q.mode,
            "selected": common((t["selected"] for t in traces), None),
            "retrieval_api_calls": call_totals(parts),
            "decision": {
                "provider": common((t["decision"]["provider"] for t in traces), "none"),
                "reason": "per_subquestion",
            },
            "generator": common((t["generator"] for t in traces), "none"),
            "entities": list(dict.fromkeys(i for t in traces for i in t["entities"])),
            "paths": list(
                {
                    (p["from"], p["predicate"], p["to"], p["support"]): p for p in paths
                }.values()
            ),
            "retrieval_ms": round(sum(measured), 3) if measured else None,
            "elapsed_ms": round((perf_counter() - start) * 1000, 2),
        },
    }
