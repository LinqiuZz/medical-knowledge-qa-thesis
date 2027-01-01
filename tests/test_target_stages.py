from copy import deepcopy
from types import SimpleNamespace as Row

from benchmarks import target_stages as stages
from benchmarks.e2_run.replay import digest


def example():
    unit = Row(text="紫翼型", mentions=[Row(start=0, end=3, entity="wing", role="target")],
               targets=["wing"], antecedent=None)
    next_unit = Row(text="它", mentions=[], targets=["wing"], antecedent=0)
    gold = Row(units=[unit, next_unit], group="reference", status="answered")
    local = [
        dict(text_hash=digest(unit.text), mentions=[[0,3,"wing","target"]],
             targets=["wing"], antecedent=None),
        dict(text_hash=digest(next_unit.text), mentions=[], targets=[], antecedent=None),
    ]
    suggestion = dict(version="E2.1", units=[
        dict(index=0, roles=[dict(index=0, role="target", confidence=.7)],
             disposition="resolve", confidence=.7, antecedent=None, antecedent_confidence=None),
        dict(index=1, roles=[], disposition="resolve", confidence=.7, antecedent=0,
             antecedent_confidence=.7),
    ])
    return local, dict(local=deepcopy(local), planning=dict(proposal=suggestion)), gold


def test_stage_binding_and_inheritance():
    local, receipt, gold = example()
    raw = stages.proposed(local, receipt)
    assert stages.expected(raw, gold) == (True, True)
    assert stages.expected(local, gold) == (False, False)
    assert local == receipt["local"]
    raw[1]["antecedent"] = 1
    assert stages.expected(raw, gold) == (False, False)
    receipt["planning"]["proposal"]["units"][1]["antecedent"] = 1
    assert stages.proposed(local, receipt) is None


def test_unpaired_denominator_and_no_changed_span():
    local, receipt, gold = example()
    local[0]["mentions"][0][1] = 2
    assert stages.proposed(local, receipt) is None
    assert stages.proposed(local, None) is None
    audit = stages.Audit()
    audit.add(gold, dict(local=local, bound=local, proposal=None),
              dict(ok=False, stage="segmentation_or_mentions", actual_targets=False,
                   clarify=True, overridden=False))
    assert audit.stages["local"]["n"] == 1
    assert "local_paired" not in audit.stages
    assert audit.failures["reference"]["segmentation_or_mentions"] == 1
    assert audit.transitions["clarify_on_answerable"] == 1


def test_missing_retrieval_target_does_not_count_as_override():
    local, receipt, gold = example()
    raw = stages.proposed(local, receipt)
    audit = stages.Audit()
    audit.add(gold, dict(local=local, bound=raw, proposal=raw),
              dict(ok=False, stage="planning", actual_targets=False,
                   clarify=False, overridden=False))
    assert audit.stages["proposal"]["targets"] == 1
    assert audit.stages["validated_paired"]["roles"] == 1
    assert audit.stages["retrieval_paired"]["targets"] == 0
    assert audit.transitions["correct_plan_missing_or_changed"] == 1
    assert audit.transitions["nonempty_target_override"] == 0
