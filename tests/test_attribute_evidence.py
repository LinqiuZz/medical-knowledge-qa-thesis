"""Synthetic offline controls; no frozen questions or model receipts."""
import pytest

from app import hierarchy, qualification
from benchmarks.attribute_evidence import facet, named_pair


@pytest.mark.parametrize("request_text,body", [
    ("为一种何种声音", "A signal produces a soft humming sound."),
    ("形态上有哪些特征", "A lesion characterized morphologically by extensive folding."),
    ("表现为哪个部位的何种形态改变", "A bell-shaped dilation of the duct near the opening."),
    ("分布在什么区域", "A deposit located above, within, or below the membrane."),
    ("的皮肤斑驳在形态上有哪些特点", "A mottling of the skin in a fine linear pattern."),
    ("的形成与什么颗粒的缓慢聚集和胶原沉积有关",
     "A deposit caused by slow-growing aggregation of mineral particles and collagen deposition."),
])
def test_assertion_requires_exact_scope_and_same_sentence(request_text, body):
    assert facet(request_text, body)
    for prefix in ("仅根据甲资料", "不", "儿童", "两种"):
        assert not facet(prefix + request_text, body)
    for prefix in ("Unlike another finding, ", "Not ", "Possibly ", "No proof. "):
        assert not facet(request_text, prefix + body)
    assert facet(request_text, body + " No additional features.")
    assert not facet(request_text, "A separate condition.")


def pair(change=""):
    a, b, c, d = (f"HP_{i:07d}" for i in range(1, 5))
    names = {a: "甲型", b: "乙型", c: "丙型", d: "丁型"}
    cat = {i: dict(name=n, aliases=[n, i.replace("_", ":")]) for i, n in names.items()}
    cat[d]["aliases"].append("乙型" if change == "requested" else "丙型")
    card = dict(id="r.1", revision="r", kind="definition", entities=[a, b, c],
                summary="甲型（HP:0000001）的直接上位表型为乙型、丙型。HPO 英文定义为 “Example.”",
                excerpt="Example.\nis_a: HP:0000002 ! B\nis_a: HP:0000003 ! C",
                relations=[dict(subject=a, predicate=hierarchy.UP, object=o) for o in (b, c)])
    if change == "source":
        card["excerpt"] = card["excerpt"].replace("0000003", "0000004")
    if change == "reverse":
        card["relations"].append(dict(subject=b, predicate=hierarchy.UP, object=a))
    if change == "heading":
        card["summary"] = card["summary"].replace("丙型", "丁型")
    if change == "both":
        cat[b]["aliases"].append("丙型")
    return ("甲型与乙型谁更上位？", [a, b], [card], {"r": {"passages": [1]}}, cat,
            {"r.1": card}, {"r.1"} if change == "retired" else set(), 4)


def test_source_ids_can_disambiguate_unasked_parent_only():
    args = pair()
    assert hierarchy.prove(*args).reason == "no_direct_proof"
    assert named_pair(hierarchy.prove, *args).passage == "r.1"
    assert qualification.offline_object_labels.get() is None
    assert hierarchy.prove(*args).reason == "no_direct_proof"


@pytest.mark.parametrize("change", ["requested", "source", "reverse", "heading", "both", "retired"])
def test_unsafe_list_stays_blocked(change):
    assert not named_pair(hierarchy.prove, *pair(change)).passage


@pytest.mark.parametrize("frame,body", [
    ("是怎样的声音", "A beacon is quiet, unit B produces a low sound."),
    ("分布在什么区域", "None are located above, within, or below the rim."),
    ("是怎样的声音", "A beacon produces a low sound only when wet."),
    ("是怎样的声音", "A witness claims it produces a low sound."),
    ("是怎样的声音", "An example of a bell produces a dull sound."),
    ("是怎样的声音", "A beacon is not silent and produces a low sound."),
])
def test_no_secondary_subject_or_qualified_claim(frame, body):
    assert facet(frame, body) is None
