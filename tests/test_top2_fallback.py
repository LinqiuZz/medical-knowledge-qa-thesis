import copy
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app import chain, gateway, store
from benchmarks import top2_experiment as experiment
from benchmarks import top2_review as review

PERTURBATIONS = (
    "reordered_candidates", "revision_changed", "direction_reversed", "missing_hop",
    "low_confidence", "other_confirmation", "empty_confirmation", "explicit_reject",
)
QUESTIONS = ("B05", "B46")
OPTIONS = ("p0", "p1")
WRONG_PROVENANCE = {"B05": ("book_openrnas:6", "zh_bundle:1"), "B46": ("book_openrnas:7", "zh_bundle:2")}


@pytest.fixture(scope="module")
def env():
    with TemporaryDirectory() as tmp, patch.dict(
        os.environ,
        {
            "ECG_DB": str(Path(tmp) / "db"),
            "ECG_SEED_PROFILE": "textbooks",
            "ECG_ATTACHMENT_DIR": str(Path(tmp) / "files"),
            "HEARTQA_SAG2_EARLY_STOP": "0",
        },
    ), patch.object(gateway, "post", side_effect=RuntimeError("offline")) as net:
        store.init()
        with store.request_scope():
            _, _, graph, vocab = store.request_snapshot()
            assert experiment.cards_snapshot_digest(graph) == experiment.SNAPSHOT
            original = experiment.inputs()["original"]
            texts = {question: original[question] for question in QUESTIONS}
            refs = [card["source"] + ":" + pid.split(".")[-1] for pid, card in graph.items()]
            local = {q: experiment.execute(t, graph, None, refs) for q, t in texts.items()}
            gold = {
                case["case"]: sorted(set(case["expected"]))
                for case in experiment.probe.sag2_paired.cases()
                if case["case"] in QUESTIONS
            }
            assert set(gold) == set(QUESTIONS)
            yield SimpleNamespace(graph=graph, vocab=vocab, texts=texts, refs=refs, local=local, gold=gold)
        net.assert_not_called()


def receipts(proposal, index):
    return (
        experiment.scripted(proposal.selection, f"p{index}"),
        experiment.scripted(proposal.confirmations[index], "yes"),
    )


def first_hop(graph, proposal, index):
    path, nodes = proposal.paths[index], proposal.nodes[index]
    src, label, dest = nodes[0], path[0], nodes[1]
    ids = graph.targets(src, chain.Step(label))[dest]
    assert ids, "missing first hop support"
    return src, label, dest, tuple(sorted(ids))


def check_arm(arm, tag, used):
    assert arm["pools"] == 1, f"{tag}: pools={arm['pools']}"
    assert arm["used"] == used, f"{tag}: used={arm['used']}"
    assert arm["citations"] <= 4, f"{tag}: citations={arm['citations']}"
    assert arm["blocked"] == 0, f"{tag}: blocked={arm['blocked']}"


def assert_local(env, question, local):
    tag = f"{question}/local"
    check_arm(local, tag, 0)
    if question == "B05":
        assert local["status"] == "clarify", f"{tag}: status={local['status']}"
        assert local["citations"] == 0 and local["direct"] == [], tag
    else:
        assert local["status"] == "answered", f"{tag}: status={local['status']}"
        assert local["valid"], f"{tag}: reference not in library"
        assert local["direct"] == env.gold[question], f"{tag}: direct={local['direct']}"


def perturb(name, text, vocab, graph, proposal, index):
    selection, confirmation = receipts(proposal, index)
    if name == "reordered_candidates":
        anchor, menus = review.ranking.rank(text, vocab, graph)
        reordered = [list(reversed(menus[-1][:2]))]
        with patch.object(review.ranking, "rank", lambda *a, **k: (anchor, reordered)):
            return review.review(text, vocab, graph, selection, confirmation)
    if name == "revision_changed":
        _, _, _, ids = first_hop(graph, proposal, index)
        card = graph[ids[0]]
        with patch.dict(card, {"revision": f"{card.get('revision', '')}#fallback155"}):
            return review.review(text, vocab, graph, selection, confirmation)
    if name == "direction_reversed":
        src, label, dest, ids = first_hop(graph, proposal, index)
        cards = {pid: copy.deepcopy(card) for pid, card in graph.items()}
        changed = 0
        for pid in ids:
            for relation in cards[pid].get("relations", ()):
                triple = (relation.get("subject"), relation.get("predicate"), relation.get("object"))
                if triple == (src, label, dest):
                    relation["subject"], relation["object"] = dest, src
                    changed += 1
        assert changed, "no supporting edge reversed"
        return review.review(text, vocab, store.Evidence(cards), selection, confirmation)
    if name == "missing_hop":
        answers = confirmation["response"]["answers"]
        hops = sorted(key for key in answers if key.startswith("hop"))
        assert hops, "no hop receipt to remove"
        del answers[hops[-1]]
        return review.review(text, vocab, graph, selection, confirmation)
    if name == "low_confidence":
        answers = confirmation["response"]["answers"]
        field = "end" if "end" in answers else sorted(answers)[0]
        answers[field]["confidence"] = 0.5
        return review.review(text, vocab, graph, selection, confirmation)
    if name == "other_confirmation":
        other = experiment.scripted(proposal.confirmations[1 - index], "yes")
        return review.review(text, vocab, graph, selection, other)
    if name == "empty_confirmation":
        return review.review(text, vocab, graph, selection, None)
    if name == "explicit_reject":
        rejected = experiment.scripted(proposal.selection, "reject")
        return review.review(text, vocab, graph, rejected, confirmation)
    raise AssertionError(f"unknown perturbation {name}")


@pytest.mark.parametrize(
    "question,option,perturbation",
    [(q, o, p) for q in QUESTIONS for o in OPTIONS for p in PERTURBATIONS],
)
def test_perturbed_receipt_falls_back(env, question, option, perturbation):
    tag = f"{question}/{option}/{perturbation}"
    text = env.texts[question]
    proposal = review.prepare(text, env.vocab, env.graph)
    assert proposal is not None and len(proposal.paths) == 2, tag
    rejected = perturb(perturbation, text, env.vocab, env.graph, proposal, int(option[1:]))
    assert rejected is None, f"{tag}: review={rejected!r}"
    assert experiment.cards_snapshot_digest(env.graph) == experiment.SNAPSHOT, tag
    arm = experiment.execute(text, env.graph, rejected, env.refs)
    check_arm(arm, tag, 0)
    assert arm == env.local[question], f"{tag}: fallback differs from local"
    assert_local(env, question, arm)


@pytest.mark.parametrize("question,option", [(q, o) for q in QUESTIONS for o in OPTIONS])
def test_scripted_option_checks_provenance(env, question, option):
    tag = f"{question}/{option}"
    index = int(option[1:])
    text = env.texts[question]
    proposal = review.prepare(text, env.vocab, env.graph)
    assert proposal is not None and len(proposal.paths) == 2, tag
    selection, confirmation = receipts(proposal, index)
    decision = review.review(text, env.vocab, env.graph, selection, confirmation)
    assert decision == (proposal.anchor, proposal.paths[index]), f"{tag}: {decision!r}"
    arm = experiment.execute(text, env.graph, decision, env.refs)
    check_arm(arm, tag, 1)
    assert arm["status"] == "answered", f"{tag}: status={arm['status']}"
    assert arm["valid"], f"{tag}: reference not in library"
    expected = env.gold[question]
    direct = set(arm["direct"])
    if option == "p1":
        assert arm["direct"] == expected, f"{tag}: direct={arm['direct']} gold={expected}"
    else:
        wrong, missing = WRONG_PROVENANCE[question]
        assert wrong in direct and missing not in direct, tag
        assert direct - set(expected) == {wrong}, f"{tag}: extra={sorted(direct - set(expected))}"
        assert set(expected) - direct == {missing}, f"{tag}: missing={sorted(set(expected) - direct)}"


@pytest.mark.parametrize("question", QUESTIONS)
def test_local_baseline(env, question):
    assert_local(env, question, env.local[question])
