import pytest

from benchmarks import comparison_proof as cp
from benchmarks.qualification_losses import classify


CAT = {k: dict(name=v, aliases=[v]) for k, v in zip("abcpq", ("甲法", "乙法", "共同类", "甲处", "乙处"))}


def parse(text, cat=CAT):
    spans = cp.terms.spans(text, CAT)
    plan = dict(query=text, targets=[x[0] for _, _, x in spans],
                mentions=[dict(start=i, end=j, entity_id=x[0], role="comparison")
                          for i, j, x in spans])
    return cp.parse(text, plan, cat)


def card(s, text, **kwargs):
    return dict(dict(id=s, revision="v", source="src", entities=[s], kind="definition",
                     terms=[], summary=text, relations=[]), **kwargs)


A = card("a", "甲法是一种有创检查。")
B = card("b", "乙法属于无创影像检查。")
REQUEST = cp.Request(("a", "b"), "invasiveness", None)


def prove(*cards, request=REQUEST):
    return cp.prove(request, cards, CAT, {c["id"]: c for c in cards}, {"v", "v2"})


def test_reversed_order_follows_question():
    request = parse("乙法和甲法在是否有创方面有何差别？")
    assert request == cp.Request(("b", "a"), "invasiveness", None)
    assert prove(A, B, request=request) == [B, A]


@pytest.mark.parametrize("text", [
    "甲法和乙法的成像位置有何区别", "甲法与乙法获取图像的位置有什么不同",
    "甲法和乙法从共同类起源位置看有什么不同", "甲法跟乙法分别从哪个平面观察共同类，有何差别",
])
def test_composed_frames(text):
    assert parse(text).subjects == ("a", "b")


@pytest.mark.parametrize("text", [
    "甲法和乙法是否有创以及价格有何区别", "甲法和乙法是否有创的区别是什么时候出现的",
    "根据指南甲法和乙法是否有创有何区别", "除了甲法和乙法是否有创有什么不同",
    "甲法和乙法不是有创有什么区别", "甲法和甲法是否有创有什么不同",
    "甲法与乙法和共同类是否有创有什么不同", "甲法和乙法是否有创有何不同？为什么",
])
def test_do_not_drop_qualifiers_or_other_requests(text):
    assert parse(text) is None


def test_ambiguous_alias():
    assert parse("甲法和乙法是否有创有什么不同", {**CAT, "x": CAT["a"]}) is None


@pytest.mark.parametrize("change", [
    dict(source="other"), dict(revision="v2"), dict(revision="old"), dict(entities=["c", "b"]),
    dict(summary="乙法属于有创检查。"), dict(summary="乙法并非属于无创检查。"),
    dict(summary="乙法可能属于无创检查。"), dict(summary="乙法提供图像。另一个属于无创检查。"),
    dict(summary="乙法涉及其他操作，丙法属于无创检查。"),
    dict(summary="乙法属于无创检查，也是一种有创检查。"),
])
def test_missing_or_conflicting_proof(change):
    assert not prove(A, dict(B, **change))


def test_pool_and_publication():
    assert not prove(A)
    assert not prove(A, A, B)
    assert not prove(A, dict(A, id="alt"), B)
    assert not cp.prove(REQUEST, [A, B], CAT, {"a": A}, {"v"})
    assert not cp.prove(REQUEST, [A, B], CAT, {"a": A, "b": B}, set())


def test_direction_and_shared_class_are_both_required():
    def origin(s, o):
        return card(s, CAT[s]["name"] + "是起源于" + CAT[o]["name"] + "的共同类。",
                    entities=[s, o, "c"], relations=[
                        dict(subject=s, predicate="起源于", object=o),
                        dict(subject=s, predicate="属于", object="c")])
    a, b = origin("a", "p"), origin("b", "q")
    request = cp.Request(("a", "b"), "origin", "c")
    assert prove(a, b, request=request) == [a, b]
    b["relations"][0].update(subject="q", object="b")
    assert not prove(a, b, request=request)
    assert not prove(a, origin("b", "q"), request=cp.Request(("a", "b"), "origin", "p"))


def test_distributed_loss_not_counted_as_a_single_part_proof():
    case = dict(id="q", gold=[["a", "b"], ["c", "d"]])
    row = dict(id="q", parts=[dict(final=["a", "d"], filters={"a": "eligible", "d": "eligible"}),
                              dict(final=["b"], filters={"b": "SCOPE_MISMATCH"})])
    assert classify(case, row) == ("lost", {"b": "SCOPE_MISMATCH"}, True)
    row["parts"][0]["filters"]["c"] = "eligible"
    with pytest.raises(ValueError):
        classify(case, row)


def test_observation_object_is_not_an_extra_subject():
    def plane(s, value):
        return card(s, CAT[s]["name"] + "，从" + value + "观察共同类。", terms=["观察平面", value])
    a, b = plane("a", "横面"), plane("b", "纵面")
    request = cp.Request(("a", "b"), "plane", "c")
    assert prove(a, b, request=request) == [a, b]
    assert not prove(a, dict(b, summary="乙法，从纵面观察其他对象。"), request=request)
    assert not prove(a, dict(b, summary="乙法中的其他对象，从纵面观察共同类。"), request=request)
    assert not prove(a, dict(b, terms=["纵面"]), request=request)


def test_site_needs_shared_parent_and_no_subject_switch():
    def image(s, place):
        return card(s, CAT[s]["name"] + "是一种从" + place + "等位置获取图像的检查。",
                    entities=[s, "c"], relations=[dict(subject=s, predicate="属于", object="c")])
    a, b = image("a", "甲处"), image("b", "乙处")
    request = cp.Request(("a", "b"), "imaging_site", None)
    assert prove(a, b, request=request) == [a, b]
    assert not prove(a, dict(b, summary="乙法提供图像，丙法从乙处等位置获取图像。"), request=request)
    b["relations"][0]["object"] = "p"
    assert not prove(a, b, request=request)
