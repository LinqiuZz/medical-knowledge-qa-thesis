from benchmarks.independent_eval import ARMS, _grade, load_cases


def test_frozen_independent_dataset_shape():
    data = load_cases()
    questions = data["questions"]
    assert data["question_count"] == len(questions) == 36
    assert sum(question["hops"] == 2 for question in questions) == 24
    assert sum(question["hops"] == 3 for question in questions) == 12
    assert len({question["question"] for question in questions}) == len(questions)
    for question in questions:
        assert len(question["expected"]) == question["hops"] + 1
        assert len(set(question["expected"])) == len(question["expected"])
        assert question["expected"][-1] == question["terminal"]


def test_independent_complete_answer_requires_exact_evidence():
    case = {
        "id": "T01",
        "question": "测试题",
        "hops": 2,
        "expected": ["a:1", "b:1"],
    }
    part = {
        "status": "answered",
        "answer": "第一段\n第二段",
        "claims": [
            {"text": "第一段", "citations": ["x.1"]},
            {"text": "第二段", "citations": ["y.1"]},
        ],
        "trace": {
            "selected": "rag",
            "generator": "extract",
            "chain": {"steps": 2, "complete": True},
        },
    }
    body = {
        "status": "answered",
        "citations": [
            {"id": "x.1", "source": "a", "summary": "第一段"},
            {"id": "y.1", "source": "b", "summary": "第二段"},
        ],
        "subanswers": [part],
    }
    grade = _grade(case, body, ARMS["bm25"])
    assert grade["complete"] and grade["coverage"] == 1.0
    assert grade["precision"] == 1.0 and grade["chain_complete"]

    body["citations"].append(
        {"id": "z.1", "source": "c", "summary": "第三段"}
    )
    part["claims"].append({"text": "第三段", "citations": ["z.1"]})
    part["answer"] += "\n第三段"
    grade = _grade(case, body, ARMS["bm25"])
    assert not grade["complete"]
    assert grade["coverage"] == 1.0 and grade["precision"] == 2 / 3
    assert grade["extra"] == ["c:1"]
