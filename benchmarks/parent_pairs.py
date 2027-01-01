"""Reproduce the frozen baseline and compare a single qualification change offline."""
import argparse
import json
import sys
import tempfile
from collections import Counter, defaultdict
from functools import partial
from pathlib import Path
from unittest.mock import patch

from app import retrieval
from benchmarks import context_replay as c, parent_qualification, scoped_child, target_stages


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", required=True, type=Path)
    parser.add_argument("--child", action="store_true", help="compare scoped child to parent-only recovery")
    args = parser.parse_args()
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")
    c.acceptance.sanitize_environment()
    sys.addaudithook(offline)
    stats = defaultdict(Counter)
    audit = target_stages.Audit()
    recover = partial(parent_qualification.recover, retrieval._rank_evidence)

    def observe(case, cards, receipt, rank):
        bound = []
        native = c.bind

        def bind(raw, units, plans, *args):
            final = parent_qualification.bind_original(native, raw, units, plans, *args)
            bound.extend(c.replay.shape(t, p) for t, p in zip(units, final, strict=True))
            return final

        with patch.object(retrieval, "_rank_evidence", rank), patch.object(c, "bind", bind):
            result = c.observe(case, cards, receipt)
        result["bound"] = bound or result["local"]
        result["proposal"] = target_stages.proposed(result["local"], receipt)
        return result

    def challenger(case, cards, receipt):
        baseline = observe(case, cards, receipt, recover)
        if not args.child:
            return baseline, None
        return baseline, observe(case, cards, receipt, partial(scoped_child.recover, recover))

    def compare(record, pair, gold):
        baseline, alt = pair
        arm = "A"
        if record["arms"][arm]["ordered_pool"] != baseline["arms"][arm]["ordered_pool"]:
            raise ValueError("parent candidate drift")
        if args.child:
            record = baseline
        else:
            alt = baseline
        old = c.score.measure(record, arm, gold)
        if record["arms"][arm]["ordered_pool"] != alt["arms"][arm]["ordered_pool"]:
            raise ValueError("candidate drift")
        new = c.score.measure(alt, arm, gold)
        audit.add(gold, alt, new)
        if new["ok"] and not old["ok"]:
            if old["stage"] != ("planning" if args.child else "eligibility") or not alt["arms"][arm]["valid"]:
                raise ValueError("unexpected recovery")
        if not new["ok"] and alt["arms"][arm] != record["arms"][arm]:
            raise ValueError("partial change on an unresolved question")
        s = stats[gold.group]
        s.update(n=1, baseline=int(old["ok"]), after=int(new["ok"]),
                 gained=int(new["ok"] and not old["ok"]),
                 lost=int(old["ok"] and not new["ok"]),
                 changed_pass=int(old["ok"] and record["digest"] != alt["digest"]),
                 wrong=int(new["wrong"]), changed=int(record["digest"] != alt["digest"]))

    with tempfile.TemporaryDirectory() as tmp:
        reference = c.run(c.acceptance._runtime_paths(args.runtime.resolve()), Path(tmp),
                          challenger=challenger, compare=compare)
    frozen = Path("benchmarks/results/jev-context-20270101/metrics.json")
    if reference != json.loads(frozen.read_text("utf8")):
        raise ValueError("baseline drift")
    totals = Counter()
    for row in stats.values():
        totals.update(row)
    print(json.dumps(dict(groups=stats, totals=totals, targets=audit.stages,
                          transitions=audit.transitions, failures=audit.failures), indent=2))
    if (totals["n"] != 96 or totals["baseline"] != (68 if args.child else 62) or totals["lost"]
            or totals["wrong"] or totals["changed_pass"] or totals["changed"] != totals["gained"]):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
