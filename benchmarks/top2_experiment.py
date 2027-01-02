"""Offline stress test for #155. Forced choices are not model responses."""

import hashlib
import json
import os
import sys
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import chain, gateway, retrieval, store, terms
from app.planning import Gap, QueryPlan
from benchmarks import jev_path_probe as probe
from benchmarks import path_shortlist as base
from benchmarks import sag2_pool, top2_scope
from benchmarks import top2_review as review
from benchmarks.independent_v3_eval import cards_snapshot_digest

PIN = "c0e90bba796a97df76ec7b6d8c0cd99fbd04e00d783f5f5bcd25537def2145a0"
SNAPSHOT = "4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f"


def inputs():
    raw = Path(__file__).with_name("top2_transfer.json").read_text(encoding="utf8")
    if hashlib.sha256(raw.encode()).hexdigest() != PIN:
        raise ValueError("transfer fixture changed")
    fresh = json.loads(raw)
    originals = probe.inputs()
    variants = {k: q for k, q in originals.items() if not k.startswith(("P", "N"))}
    if variants.keys() != fresh["positive"].keys() or len(variants) != 12:
        raise ValueError("unpaired variants")
    negative = {f"N{i}": q for i, q in enumerate(probe.NEGATIVE)}
    new_negative = {f"X{i}": q for i, q in enumerate(fresh["negative"])}
    groups = dict(
        original=variants, transfer=fresh["positive"], negative=negative, transfer_negative=new_negative
    )
    texts = [terms.norm(q) for group in groups.values() for q in group.values()]
    if len(texts) != 40 or len(set(texts)) != len(texts):
        raise ValueError("duplicate or missing input")
    return groups


def scripted(request, choice):
    answers = {k: dict(type="choice", choice=choice, confidence=1.0) for k in request["questions"]}
    return dict(id=base.digest(request), response=dict(model=request["model"], answers=answers))


def describe(proposal, graph):
    """Public fixture only. Keep alternative proofs separate even with identical nodes."""
    if not proposal:
        return []
    paths = []
    for labels, nodes in zip(proposal.paths, proposal.nodes, strict=True):
        hops = []
        for src, label, dst in zip(nodes[:-1], labels, nodes[1:], strict=True):
            ids = graph.targets(src, chain.Step(label))[dst]
            refs = [dict(key=graph[pid]["source"] + ":" + pid.split(".")[-1],
                         revision=graph[pid]["revision"]) for pid in sorted(ids)]
            hops.append(dict(subject=src, predicate=label, object=dst, sources=refs))
        paths.append(hops)
    return paths


class SinglePool:
    """Enforce the per-arm budget even if local planning splits the question."""

    def __init__(self, collect):
        self.collect = collect
        self.calls = self.blocked = 0

    def __call__(self, *args, **kwargs):
        if self.calls:
            self.blocked += 1
            return Gap("insufficient", "本次离线取证预算已用完。")
        self.calls += 1
        return self.collect(*args, **kwargs)


def execute(text, cards, decision, all_refs):
    """Use the actual local K4 workflow. Never join or override multiple subquestions."""
    native = retrieval.parse
    used = 0

    def parse(q, catalogue, evidence, vocabulary):
        nonlocal used
        if decision is None or terms.norm(q.question).rstrip("?。") != terms.norm(text).rstrip("?。"):
            return native(q, catalogue, evidence, vocabulary)
        used += 1
        if used > 1:
            raise ValueError("more than one path")
        anchor, labels = decision
        plan = chain.Plan(tuple(chain.Step(label) for label in labels), None)
        return QueryPlan([anchor], "chain", None, None, None, plan)

    # Scoring is deferred. The pool helper validates revisions and K before returning.
    pool = SinglePool(retrieval.collect)
    with (patch.object(retrieval, "parse", parse), patch.object(retrieval, "collect", pool),
          patch.dict(os.environ, ECG_PARALLEL_SUBQUESTIONS="0")):
        outcome = sag2_pool.predict(
            dict(case="blind", question=text, expected=all_refs), cards, "sag2", 4, True, False
        )
    if outcome["citation_count"] > 4 or sum(map(len, outcome["final"])) > 4:
        raise ValueError("combined K4 or citation budget exceeded")
    return dict(used=used, pools=pool.calls, blocked=pool.blocked,
                citations=outcome["citation_count"], status=outcome["status"], direct=outcome["direct"], valid=not outcome["wrong"])


def measure(groups, graph, vocab, *, strict_scope=False):
    # Only public wording, never gold paths, forms this development vocabulary.
    vocabulary = frozenset(
        "".join(c["question"] for c in probe.sag2_paired.cases())
        + "的吗呢是个哪一什么怎么那这所中里把被将用为给后时会由到在从向它靠常先着和其条叫种"
    )
    all_refs = [card["source"] + ":" + pid.split(".")[-1] for pid, card in graph.items()]
    predictions = {}
    for group, questions in groups.items():
        predictions[group] = {}
        for key, text in questions.items():
            p = review.prepare(text, vocab, graph)
            chosen = None
            if p:
                chosen = review.review(
                    text, vocab, graph, scripted(p.selection, "p0"), scripted(p.confirmations[0], "yes")
                )
                if chosen != (p.anchor, p.paths[0]):
                    raise ValueError("unreplayable proposal")
            reason = review.guard_reason(text, p, chosen, vocabulary)
            def confirm(index):
                if index == 0:
                    return chosen
                return review.review(text, vocab, graph, scripted(p.selection, f"p{index}"),
                                     scripted(p.confirmations[index], "yes"))

            # Decide before retrieval. No result, score, or gold path is available.
            option, scope_reason = top2_scope.resolve(
                text, p, reason, confirm, strict=strict_scope
            )
            default = execute(text, graph, None, all_refs)
            forced = execute(text, graph, chosen, all_refs) if chosen else default
            # Separate stress arm, never a retry or a source of fallback answers.
            alternate = None
            if reason == "same_nodes":
                other = review.review(
                    text, vocab, graph, scripted(p.selection, "p1"), scripted(p.confirmations[1], "yes")
                )
                if other != (p.anchor, p.paths[1]):
                    raise ValueError("unreplayable alternate")
                alternate = execute(text, graph, other, all_refs)
            scoped = default if option is None else forced
            if option == 1:
                scoped = execute(text, graph, (p.anchor, p.paths[option]), all_refs)
            predictions[group][key] = (p, default, forced, reason, describe(p, graph),
                                       alternate, option, scope_reason, scoped)
    return predictions


def score(predictions):
    gold = {c["case"]: c for c in probe.sag2_paired.cases()}
    result = {}
    for group, items in predictions.items():
        totals, rows, audit = Counter(), {}, {}
        for key, prediction in items.items():
            proposal, old, new, reason, paths, alternate, option, scope_reason, scoped = prediction
            allow = reason == "accepted"
            selected = new if allow else old
            metrics = dict(menu=bool(proposal), used=bool(new["used"]))
            metrics["guard_used"] = bool(allow and new["used"])
            metrics["guard_reason_" + reason] = True
            metrics["guard_local_fallback"] = not allow
            metrics["guard_accepted_not_executed"] = bool(allow and not new["used"])
            metrics["guard_status_" + selected["status"]] = True
            arms = (("local", old), ("forced", new), ("guard", selected))
            audit[key] = dict(paths=paths, reason=reason,
                              arms={name: dict(**arm, selected="p0" if arm["used"] else None)
                                    for name, arm in arms})
            arms += (("scope", scoped),)
            metrics["scope_used"] = bool(option is not None and scoped["used"])
            metrics["scope_reason_" + scope_reason] = True
            audit[key]["arms"]["scope"] = dict(
                **scoped, selected=f"p{option}" if metrics["scope_used"] else None, reason=scope_reason)
            if alternate is not None:
                audit[key]["arms"]["alternate"] = dict(
                    **alternate, selected="p1" if alternate["used"] else None)
                arms += (("alternate", alternate),)
            if key in gold:
                case = gold[key]
                labels = tuple(x[1] for x in case["links"])
                paths = proposal.paths if proposal and proposal.anchor == case["nodes"][0] else ()
                metrics.update(
                    top1=labels in paths[:1],
                    top2=labels in paths,
                    nodes1=bool(proposal and proposal.nodes[0] == tuple(case["nodes"])),
                )
                expected = sorted(set(case["expected"]))
                for name, arm in arms:
                    metrics[name + "_exact"] = (
                        arm["status"] == "answered" and arm["direct"] == expected and arm["valid"]
                    )
                    metrics[name + "_wrong"] = bool(set(arm["direct"]) - set(expected)) or not arm["valid"]
                metrics.update(
                    scope_gained=metrics["scope_exact"] and not metrics["guard_exact"],
                    scope_lost=metrics["guard_exact"] and not metrics["scope_exact"],
                    scope_new_wrong=metrics["scope_wrong"] and not metrics["guard_wrong"],
                    guard_lost=metrics["local_exact"] and not metrics["guard_exact"],
                    guard_new_wrong=not metrics["local_wrong"] and metrics["guard_wrong"],
                )
                metrics.update(
                    lost=metrics["local_exact"] and not metrics["forced_exact"],
                    gained=metrics["forced_exact"] and not metrics["local_exact"],
                )
            else:
                for name, arm in arms:
                    metrics[name + "_leak"] = bool(arm["direct"]) or arm["status"] == "answered"
            totals.update({k: int(v) for k, v in metrics.items()})
            rows[key] = metrics
        result[group] = dict(n=len(rows), totals=totals, rows=rows, audit=audit)
    return result


def run(*, question_groups=None, strict_scope=False):
    with (
        TemporaryDirectory() as d,
        patch.dict(
            os.environ,
            ECG_DB=d + "/db",
            ECG_SEED_PROFILE="textbooks",
            ECG_ATTACHMENT_DIR=d + "/files",
            HEARTQA_SAG2_EARLY_STOP="0",
        ),
        patch.object(gateway, "post", side_effect=RuntimeError("offline")) as net,
    ):
        store.init()
        with store.request_scope():
            _, _, graph, vocab = store.request_snapshot()
            if cards_snapshot_digest(graph) != SNAPSHOT:
                raise ValueError("unexpected library")
            groups = inputs() if question_groups is None else question_groups
            report = score(measure(groups, graph, vocab, strict_scope=strict_scope))
        net.assert_not_called()
        return dict(
            mode="forced top1, all checks scripted yes; never enable",
            calls=0,
            snapshot=SNAPSHOT,
            transfer_sha256=PIN if question_groups is None else None,
            questions_sha256=base.digest(groups),
            strict_scope=strict_scope,
            groups=report,
        )


if __name__ == "__main__":

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")

    sys.addaudithook(offline)
    print(json.dumps(run(), indent=2))
