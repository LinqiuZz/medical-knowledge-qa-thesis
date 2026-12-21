"""Offline #85 paired diagnostic.

The ``controlled`` arm injects one annotated relation for a single rewritten
question through an internal monkeypatch (not a full hand-authored plan).
``--holdout`` selects the development-time synthetic extra set in
``paired_holdout.json`` (not an independent or preregistered holdout).
"""
import hashlib
import json
import os
import runpy
import statistics
import subprocess
import sys
from contextlib import nullcontext
from pathlib import Path
from time import perf_counter
from unittest.mock import patch

from app import chain, gateway, planning, store, workflow
from app.models import Question
from app.recall import Recall

BASE_COMMIT = "4a47a267bd17af0eafd50157e12fcfec32786412"
REFERENCE_COMMIT = "90f0be66a14f1188e6b6ebabcd12ff1d8342d375"


def _git(*args):
    try:
        result = subprocess.run(["git", *args], capture_output=True, text=True, timeout=10)
    except (OSError, subprocess.SubprocessError):
        return None
    return result.stdout.strip() if result.returncode == 0 else None


def git_binding():
    """Candidate commit/tree, dirty flag and comparison baselines for the JSON."""
    commit = _git("rev-parse", "HEAD")
    tree = _git("rev-parse", "HEAD^{tree}")
    status = _git("status", "--porcelain")
    return {
        "candidate_commit": commit,
        "candidate_tree": tree,
        "dirty": None if status is None else bool(status),
        "baseline": BASE_COMMIT,
        "base_commit": _git("rev-parse", "--verify", f"{BASE_COMMIT}^{{commit}}"),
        "base_tree": _git("rev-parse", "--verify", f"{BASE_COMMIT}^{{tree}}"),
        "reference_commit": _git("rev-parse", "--verify", f"{REFERENCE_COMMIT}^{{commit}}"),
    }


def evaluate(db, holdout=False):
    os.environ.update(ECG_DB=str(db), ECG_SEED_PROFILE="textbooks")
    if not db.exists():
        store.init()
    with store.database() as connection:
        _, _, evidence, _ = store.snapshot(connection)
    cases = runpy.run_path("tests/test_paired_evidence.py")["CASES"]
    labels = [True, True, True, False, False]
    if holdout:
        cases, labels = zip(*json.loads(Path(__file__).with_name("paired_holdout.json").read_text("utf-8")))
    edge = {"subject": "HEART", "predicate": "主要体循环泵", "object": "LV"}
    support = {pid for pid, card in evidence.items() if edge in card["relations"]}
    endpoint = {pid for pid, card in evidence.items() if card["entities"][0] == "LV"
                and card["kind"] == "definition"}
    assert support and endpoint
    report = {"passages": len(evidence), "model": "not_run",
              "extra_development_set": bool(holdout), **git_binding(), "arms": {}}
    snapshot_payload = {
        pid: {
            key: evidence[pid].get(key)
            for key in ("id", "revision", "kind", "entities", "relations",
                        "summary", "source")
        }
        for pid in sorted(evidence)
    }
    for name, data in (("cases", list(cases)), ("snapshot", snapshot_payload)):
        report[name + "_sha256"] = hashlib.sha256(
            json.dumps(data, ensure_ascii=False, sort_keys=True).encode("utf-8")
        ).hexdigest()
    gateway_calls = {"post": 0, "stream": 0}

    def forbidden_gateway(kind):
        def call(*args, **kwargs):
            gateway_calls[kind] += 1
            raise AssertionError("external call")
        return call

    for limit in (4, 16):
        for arm in (("original", "shadow") if holdout else ("original", "shadow", "controlled")):
            rows = []
            for index, text in enumerate(cases):
                q = Question(question=text, mode="rag", decision="local", semantic=False,
                             rerank=False, generator="extract", candidate_limit=limit,
                             save_history=False)
                # Only the annotated rewrite has a controlled relation span.
                control = nullcontext()
                if arm == "controlled" and index == 1:
                    plan = chain.Plan((chain.Step(edge["predicate"]),), None, ((2, 10),))
                    control = patch.object(planning, "_relation_plan", return_value=plan)
                flag = "shadow" if arm == "shadow" else "off"
                with (
                    patch.dict(os.environ, HEARTQA_EVIDENCE_PIPELINE=flag),
                    control,
                    patch.object(gateway, "post", side_effect=forbidden_gateway("post")) as post,
                    patch.object(gateway, "stream", side_effect=forbidden_gateway("stream")) as stream,
                ):
                    start = perf_counter()
                    result = workflow.answer(q, Recall(None))
                    elapsed = (perf_counter() - start) * 1000
                    assert not post.called and not stream.called
                trace = result["trace"]
                direct = {cid for claim in result["claims"] for cid in claim["citations"]}
                cited = {c["id"] for c in result["citations"]}
                answered = result["status"] == "answered"
                positive = labels[index]
                wrong = answered and (direct != cited or not direct <= evidence.keys()
                                      or not direct & support or not direct & endpoint)
                strict = (answered and "左心室" in result["answer"] and not wrong) if positive else (
                    result["status"] == "insufficient" and not cited and not result["claims"])
                proposal = (trace.get("evidence_pipeline") or {}).get("proposal", {})
                proposed = proposal.get("status") == "supported"
                proposed_ids = set(proposal.get("direct", []))
                bad_proof = proposed and (
                    not proposed_ids <= set(trace.get("final_candidates", []))
                    or not proposed_ids & support or not proposed_ids & endpoint
                    or proposal.get("answer") != "左心室"
                )
                if positive:
                    projected_strict = (not bad_proof) if proposed else strict
                else:
                    projected_strict = (not answered and not proposed
                                        and not cited and not result["claims"])
                rows.append({"projected_strict": projected_strict,
                             "projected_false_allow": not positive and (answered or proposed),
                             "projected_false_refusal": positive and not (answered or proposed),
                             "projected_wrong_citation": wrong or bad_proof,
                             "proposal": proposal, "index": index, "status": result["status"], "direct": sorted(direct),
                             "strict": strict, "false_refusal": positive and not answered,
                             "false_allow": not positive and answered, "wrong_citation": wrong,
                             "elapsed_ms": round(elapsed, 2), "gap": trace.get("gap"),
                             "candidates": trace.get("final_candidates"), "paths": trace.get("paths"),
                             "pipeline": trace.get("evidence_pipeline")})
            times = sorted(r["elapsed_ms"] for r in rows)
            report["arms"][f"{arm}-{limit}"] = {
                **{key: sum(r[key] for r in rows) for key in
                   ("strict", "false_refusal", "false_allow", "wrong_citation", "projected_strict",
                    "projected_false_allow", "projected_false_refusal", "projected_wrong_citation")},
                "p50_ms": statistics.median(times), "p95_ms": times[-1],
                "external_calls": gateway_calls["post"] + gateway_calls["stream"],
                "external_calls_source": "gateway_mock_counter",
                "external_cost": None, "external_cost_measured": False,
                "rows": rows,
            }
    return report


if __name__ == "__main__":
    output = evaluate(Path(sys.argv[1]), "--holdout" in sys.argv)
    Path(sys.argv[2]).write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf8")
    for key, value in output["arms"].items():
        print(key, {k: v for k, v in value.items() if k != "rows"})