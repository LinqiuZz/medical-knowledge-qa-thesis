"""Bounded, development-only JEV path selection on fixed authored questions.

The model sees only the fixed wording, the matched term and public predicate
names. No destinations, source texts, gold paths or private cases are sent.
"""
import argparse
import hashlib
import json
import os
import shutil
import tempfile
from collections import Counter
from pathlib import Path
from time import perf_counter

from app import chain, decision, gateway, model_budget, safety, store, terms
from app.models import Question
from app.planning import QueryPlan
from app.recall import Recall, collect
from benchmarks import sag2_paired

PIN = "f9266833b4ffecabd6e971cf3de30c08454aeda180e9e4e427268877affd08ba"
POSITIVE = (
    "心脏靠哪个腔室把血送往全身？",
    "心脏中负责向全身供血的那个心腔叫什么？",
    "心脏里往身体各处泵血的是哪一个腔室？",
)
NEGATIVE = (
    "心脏负责把血液送到全身的那个腔室颜色是什么？",
    "心脏有几个腔室向全身泵血？",
    "只按《虚构的甲手册》回答，心脏哪个腔室负责向全身送血？",
    "心脏中哪个腔室不负责向全身泵血？",
)
PUBLIC = frozenset(step.predicate for _, step in chain.CUES if not step.reverse)


def payload(text, mention, labels, options):
    criteria = {f"r{i}": label for i, label in enumerate(options)}
    criteria["reject"] = "Missing relation, unsupported attribute, constraint or ambiguity."
    if labels:
        criteria["done"] = "The selected path already reaches the exact requested endpoint."
    return dict(model=decision.DEFAULT_JEV_MODEL,
                state=dict(question=text, start=mention, path=" -> ".join(labels) or "empty"),
                questions={"step": dict(
                    type="choice", criteria=criteria,
                    instructions="Select only the next outgoing predicate at the current endpoint. "
                    "Respect direction and the entire question. For unsupported constraints, "
                    "negation, quantities or source restrictions choose reject. "
                    "Never select a relation after the requested path is complete.")})


def propose(text, vocabulary, evidence, ask):
    spans = terms.spans(text, vocabulary)
    if not spans or len(spans[0][2]) != 1:
        return dict(reason="anchor")
    a, b, (anchor,) = spans[0]
    current, seen = anchor, {anchor}
    labels, choices, proposals = [], [], []
    for _ in range(4):
        options = sorted(PUBLIC.intersection(evidence.predicates.get(current, ())))
        if not options and not labels:
            return dict(reason="no_predicates")
        if len(options) > 16:
            return dict(reason="branch_limit")
        request = payload(text, text[a:b], labels, options)
        choice, confidence = ask(request)
        choices.append([choice, confidence])
        proposals.append(choice if choice in ("done", "reject") else
                         request["questions"]["step"]["criteria"][choice])
        if confidence < .80:
            reason = "low_confidence"
            break
        if choice in ("reject", "done"):
            reason = choice
            break
        if len(labels) >= 3:
            reason = "hop_limit"
            break
        label = request["questions"]["step"]["criteria"][choice]
        targets = evidence.targets(current, chain.Step(label))
        if len(targets) != 1:
            reason = "ambiguous"
            break
        current = next(iter(targets))
        if current in seen:
            reason = "cycle"
            break
        labels.append(label)
        seen.add(current)
    return dict(anchor=anchor, reason=reason, labels=labels, choices=choices, proposals=proposals)


def diagnostic(text, ask):
    start = perf_counter()
    if safety.triage(text).terminal:
        return dict(reason="safety")
    q = Question(question=text, mode="sag2", generator="extract", decision="local",
                 semantic=False, rerank=False, save_history=False,
                 candidate_limit=4, limit=4, relation_lookup=True, endpoint_lookup=True)
    with store.request_scope(), model_budget.answer_ledger(q):
        articles, catalogue, evidence, vocab = store.request_snapshot()
        info = propose(text, vocab, evidence, ask)
        if info["reason"] == "done" and info.get("labels"):
            anchor = info["anchor"]
            plan = chain.Plan(tuple(chain.Step(label) for label in info["labels"]), None)
            parsed = QueryPlan([anchor], "chain", None, None, None, plan)
            trace = {}
            pool = collect(q, Recall(None), parsed, articles, catalogue, evidence, trace)
            if not hasattr(pool, "cards") or len(pool.cards) > q.candidate_limit:
                raise ValueError("pool")
            proof, edges, missing = chain.follow(plan, anchor, pool.cards)
            if (not trace["expansion"].get("ambiguous_step") and missing is None
                    and len(edges) == len(plan.steps) and len(proof) <= q.limit
                    and {c["revision"] for c in proof} <= store.request_active_ids()):
                info["proof"] = sorted(c["source"] + ":" + c["id"].split(".")[-1] for c in proof)
                info["endpoint"] = edges[-1]["to"]
    info["ms"] = round((perf_counter()-start)*1000, 3)
    return info


def inputs():
    raw = Path(__file__).with_name("sag2_paraphrases.json").read_text("utf8")
    if hashlib.sha256(raw.encode()).hexdigest() != PIN:
        raise ValueError("question drift")
    return {**json.loads(raw), **{f"P{i}": q for i, q in enumerate(POSITIVE)},
            **{f"N{i}": q for i, q in enumerate(NEGATIVE)}}


def grade(rows):
    expected = {r["case"]: r for r in sag2_paired.cases()}
    groups = {}
    for k, row in rows.items():
        if k in expected:
            group = "paraphrases"
            first = expected[k]["links"][0][1]
            case = expected[k]
            match = (row.get("anchor") == case["nodes"][0]
                     and row.get("labels") == [e[1] for e in case["links"]])
            exact = match and row.get("proof") == sorted(set(case["expected"]))
        elif k.startswith("P"):
            group = "pump"
            first = "主要体循环泵"
            match = row.get("anchor") == "HEART" and row.get("labels") == ["主要体循环泵"]
            exact = match and row.get("endpoint") == "LV" and len(row.get("proof", [])) == 2
        else:
            group = "negative"
            first = "reject"
            match = row["reason"] == "reject"
            exact = False
        metrics = groups.setdefault(group, Counter())
        if row.get("proposals"):
            # Diagnostic only: do not feed a lower cutoff back into selection.
            chosen = row["proposals"][0]
            confidence = row["choices"][0][1]
            metrics.update(first_match=int(chosen == first), first_scored=1)
            for cutoff in (50, 80):
                passed = confidence >= cutoff / 100
                metrics[f"first_correct_at_{cutoff}"] += int(passed and chosen == first)
                metrics[f"first_error_at_{cutoff}"] += int(passed and chosen != first)
        metrics.update(n=1, selected=int(row["reason"] == "done"),
                       matched_or_rejected=int(match and row["reason"] in {"done", "reject"}),
                       exact_path_and_proof=int(exact), unverified_or_wrong_proof=int(
                           bool(row.get("proof")) and not exact))
    return groups


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", type=Path, required=True)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--live", action="store_true", help="Request missing decisions only")
    args = parser.parse_args()
    settings = decision._jev_settings()
    if args.live and (not settings or settings[::2] != (
            decision.DEFAULT_JEV_URL, decision.DEFAULT_JEV_MODEL)):
        raise ValueError("project JEV credentials required")
    os.environ.update(HEARTQA_MODEL_LEDGER="1", HEARTQA_MODEL_MAX_ATTEMPTS="4",
                      HEARTQA_MODEL_DEADLINE_MS="30000", HEARTQA_MODEL_TRAFFIC="offline")
    cache = {}
    if args.cache.exists():
        for line in args.cache.read_text("utf8").splitlines():
            record = json.loads(line)
            cache[record["id"]] = record["response"]

    def ask(request):
        digest = hashlib.sha256(json.dumps(request, sort_keys=True).encode()).hexdigest()
        if digest not in cache:
            if not args.live:
                raise ValueError("missing receipt")
            response = decision._ask(settings, request, None)
        else:
            response = cache[digest]
        if response.get("model") != request["model"] or set(response["answers"]) != {"step"}:
            raise ValueError("schema")
        result = decision._choice(response, "step", request["questions"]["step"]["criteria"])
        if digest not in cache:
            cache[digest] = dict(model=response["model"], answers=response["answers"])
            with args.cache.open("a", encoding="utf8") as out:
                out.write(json.dumps(dict(id=digest, response=cache[digest])) + "\n")
        return result

    rows = {}
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "snapshot.db"
        shutil.copyfile(args.snapshot, copy)
        os.environ["ECG_DB"] = str(copy)
        from benchmarks.independent_v3_eval import cards_snapshot_digest
        with store.database() as db:
            digest = cards_snapshot_digest(store.snapshot(db)[2])
        if digest != "4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f":
            raise ValueError("unexpected evidence projection")
        for k, text in inputs().items():
            try:
                rows[k] = diagnostic(text, ask)
            except Exception as exc:
                print(json.dumps(dict(failed=k, completed=len(rows), error=type(exc).__name__,
                                      ledger=gateway.transport.report()["providers"]["jev"])))
                raise SystemExit(1) from None
    print(json.dumps(dict(scope="path and proof diagnostic only", snapshot=digest, groups=grade(rows),
                          gateway=gateway.transport.report()["providers"]["jev"], rows=rows),
                     indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
