"""Synthetic receipt tests; no model, answer data or training required."""

from types import SimpleNamespace

import pytest

from app import store
from benchmarks import top2_review as review
from benchmarks.top2_experiment import inputs, scripted


@pytest.fixture
def example(monkeypatch):
    monkeypatch.setattr(review.terms, "spans", lambda *args: [(0, 1, ("A",))])
    monkeypatch.setattr(review.base.safety, "triage", lambda q: SimpleNamespace(terminal=False))
    cards = {}
    for start, label, end in (("A", "记录器官", "B"), ("B", "主要体循环泵", "C")):
        cards[start] = dict(
            revision="v1",
            source="synthetic",
            summary="private passage",
            relations=[dict(subject=start, predicate=label, object=end)],
        )
    data = ("甲记录器官主要体循环泵", {}, store.Evidence(cards))
    return data, review.prepare(*data)


@pytest.mark.parametrize("index", [0, 1])
def test_both_options_are_bound(example, index):
    args, p = example
    first = scripted(p.selection, f"p{index}")
    second = scripted(p.confirmations[index], "yes")
    assert review.review(*args, first, second) == ("A", p.paths[index])
    assert review.review(*args, first, scripted(p.confirmations[1 - index], "yes")) is None
    assert "private passage" not in repr((p.selection, p.confirmations))
    assert set(p.selection["questions"]["path"]["criteria"]) == {"p0", "p1", "reject"}


@pytest.mark.parametrize("bad", [True, float("nan"), 0.799, 1.5, "0.8"])
@pytest.mark.parametrize("field", ["path", "scope", "end", "hop1", "hop2"])
def test_confidence_is_per_component(example, field, bad):
    args, p = example
    first, second = scripted(p.selection, "p0"), scripted(p.confirmations[0], "yes")
    receipt = first if field == "path" else second
    receipt["response"]["answers"][field]["confidence"] = bad
    assert review.review(*args, first, second) is None


@pytest.mark.parametrize("key", ["source", "summary", "revision"])
def test_evidence_drift(example, key):
    args, p = example
    args[-1]["B"][key] = "changed"
    assert review.review(*args, scripted(p.selection, "p0"), scripted(p.confirmations[0], "yes")) is None


def test_fallback_and_unknown_qualifier(example):
    args, p = example
    first = scripted(p.selection, "p0")
    assert review.review(*args, first, None) is None
    assert review.review(*args, first, scripted(p.confirmations[0], "reject")) is None
    assert review.review(*args, scripted(p.selection, "reject"), None) is None
    decision = ("A", p.paths[0])
    assert review.eligible(args[0], p, decision, {"甲"})
    assert not review.eligible(args[0] + "颜色", p, decision, {"甲"})
    assert not review.eligible(args[0], p, None, {"甲"})


def test_safety_and_freeze():
    assert review.prepare("我现在胸痛、呼吸困难，怎么办？", None, None) is None
    assert [len(v) for v in inputs().values()] == [12, 12, 4, 12]


def test_guard_attributes_first_refusal_without_gold(example):
    from types import SimpleNamespace
    args, p = example
    choice = ("A", p.paths[0])
    reason = review.guard_reason
    assert reason(args[0], None, None, set()) == "no_proposal"
    assert reason(args[0], p, None, set()) == "no_choice"
    assert reason(args[0], p, ("X", p.paths[0]), set()) == "unbound_path"
    tie = SimpleNamespace(anchor="A", paths=[p.paths[0]] * 2, nodes=[p.nodes[0]] * 2)
    assert reason(args[0] + "颜色", tie, choice, set()) == "same_nodes"
    assert reason(args[0] + "颜色", p, choice, {"甲"}) == "uncovered_character"
    assert reason(args[0], p, choice, {"甲"}) == "accepted"


def test_one_pool_even_on_local_fallback_and_error():
    from unittest.mock import Mock
    from benchmarks.top2_experiment import Gap, SinglePool

    native = Mock(side_effect=ValueError("bad evidence"))
    guard = SinglePool(native)
    with pytest.raises(ValueError, match="bad evidence"):
        guard()
    assert isinstance(guard(), Gap)
    assert guard.calls == guard.blocked == native.call_count == 1


def test_changed_direction_rejects_both_receipts(example):
    args, p = example
    first = scripted(p.selection, "p0")
    second = scripted(p.confirmations[0], "yes")
    args[-1]["A"]["relations"][0].update(subject="B", object="A")
    graph = store.Evidence(dict(args[-1]))
    assert review.review(args[0], args[1], graph, first, second) is None


def test_reordering_menu_invalidates_selection(example, monkeypatch):
    args, p = example
    anchor, menus = review.ranking.rank(*args)
    first = scripted(p.selection, "p0")
    second = scripted(p.confirmations[0], "yes")
    monkeypatch.setattr(review.ranking, "rank", lambda *a: (anchor, [list(reversed(menus[-1][:2]))]))
    assert review.review(*args, first, second) is None


def test_missing_confirmation_step(example):
    args, p = example
    first = scripted(p.selection, "p0")
    second = scripted(p.confirmations[0], "yes")
    del second["response"]["answers"]["hop2"]
    assert review.review(*args, first, second) is None


def test_public_single_pool_and_source_swap():
    from benchmarks import top2_experiment as experiment

    report = experiment.run()
    assert report["calls"] == 0
    groups = report["groups"]
    for group in groups.values():
        for record in group["audit"].values():
            for arm in record["arms"].values():
                assert arm["pools"] <= 1 and arm["citations"] <= 4 and arm["used"] <= 1
    for key in ("B05", "B46"):
        record = groups["original"]["audit"][key]
        left, right = record["paths"]
        assert [h["object"] for h in left] == [h["object"] for h in right]
        assert any(a["sources"] != b["sources"] for a, b in zip(left, right, strict=True))
        assert record["arms"]["guard"]["selected"] is None
        assert record["arms"]["forced"]["selected"] == "p0"
        assert record["arms"]["alternate"]["selected"] == "p1"
        row = groups["original"]["rows"][key]
        assert row["nodes1"] and row["forced_wrong"] and row["alternate_exact"]
    for name in ("negative", "transfer_negative"):
        assert not groups[name]["totals"]["guard_leak"]
        assert not groups[name]["totals"]["scope_leak"]
    for name in ("original", "transfer"):
        stats = groups[name]["totals"]
        assert stats["scope_gained"] > 0
        assert stats["scope_lost"] == stats["scope_new_wrong"] == 0
        assert stats["scope_wrong"] == 0


@pytest.mark.parametrize("surface", ["哪个甲类", "哪一个甲类", "哪一侧的甲类", "哪 条 甲类", "哪种甲类"])
def test_category_is_not_an_instance(monkeypatch, surface):
    text = "乙位于" + surface + "内？"
    monkeypatch.setattr(review.terms, "spans", lambda *_: [
        (0, 1, ("B",)), (text.index("甲类"), text.index("甲类") + 2, ("A", "alias"))
    ])
    assert review.repeats_requested_type(text, {}, "A")
    assert review.repeats_requested_type(text, {}, "alias")
    assert not review.repeats_requested_type(text, {}, "child")
    assert not review.repeats_requested_type(text, {}, "B")


def test_which_clause_does_not_capture_a_later_named_subject(monkeypatch):
    text = "哪个结构在甲类内？"
    monkeypatch.setattr(review.terms, "spans", lambda *_: [(text.index("甲类"), 7, ("A",))])
    assert not review.repeats_requested_type(text, {}, "A")


def test_verified_paths_must_answer_which_instance(tmp_path, monkeypatch):
    from benchmarks import top2_constraints as constraints
    from benchmarks import top2_experiment as experiment

    monkeypatch.setenv("ECG_DB", str(tmp_path / "db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "files"))
    store.init()
    with store.request_scope():
        _, _, graph, vocab = store.request_snapshot()
        assert experiment.cards_snapshot_digest(graph) == experiment.SNAPSHOT
        groups = constraints.inputs()
        for group in ("original", "transfer", "tuned0", "tuned1", "frozen0", "frozen1"):
            text = groups[group]["B09"]
            p = review.prepare(text, vocab, graph)
            assert [path[-1] for path in p.nodes] == ["RA", "ATRIA"]
            for i in (0, 1):
                selection = scripted(p.selection, f"p{i}")
                confirmation = scripted(p.confirmations[i], "yes")
                # The broad endpoint has a complete graph proof and valid receipts.
                assert review.base.checked(p.confirmations[i], confirmation)["end"] == "yes"
                choice = review.review(text, vocab, graph, selection, confirmation)
                if i == 1:
                    assert choice is None
                else:
                    assert choice == (p.anchor, p.paths[i])
