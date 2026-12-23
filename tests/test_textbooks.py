from collections import Counter
from urllib.parse import urlsplit

import pytest
from fastapi.testclient import TestClient

from app import store, textbooks
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.delenv("ECG_SEED_PROFILE", raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "textbooks.db"))
    monkeypatch.setenv("NEO4J_URI", "")
    with TestClient(app) as http:
        yield http


def test_shelf_and_sources(client):
    shelf = client.get("/api/textbooks").raise_for_status().json()
    assert client.get("/health").json()["textbooks"] == {
        "books": 6,
        "chapters": 98,
        "paragraphs": 13575,
    }
    books = shelf["books"]
    assert (len(books), shelf["chapters"], shelf["count"]) == (6, 98, 13575)
    blocks = {tuple(r[:3]): r[-1] for r in textbooks.paragraphs()}
    assert len(blocks) == len(set(blocks.values())) == shelf["count"]
    counts = Counter((b, c) for b, c, _ in blocks)
    assert counts == {
        (k, c): part["count"]
        for k, b in books.items()
        for c, part in b["chapters"].items()
    }
    for n in (13, 16):
        assert ("openrnmt2e", "ch9cardio", n) not in blocks
    with store.database() as db:
        cards = [
            c for c in store.snapshot(db)[2].values() if c["source"].startswith("book_")
        ]
        assert len(cards) == 67
        assert all(c["relations"] for c in cards)
        assert all(
            b["license"] == "https://creativecommons.org/licenses/by/4.0/"
            for b in books.values()
        )
    for card in cards:
        evidence = client.get("/api/evidence/" + card["id"]).raise_for_status().json()
        query = urlsplit(evidence["reading_url"]).query
        hit = client.get("/api/textbooks/search?" + query).raise_for_status().json()
        assert hit["total"] == 1
        paragraph = hit["items"][0]
        assert evidence["excerpt"] in paragraph["body"]
        assert evidence["summary"] == paragraph["summary"]
        assert "/books/NBK" in paragraph["url"]
        assert evidence["url"] == paragraph["url"]
        assert evidence["source"] == "book_" + paragraph["book"]


def test_textbook_search_limits(client):
    def search(**params):
        return (
            client.get("/api/textbooks/search", params=params).raise_for_status().json()
        )

    first = search(q="心输出量", limit=1)
    assert first["items"][0]["heading"] == "Cardiac Output"
    assert first["total"] >= 2 and "cardiac output" in str(first["items"]).lower()
    assert first["items"] != search(q="心输出量", limit=1, offset=1)["items"]
    assert search(q="ECG", book="openrnas", chapter="ch7basicecg")["total"] > 0
    for query in ["未知词条无匹配", '"()*:', "x" + " AND OR NEAR(***"]:
        assert search(q=query)["items"] == []
    assert search(book="openrnha' OR 1=1 --")["total"] == 0
    assert client.get("/api/textbooks/search?limit=200").status_code == 422
    assert client.get("/api/textbooks/search?offset=-1").status_code == 422


def test_definition_citations_and_retirement(client):
    response = (
        client.post("/api/qa", json={"question": "心输出量和每搏输出量分别是什么？"})
        .raise_for_status()
        .json()
    )
    assert response["status"] == "answered"
    assert "乘以" in response["answer"] and "每个心动周期" in response["answer"]
    assert {c["source"] for c in response["citations"]} == {
        "book_openrnha",
        "book_openrnnhp",
    }
    wiki = client.get("/api/wiki/TCO").raise_for_status().json()
    assert {r["object"] for r in wiki["relations"] if r["predicate"] == "计算因子"} == {
        "HR",
        "TSV",
    }
    source = "openrnha"
    citation = next(c for c in response["citations"] if c["source"] == "book_" + source)
    with store.database(True) as db:
        store.retire(db, citation["revision"], "reviewer")
    store.init()
    assert source not in client.get("/api/textbooks").json()["books"]
    assert client.get("/api/textbooks/search?book=" + source).json()["total"] == 0
    assert client.get("/api/evidence/" + citation["id"]).status_code == 404
    assert all(
        item["book"] != source
        for item in client.get("/api/textbooks/search?q=ECG").json()["items"]
    )


def test_instrument_cue_preserves_subject(client):
    from app.chain import plan

    for question in (
        "评估左心室射血分数时使用的检查采用的成像方式是什么？",
        "射血分数测量时用的检查采用的成像方式是什么？",
    ):
        parsed = plan(question)
        assert [s.predicate for s in parsed.steps] == ["可通过测量", "成像方式"]
        assert parsed.spans[0][0] > question.index("射血分数")
    assert plan("运动时用的检查是什么？") is None
    result = (
        client.post(
            "/api/qa",
            json={
                "question": "测量射血分数时用的检查，采用的成像方式是什么？",
                "mode": "rag",
            },
        )
        .raise_for_status()
        .json()
    )
    assert result["trace"]["entities"] == ["TEF"]
    assert result["trace"]["steps"] == 2
    assert (
        client.post(
            "/api/qa",
            json={"question": "射血分数测量时用的检查采用的成像方式的诊断阈值是什么？"},
        ).json()["status"]
        != "answered"
    )


def test_frozen_book_paths_and_first_pass():
    from benchmarks.passage_eval import HERE
    from benchmarks.run import load
    from benchmarks.textbook_paths import QUESTIONS, dataset

    cases, _ = dataset()
    assert len(cases) == 15
    for filename, hits in (("paths-before", 0), ("paths", 14), ("paths-replay", 15)):
        report = load(HERE / "results" / "textbooks" / (filename + ".json"))
        assert report["cases_digest"] == QUESTIONS and report["cases"] == cases
        group = report["groups"][0]
        assert [r["case"] for r in group["rows"]] == [q["case"] for q in cases]
        for arm in ("trained", "rule_rerank"):
            assert sum(row[arm]["complete"] for row in group["rows"]) == hits
            assert group["metrics"][arm]["complete"] == hits


def test_textbook_report_matches_public_snapshots():
    from benchmarks.textbook_report import PAGE, render

    page = render()
    assert page.count("<details ") == 15
    assert PAGE.read_text(encoding="utf8") == page


def test_revised_edition_visibility_follows_published_source(client):
    from app.models import Article

    book = "openrnha"
    with store.database(True) as db:
        before = textbooks.search(db, book=book)["total"]
        assert before > 0
        old = store.active(db, "book_" + book)
        row = db.execute("SELECT article FROM revision WHERE id=?", (old,)).fetchone()
        article = Article.model_validate_json(row[0])
        article.title = "修订版" + article.title
        revised = store.create(db, article, old, "editor")
        store.publish(db, revised, "reviewer")
        assert textbooks.search(db, book=book)["total"] == before
    store.init()
    with store.database(True) as db:
        assert book in textbooks.shelf(db)["books"]
        store.retire(db, revised, "reviewer")
        assert textbooks.search(db, book=book)["total"] == 0
