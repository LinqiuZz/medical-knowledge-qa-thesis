"""Unit tests for unified relation spans and explicit hop counts (#39)."""

import re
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
        ("高血压 向上查两级 上位表型是什么？", "高血压", 2),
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


@pytest.mark.parametrize(
    "question, expected_hops",
    [
        ("心房颤动向上查1级上位表型是什么？", 1),
        ("心房颤动向上查一级上位表型是什么？", 1),
        ("心房颤动向上查两级上位表型是什么？", 2),
        ("心房颤动向上查 2 级是什么？", 2),
        ("心房颤动向上查两阶是什么？", 2),
        ("心房颤动向上查10级上位表型是什么？", 10),
        ("心房颤动向上查１０级上位表型是什么？", 10),
        ("心房颤动向上查十级上位表型是什么？", 10),
        ("心房颤动向上查拾级上位表型是什么？", 10),
        ("心房颤动向上查壹拾级上位表型是什么？", 10),
        ("心房颤动向上查一十级上位表型是什么？", 10),
        ("心房颤动的上一级表型是什么？", 1),
    ],
)
def test_explicit_count_valid_boundaries(question, expected_hops):
    catalogue = {
        "AF": {"aliases": ["心房颤动"], "name": "心房颤动", "kind": "心律术语"}
    }
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason is None
    assert parsed.hop_count == expected_hops
    assert parsed.predicates == (UP,) * expected_hops
    assert parsed.anchor == "心房颤动"

    q = SimpleNamespace(
        question=question,
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    query = planning.parse(q, catalogue, {}, catalogue)
    assert isinstance(query, planning.QueryPlan)
    assert query.ids == ["AF"]
    assert query.path is not None
    assert query.path.hop_count == expected_hops


@pytest.mark.parametrize(
    "question",
    [
        "心房颤动向上查上一级表型是什么？",
        "心房颤动向上查父级表型是什么？",
    ],
)
def test_non_numeric_upward_cues_are_not_rejected_as_out_of_range(question):
    catalogue = {
        "AF": {"aliases": ["心房颤动"], "name": "心房颤动", "kind": "心律术语"}
    }
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason is None
    assert parsed.hop_count == 1
    assert parsed.predicates == (UP,)

    q = SimpleNamespace(
        question=question,
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    query = planning.parse(q, catalogue, {}, catalogue)
    assert isinstance(query, planning.QueryPlan)
    assert query.ids == ["AF"]
    assert query.path is not None
    assert query.path.hop_count == 1


@pytest.mark.parametrize(
    "question",
    [
        "心房颤动向上查11级上位表型是什么？",
        "心房颤动向上查十一级上位表型是什么？",
        "心房颤动向上查100级上位表型是什么？",
        "心房颤动向上查1,000级上位表型是什么？",
        "心房颤动向上查１，０００级上位表型是什么？",
        "心房颤动向上查二十级上位表型是什么？",
        "心房颤动向上查一百级上位表型是什么？",
        "心房颤动向上查零级上位表型是什么？",
        "心房颤动向上查〇级上位表型是什么？",
        "心房颤动向上查0级上位表型是什么？",
        "心房颤动向上查00级上位表型是什么？",
        "心房颤动向上查-1级上位表型是什么？",
        "心房颤动向上查－1级上位表型是什么？",
        "心房颤动向上查负一级上位表型是什么？",
        "心房颤动向上查负1级上位表型是什么？",
        "心房颤动向上查+1级上位表型是什么？",
        "心房颤动向上查＋1级上位表型是什么？",
        "心房颤动向上查1.5级上位表型是什么？",
        "心房颤动向上查１．５级上位表型是什么？",
        "心房颤动向上查半级上位表型是什么？",
        "心房颤动向上查两级半上位表型是什么？",
        "心房颤动向上查十一级是什么？",
        "心房颤动向上查100级是什么？",
        "心房颤动向上查拾壹级上位表型是什么？",
        "心房颤动向上查壹拾壹级上位表型是什么？",
        "心房颤动向上查贰拾级上位表型是什么？",
        "心房颤动向上查壹佰级上位表型是什么？",
        "心房颤动向上查壹拾零级上位表型是什么？",
        "心房颤动向上查一一级上位表型是什么？",
        "心房颤动向上查零级是什么？",
        "心房颤动向上查-1级是什么？",
    ],
)
def test_explicit_count_out_of_range_never_falls_back_to_single_hop(question):
    catalogue = {
        "AF": {"aliases": ["心房颤动"], "name": "心房颤动", "kind": "心律术语"}
    }
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason == chain.REASON_EXPLICIT_RANGE
    assert parsed.steps == ()
    assert chain.plan(question, catalogue=catalogue) is None

    q = SimpleNamespace(
        question=question,
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    gap = planning.parse(q, catalogue, {}, catalogue)
    assert isinstance(gap, planning.Gap)
    assert gap.status == "clarify"
    assert gap.reason == chain.CLARIFY_MESSAGES[chain.REASON_EXPLICIT_RANGE]


@pytest.mark.parametrize(
    "entity_id, entity_name, question, expected_predicates, expected_span_text",
    [
        ("A", "甲起点", "甲起点所属类别是什么？", ("属于",), "所属类别"),
        ("B", "起点甲", "起点甲所属类别是什么？", ("属于",), "所属类别"),
        ("C", "甲终点", "甲终点所属类别是什么？", ("属于",), "所属类别"),
        ("D", "甲起点波群", "甲起点波群所属类别是什么？", ("属于",), "所属类别"),
        (
            "A",
            "甲起点",
            "甲起点向上查两级上位表型是什么？",
            (UP, UP),
            "向上查两级上位表型",
        ),
        (
            "A",
            "甲起点",
            "甲起点起点所在波群是什么？",
            ("起点位于",),
            "起点所在波群",
        ),
    ],
)
def test_entity_catalogue_protects_single_and_all_splitting_candidates(
    entity_id, entity_name, question, expected_predicates, expected_span_text
):
    catalogue = {
        entity_id: {"aliases": [entity_name], "name": entity_name, "kind": "波形"}
    }
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason is None
    assert parsed.anchor == entity_name
    assert parsed.anchor_span == (0, len(entity_name))
    assert parsed.predicates == expected_predicates
    assert parsed.hop_count == len(expected_predicates)
    assert len(parsed.spans) == 1
    start, end = parsed.spans[0]
    assert question[start:end] == expected_span_text

    q = SimpleNamespace(
        question=question,
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    query = planning.parse(q, catalogue, {}, catalogue)
    assert isinstance(query, planning.QueryPlan)
    assert query.ids == [entity_id]
    assert query.path is not None
    assert query.path.anchor == entity_name
    assert query.path.predicates == expected_predicates
    assert query.path.hop_count == len(expected_predicates)


def test_entity_with_relation_word_definition_question_is_not_chain():
    catalogue = {
        "A": {"aliases": ["甲起点"], "name": "甲起点", "kind": "波形"}
    }
    question = "甲起点是什么？"
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason == chain.REASON_NO_CUE
    assert parsed.steps == ()

    q = SimpleNamespace(
        question=question,
        context_entity=None,
        _plan={"linked": False, "mentions": [], "targets": [], "reference": None},
    )
    query = planning.parse(q, catalogue, {}, catalogue)
    assert isinstance(query, planning.QueryPlan)
    assert query.ids == ["A"]
    assert query.path is None


def test_straddling_relation_cue_without_alternative_is_preserved():
    catalogue = {
        "VALVE": {"aliases": ["主动脉瓣"], "name": "主动脉瓣", "kind": "结构"},
        "REGURG": {
            "aliases": ["主动脉瓣反流"],
            "name": "主动脉瓣反流",
            "kind": "表型",
        },
    }
    question = "主动脉瓣反流发生的阶段是什么？"
    parsed = chain.inspect_plan(question, catalogue=catalogue)
    assert parsed.reason is None
    assert parsed.predicates == ("反流时相",)
    assert parsed.hop_count == 1
    assert parsed.spans == ((4, 11),)
    assert question[4:11] == "反流发生的阶段"
    assert parsed.anchor == "主动脉瓣"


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

@pytest.mark.parametrize(
    "gap",
    [
        "后的",
        "之后的",
        "以后",
        "然后",
        "“",
        "/",
        "后，",
        "过后",
        "后来",
        "后边",
        "后边的",
        "接下来",
        "随后",
        "接着",
        "之后，",
        "然后呢",
        "，最后",
        "最终",
        "后面",
        "后头",
        "过后再",
        "，接下来",
        "……",
        "；",
        "（",
        "）",
        "。",
        "之后接着",
    ],
)
def test_connector_preserves_explicit_count(gap):
    question = f"心房颤动向上查两级{gap}上位表型是什么？"
    plan = chain.inspect_plan(question)
    assert plan.reason is None
    assert plan.hop_count == 2
    assert len(plan.spans) == 1
    assert plan.predicates == (UP, UP)
    assert plan.candidates[0].kind == "explicit"
    assert plan.candidates[0].count == 2
    start, end = plan.spans[0]
    assert question[start:end] == f"向上查两级{gap}上位表型"


@pytest.mark.parametrize(
    "gap",
    ["，然后再查", "然后查一下", "，接下来再看它的", "后，再问它的", "，接着", "，最后再看它的"],
)
def test_light_verb_filler_restates_plain_upward_cue(gap):
    plan = chain.inspect_plan(f"心房颤动向上查两级{gap}上位表型是什么？")
    assert plan.reason is None
    assert plan.hop_count == 2
    assert len(plan.spans) == 1
    assert plan.predicates == (UP, UP)
    assert plan.candidates[0].kind == "explicit"
    assert plan.candidates[0].count == 2


def test_filler_connector_does_not_merge_a_new_single_level_step():
    question = "心房颤动向上查两级，然后再查上一级表型是什么？"
    plan = chain.inspect_plan(question)
    assert plan.reason is None
    assert plan.hop_count == 3
    assert plan.predicates == (UP, UP, UP)
    assert [c.count for c in plan.candidates] == [2, 1]
    assert [question[a:b] for a, b in plan.spans] == ["向上查两级", "上一级表型"]

    # 无新动作的纯连接词仍按单层冲突处理。
    conflict = chain.inspect_plan("心房颤动向上查两级，然后上一级表型是什么？")
    assert conflict.reason == chain.REASON_EXPLICIT_CONFLICT

    # 只查一级时“再查上一级”是真实的两步，不合并。
    two = chain.inspect_plan("心房颤动向上查壹级后再查上一级表型是什么？")
    assert two.reason is None
    assert two.hop_count == 2
    assert len(two.spans) == 2


@pytest.mark.parametrize("gap", ["", "，", "，然后", "，接着", "，随后", "过后", "后，再查"])
def test_connector_never_merges_a_second_non_upward_relation(gap):
    plan = chain.inspect_plan(f"心房颤动向上查两级{gap}所属类别是什么？")
    assert plan.reason is None
    assert plan.hop_count == 3
    assert plan.predicates == (UP, UP, "属于")
    assert len(plan.spans) == 2
    assert plan.candidates[0].kind == "explicit"
    assert plan.candidates[0].count == 2


def test_two_real_upward_steps_are_not_collapsed():
    question = "心房颤动向上查两级后，再向上查两级上位表型是什么？"
    plan = chain.inspect_plan(question)
    assert plan.reason is None
    assert plan.hop_count == 4
    assert plan.predicates == (UP, UP, UP, UP)
    assert [c.count for c in plan.candidates] == [2, 2]
    assert [question[a:b] for a, b in plan.spans] == ["向上查两级", "向上查两级上位表型"]


@pytest.mark.parametrize("label", ["上一层表型", "上一级表型", "父级表型", "上一级分类", "直接父类"])
def test_single_level_conflicts(label):
    assert chain.inspect_plan(f"心房颤动向上查两级{label}是什么").reason == chain.REASON_EXPLICIT_CONFLICT
    assert chain.inspect_plan(f"心房颤动向上查壹级{label}是什么").hop_count == 1


def test_formal_count_boundary():
    for count in ("十", "拾", "壹拾", "一十"):
        parsed = chain.inspect_plan(f"心房颤动向上查{count}级上位表型是什么")
        assert parsed.reason is None
        assert parsed.hop_count == 10
        assert parsed.predicates == (UP,) * 10
    for count in ("拾壹", "壹拾壹", "贰拾", "十一", "一百", "壹佰"):
        parsed = chain.inspect_plan(f"心房颤动向上查{count}级上位表型是什么")
        assert parsed.reason == chain.REASON_EXPLICIT_RANGE
        assert parsed.steps == ()


@pytest.mark.parametrize(
    "raw, expected",
    [
        ("十", 10),
        ("拾", 10),
        ("壹拾", 10),
        ("一十", 10),
        ("拾壹", 11),
        ("二十", 20),
        ("一百零一", 101),
        ("壹佰零壹", 101),
        ("一千二百三十四", 1234),
        ("一万", 10000),
        ("十万", 100000),
        ("一万零一", 10001),
        ("零", 0),
        ("一一", None),
        ("十十", None),
        ("十零", None),
        ("十百", None),
        ("壹拾点伍", None),
    ],
)
def test_parse_chinese_number_composition(raw, expected):
    assert chain._parse_chinese_number(raw) == expected


def test_legacy_plan_uses_frozen_cue_table(monkeypatch):
    question = "心房颤动向上查两级上位表型是什么"
    before = chain._legacy_plan(question)
    assert [step.predicate for step in before.steps] == [UP, UP, UP]
    assert before.spans == ((4, 9), (4, 9), (9, 13))

    never = re.compile(r"(?!)")
    monkeypatch.setattr(chain, "CUES", [(r"完全不同的关系", chain.Step("其他"))])
    monkeypatch.setattr(chain, "SUFFIX_RE", never)
    monkeypatch.setattr(chain, "TAXONOMY_SUFFIX_RE", never)
    monkeypatch.setattr(chain, "COMPARISON_RE", never)
    monkeypatch.setattr(chain, "INSTRUMENT_RE", never)
    assert chain._legacy_plan(question) == before
    assert chain.inspect_plan(question, legacy=True) == before
    assert chain._LEGACY_CUES is not chain.CUES


@pytest.mark.parametrize(
    "question",
    [
        "心房颤动向上查两级直接上位表型是什么",
        "心房颤动向上查99级上位表型是什么",
        "心房颤动向上查两级",
        "心房颤动向上查两级所属类别",
    ],
)
def test_invalid_plan_candidates_are_uniform_candidates(question):
    parsed = chain.inspect_plan(question)
    assert parsed.reason is not None
    assert parsed.candidates
    assert all(isinstance(candidate, chain.Candidate) for candidate in parsed.candidates)
    assert list(parsed.candidates) == sorted(
        parsed.candidates, key=lambda candidate: (candidate.start, candidate.end)
    )