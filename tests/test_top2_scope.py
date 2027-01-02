from types import SimpleNamespace

import pytest

from benchmarks import top2_scope as scope


PATH = ("供血", "所在器官")
TEXT = "甲管滋养的肌肉是哪个器官的一部分？"


def proposal(paths=(("供血器官",), PATH), nodes=(("x", "y"), ("x", "z", "w"))):
    return SimpleNamespace(selection={"state": {"start": "甲管"}}, anchor="x", paths=paths, nodes=nodes)


@pytest.mark.parametrize("text", [
    "甲管供血的肌肉属于哪个器官？", TEXT, "甲管滋养的心肌，属于哪个器官？",
])
def test_selects_only_verified_index(text):
    calls = []
    def confirm(i):
        calls.append(i)
        return "x", PATH
    assert scope.resolve(text, proposal(), "uncovered_character", confirm) == (1, "ordered_scope")
    assert calls == [1]
    assert scope.resolve(text, proposal(), "uncovered_character", lambda _: None)[0] is None
    assert scope.resolve(text, proposal(), "uncovered_character", lambda _: ("y", PATH))[0] is None
    assert scope.resolve(text, proposal(), "uncovered_character", lambda _: ("x", PATH[::-1]))[0] is None


@pytest.mark.parametrize("text", [
    "仅根据手册" + TEXT, "不" + TEXT, TEXT.replace("肌肉", "两块肌肉"),
    TEXT.replace("是", "不是"), TEXT.replace("滋养", "由其滋养"),
    TEXT.replace("肌肉", "肌肉的颜色"), TEXT.replace("哪个", "几个"),
    TEXT.replace("甲管", "乙管"), TEXT + "它有多大？", TEXT + "仅限儿童",
    "甲管属于哪个器官滋养的肌肉？", "甲管供血的肌肉在图谱甲中属于哪个器官？",
])
def test_no_partial_keyword_acceptance(text):
    def reject_call(_):
        pytest.fail("unbound request must not reach confirmation")
    assert scope.resolve(text, proposal(), "uncovered_character", reject_call)[0] is None


def test_never_resolves_tie_by_order_or_overrides_receipt_failure():
    def reject_call(_):
        pytest.fail("unexpected confirmation")
    for reason in ("no_choice", "same_nodes", "unbound_path", "no_proposal"):
        assert scope.resolve(TEXT, proposal(), reason, reject_call)[0] is None
    duplicate = proposal(paths=(PATH, PATH))
    assert scope.resolve(TEXT, duplicate, "uncovered_character", reject_call)[0] is None
    same = proposal(nodes=(("x", "z"), ("x", "z")))
    assert scope.resolve(TEXT, same, "uncovered_character", reject_call)[0] is None


@pytest.mark.parametrize("word,label,opposite", [
    ("收缩", "收缩读数", "舒张读数"), ("舒张", "舒张读数", "收缩读数"),
])
def test_predicate_and_direction(word, label, opposite):
    text = "测量器测得的指标，" + word + "时读到的值叫什么？"
    assert scope.covers(text, "测量器", ("用于测量", label))
    assert not scope.covers(text, "测量器", ("用于测量", opposite))
    assert not scope.covers(text, "测量器", (label, "用于测量"))


def test_strict_rechecks_accepted_without_switching_to_another_option():
    def unexpected(_):
        pytest.fail("no confirmation or retry for unbound scope")

    assert scope.resolve(TEXT, proposal(), "accepted", unexpected, strict=True) == (
        None, "different_path"
    )
    first = proposal(paths=(PATH,), nodes=(("x", "z", "w"),))
    assert scope.resolve("按图三，" + TEXT, first, "accepted", unexpected, strict=True) == (
        None, "unresolved_scope"
    )
    assert scope.resolve(TEXT, first, "accepted", lambda _: None, strict=True) == (
        None, "unverified"
    )
