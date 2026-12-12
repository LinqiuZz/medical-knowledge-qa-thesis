from benchmarks.compound import evaluate


def test_score_tracks_direct_claims_and_detects_swapped_subanswers():
    case = {"status": "answered", "needs": [{"passage": "a:1"}, {"passage": "a:2"}]}
    ids = {"r.1": "a:1", "r.2": "a:2"}
    rubric = {"a:1": ["甲"], "a:2": ["乙"]}
    claims = [
        {"text": "甲", "citations": ["r.1"]},
        {"text": "乙", "citations": ["r.2"]},
    ]
    parts = [
        {
            "question": "问",
            "answer": c["text"],
            "claims": [c],
            "status": "answered",
            "trace": {"selected": "rag"},
        }
        for c in reversed(claims)
    ]
    body = {
        "status": "answered",
        "answer": "甲，乙",
        "claims": claims,
        "citations": [{"id": p} for p in ids],
        "trace": {"selected": "rag", "retrieval_ms": 1},
        "subanswers": parts,
    }
    row = evaluate(case, body, ids, rubric)
    assert all(row["facets"]) and not row["ok"] and not row["all_bound"]
    body["claims"] = claims[:1]
    assert not evaluate(case, body, ids, rubric)["ok"]
    body["claims"] = [{"text": "甲、乙", "citations": ["r.1"]}]
    assert not evaluate(case, body, ids, rubric)["ok"]
