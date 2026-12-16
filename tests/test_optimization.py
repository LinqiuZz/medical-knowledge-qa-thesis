import re
from collections import Counter

from benchmarks.optimization import BASE, inputs, read, units


def test_frozen_subquestion_coverage():
    questions = set()
    original, independent = inputs()
    assert Counter(r["id"][0] for r in independent) == {
        "N": 15,
        "B": 15,
        "P": 15,
        "C": 15,
        "F": 10,
        "R": 15,
        "A": 8,
        "G": 7,
    }
    for name, cases in [("retrieval100", original), ("roles100", independent)]:
        annotations = read(BASE / (name + ".units.json"))
        assert set(annotations) == {r["id"] for r in cases}
        for r in cases:
            question = re.sub(r"[\W_]+", "", r["question"].lower())
            assert question not in questions
            questions.add(question)
            assert [p for u in annotations[r["id"]] for p in u["gold"]] == r["gold"]


def test_swapped_direct_references_are_detected():
    labels = read(BASE / "retrieval100.units.json")
    swapped = [
        {"status": "answered", "direct": [p], "eligible": [p]}
        for p in ("nhsa.1", "btch.1")
    ]
    row = {"id": "H13", "units": swapped, "ok": True}
    metrics = units([row], labels)
    assert metrics["wrong_citation"]["count"] == 2
    assert metrics["strict_whole"]["count"] == 0
    assert not row["path_ok"]


def test_correct_direct_references_do_not_hide_broken_chain():
    labels = read(BASE / "retrieval100.units.json")
    direct = [
        {
            "status": "answered",
            "targets": g["targets"],
            "direct": g["gold"],
            "eligible": g["gold"],
        }
        for g in labels["H13"]
    ]
    row = {"id": "H13", "units": direct, "ok": True}
    broken = units([row], labels)
    assert row["units_ok"] and not row["path_ok"]
    assert broken["strict_whole"]["count"] == broken["path_complete"]["count"] == 0
    direct[1].update(depends_on=1, context=direct[0]["direct"])
    intact = units([row], labels)
    assert intact["strict_whole"]["count"] == intact["path_complete"]["count"] == 1
