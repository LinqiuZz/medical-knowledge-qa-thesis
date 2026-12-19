from contextlib import nullcontext

import pytest

from app import references, retrieval
from app.models import Question
from app.planning import QueryPlan
from app.properties import DirectProperty
from app.recall import Candidates


@pytest.mark.parametrize("name", ["心律不齐", "不良反应", "不完全阻滞"])
def test_negative_character_inside_an_exact_endpoint(name):
    prop = DirectProperty("a", "关联术语", "b", ("甲",), (name,))
    card = dict(entities=["a", "b"], relations=[
        dict(subject="a", predicate="关联术语", object="b")
    ])
    assert prop.supports(dict(card, summary="甲关联术语为" + name))
    assert not prop.supports(dict(card, summary="甲关联术语不是" + name))


def test_uncited_relation_cannot_bind_parent():
    cat = {"a": {"kind": "波形"}, "b": {"kind": "检查"}}
    other = dict(id="p", entities=["a", "b"], relations=[
        dict(subject="b", predicate="包含波形", object="a")
    ])
    args = ("所属的检查", ["a"], "", [], cat, {"p": other})
    result = references.resolve(*args)
    assert not result.context and not result.sources
    args[3].append(other)
    assert references.resolve(*args).context == "b"


def test_excluded_context_removed_before_recall(monkeypatch):
    q = Question(question="不问P波，只问T波", context_entity="PW")
    q._plan = {"query": "T波", "mentions": [{"entity_id":"PW","role":"excluded"}]}
    monkeypatch.setattr(retrieval.store, "database", nullcontext)
    monkeypatch.setattr(retrieval.store, "snapshot", lambda db: ({}, {}, {}, {}))
    monkeypatch.setattr(retrieval, "parse", lambda *a: QueryPlan([], "context", None, None, None, None))
    seen = []
    monkeypatch.setattr(retrieval, "collect", lambda current, *a, **kw:
                        seen.append(current.context_entity) or Candidates([], {}, {}))
    retrieval.retrieve(q, None, {})
    assert seen == [None] and q.context_entity == "PW"
