import pytest

from app.properties import DirectProperty


def _property(subject_names=("甲",), names=("乙",)):
    return DirectProperty("1", "关联术语", "2", subject_names, names)


def _card():
    return dict(entities=["1", "2"], relations=[
        dict(subject="1", predicate="关联术语", object="2")
    ])


@pytest.mark.parametrize("name", ["心律不齐", "不良反应", "不完全阻滞", "未闭"])
def test_negative_character_inside_the_subject_alias(name):
    prop = _property(subject_names=(name,))
    assert prop.supports(dict(_card(), summary=name + "关联术语为乙"))
    assert not prop.supports(dict(_card(), summary=name + "关联术语不是乙"))


@pytest.mark.parametrize("note", ["不良反应", "不完全阻滞", "未闭合"])
def test_negative_character_inside_a_subject_note_is_not_a_denial(note):
    prop = _property()
    assert prop.supports(dict(_card(), summary=f"甲（{note}）关联术语为乙"))


def test_explicit_denial_inside_a_subject_note_is_still_rejected():
    prop = _property()
    assert not prop.supports(dict(_card(), summary="甲（不是乙）关联术语为乙"))
    assert not prop.supports(dict(_card(), summary="甲（不包括乙）关联术语为乙"))
    assert not prop.supports(dict(_card(), summary="甲关联术语为乙，不是丙"))
    assert not prop.supports(dict(_card(), summary="不甲关联术语为乙"))
