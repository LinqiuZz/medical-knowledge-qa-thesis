"""Read-only triage of qualification failures from the sealed E2 replay.

No model calls, no adjudication, no changes to eligible evidence.  Gold is
joined only after all predictions are captured.  A gold label is a lead for
source review, not proof that the qualifier made a mistake.
"""
from collections import Counter

from app.qualification import HARD_REASONS, may_override_with_semantic_review
from benchmarks.retrieval import key


def capture(answer, cards):
    """Capture the exact legacy and shadow candidate lists, without text."""
    units = []
    for part in answer.get("subanswers") or [answer]:
        trace = part["trace"]
        legacy = trace.get("filter", {}).get("candidates", [])
        ids = [c["id"] for c in legacy]
        names = [key(cards[i]) if i in cards else "unpublished" for i in ids]
        shadow = trace.get("qualification_shadow") or {}
        state = shadow.get("status", "missing")
        verdicts = {}
        if state == "ok":
            ordered = shadow.get("ordered_candidates", [])
            rows = shadow.get("verdicts", [])
            if (len(ids) != len(set(ids)) or len(names) != len(set(names))
                    or len(ordered) != len(ids) or len(rows) != len(ids)
                    or [o.get("id") for o in ordered] != ids
                    or [v.get("candidate_id") for v in rows] != ids
                    or any(o.get("revision") != v.get("revision")
                           or (o["id"] in cards
                               and o.get("revision") != cards[o["id"]]["revision"])
                           for o, v in zip(ordered, rows, strict=True))
                    or shadow.get("comparison", {}).get("status") != "ok"):
                state = "unpaired"
            else:
                verdicts = dict(zip(ids, rows, strict=True))
        candidates = []
        for c, name in zip(legacy, names, strict=True):
            v = verdicts.get(c["id"], {})
            reason = v.get("reason")
            if not v:
                category = "unassessed"
            elif v.get("hard") is True or reason in HARD_REASONS:
                category = "hard_reject"
            elif v.get("eligible") is True:
                category = "shadow_eligible"
            elif v.get("reviewable") is True and may_override_with_semantic_review(reason):
                category = "semantic_reviewable"
            else:
                category = "other_reject"
            candidates.append(dict(
                source_key=name, candidate_id=c["id"],
                revision=cards.get(c["id"], {}).get("revision"),
                legacy_eligible=bool(c.get("eligible")),
                legacy_reasons=c.get("reasons", []),
                category=category, reason=reason,
                seen_reasons=v.get("seen_reasons", []),
                span=v.get("span"),
            ))
        units.append(dict(status=state, reason=shadow.get("reason"),
                          mapping=shadow.get("mapping"),
                          candidate_order_sha256=shadow.get("candidate_order_sha256"),
                          candidates=candidates))
    return units


def audit_case(gold, outcome, units):
    """Triage each blocked subquestion without unioning alternative proofs."""
    if outcome["stage"] != "eligibility":
        return None
    if gold.status != "answered" or len(gold.units) != len(units):
        raise ValueError("eligibility stage without aligned positive units")
    blocked = []
    for index, (g, u) in enumerate(zip(gold.units, units, strict=True), 1):
        by_key = {c["source_key"]: c for c in u["candidates"]}
        if len(by_key) != len(u["candidates"]):
            raise ValueError("ambiguous evidence key in frozen candidate pool")
        observed = set(by_key)
        legacy = {k for k, c in by_key.items() if c["legacy_eligible"]}
        options = [set(o) for o in g.direct_options if set(o) <= observed]
        if not options:
            raise ValueError("eligibility stage without complete candidate option")
        if any(o <= legacy for o in options):
            continue
        missing = [o - legacy for o in options]
        classifications = []
        for full, option in zip(options, missing, strict=True):
            categories = {by_key[k]["category"] for k in option}
            retained_categories = {by_key[k]["category"] for k in full & legacy}
            if categories == {"shadow_eligible"}:
                label = "shadow_supports_option"
            elif categories <= {"shadow_eligible", "semantic_reviewable"}:
                label = "semantic_review_option"
            elif "unassessed" in categories:
                label = "unassessed_option"
            else:
                label = "rejected_option"
            classifications.append(dict(
                missing=sorted(option), classification=label,
                shadow_complete=(categories | retained_categories == {"shadow_eligible"}),
                legacy_survivors_shadow_conflict=sorted(
                    k for k in full & legacy if by_key[k]["category"] != "shadow_eligible")))
        all_gold = set().union(*map(set, g.direct_options))
        blocked.append(dict(
            subquestion=index, shadow_status=u["status"], shadow_reason=u["reason"],
            mapping=u["mapping"], order_digest=u["candidate_order_sha256"],
            options=classifications,
            blocked_gold=[by_key[k] for k in sorted(set().union(*missing))],
            outside_gold_shadow_additions=[
                c for k, c in by_key.items() if k not in all_gold
                and not c["legacy_eligible"] and c["category"] == "shadow_eligible"],
        ))
    if not blocked:
        raise ValueError("eligibility stage without a blocked subquestion")
    return dict(id=gold.id, group=gold.group, blocked_units=blocked)


def summarize(stages, cases):
    rows = [r for r in cases if r is not None]
    if len(rows) != stages.get("eligibility", 0):
        raise ValueError("missing eligibility case diagnostics")
    groups = Counter(r["group"] for r in rows)
    categories, options, statuses, reasons = Counter(), Counter(), Counter(), Counter()
    for row in rows:
        for unit in row["blocked_units"]:
            statuses[unit["shadow_status"]] += 1
            for candidate in unit["blocked_gold"]:
                categories[candidate["category"]] += 1
                if candidate["reason"]:
                    reasons[candidate["reason"]] += 1
            for option in unit["options"]:
                options[option["classification"]] += 1
    return dict(evidence_class="development", model_calls=0,
                release_authorized=False, first_failure_counts=dict(stages),
                qualification_cases=len(rows), groups=dict(groups),
                blocked_subquestions=sum(statuses.values()), shadow_status=dict(statuses),
                blocked_gold_candidate_categories=dict(categories),
                blocked_gold_reason_counts=dict(reasons),
                proof_option_categories=dict(options), cases=rows,
                limitation="Gold options are review leads, not proof of false rejection. "
                           "Unassessed or hard rejected evidence cannot be model-released. "
                           "No independent holdout or end-to-end gain is measured.")
