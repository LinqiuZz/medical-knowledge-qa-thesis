"""Pair relation certificates against #161, attributing only complete gains."""
import argparse
from collections import Counter, defaultdict
from functools import partial
from contextlib import nullcontext
import json
from pathlib import Path
import sys
import tempfile
from unittest.mock import patch

from app import retrieval
from benchmarks import context_replay as c, directed_proof, parent_qualification, scoped_child


def require(value, message):
    if not value:
        raise ValueError(message)


def run(runtime, *, attributes=False):
    parent = partial(parent_qualification.recover, retrieval._rank_evidence)
    prior = partial(scoped_child.recover, parent)
    candidate = partial(directed_proof.recover, prior)
    bind = partial(parent_qualification.bind_original, c.bind)
    if attributes:
        from benchmarks import attribute_evidence
        prior = candidate
        candidate = partial(attribute_evidence.recover, prior)
    stats = defaultdict(Counter)
    outcomes = {}
    stages = defaultdict(Counter)

    def challenger(case, cards, receipt):
        predictions = []
        for rank in (prior, candidate):
            pair = (patch.object(c.hierarchy, "prove", partial(attribute_evidence.named_pair, c.hierarchy.prove))
                    if attributes and rank is candidate else nullcontext())
            with pair, patch.object(c, "bind", bind), patch.object(retrieval, "_rank_evidence", rank):
                predictions.append(c.observe(case, cards, receipt))
        return predictions

    def score(main, alternatives, gold):
        previous, current = alternatives
        m, a, b = [c.score.measure(x, "A", gold) for x in (main, previous, current)]
        for first, second, x, y in [(main, previous, m, a), (previous, current, a, b)]:
            old, new = first["arms"]["A"], second["arms"]["A"]
            require(old["ordered_pool"] == new["ordered_pool"], "candidate drift")
            require(not x["ok"] or (y["ok"] and first["digest"] == second["digest"]),
                    "changed a passing answer")
            require(y["ok"] or (old == new and first["digest"] == second["digest"]),
                    "changed an unresolved answer")
            require(not y["wrong"] and (not y["ok"] or new["valid"]), "unsafe answer")
        if b["ok"] and not a["ok"]:
            require(a["stage"] == "eligibility", "unexpected stage")
        stages[gold.group][b["stage"]] += 1
        outcomes[gold.id] = "prior" if a["ok"] else "directed" if b["ok"] else "remaining"
        stats[gold.group].update(n=1, main=int(m["ok"]), prior=int(a["ok"]), after=int(b["ok"]),
                                 gained=int(b["ok"] and not a["ok"]),
                                 lost=int(a["ok"] and not b["ok"]), wrong=int(b["wrong"]),
                                 changed_pass=int(a["ok"] and previous["digest"] != current["digest"]))

    with tempfile.TemporaryDirectory() as tmp:
        reference = c.run(c.acceptance._runtime_paths(runtime.resolve()), Path(tmp),
                          qualification_audit=True, challenger=challenger, compare=score)
    audit = reference.pop("qualification_audit")
    frozen = Path("benchmarks/results/jev-context-20270101/metrics.json")
    require(reference == json.loads(frozen.read_text("utf8")), "main changed")
    attribution = defaultdict(Counter)
    for case in audit["cases"]:
        bucket = attribution[outcomes[case["id"]]]
        bucket["cases"] += 1
        for unit in case["blocked_units"]:
            bucket["units"] += 1
            bucket[unit["shadow_reason"] or unit["shadow_status"]] += 1
            for item in unit["blocked_gold"]:
                bucket[item["category"]] += 1
    totals = Counter()
    for row in stats.values():
        totals.update(row)
    require(totals["n"] == len(outcomes) == 96 and totals["prior"] == (72 if attributes else 70), "prior drift")
    require(sum(v["units"] for v in attribution.values()) == audit["blocked_subquestions"],
            "incomplete attribution")
    return dict(totals=totals, groups=stats, blocked=attribution, after_stages=stages,
                model_calls=reference["calls"], before_stages=audit["first_failure_counts"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", required=True, type=Path)
    parser.add_argument("--attributes", action="store_true")
    args = parser.parse_args()
    c.acceptance.sanitize_environment()
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")
    sys.addaudithook(offline)
    print(json.dumps(run(args.runtime, attributes=args.attributes), indent=2))
