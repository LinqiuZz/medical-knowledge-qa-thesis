"""#155 paired negatives and strict scope cost on public development positives."""
import pytest

from benchmarks import top2_constraints as probe
from benchmarks import top2_scope


@pytest.mark.parametrize("prefix,suffix", [
    ("按图三，", ""), ("未", ""), ("", "的重量"), ("", "的数量"),
])
def test_legacy_success_cannot_authorize_extra_conditions(prefix, suffix):
    path = ("可通过测量", "成像方式")
    question = "测甲指标时常用的检查，靠什么技术成像"
    assert top2_scope._extended(question, "甲指标", path)
    assert not top2_scope._extended(prefix + question + suffix, "甲指标", path)
    assert not top2_scope._extended(question, "乙指标", path)
    assert not top2_scope._extended(question, "甲指标", path[::-1])


def test_paired_constraints_and_positive_cost():
    report = probe.run()
    assert report["strict_scope"] and report["calls"] == 0
    groups = report["groups"]
    assert sum(g["n"] for g in groups.values()) == 82
    for group in groups.values():
        for key, row in group["rows"].items():
            arm = group["audit"][key]["arms"]["scope"]
            assert arm["pools"] <= 1 and arm["citations"] <= 4 and arm["used"] <= 1
            assert not row.get("scope_new_wrong")
            if "scope_leak" in row:
                assert not row["scope_leak"]
                assert not arm["direct"] and not arm["citations"]
    for category, leaks in {"negation": 2, "source": 2, "attribute": 2, "count": 1}.items():
        pairs = report["pairs"][category]
        assert len(pairs) == 3 and sum(r["guard_leak"] for r in pairs.values()) == leaks
        for key, pair in pairs.items():
            assert pair["fallback"] and pair["selected"] is None
            assert pair["reason"] in {"unresolved_scope", "same_nodes"}
            assert pair["status"] in {"clarify", "insufficient"}
            assert pair["positive_scope"] or key == "T01"
    for name, expected in (("original", 10), ("transfer", 7)):
        assert groups[name]["totals"]["scope_exact"] >= expected
        assert not groups[name]["totals"]["scope_lost"]
    # Do not hide the cost of strict matching by reporting only net gains.
    for name in ("tuned0", "tuned1", "frozen0", "frozen1"):
        counts = groups[name]["totals"]
        assert counts["scope_exact"] == (
            counts["guard_exact"] + counts["scope_gained"] - counts["scope_lost"]
        )
