from collections import Counter
from contextlib import closing
import struct
from urllib.parse import urlsplit

import pytest
from fastapi.testclient import TestClient

from app import embeddings, store, textbooks, vector_index
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.delenv("ECG_SEED_PROFILE", raising=False)
    monkeypatch.delenv("WEMM_API_KEY", raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "textbooks.db"))
    monkeypatch.setenv("NEO4J_URI", "")
    with TestClient(app) as http:
        yield http


def test_semantic_fallback_skips_reading_cards(client, monkeypatch):
    def unexpected(*args, **kwargs):
        raise AssertionError("fallback must not materialize reading cards or call embeddings")

    monkeypatch.setattr(vector_index, "reading_cards", unexpected)
    monkeypatch.setattr(embeddings, "embed_texts", unexpected)
    url = "/api/textbooks/search"
    chapter = {"book": "openrnnhp", "chapter": "ch12"}
    for enabled, status in [(False, "disabled"), (True, "not_indexed")]:
        monkeypatch.setattr(embeddings, "enabled", lambda: enabled)
        for scope in ({}, chapter, {**chapter, "offset": 5}, {"book": "missing"},
                      {"chapter": "missing"}, {**chapter, "seq": 1}):
            args = dict(q="heart", limit=5, **scope)
            normal = client.get(url, params=args).raise_for_status().json()
            semantic = client.get(url, params={**args, "semantic": True}).raise_for_status().json()
            if "seq" not in scope:
                meta = semantic.pop("vectors")
                if "missing" in scope.values():
                    assert meta == {"status": "empty"}
                else:
                    assert meta["status"] == status and meta["indexed"] == 0
                    assert meta["total"] == (200 if scope else 13575)
            assert semantic == normal


@pytest.mark.parametrize("indexed", [3, 200])
def test_indexed_reading_limits_cards_to_visible_chapter(client, monkeypatch, indexed):
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    monkeypatch.setattr(embeddings, "embed_texts", lambda texts: [[1, 0]])
    book, chapter = "openrnnhp", "ch12"
    with store.database() as db:
        cards = vector_index.reading_cards(db, book, chapter)
        assert len(cards) == 200
        assert all((row["book"], row["chapter"]) == (book, chapter) for row in cards.values())
        rid = store.active(db, "book_" + book)
    with closing(vector_index.connect(True)) as index, index:
        index.executemany(
            "INSERT OR IGNORE INTO vectors VALUES (?,?)",
            [(vector_index.key(vector_index.text(row)), struct.pack("<ff", 1, 0))
             for row in list(cards.values())[:indexed]],
        )
    params = dict(q="heart", semantic=True, book=book, chapter=chapter, offset=35 if indexed == 200 else 0)
    url = "/api/textbooks/search"
    result = client.get(url, params=params).raise_for_status().json()
    assert result["vectors"]["total"] == 200
    assert result["vectors"]["indexed"] == indexed
    if indexed == 200:
        assert result["vectors"]["status"] == "ready"
        assert result["total"] == 40 and len(result["items"]) == 5
    else:
        assert result["vectors"]["status"] == "partial"
        assert result["total"] == len(result["items"]) == 3
    assert all(row["chapter"] == chapter and row["book"] == book for row in result["items"])

    def withdraw_while_embedding(texts):
        with store.database(True) as db:
            store.retire(db, rid, "reviewer")
        return [[1, 0]]

    monkeypatch.setattr(embeddings, "embed_texts", withdraw_while_embedding)
    result = client.get(url, params=params).raise_for_status().json()
    assert result == {"items": [], "total": 0, "vectors": {"status": "updated"}}
    for enabled in (True, False):
        monkeypatch.setattr(embeddings, "enabled", lambda: enabled)
        result = client.get(url, params=params).raise_for_status().json()
        assert result == {"items": [], "total": 0, "vectors": {"status": "empty"}}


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
