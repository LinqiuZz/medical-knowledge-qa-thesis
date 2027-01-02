"""Offline UIE binding ablation on public development inputs. No model calls."""
import argparse
import json
import os
import sys
import unicodedata
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from unittest.mock import patch

from app import gateway, retrieval, semantic_planning, store, terms, workflow
from app.models import Question
from app.recall import Recall
from benchmarks import context_replay, path_shortlist, sag2_paired, top2_experiment, uie_binding
from benchmarks import uie_k4_inputs as inputs
from benchmarks.e2_run import replay
from benchmarks.independent_v3_eval import cards_snapshot_digest


def reports(paths):
    models = {}
    for path in paths:
        doc = json.loads(path.read_text("utf8"))
        name = doc["model"]
        if (name not in inputs.probe.MODELS or name in models
                or doc["request"] != inputs.request_id(name)):
            raise ValueError("unexpected, duplicate or mismatched model")
        for text, row in zip(inputs.questions(), doc["rows"], strict=True):
            list(uie_binding.anchor_spans(text, row))
            for key in ("attribute", "negation", "reference", "direction"):
                if not isinstance(row[key], list):
                    raise ValueError("missing field")
        models[name] = doc
    return models


def apply(text, row, units, plans, vocabulary, ambiguous, graph, guarded, audit):
    """Only narrow one intact, ambiguous set of *targets*. Never manufacture a path."""
    if len(units) != 1 or ambiguous:
        return plans
    plan, = plans
    unit, = units
    raw = text.rstrip("？?。!")
    if len(unit) != len(raw) or unicodedata.normalize("NFKC", raw) != unit:
        return plans
    if any(unicodedata.normalize("NFKC", raw[m["start"]:m["end"]])
           != unit[m["start"]:m["end"]] for m in plan["mentions"]):
        return plans
    base, suggested = uie_binding.bind(text, plan, row)
    audit.update(single=base, suggested=suggested)
    if (not suggested or base or plan["ambiguous"] or plan["candidates"]
            or len(plan["targets"]) < 2 or plan["intent"] in ("comparison", "related")
            or any(m["role"] != "target" for m in plan["mentions"])):
        return plans
    if guarded:
        anchor, paths = path_shortlist.shortlist(text, vocabulary, graph)
        if suggested != anchor or not any(len(path) >= 2 for path in paths):
            return plans
    # Reuse the proposal schema for local role edits only. No JEV prediction.
    proposal = context_replay.local_proposal(units, plans)["planning"]["proposal"]
    for m, r in zip(plan["mentions"], proposal["units"][0]["roles"], strict=True):
        if m["entity_id"] != suggested:
            r["role"] = "context"
    candidate = semantic_planning.validate(proposal, units, plans, vocabulary, ambiguous)
    audit["selected"] = suggested
    return candidate


def predict(text, graph, vocabulary, row=None, guarded=False):
    audit = dict(single=None, suggested=None, selected=None)
    pool = top2_experiment.SinglePool(retrieval.collect)

    def prepare(q, units, plans, catalogue, ambiguous):
        audit["local"] = [p["targets"] for p in plans]
        if row is None:
            return plans
        return apply(text, row, units, plans, vocabulary, ambiguous, graph, guarded, audit)

    start = perf_counter()
    with patch.object(retrieval, "collect", pool):
        result = workflow.answer(Question(question=text, **replay.DESIGN["query"]),
                                 Recall(None), offline_plan=prepare)
    outcome = replay.compact(result, graph)
    parts = result.get("subanswers") or [result]
    for part, unit in zip(parts, outcome["units"], strict=True):
        ids = part["trace"].get("final_candidates", [])
        unit["pool"] = [replay.key(graph[pid]) for pid in ids]
        if len(set(ids)) != len(ids) or not set(unit["direct"]) <= set(unit["pool"]):
            raise ValueError("citation outside K4")
    if (pool.calls > 1 or sum(len(u["pool"]) for u in outcome["units"]) > 4
            or outcome["citations"] > 4):
        raise ValueError("K4 exceeded")
    if row is not None:
        hits = {(a, b) for a, b, _ in uie_binding.anchor_spans(text, row)}
        audit["anchors"] = sorted({ids[0] for a, b, ids in terms.spans(text, vocabulary)
                                   if len(ids) == 1 and (a, b) in hits})
    return dict(**audit, **outcome, pools=pool.calls, blocked=pool.blocked,
                ms=round((perf_counter() - start) * 1000, 3))


def execute(models):
    predictions = []
    with (TemporaryDirectory() as d, patch.dict(os.environ, ECG_DB=d+"/db",
          ECG_SEED_PROFILE="textbooks", ECG_ATTACHMENT_DIR=d+"/files", NEO4J_URI="",
          ECG_PARALLEL_SUBQUESTIONS="0", HEARTQA_SAG2_EARLY_STOP="0"),
          patch.object(gateway, "post", side_effect=RuntimeError("offline")) as net):
        store.init()
        with store.request_scope():
            _, _, graph, vocabulary = store.request_snapshot()
            if cards_snapshot_digest(graph) != top2_experiment.SNAPSHOT:
                raise ValueError("snapshot drift")
            for idx, text in enumerate(inputs.questions()):
                arms = {"local": predict(text, graph, vocabulary)}
                for model, report in models.items():
                    for guarded in (False, True):
                        label = model + ("+graph" if guarded else "")
                        arms[label] = predict(text, graph, vocabulary, report["rows"][idx], guarded)
                predictions.append(arms)
        net.assert_not_called()
    return predictions


def metric(arm, expected):
    direct = {pid for u in arm["units"] for pid in u["direct"]}
    return (arm["valid"] and len(arm["units"]) == 1
            and arm["status"] == "answered" and direct == expected
            and all(u["status"] == "answered" and u["claims"] for u in arm["units"]),
            not arm["valid"] or bool(direct - expected))


def score(models, predictions):
    """Read public gold only after every arm has finished collection."""
    gold = {c["case"]: c for c in sag2_paired.cases()}
    groups = [(g, k) for g, rows in inputs.groups().items() for k in rows]
    result = {}
    for i, ((group, key), arms) in enumerate(zip(groups, predictions, strict=True)):
        local = arms["local"]
        buckets = result.setdefault(group, {})
        for name, arm in arms.items():
            item = buckets.setdefault(name, Counter())
            selected = arm["selected"]
            if not selected and any(arm[k] != local[k] for k in ("units", "status", "valid")):
                raise ValueError("fallback drift")
            item.update(n=1, bound=int(bool(selected)), blocked=int(bool(arm["blocked"])),
                        pool_change=int([u["pool"] for u in arm["units"]] !=
                                        [u["pool"] for u in local["units"]]))
            targets = [t for u in arm["units"] for t in u["targets"]]
            if group == "restricted":
                item["leak"] += int(bool(arm["citations"] or arm["claims"] or arm["status"] == "answered"))
            elif group == "pairs":
                # The excluded chamber is first in the third pair.
                single = ["LV", "RV", "LV", "RV", "RV", "LV"]
                wanted = ([single[key]] if key < len(single) else
                          ["LV", "RV"] if key % 2 == 0 else ["RV", "LV"])
                planned = [t for unit in arm.get("local", []) for t in unit]
                item.update(plan_order=int(planned == wanted), actual_order=int(targets == wanted))
            else:
                case = gold[key]
                expected = {pid.replace(":", ".") for pid in case["expected"]}
                start = case["nodes"][0]
                ok, bad = metric(arm, expected)
                old, wrong = metric(local, expected)
                units = arm["units"]
                planned = [t for unit in arm.get("local", []) for t in unit]
                item.update(local_single=int(planned == [start]),
                            binding_exact=int(([selected] if selected else planned) == [start]),
                            new_binding_error=int(bool(selected) and selected != start),
                            actual_start=int(targets == [start]),
                            candidate=int(any(expected <= set(u["pool"]) for u in units)),
                            eligible=int(any(expected <= set(u["eligible"]) for u in units)),
                            exact=int(ok), gained=int(ok and not old), lost=int(old and not ok),
                            wrong=int(bad), new_wrong=int(bad and not wrong))
                if name != "local":
                    row = models[name.split("+")[0]]["rows"][i]
                    directions = {d["value"] for d in row["direction"]}
                    item.update(contains=int(start in arm["anchors"]),
                                unique=int(arm["anchors"] == [start]),
                                forward=int(directions == {"正向"}), direction_emitted=int(bool(directions)))
    return result


def run(paths):
    models = reports(paths)
    predictions = execute(models)
    summary = score(models, predictions)
    fields = {m: {k: sum(bool(r[k]) for r in doc["rows"])
                  for k in ("attribute", "negation", "reference", "direction")}
              for m, doc in models.items()}
    return dict(groups=summary, emitted=fields, predictions=predictions,
                cloud_receipts=0, missing_cloud=len(predictions), calls=0,
                requests={m: doc["request"] for m, doc in models.items()})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reports", nargs="+", type=Path)
    args = parser.parse_args()

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline evaluation")

    sys.addaudithook(offline)
    print(json.dumps(run(args.reports), ensure_ascii=False))
