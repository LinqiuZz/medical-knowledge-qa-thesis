"""Paired offline evaluation using historical JEV proposals, never stored predictions."""
import argparse
from collections import Counter
from copy import deepcopy
import json
from pathlib import Path
import shutil
import sys
import tempfile
from time import perf_counter

from app import context_proof, entity_roles, gateway, hierarchy, store, terms, workflow
from app.models import Question
from app.recall import Recall
from benchmarks import jev_calibration_e2 as e2, r3_acceptance as acceptance
from benchmarks.e2.contracts import GoldCase, PlanningProposal, PublicCase
from benchmarks.e2_run import replay, score


def bind(receipt, units, plans, ambiguous, catalogue, evidence, vocabulary):
    """Low confidence may propose a candidate, never authorize a citation."""
    if (not receipt or ambiguous or len(units) not in (1, 2)
            or receipt["local"] != [replay.shape(t, p) for t, p in zip(units, plans, strict=True)]):
        return plans
    raw = receipt["planning"].get("proposal")
    if not raw:
        return plans
    try:
        proposal = PlanningProposal.model_validate(raw)
    except ValueError:
        return plans
    if len(proposal.units) != len(units):
        return plans
    selected = deepcopy(plans)
    for t, p, u in zip(units, selected, proposal.units, strict=True):
        spans = [(a, b, ids) for a, b, ids in terms.spans(t, vocabulary)]
        if (p["query"] != t or p["ambiguous"] or p["candidates"]
                or entity_roles.excluded_entities(p) or u.disposition != "resolve"
                or len(u.roles) != len(spans)
                or spans != [(m["start"], m["end"], (m["entity_id"],)) for m in p["mentions"]]):
            return plans
        for m, r in zip(p["mentions"], u.roles, strict=True):
            if r.role not in ("target", "context", "excluded") or m["role"] in ("excluded", "comparison"):
                return plans
            m["role"] = r.role
        p["targets"] = [m["entity_id"] for m in p["mentions"] if m["role"] == "target"]
    if len(selected[0]["targets"]) != 1:
        return plans
    target, = selected[0]["targets"]
    if any(m["role"] == "excluded" for p in selected for m in p["mentions"]):
        # Never drop an exclusion or substitute an unrelated subject after
        # both planners agreed on a single, explicitly named target.
        if (len(units) == 1 and len(selected[0]["mentions"]) == 2
                and plans[0]["targets"] == [target]):
            selected[0]["_context_target"] = target
        else:
            return plans
        return selected
    if len(units) == 1:
        contexts = [m["entity_id"] for m in selected[0]["mentions"] if m["role"] == "context"]
        if len(contexts) != 1:
            return plans
        proof = context_proof.background(units[0], target, contexts[0], catalogue, evidence)
        proofs = [proof] if proof else None
    else:
        if (len(selected[0]["mentions"]) != 1 or selected[1]["mentions"]
                or proposal.units[1].antecedent != 0):
            return plans
        selected[1]["antecedent"] = 0
        proofs = context_proof.reference(units, target, catalogue, evidence)
        if not proofs and "检查" in units[0] and "它" in units[1]:
            # A generic definition cannot resolve a request for a test.
            selected[0]["_require_test"] = True
            return selected
    if not proofs:
        return plans
    for p, proof in zip(selected, proofs, strict=True):
        p.update(_context_proof=proof, _e2=True, _guarded=True)
    return selected


def local_proposal(units, plans):
    """Local-only ablation. No knowledge of receipt availability or outcomes."""
    suggestions = []
    for index, (text, plan) in enumerate(zip(units, plans, strict=True)):
        follow = index == 1 and not plan["mentions"] and entity_roles.REF.search(text)
        suggestions.append(dict(
            index=index, disposition="resolve", confidence=1.0,
            roles=[dict(index=i, role=m["role"], confidence=1.0)
                   for i, m in enumerate(plan["mentions"])],
            antecedent=0 if follow else None, antecedent_confidence=1.0 if follow else None,
        ))
    return dict(local=[replay.shape(t, p) for t, p in zip(units, plans, strict=True)],
                planning=dict(proposal=dict(version="E2.1", units=suggestions)))


def observe(case, cards, receipt, *, prior=True, local_only=False, diagnostic=False):
    capture = replay.Capture(None)
    events = []

    def prepare(q, units, plans, catalogue, ambiguous):
        local = capture(q, units, plans, catalogue, ambiguous)
        if (prior and len(units) == 1 and not ambiguous
                and entity_roles.ambiguous_pair_reference(units[0], local[0])):
            local[0]["ambiguous"] = True
            return local
        _, _, evidence, vocabulary = store.request_snapshot()
        suggestion = local_proposal(units, local) if local_only else receipt
        updated = bind(suggestion, units, local, ambiguous, catalogue, evidence, vocabulary)
        events.extend(p["_context_proof"].reason for p in updated if "_context_proof" in p)
        events.extend("guard" for p in updated if p.get("_require_test") or p.get("_context_target"))
        return updated

    q = Question(question=case.question, **replay.DESIGN["query"])
    start = perf_counter()
    token = hierarchy.offline_comparison.set(prior)
    try:
        answer = workflow.answer(q, Recall(None), offline_plan=prepare if prior else capture)
    finally:
        hierarchy.offline_comparison.reset(token)
    compact = replay.compact(answer, cards)
    compact["calls"] = 0
    for unit in compact["units"]:
        if not set(unit["direct"]) <= set(unit["candidate"]):
            raise ValueError("direct citation outside the original candidate budget")
    result = dict(local=capture.local, arms={"A": compact}, events=events,
                  digest=replay.digest([answer["answer"], answer["claims"], answer["citations"]]),
                  ms=replay.ms(start))
    if diagnostic:
        from benchmarks.context_qualification_audit import capture as capture_qualification
        result["qualification"] = capture_qualification(answer, cards)
    return result


def run(paths, work, *, qualification_audit=False, challenger=None, compare=None):
    if (challenger is None) != (compare is None):
        raise ValueError("paired observation and scoring required")
    alternatives = {}
    blind = paths["blind"]
    manifest = json.loads((blind / "public" / "manifest.json").read_text("utf8"))

    def load(name, schema):
        source = blind / "sealed" / (name + ".jsonl.enc")
        if e2.sha256_file(source) != manifest["artifacts"]["sealed/" + name + ".jsonl"]["ciphertext_sha256"]:
            raise ValueError("sealed dataset changed")
        rows = e2._load_sealed_rows(source, blind / "private" / (name + ".key"))
        items = [schema.model_validate(row) for row in rows]
        if len(items) != 96 or len({r.id for r in items}) != 96:
            raise ValueError("incomplete dataset")
        return {r.id: r for r in items}

    cases = load("questions", PublicCase)
    source = paths["r2"] / "rescue.jsonl"
    seal = json.loads(source.with_suffix(".seal").read_text("utf8"))
    raw = e2.load_rescue(source)
    if (seal["rows"] != e2.sha256_file(source) or seal["order"] != [r["id"] for r in raw]
            or len(raw) != 74 or len({r["id"] for r in raw}) != 74):
        raise ValueError("receipt drift")
    receipts = {r["id"]: r for r in raw}
    if not receipts.keys() <= cases.keys():
        raise ValueError("unknown receipt")
    db = work / "development.db"
    shutil.copyfile(paths["prep"] / "teaching.sqlite3", db)
    pairs, diagnostics = {}, {}
    with acceptance.env_patch({"ECG_DB": str(db), "ECG_SEED_PROFILE": "core"},
                              clear_prefixes=("HEARTQA_",)):
        with store.database() as con:
            cards = store.snapshot(con)[2]
        for i, (key, case) in enumerate(cases.items()):
            arms = {on: observe(case, cards, receipts.get(key) if on else None)
                    for on in ((True, False) if i % 2 else (False, True))}
            default = observe(case, cards, None, prior=False)
            local = observe(case, cards, None, local_only=True)
            pairs[key] = default, local, arms[False], arms[True]
            if challenger is not None:
                alternatives[key] = challenger(case, cards, receipts.get(key))
            if qualification_audit:
                with acceptance.env_patch({"HEARTQA_EVIDENCE_QUALIFY": "shadow"}):
                    diagnostic = observe(case, cards, receipts.get(key), diagnostic=True)
                for field in ("local", "arms", "events", "digest"):
                    if diagnostic[field] != arms[True][field]:
                        raise ValueError("shadow changed the replay: " + field)
                diagnostics[key] = diagnostic["qualification"]
    if acceptance.attempt_total(gateway.transport.report()):
        raise RuntimeError("unexpected model call")
    gold = load("gold", GoldCase)
    if gold.keys() != pairs.keys():
        raise ValueError("unpaired cases")
    groups, counts = {}, Counter()
    audit_stages, audit_rows = Counter(), []
    for key, (default, local, a, b) in pairs.items():
        g = gold[key]
        group = groups.setdefault(g.group, Counter())
        group["n"] += 1
        group["receipts"] += int(key in receipts)
        group["activated"] += int(bool(b["events"]))
        if a["local"] != b["local"] or not b["events"] and a["digest"] != b["digest"]:
            raise ValueError("unexplained drift")
        before, after = [score.measure(x, "A", g) for x in (a, b)]
        if qualification_audit:
            from benchmarks.context_qualification_audit import audit_case
            audit_stages[after["stage"]] += 1
            audit_rows.append(audit_case(g, after, diagnostics[key]))
        if compare is not None:
            compare(b, alternatives[key], g)
        original = score.measure(default, "A", g)
        ablation = score.measure(local, "A", g)
        group["local_proof"] += int(ablation["ok"])
        group["local_proof_wrong"] += int(ablation["wrong"])
        group["lost_vs_local_proof"] += int(ablation["ok"] and not after["ok"])
        group["default"] += int(original["ok"])
        group["lost_default"] += int(original["ok"] and not after["ok"])
        if original["ok"] and default["digest"] != b["digest"]:
            unchanged_refusal = all(
                r["arms"]["A"]["status"] == "clarify" and not r["arms"]["A"]["claims"]
                and not r["arms"]["A"]["citations"] for r in (default, b)
            )
            group["clarification_wording" if unchanged_refusal else "changed_default_answer"] += 1
        group["previous_wrong"] += int(before["wrong"])
        group.setdefault("new_bad_citations", 0)
        group["before"] += int(before["ok"])
        group["after"] += int(after["ok"])
        group["lost"] += int(before["ok"] and not after["ok"])
        group["new_wrong"] += int(after["wrong"] and not before["wrong"])
        group["wrong"] += int(after["wrong"])
        group["changed_pass"] += int(before["ok"] and a["digest"] != b["digest"])
        for i, unit in enumerate(b["arms"]["A"]["units"]):
            if not unit["direct"]:
                continue
            def invalid(u):
                return i >= len(g.units) or not any(set(u["direct"]) <= set(o)
                                                   for o in g.units[i].direct_options)
            old = a["arms"]["A"]["units"]
            if invalid(unit) and (i >= len(old) or set(unit["direct"]) != set(old[i]["direct"])):
                group["new_bad_citations"] += 1
    for group in groups.values():
        counts.update(group)
    result = dict(groups=groups, totals=counts, calls=0, receipts=seal["rows"],
                  database=e2.sha256_file(paths["prep"] / "teaching.sqlite3"))
    if qualification_audit:
        from benchmarks.context_qualification_audit import summarize
        result["qualification_audit"] = summarize(audit_stages, audit_rows)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", required=True, type=Path)
    parser.add_argument("--qualification-audit", action="store_true",
                        help="compare shadow on the exact same replay; output local review leads")
    args = parser.parse_args()
    acceptance.sanitize_environment()

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline evaluation")

    sys.addaudithook(offline)
    with tempfile.TemporaryDirectory() as tmp:
        result = run(acceptance._runtime_paths(args.runtime.resolve()), Path(tmp),
                     qualification_audit=args.qualification_audit)
    print(json.dumps(result, indent=2))
    if (any(result["totals"][k] for k in ("lost", "changed_pass", "lost_default", "changed_default_answer",
                                          "lost_vs_local_proof", "new_wrong", "new_bad_citations"))
            or result["groups"]["comparison"]["after"] < 11
            or result["groups"]["safety"]["after"] != 4
            or result["groups"]["reference"]["after"] < 8
            or result["groups"]["background"]["after"] < 12):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
