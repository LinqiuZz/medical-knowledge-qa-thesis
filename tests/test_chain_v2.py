"""Directed evidence, ambiguity and per-request checks on the frozen comparisons."""

from copy import deepcopy

import pytest

from app import chain, sag2, store
from benchmarks import independent_eval as ev


def card(pid, start, *targets, kind="definition", predicate=chain.UP):
    return {
        "id": pid,
        "source": pid.split(".")[0],
        "summary": start,
        "entities": [start, *targets],
        "kind": kind,
        "relations": [
            {"subject": start, "predicate": predicate, "object": t} for t in targets
        ],
    }


def plan(count):
    return chain.Plan((chain.Step(chain.UP),) * count, None)


def test_suffix_lookahead_prunes_only_dead_paths():
    cards = [
        card("a.1", "A", "B", "C"),
        card("c.1", "C", "E"),
        card("b.1", "B", "D"),
        card("d.1", "D", "Z"),
    ]
    proof, edges, missing = chain.follow(plan(3), "A", cards)
    assert missing == "Z" and [r["to"] for r in edges] == ["B", "D", "Z"]
    assert [p["id"] for p in proof] == ["a.1", "b.1", "d.1"]
    cards.append(card("z.1", "Z"))
    assert chain.follow(plan(3), "A", cards)[2] is None
    for end in ("Y", "Z"):
        # Even a single known definition cannot settle two different routes.
        full = cards + [card("e.1", "E", end)]
        assert chain.follow(plan(3), "A", full) == ([], [], "A")
        evidence = store.Evidence({p["id"]: p for p in full})
        log = {}
        sag2.complete_relations(plan(3), "A", ["a.1", "b.1"], evidence, 5, log)
        assert log["ambiguous_step"] == 1 and log["branch_choices"] == ["B", "C"]
    assert chain.follow(plan(3), "A", cards[:3]) == ([], [], "A")


def test_reverse_suffix_preserves_source_direction():
    cards = [card("a.1", "A", "B", "C"), card("b.1", "D", "B", predicate="R")]
    path = chain.Plan((chain.Step(chain.UP), chain.Step("R", True)), None)
    _, edges, missing = chain.follow(path, "A", [*cards, card("d.1", "D")])
    assert missing is None
    assert edges[-1] == {"from": "D", "to": "B", "predicate": "R", "support": "b.1"}


def test_complete_relations_keeps_taxonomy_and_fills_ordinary_suffix():
    cards = [
        card("a.1", "A", "B"),
        card("b.1", "B", "C", predicate="R"),
        card("c.1", "C", "D", predicate="S"),
        card("x.1", "X"),
    ]
    evidence = store.Evidence({c["id"]: c for c in cards})
    path = chain.Plan(
        (chain.Step(chain.UP), chain.Step("R"), chain.Step("S")), None
    )
    log = {}
    ids = sag2.complete_relations(path, "A", ["a.1", "x.1"], evidence, 3, log)
    assert set(ids) == {"a.1", "b.1", "c.1"}
    assert [j["predicate"] for j in log["joins"]] == ["R", "S"]

    # The taxonomy support must already be in the pool; ordinary supports
    # elsewhere must not be used to fabricate the missing parent edge.
    assert (
        sag2.complete_relations(path, "A", ["b.1", "c.1", "x.1"], evidence, 3, {})
        == ["b.1", "c.1", "x.1"]
    )


def test_complete_relations_handles_multiple_up_and_interleaved_ordinary():
    multiple_up = [
        card("a.1", "A", "B"),
        card("b.1", "B", "C"),
        card("c.1", "C", "D", predicate="R"),
        card("x.1", "X"),
    ]
    multiple_plan = chain.Plan(
        (chain.Step(chain.UP), chain.Step(chain.UP), chain.Step("R")), None
    )
    ids = sag2.complete_relations(
        multiple_plan,
        "A",
        ["a.1", "b.1", "x.1"],
        store.Evidence({c["id"]: c for c in multiple_up}),
        3,
        {},
    )
    assert set(ids) == {"a.1", "b.1", "c.1"}

    interleaved = [
        card("a.1", "A", "B", predicate="R"),
        card("b.1", "B", "C"),
        card("c.1", "C", "D", predicate="S"),
        card("x.1", "X"),
    ]
    interleaved_plan = chain.Plan(
        (chain.Step("R"), chain.Step(chain.UP), chain.Step("S")), None
    )
    ids = sag2.complete_relations(
        interleaved_plan,
        "A",
        ["b.1", "c.1", "x.1"],
        store.Evidence({c["id"]: c for c in interleaved}),
        3,
        {},
    )
    assert set(ids) == {"a.1", "b.1", "c.1"}


def test_complete_relations_respects_budget_with_taxonomy():
    cards = [
        card("a.1", "A", "B"),
        card("b.1", "B", "C", predicate="R"),
        card("c.1", "C", "D", predicate="S"),
        card("x.1", "X"),
    ]
    evidence = store.Evidence({c["id"]: c for c in cards})
    path = chain.Plan(
        (chain.Step(chain.UP), chain.Step("R"), chain.Step("S")), None
    )
    log = {}
    assert (
        sag2.complete_relations(path, "A", ["a.1", "x.1"], evidence, 2, log)
        == ["a.1", "x.1"]
    )
    assert "joins" not in log


def test_native_terminal_precedes_taxonomy_context():
    root = card("a.1", "A", "B")
    context = card("ctx.1", "B", "C", kind="context")
    native = card("def.1", "B")
    for order in ([context, native], [native, context]):
        proof, edges, missing = chain.follow(plan(1), "A", [root, *order])
        assert proof == [root, native] and len(edges) == 1 and missing is None
    assert chain.follow(plan(1), "A", [root, context])[0] == [root, context]
    assert chain.follow(plan(1), "A", [root, card("x.1", "C")])[2] == "B"


@pytest.fixture(scope="module")
def teaching_db(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("chain") / "db.sqlite3"))
        env.setenv("ECG_SEED_PROFILE", "textbooks")
        store.init()
        with store.database() as db:
            yield db, store.snapshot(db)[2]


def test_frozen_v2_uniqueness_and_disjoint_anchors(teaching_db):
    _, evidence = teaching_db
    rows = ev.load_cases("v2")["questions"]
    assert len(rows) == len({q["anchor"] for q in rows}) == 36
    assert len({q["question"] for q in rows}) == 36
    assert sum(q["hops"] == 2 for q in rows) == 24
    assert sum(q["hops"] == 3 for q in rows) == 12
    assert not {q["anchor"] for q in rows} & {
        q["anchor"] for q in ev.load_cases()["questions"]
    }
    for q in rows:
        assert [s.predicate for s in chain.plan(q["question"]).steps] == [
            e["predicate"] for e in q["steps"]
        ]
    bad = deepcopy(rows[0])
    bad["steps"][0]["to"] = "invalid"
    with pytest.raises(ValueError, match="关系目标"):
        ev.validate_unique([bad], evidence)
    target = rows[0]["steps"][-1]["to"]
    duplicate = store.Evidence({**evidence, "other.1": card("other.1", target)})
    with pytest.raises(ValueError, match="终点"):
        ev.validate_unique(rows[:1], duplicate)


@pytest.mark.parametrize("num", [5, 6, 13, 14])
def test_frozen_failures_repaired_under_budget(teaching_db, num):
    db, evidence = teaching_db
    case = ev.load_cases()["questions"][num - 1]
    logical = {c["source"] + ":" + k.split(".")[-1]: k for k, c in evidence.items()}
    pids = [logical[k] for k in case["expected"]]
    path = chain.plan(case["question"])
    pool = pids[:-1] + [logical["hpo_0011675:1"]]
    ids = sag2.complete_endpoint(db, path, case["anchor"], pool, evidence, 3, {})
    proof, edges, missing = chain.follow(
        path, case["anchor"], [evidence[i] for i in ids]
    )
    assert len(ids) == 3 and missing is None and len(edges) == 2
    assert [p["id"] for p in proof] == pids
    assert (
        sag2.complete_endpoint(db, path, case["anchor"], pool[:2], evidence, 2, {})
        == pool[:2]
    )


@pytest.mark.parametrize(
    "change",
    [
        None,
        {"status": "partial"},
        {"status": "unavailable"},
        {"status": "disabled"},
        {"candidates": 0},
        {"indexed": 1},
        {"model": ""},
    ],
)
def test_reject_vector_downgrade_even_for_one_subquestion(change):
    ready = {
        "status": "ready",
        "model": "WeMM",
        "indexed": 9,
        "total": 9,
        "candidates": 4,
    }
    trace = {"selected": "rag", "vectors": ready}
    case = {"id": "T", "expected": ["a:1"], "hops": 2}
    assert ev._grade(case, {"trace": trace}, ev.ARMS["vector"])["vectors"] == ready
    bad = {"selected": "rag"}
    if change is not None:
        bad["vectors"] = {**ready, **change}
    for body in ({"trace": bad}, {"subanswers": [{"trace": trace}, {"trace": bad}]}):
        with pytest.raises(ValueError, match="向量召回"):
            ev._grade(case, body, ev.ARMS["vector"])
    assert not ev._grade(case, {"trace": {"selected": "rag"}}, ev.ARMS["bm25"])[
        "complete"
    ]
