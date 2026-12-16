import pytest

from app import workflow
from app.models import Question
from app.recall import Recall
from benchmarks.retrieval import frozen_database


@pytest.fixture
def ask():

    def run(question, **options):
        return workflow.answer(
            Question(
                question=question,
                mode="rag",
                decision="local",
                candidate_limit=4,
                **options,
            ),
            Recall(None),
        )

    with frozen_database():
        yield run


@pytest.mark.parametrize(
    "question,expected",
    [
        ("先不讲QT间期，只解释QRS的含义", ["medline.3"]),
        ("SR和NORM里只解释NORM", ["ptbxl.1"]),
        ("说到窦房结时提的SR标签什么意思？", ["ptbxl.2"]),
        ("不问QRS定义，LVOLT这个标注指什么？", ["ptbxl.3"]),
        ("不是问日记，Holter本身的中文名是什么？", ["xmu.1"]),
        ("NORM、SR以及LVOLT分别怎么翻译？", ["ptbxl.1", "ptbxl.2", "ptbxl.3"]),
        ("SR的意思是什么，窦房结又是啥？", ["ptbxl.2", "medline_rhythm.1"]),
        ("12导联得贴几个电极呀", ["borders.1"]),
        ("E K G到底看啥的", ["medline.1"]),
        ("心电伪叉怎么来的", ["ishne_hrs.1"]),
        ("霍尔特检查是啥呀", ["xmu.1"]),
        (
            "QT间期从哪个波群开始？这个波群反映哪里的电活动？",
            ["liberty.1", "medline.3"],
        ),
        (
            "普通和动态心电图哪个记录更久？做后者时为什么记录不适时间？",
            ["btch.1", "nhsa.1"],
        ),
        (
            "静息和动态心电图在记录时间上有什么区别？后者还有什么英文名？",
            ["btch.1", "xmu.1"],
        ),
        (
            "SR是哪个心律的缩写？这一心律的自然起搏点是什么？",
            ["ptbxl.2", "medline_rhythm.1"],
        ),
    ],
)
def test_direct_per_unit(ask, question, expected):
    result = ask(question)
    assert result["status"] == "answered"
    lookup = {
        c["id"]: c["source"] + "." + c["id"].split(".")[-1] for c in result["citations"]
    }
    units = result.get("subanswers", [result])
    assert [
        [lookup[p] for claim in u["claims"] for p in claim["citations"]] for u in units
    ] == [[e] for e in expected]


@pytest.mark.parametrize(
    "question,status",
    [
        ("这两个里面那个是什么意思？", "clarify"),
        ("它指什么？", "clarify"),
        ("P波和QRS中哪个是那个？", "clarify"),
        ("QT间期的正常值是多少？", "insufficient"),
        ("十二导联的单个电极重量是多少？", "insufficient"),
        ("不问SR，只问NORM的标注人数是多少？", "insufficient"),
        ("不问导联，我现在胸痛怎么办？", "urgent"),
        ("只解释QRS，我该吃什么药？", "clinical"),
    ],
)
def test_scope_boundaries(ask, question, status):
    result = ask(question)
    assert result["status"] == status and not result["claims"]


def test_failed_antecedent(ask):
    result = ask("QT的价格是多少？这个波群反映什么？")
    assert not result["claims"]


def test_final_exclusion(ask):
    result = ask("请解释SR，不问NORM")
    assert result["trace"]["entities"] == ["SR"] and result["status"] == "answered"
    assert [m["role"] for m in result["trace"]["roles"]] == ["target", "excluded"]


@pytest.mark.parametrize(
    "question,entity",
    [
        ("不问P波，它是什么", None),
        ("不问P波，只问QRS是什么", "QRS"),
        ("它是什么", "PW"),
        ("不问P波，解释一下SR这个缩写", "SR"),
    ],
)
def test_exclusion_takes_priority_over_stale_context(ask, question, entity):
    result = ask(
        question, context_entity="PW", semantic=False, rerank=False, generator="extract"
    )
    if entity is None:
        assert result["status"] == "clarify"
        assert not result["claims"] and not result["citations"]
    else:
        assert result["status"] == "answered"
        assert result["trace"]["entities"] == [entity]
        expected = {"QRS": "medline.3", "SR": "ptbxl.2", "PW": "medline.2"}
        assert [
            c["source"] + "." + c["id"].split(".")[-1] for c in result["citations"]
        ] == [expected[entity]]


@pytest.mark.parametrize(
    "question,entity",
    [
        ("解释一下SR这个缩写", "SR"),
        ("解释一下NORM这个缩写", "NORM"),
        ("解释一下QRS这个术语", "QRS"),
        ("我想了解QT间期这个术语", "QT"),
        ("解释一下这个缩写", None),
        ("解释一下这个术语", None),
        ("SR和NORM中这个缩写", None),
    ],
)
def test_named_term_or_unresolved_reference(ask, question, entity):
    result = ask(question)
    if entity:
        assert result["status"] == "answered"
        assert result["trace"]["entities"] == [entity]
    else:
        assert result["status"] == "clarify" and not result["claims"]


def test_named_abbreviation_does_not_depend_on_previous_unit(ask):
    result = ask("导联怎么理解？还想问NORM这个缩写")
    assert result["status"] == "answered"
    first, second = result["subanswers"]
    assert [first["trace"]["entities"], second["trace"]["entities"]] == [
        ["LEAD"],
        ["NORM"],
    ]
    assert not second["trace"].get("depends_on")
    assert not second["trace"].get("context_sources")
    source = {
        c["id"]: c["source"] + "." + c["id"].split(".")[-1] for c in result["citations"]
    }
    assert [[source[p] for p in u["citation_ids"]] for u in (first, second)] == [
        ["borders.1"],
        ["ptbxl.1"],
    ]


def test_excluding_duration_does_not_block_the_diary_question(ask):
    result = ask("不问Holter时长，日记为什么要写不适的时间点？")
    assert result["status"] == "answered"
    assert [c["source"] for c in result["citations"]] == ["nhsa"]


def test_close_spelling_is_not_a_replacement(ask):
    result = ask("心电伪擦是什么？")
    assert result["status"] == "clarify" and not result["citations"]
    assert "ARTIFACT" in result["trace"]["candidate_entities"]


def test_unknown_label_is_not_a_definition(ask):
    assert not ask("XYZZ标签的含义是什么")["claims"]


def test_comparison_preserves_parent_evidence(ask):
    result = ask("静息和动态心电图在记录时间上有什么区别？后者还有什么英文名？")
    first, second = result["subanswers"]
    assert second["trace"]["depends_on"] == 1
    assert second["trace"]["context_sources"] == first["citation_ids"]
    assert second["trace"]["entities"] == ["AMB"]


def test_linked_exam_requires_supported_predicate(ask):
    result = ask("导联是什么？它所属的检查记录什么信号？")
    assert result["status"] == "answered"
    assert result["subanswers"][1]["trace"]["entities"] == ["ECG"]


def test_unknown_parallel_member(ask):
    r = ask("SR和XYZZ分别是什么意思？")
    assert r["status"] == "partial"
    assert [u["status"] for u in r["subanswers"]] == ["answered", "insufficient"]


def test_comparison_not_distributed(ask):
    result = ask("请比较Holter和普通心电图的区别")
    assert "subanswers" not in result and result["status"] == "answered"


def test_parallel_definitions_use_catalogue():
    from app.compound import split_question

    catalogue = {"A": {"aliases": ["心房颤动"]}, "B": {"aliases": ["心房扑动"]}}
    assert split_question("心房颤动和心房扑动分别是什么", catalogue) == [
        "心房颤动是什么",
        "心房扑动是什么",
    ]


def test_parallel_predicate_with_which(ask):
    r = ask("P 波和 QRS，各反映的是哪个心腔的电活动？")
    assert [u["trace"]["entities"] for u in r["subanswers"]] == [["PW"], ["QRS"]]
    assert r["status"] == "answered"
    assert ask("P波和QRS哪个是什么意思？")["status"] == "clarify"
