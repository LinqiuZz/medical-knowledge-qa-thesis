import pytest

from app.chain import plan, UP


@pytest.mark.parametrize("count,expected", [("两", 2), ("3", 3)])
@pytest.mark.parametrize("label", ["", "上位表型", "直接上位表型"])
def test_counted_relation_owns_adjacent_label(count, expected, label):
    phrase = f"向上查{count}级{label}"
    query = "心房颤动" + phrase + "是什么"
    parsed = plan(query)
    assert [step.predicate for step in parsed.steps] == [UP] * expected
    assert [query[a:b] for a, b in parsed.spans] == [phrase] * expected


@pytest.mark.parametrize("point", ["起点", "终点"])
def test_wave_boundary_span(point):
    query = "QT间期" + point + "所在波群是什么"
    parsed = plan(query)
    assert parsed.spans == ((4, 10),)
    assert parsed.steps[0].predicate == point + "位于"
