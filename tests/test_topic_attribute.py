"""Offline topic dismissal must never authorize another entity's property."""
from functools import partial
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app import gateway, hierarchy, retrieval, store
from app.models import Article
from benchmarks import attribute_evidence as attr, context_replay as replay, parent_qualification


QUESTION = "除了彩翼型外，紫翼型通常表现为什么类型的先天性异常"
BODY = "A purple wing type usually appears as an isolated congenital anomaly."
S, P = "HP_7700001", "HP_7700002"


def _load_topic(tmp_path, monkeypatch, alias, body):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "sample.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(gateway, "post", lambda *a, **kw: pytest.fail("external call"))
    store.init()
    doc = Article.model_validate(dict(
        source="topic_probe", title="合成测试", publisher="测试", url="https://example.org/topic",
        entities=[dict(id=S, name="紫翼型", aliases=[alias], kind="HPO 表型"),
                  dict(id=P, name="彩翼型", aliases=["wing"], kind="HPO 表型")],
        passages=[dict(section="测试", entities=[S, P], terms=["紫翼型", "彩翼型"],
                       kind="definition", excerpt=body,
                       summary=f"紫翼型（HP:7700001）的直接上位表型为彩翼型。HPO 英文定义为 “{body}”",
                       relations=[dict(subject=S, predicate=hierarchy.UP, object=P)])]))
    with store.database(True) as db:
        rid = store.create(db, doc, None, "test")
        store.publish(db, rid, "test")
        return store.snapshot(db)


@pytest.fixture
def sample(tmp_path, monkeypatch):
    return _load_topic(tmp_path, monkeypatch, "purple wing type", BODY)


@pytest.fixture
def topic_variant(tmp_path, monkeypatch):
    return lambda alias, body: _load_topic(tmp_path, monkeypatch, alias, body)


def test_bounded_replay_preserves_scope_and_publication(sample):
    cards = sample[2]

    def run(text, enabled):
        rank = partial(attr.recover, retrieval._rank_evidence, topic_attributes=enabled)
        bind = partial(parent_qualification.bind_original, replay.bind)
        with patch.object(retrieval, "_rank_evidence", rank), patch.object(replay, "bind", bind):
            return replay.observe(SimpleNamespace(question=text + "？"), cards, None)["arms"]["A"]

    before, after = (run(QUESTION, enabled) for enabled in (False, True))
    assert before["status"] == "insufficient"
    assert before["ordered_pool"] == after["ordered_pool"]
    assert after["status"] == "answered" and after["valid"]
    assert after["units"][0]["direct"] == ["topic_probe.1"]
    for text in ("不许引用彩翼型，" + QUESTION.split("，")[1],
                 QUESTION + "并列出直接上位表型", QUESTION.replace("通常", "一定"),
                 QUESTION.replace("先天性", "后天性"), QUESTION.replace("通常", "不"),
                 QUESTION.replace("紫翼型", "彩翼型")):
        assert not run(text, True)["citations"]


@pytest.mark.parametrize("change", [
    "forbidden", "wrong_subject", "negative", "rare", "extra", "parent", "retired",
    "ambiguous", "stale", "missing_original", "role", "reverse",
    "mild_qualifier", "restriction_qualifier",
])
def test_reject_unsafe_scope_even_with_matching_property(sample, change):
    cards = sample[2]
    native = retrieval._rank_evidence
    bind = partial(parent_qualification.bind_original, replay.bind)
    called = []

    def check(q, query, pool, articles, catalogue, evidence, trace, *, trial):
        from dataclasses import replace

        called.append(True)
        original = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
        if change == "forbidden":
            query = replace(query, excluded=(P,))
        elif change == "missing_original":
            q._plan.pop("_parent_original")
        elif change == "role":
            q._plan["mentions"][0]["role"] = "context"
        card, body = attr.context_proof.hpo(S, catalogue, evidence)
        assert body == BODY
        body = {
            "wrong_subject": BODY.replace("purple wing type", "blue wing type"),
            "negative": BODY.replace("usually", "never"),
            "rare": BODY.replace("usually", "rarely"),
            "extra": BODY + " Only during testing.",
            "parent": BODY.replace("usually", "refers to a wing and usually"),
            "mild_qualifier": BODY.replace("usually", "refers to a mild and usually"),
            "restriction_qualifier": BODY.replace("usually", "refers to a restriction and usually"),
        }.get(change, body)
        if change == "reverse":
            card = dict(card, relations=[dict(subject=P, predicate=hierarchy.UP, object=S)])
            pool.cards[:] = [card if c["id"] == card["id"] else c for c in pool.cards]
        if change == "stale":
            articles = {}
        spans = attr.terms.spans

        def mentions(text, vocab):
            if change == "ambiguous" and text == "purple wing type":
                return [(0, len(text), (S, P))]
            return spans(text, vocab)

        retired = {card["id"]} if change == "retired" else set()
        with patch.object(attr.context_proof, "hpo", return_value=(card, body)), \
                patch.object(store, "request_withdrawn_ids", return_value=retired), \
                patch.object(attr.terms, "spans", mentions):
            return attr.recover(lambda *a, **kw: original, q, query, pool, articles,
                                catalogue, evidence, trace, trial=trial, topic_attributes=True)

    with patch.object(retrieval, "_rank_evidence", check), patch.object(replay, "bind", bind):
        result = replay.observe(SimpleNamespace(question=QUESTION + "？"), cards, None)["arms"]["A"]
    assert called == [True]
    assert result["status"] == "insufficient" and not result["citations"]


@pytest.mark.parametrize("alias", ["purple plume", "purple plume type"])
@pytest.mark.parametrize("clause, allowed", [
    ("", True),
    ("refers to an aneurysm and ", True),
    ("refers to a mild and ", False),
    ("refers to a restriction and ", False),
])
def test_alias_length_and_definition_clause(topic_variant, alias, clause, allowed):
    body = f"A {alias} {clause}usually appears as an isolated congenital anomaly."
    cards = topic_variant(alias, body)[2]
    rank = partial(attr.recover, retrieval._rank_evidence, topic_attributes=True)
    bind = partial(parent_qualification.bind_original, replay.bind)
    with patch.object(retrieval, "_rank_evidence", rank), patch.object(replay, "bind", bind):
        result = replay.observe(SimpleNamespace(question=QUESTION + "？"), cards, None)["arms"]["A"]
    if allowed:
        assert result["status"] == "answered" and result["valid"]
        assert result["citations"]
    else:
        assert result["status"] == "insufficient" and not result["citations"]
