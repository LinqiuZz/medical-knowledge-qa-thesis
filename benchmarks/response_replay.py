"""Controlled interface test, not a replacement for upstream planning."""
import argparse
from collections import Counter, defaultdict
from dataclasses import replace
from functools import partial
import json
from pathlib import Path
import sys
import tempfile
from unittest.mock import patch

from app import retrieval
from benchmarks import attribute_evidence as attr, context_replay as c
from benchmarks import directed_proof, parent_qualification, scoped_child


def controlled_input(text, query):
    """Counterfactual only, downstream of the actual candidate collection."""
    if (query.dimension == "definition" and query.intent == "definition"
            and not (query.path or query.aspect or query.direct or query.context or query.scope or query.excluded)
            and query.required == "反映|心房|心室" and query.property_match
            and len(query.ids) == 1 and query.property_match.subject == query.ids[0]
            and "反应" in text and not any(word in text for word in (
                "反映", "心房", "心室", "心电", "波形", "对应"))):
        return replace(query, intent="context", dimension=None, required=None)
    return query


def run(runtime):
    parent = partial(parent_qualification.recover, retrieval._rank_evidence)
    scoped = partial(scoped_child.recover, parent)
    prior = partial(directed_proof.recover, scoped)
    bind = partial(parent_qualification.bind_original, c.bind)
    pair = partial(attr.named_pair, c.hierarchy.prove)
    stages = ("baseline", "actual", "controlled", "controlled_evidence")
    groups = defaultdict(lambda: defaultdict(Counter))
    totals = defaultdict(Counter)

    def predict(case, cards, receipt):
        outputs = []
        for stage in stages:
            calls = []

            def rank(q, query, pool, *args, **options):
                if stage.startswith("controlled"):
                    query = controlled_input(q.question, query)
                calls.append((q.question, query, tuple(card["id"] for card in pool.cards)))
                return attr.recover(prior, q, query, pool, *args, **options,
                                    responses=stage in ("actual", "controlled_evidence"))

            with (patch.object(c, "bind", bind), patch.object(c.hierarchy, "prove", pair),
                  patch.object(retrieval, "_rank_evidence", rank)):
                outputs.append((c.observe(case, cards, receipt), calls))
        if outputs[0][1] != outputs[1][1] or outputs[2][1] != outputs[3][1]:
            raise ValueError("controlled plan or candidate drift")
        return outputs

    def compare(main, outputs, gold):
        previous = None
        for name, (prediction, _) in zip(stages, outputs, strict=True):
            arm = prediction["arms"]["A"]
            if arm["ordered_pool"] != main["arms"]["A"]["ordered_pool"]:
                raise ValueError("ordered pool changed")
            result = c.score.measure(prediction, "A", gold)
            if result["wrong"] or (result["ok"] and not arm["valid"]):
                raise ValueError("invalid answer")
            if previous is None:
                previous = prediction, result
            before, old = previous
            changed = before["digest"] != prediction["digest"]
            if (old["ok"] and (not result["ok"] or changed)) or (
                    not result["ok"] and (changed or arm != before["arms"]["A"])):
                raise ValueError("prior pass or unresolved answer changed")
            metrics = dict(n=1, passed=int(result["ok"]), gained=int(result["ok"] and not old["ok"]),
                           lost=int(old["ok"] and not result["ok"]), wrong=int(result["wrong"]))
            groups[gold.group][name].update(metrics)
            totals[name].update(metrics)
            previous = prediction, result

    with tempfile.TemporaryDirectory() as tmp:
        reference = c.run(c.acceptance._runtime_paths(runtime.resolve()), Path(tmp),
                          challenger=predict, compare=compare)
    if totals["actual"]["n"] != 96 or reference["calls"]:
        raise ValueError("unexpected population or model calls")
    return dict(totals=totals, groups=groups, model_calls=reference["calls"],
                warning="Controlled profiles simulate a planning change. Development evidence only.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", type=Path, required=True)
    args = parser.parse_args()
    c.acceptance.sanitize_environment()

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")

    sys.addaudithook(offline)
    print(json.dumps(run(args.runtime), indent=2))
