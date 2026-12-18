"""Unit tests for unified relation spans and explicit hop counts (#39)."""

from types import SimpleNamespace

import pytest

from app import chain, planning

UP = chain.UP


def test_explicit_hops_merge_with_trailing_relation_and_match_plain():
    with_suffix = chain.inspect_plan("心房颤动向上查两级上位表型是什么")
    plain = chain.inspect_plan("心房颤动向上查两级是什么")

    for parsed in (with_suffix, plain):
        assert parsed.reason is None
        assert parsed.predicates == (UP, UP)
        assert parsed.directions == (False, False)
        assert parsed.hop_count == 2
        assert parsed.anchor == "心房颤动"
        assert parsed.anchor_span == (0, 4)
        assert parsed.detail is None

    assert with_suffix.spans == ((4, 13),)
    question = "心房颤动向上查两级上位表型是什么"
    assert question[4:13] == "向上查两级上位表型"
    assert plain.spans == ((4, 9),)
    assert question[4:9] == "向上查两级"
    assert with_suffix.candidates == (
        chain.Candidate(
            start=4,
            end=13,
            relation=UP,
            reverse=False,
            count=2,
            kind="explicit",
            text="向上查两级上位表型",
        ),
    )


@pytest.mark.parametrize(
    "question, anchor, hops",
    [
        ("高血压向上查两级上位表型是什么？", "高血压", 2),
        ("高血压往上查两层上位表型是什么？", "高血压", 2),
        ("高血压上溯2级上位表型是什么？", "高血压", 2),
        ("高血压向上查二级上位表型是什么？", "高血压", 2),
        ("高血压向上查两级，上位表型是什么？", "高血压", 2),
        ("高血压 向上查两级 上一级表型是什么？", "高血压", 2),
        ("高血压向上查三级上位表型是什么？", "高血压", 3),
        ("高血压往上查3层上位表型是什么？", "高血压", 3),
        ("高血压向上查一级上位表型是什么？", "高血压", 1),
        ("乙向上查两级上位表型是什么？", "乙", 2),
    ],
)
def test_explicit_count_variants_entities_numbers_and_punctuation(
    question, anchor, hops
):
    parsed = chain.inspect_plan(question)
    assert parsed.reason is None
    assert parsed.predicates == (UP,) * hops
    assert parsed.hop_count == hops
    assert parsed.anchor == anchor
    assert parsed.candidates[0].count == hops
    assert parsed.candidates[0].kind == "explicit"
    start, end = parsed.spans[0]
    assert question[start:end] == parsed.candidates[0].text
    assert "表型" in parsed.candidates[0].text


def test_short_expressions_keep_their_original_span():
    cases = [
        ("QT间期起点是什么", (4, 6), "起点", "起点位于"),
        ("QT间期起始波群是什么", (4, 8), "起始波群", "起点位于"),
        ("QT间期终点是什么", (4, 6), "终点", "终点位于"),
        ("QT间期所属的波群是什么", (4, 9), "所属的波群", "所属波群"),
    ]
    for question, span, text, predicate in cases:
        parsed = chain.inspect_plan(question)
        assert parsed.reason is None
        assert parsed.predicates == (predicate,)
        assert parsed.spans == (span,)
        assert question[span[0] : span[1]] == text
        assert parsed.anchor == "QT间期"
        assert parsed.anchor_span == (0, 4)
        assert "起点" not in parsed.anchor and "终点" not in parsed.anchor


def test_qt_start_wave_span_covers_full_phrase_and_keeps_anchor_clean():
    question = "QT间期起点所在波群是什么"
    parsed = chain.inspect_plan(question)
    assert parsed.reason is None
    assert parsed.predicates == ("起点位于",)
    assert parsed.directions == (False,)
    assert parsed.spans == ((4, 10),)
    assert question[4:10] == "起点所在波群"
    assert parsed.anchor == "QT间期"
    assert parsed.anchor_span == (0, 4)
    assert "起点" not in parsed.anchor and "所在" not in parsed.anchor
    assert parsed.candidates == (
        chain.Candidate(
            start=4,
            end=10,
            relation="起点位于",
            reverse=False,
            count=1,
            kind="relation",
            text="起点所在波群",
        ),
    )

    variant_question = "QT间期起点所在的波群是什么"
    variant = chain.inspect_plan(variant_question)
    assert variant.reason is None
    assert variant.predicates == ("起点位于",)
    assert variant.spans == ((4, 11),)
    assert variant_question[4:11] == "起点所在的波群"
    assert variant.anchor == "QT间期"

    endpoint = chain.inspect_plan("QT间期终点所在波群是什么")
    assert endpoint.reason is None
    assert endpoint.predicates == ("终点位于",)
    assert endpoint.spans == ((4, 10),)
    assert endpoint.anchor == "QT间期"


def test_relation_span_prefers_entity_catalogue_and_structure():
    question = "甲起点所在波群是什么"
    catalogue = {
        "A": {"aliases": ["甲起点"], "name": "甲起点", "kind": "波形"}
    }
    with_catalogue = chain.inspect_plan(question, catalogue=catalogue)
    assert with_catalogue.reason is None
    assert with_catalogue.predicates == ("所属波群",)
    assert with_catalogue.spans == ((3, 7),)
    assert question[3:7] == "所在波群"
    assert with_catalogue.anchor == "甲起点"
    assert with_catalogue.anchor_span == (0, 3)

    normal_catalogue = {
        "QT": {"aliases": ["QT间期"], "name": "QT间期", "kind": "间期"}
    }
    normal = chain.inspect_plan(
        "QT间期起点所在波群是什么", catalogue=normal_catalogue
    )
    assert normal.reason is None
    assert normal.predicates == ("起点位于",)
    assert normal.spans == ((4, 10),)
    assert normal.anchor == "QT间期"


def test_independent_consecutive_relations_are_preserved():
    def spans_for(question, parsed):
        return [question[start:end] for start, end in parsed.spans]

    q_two = "心房颤动所属类别的直接上位表型是什么？"
    two = chain.inspect_plan(q_two)
    assert two.reason is None
    assert two.predicates == ("属于", UP)
    assert two.hop_count == 2
    assert spans_for(q_two, two) == ["所属类别", "直接上位表型"]

    q_forward = "心房颤动向上查两级所属类别是什么？"
    forward = chain.inspect_plan(q_forward)
    assert forward.reason is None
    assert forward.predicates == (UP, UP, "属于")
    assert forward.hop_count == 3
    assert [c.count for c in forward.candidates] == [2, 1]
    assert spans_for(q_forward, forward) == ["向上查两级", "所属类别"]

    q_reverse = "心房颤动所属类别向上查两级上位表型是什么？"
    reverse_order = chain.inspect_plan(q_reverse)
    assert reverse_order.reason is None
    assert reverse_order.predicates == ("属于", UP, UP)
    assert reverse_order.hop_count == 3
    assert [c.count for c in reverse_order.candidates] == [1, 2]
    assert spans_for(q_reverse, reverse_order) == [
        "所属类别",
        "向上查两级上位表型",
    ]


def test_reverse_direction_is_exposed_in_plan():
    for question in ("心脏的正常起搏点是什么？", "心脏的起搏点是什么？"):
        parsed = chain.inspect_plan(question)
        assert parsed.reason is None
        assert parsed.predicates == ("是窦性心律的起搏点",)
        assert parsed.directions == (True,)
        assert parsed.candidates[0].reverse is True
        assert parsed.candidates[0].direction == "reverse"
        assert parsed.anchor == "心脏"
        assert "起搏点" not in parsed.anchor


def test_anchor_extraction_handles_leading_scaffolding():
    cases = [
        ("从主动脉根部瘤往上查两级，归入哪类表型？", "主动脉根部瘤", 2),
        ("按表型分类，深静脉血栓形成上溯两层指的是哪项表型？", "深静脉血栓形成", 2),
        ("在 HPO 中从三支传导阻滞往上数三级，最后一层有什么含义？", "三支传导阻滞", 3),
        ("从心房颤动查其所属类别的直接上位表型是什么？", "心房颤动", 2),
    ]
    for question, anchor, hops in cases:
        parsed = chain.inspect_plan(question)
        assert parsed.reason is None
        assert parsed.anchor == anchor
        assert parsed.hop_count == hops


def test_leading_relation_and_unparseable_reasons():
    leading = chain.inspect_plan("起点所在波群是什么")
    assert leading.reason == chain.REASON_LEADING
    assert leading.steps == () and chain.plan("起点所在波群是什么") is None
    implicit = chain.inspect_plan("起点所在波群是什么", leading=True)
    assert implicit.reason is None
    assert implicit.predicates == ("起点位于",)
    assert implicit.spans == ((0, 6),)
    assert implicit.anchor is None

    assert chain.inspect_plan("心房颤动是什么").reason == chain.REASON_NO_CUE
    comparison = chain.inspect_plan(
        "心房颤动和心房扑动向上查两级上位表型分别是什么？"
    )
    assert comparison.reason == chain.REASON_COMPARISON
    assert chain.plan(
        "心房颤动和心房扑动向上查两级上位表型分别是什么？"
    ) is None
    suffix = chain.inspect_plan("心房颤动向上查两级")
    assert suffix.reason == chain.REASON_SUFFIX
    out_of_range = chain.inspect_plan("心房颤动向上查99级上位表型是什么")
    assert out_of_range.reason == chain.REASON_EXPLICIT_RANGE
    assert out_of_range.reason in chain.CLARIFY_MESSAGES


def test_conflicts_require_clarification(monkeypatch):
    conflict = chain.inspect_plan("心房颤动向上查两级直接上位表型是什么")
    assert conflict.reason == chain.REASON_EXPLICIT_CONFLICT
    assert conflict.steps == ()
    assert chain.plan("心房颤动向上查两级直接上位表型是什么") is None
    assert "冲突" in chain.CLARIFY_MESSAGES[conflict.reason]

    q = SimpleNamespace(
        question="心房颤动向上查两级直接上位表型是什么？",
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    gap = planning.parse(q, {}, {}, {})
    assert gap.status == "clarify"
    assert "冲突" in gap.reason

    original = chain.CUES
    try:
        monkeypatch.setattr(
            chain,
            "CUES",
            [(r"关系甲", chain.Step("A")), (r"关系甲", chain.Step("B"))],
        )
        same = chain.inspect_plan("某实体关系甲是什么")
        assert same.reason == chain.REASON_RELATION_CONFLICT
        assert same.steps == ()
        monkeypatch.setattr(
            chain,
            "CUES",
            [(r"甲乙", chain.Step("A")), (r"乙丙", chain.Step("B"))],
        )
        partial = chain.inspect_plan("某实体甲乙丙是什么")
        assert partial.reason == chain.REASON_RELATION_CONFLICT
    finally:
        monkeypatch.setattr(chain, "CUES", original)


def _card(pid, start, *targets, predicate=UP):
    return {
        "id": pid,
        "source": pid.split(".")[0],
        "summary": start,
        "entities": [start, *targets],
        "kind": "definition" if not targets else "context",
        "relations": [
            {"subject": start, "predicate": predicate, "object": target}
            for target in targets
        ],
    }


def test_dead_end_and_multiple_solutions_follow_parsed_plan():
    parsed = chain.inspect_plan("甲向上查两级上位表型是什么？")
    assert parsed.reason is None and parsed.predicates == (UP, UP)

    dead_end = [
        _card("a.1", "A", "B1", "B2"),
        _card("b1.1", "B1", "C"),
        _card("c.1", "C"),
    ]
    proof, edges, missing = chain.follow(parsed, "A", dead_end)
    assert missing is None
    assert [edge["to"] for edge in edges] == ["B1", "C"]
    assert [card["id"] for card in proof] == ["a.1", "b1.1", "c.1"]

    multiple = [
        _card("a.1", "A", "B1", "B2"),
        _card("b1.1", "B1", "C"),
        _card("b2.1", "B2", "C"),
        _card("c.1", "C"),
    ]
    proof, edges, missing = chain.follow(parsed, "A", multiple)
    assert missing == "A" and proof == [] and edges == []


def test_legacy_plan_fallback_is_explicit_and_env_controlled(monkeypatch):
    question = "心房颤动向上查两级上位表型是什么"
    old = chain._legacy_plan(question)
    assert old is not None
    assert [step.predicate for step in old.steps] == [UP, UP, UP]
    assert len(old.spans) == 3

    explicit_legacy = chain.plan(question, legacy=True)
    assert explicit_legacy == old
    assert chain.inspect_plan(question, legacy=True) == old

    monkeypatch.setenv(chain.PLAN_MODE_ENV, "legacy")
    assert chain.plan(question) == old
    monkeypatch.delenv(chain.PLAN_MODE_ENV)
    new = chain.plan(question)
    assert new is not None and new.hop_count == 2 and new.spans == ((4, 13),)

    legacy_qt = chain.inspect_plan("QT间期起点所在波群是什么", legacy=True)
    assert legacy_qt.spans == ((4, 6),)
    assert chain.inspect_plan("QT间期起点所在波群是什么").spans == ((4, 10),)
