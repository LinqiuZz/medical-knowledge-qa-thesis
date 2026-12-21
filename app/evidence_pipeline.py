"""Join existing per-question diagnostics without changing the live response."""


def diagnose(result, *, qualification_shadows=None):
    trace = result["trace"]
    plan = trace.get("plan_contract", {})
    review = trace.get("subquestion_review", {})
    rows = result.get("subanswers") or [result]
    diffs = plan.get("report", {}).get("diffs", [])
    checked = review.get("subanswers", [])
    report = {"mode": "shadow", "applied": False, "extra_requests": 0,
              "status": "fallback", "units": []}
    if plan.get("status") != "ok" or len(diffs) != len(rows):
        return {**report, "reason": "plan_unavailable"}
    if review.get("status") != "ok" or len(checked) != len(rows):
        return {**report, "reason": "review_unavailable"}
    published = {card["id"]: card.get("revision") for card in result.get("citations", [])}
    for index, (row, diff, audit) in enumerate(zip(rows, diffs, checked)):
        local = row.get("trace", {})
        if qualification_shadows is None:
            # Standalone diagnostic replay of a saved public trace.
            qualification = local.get("qualification_shadow", {})
        else:
            side = qualification_shadows.get(index + 1, qualification_shadows.get(str(index + 1), {}))
            qualification = side.get("qualification_shadow", side)
        pool = local.get("final_candidates", [])
        verdicts = qualification.get("verdicts", [])
        eligible = {v["candidate_id"] for v in verdicts if v["eligible"] and not v["hard"]}
        direct = list(dict.fromkeys(cid for claim in row.get("claims", [])
                                    for cid in claim.get("citations", [])))
        reason = None
        if diff["index"] != index or diff["validated"] != diff["actual"]:
            reason = "target_mismatch"
        elif not diff["actual"] or len(diff["actual"]) != 1:
            reason = "ambiguous_target"
        elif not pool:
            reason = "empty_recall"
        elif qualification.get("status") != "ok":
            reason = qualification.get("reason", "qualification_unavailable")
        elif qualification.get("target") != diff["actual"][0]:
            reason = "qualification_target_mismatch"
        elif qualification.get("candidate_count") != len(pool):
            reason = "candidate_count_mismatch"
        elif [v["candidate_id"] for v in verdicts] != pool or len(set(pool)) != len(pool):
            reason = "candidate_mismatch"
        elif not eligible:
            reason = "no_qualified_evidence"
        elif not direct:
            reason = "assembly_gap"
        elif not set(direct) <= eligible & published.keys():
            reason = "unqualified_citation"
        elif any(not v.get("revision") or v["revision"] != published[v["candidate_id"]]
                 for v in verdicts if v["candidate_id"] in direct):
            reason = "citation_revision_mismatch"
        elif str(audit.get("id")) != str(row.get("id") or index + 1):
            reason = "review_unit_mismatch"
        elif audit.get("status") != "answered" or set(audit.get("direct_citations", [])) != set(direct):
            reason = "review_mismatch"
        report["units"].append({
            "index": index, "raw": diff["raw"], "validated": diff["validated"],
            "actual": diff["actual"], "candidates": list(pool), "direct": direct,
            "qualified": [cid for cid in pool if cid in eligible], "reason": reason,
        })
    report["status"] = "fallback" if any(unit["reason"] for unit in report["units"]) else "ok"
    return report
