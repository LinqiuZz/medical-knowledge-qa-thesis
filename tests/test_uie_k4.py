from copy import deepcopy
import json

import pytest

from app import entity_roles
from benchmarks import uie_k4 as probe

CAT = {s: dict(name=s, aliases=[s], kind="术语") for s in ("甲项", "乙项")}


def prediction(text, value="甲项", confidence=.9):
    row = {k: [] for k in (*probe.inputs.probe.PROMPTS, *probe.inputs.probe.EXPANDED)}
    row["text_sha256"] = probe.inputs.probe.identity(text)
    if value:
        start = text.index(value)
        row["anchor"] = [dict(value=value, start=start, end=start+len(value), probability=confidence)]
    return row


def test_report_requires_exact_text_order_and_model(tmp_path):
    path = tmp_path / "rows.json"
    model = "uie-mini"
    rows = [prediction(text, "") for text in probe.inputs.questions()]
    doc = dict(model=model, request=probe.inputs.request_id(model), rows=rows)
    path.write_text(json.dumps(doc))
    assert len(probe.reports([path])[model]["rows"]) == 48
    with pytest.raises(ValueError):
        probe.reports([path, path])
    for changed in (dict(request="x"), dict(model="unknown"), dict(rows=rows[:-1]),
                    dict(rows=rows[::-1]), dict(rows=rows[:1]+rows[:-1])):
        path.write_text(json.dumps(doc | changed))
        with pytest.raises(ValueError):
            probe.reports([path])


def propose(text, row, guarded=True):
    unit = entity_roles.normalize(text, CAT).rstrip("?。")
    plans = [entity_roles.scope(unit, CAT)]
    original = deepcopy(plans)
    audit = {}
    out = probe.apply(text, row, [unit], plans, CAT, [], None, guarded, audit)
    assert original == plans
    return out[0], audit.get("selected")


def test_only_a_supported_unique_binding_can_narrow_a_plan(monkeypatch):
    text = "甲项关联乙项中的哪个对象？"
    row = prediction(text)
    monkeypatch.setattr(probe.path_shortlist, "shortlist", lambda *a: ("乙项", [("a", "b")]))
    assert propose(text, row)[1] is None
    monkeypatch.setattr(probe.path_shortlist, "shortlist", lambda *a: ("甲项", [("a",)]))
    assert propose(text, row)[1] is None
    monkeypatch.setattr(probe.path_shortlist, "shortlist", lambda *a: ("甲项", [("a", "b")]))
    selected, anchor = propose(text, row)
    assert selected["targets"] == [anchor] == ["甲项"]
    assert propose(text, prediction(text, confidence=.799))[1] is None
    row["target"] = prediction(text, "乙项")["anchor"]
    assert propose(text, row)[1] is None


@pytest.mark.parametrize("text", ["不问甲项，只问乙项是什么", "甲项和乙项的区别是什么", "甲项是什么"])
def test_protected_or_single_subject_cannot_be_replaced(text):
    assert propose(text, prediction(text), guarded=False)[1] is None


def test_incomplete_answer_never_passes_by_direct_union():
    unit = dict(status="answered", claims=1, direct=["a.1"])
    arm = dict(valid=True, status="answered", units=[unit])
    assert probe.metric(arm, {"a.1"}) == (True, False)
    assert probe.metric(arm, {"b.1"}) == (False, True)
    assert not probe.metric(dict(arm, units=[unit, unit]), {"a.1"})[0]
    assert not probe.metric(dict(arm, status="partial"), {"a.1"})[0]
