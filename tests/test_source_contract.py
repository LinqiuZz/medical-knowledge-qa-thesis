"""Acceptance tests for architecture-upgrade issue #13 (source governance).

The three groups mirror the issue Tests section: idempotent import and gates;
citation/relation provenance and no double credit; withdrawal, interrupted index
updates, rollback and the frozen-library digest.  Fully offline (no paid model
or network) and uses a temporary ECG_DB.
"""

from dataclasses import replace

import pytest
from fastapi import HTTPException

from app import embeddings, publication, source_contract, store, vector_index
from app.models import Article


@pytest.fixture
def kb(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "kb.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("WEMM_API_KEY", raising=False)
    monkeypatch.delenv("NEO4J_URI", raising=False)
    store.init()
    return tmp_path


def article(source="c13_ok", tag="ok", version="v1", passages=1):
    a = f"C13_{tag}_A"
    b = f"C13_{tag}_B"
    return Article.model_validate(
        {
            "source": source,
            "title": f"来源契约测试 {tag} {version}",
            "publisher": "契约测试出版社",
            "url": f"https://example.org/c13/{source}#{version}",
            "entities": [
                {"id": a, "name": f"契约甲{tag}", "kind": "结构"},
                {"id": b, "name": f"契约乙{tag}", "kind": "结构"},
            ],
            "passages": [
                {
                    "section": f"第{i}章 第{i}节",
                    "excerpt": f"契约甲与契约乙直接相连。{version} uniq{tag}{version}{i}",
                    "summary": f"甲与乙关系的 Wiki 摘要。{version} uniq{tag}{version}{i}",
                    "terms": [f"契约甲{tag}", f"契约乙{tag}"],
                    "entities": [a, b],
                    "relations": [
                        {"subject": a, "predicate": "连接", "object": b}
                    ],
                    "kind": "definition",
                }
                for i in range(1, passages + 1)
            ],
        }
    )


def declaration(a, **overrides):
    locations = overrides.pop("locations", None)
    if locations is None:
        locations = [
            source_contract.PassageLocation(
                passage=i,
                chapter=f"第{i}章 第{i}节",
                page=f"p.{10 + i}",
                locator=f"https://example.org/c13/{a.source}#p{10 + i}",
            )
            for i in range(1, len(a.passages) + 1)
        ]
    values = {
        "source": a.source,
        "source_type": "textbook",
        "license_scope": "CC BY-NC 4.0；仅摘要和短摘可发布",
        "publication_allowed": True,
        "edition": "2024 第1版",
        "responsible": "来源维护员",
        "content_digest": source_contract.article_digest(a),
        "review_status": "pending",
        "reviewer": None,
        "locations": tuple(locations),
    }
    values.update(overrides)
    return source_contract.SourceDeclaration(**values)


def publish_via_contract(a, **overrides):
    digest = source_contract.article_digest(a)
    with store.database(True) as db:
        source_contract.register(db, declaration(a, **overrides))
        source_contract.approve(db, a.source, digest, "审核员", "核对原书位置")
        outcome = publication.apply_batch(db, [a], "importer")
    assert outcome["rejected"] == {}
    assert len(outcome["created"]) == 1
    return outcome["created"][0]


def effective_counts(con):
    articles = source_contract.published_articles(con)
    return {
        "sources": len(articles),
        "passages": sum(len(a.passages) for a in articles.values()),
        "relations": sum(
            len(p.relations) for a in articles.values() for p in a.passages
        ),
    }


def test_preflight_requires_metadata_license_provenance_and_exact_version(kb):
    a = article("c13_preflight", "pf")
    ok = declaration(a, review_status="approved", reviewer="审核员")
    assert source_contract.preflight(a, ok) == ()

    cases = [
        ({"source_type": "blog"}, "source_type"),
        ({"license_scope": "  "}, "license_scope"),
        ({"publication_allowed": False}, "no_publication_right"),
        ({"edition": " "}, "edition"),
        ({"responsible": ""}, "responsible"),
        ({"review_status": "pending", "reviewer": None}, "unreviewed"),
        ({"review_status": "rejected"}, "unreviewed"),
        ({"reviewer": None}, "reviewer"),
        ({"content_digest": "0" * 64}, "version_conflict"),
        ({"locations": ()}, "missing_provenance"),
        (
            {
                "locations": (
                    source_contract.PassageLocation(
                        passage=1,
                        chapter="第1章",
                        page="",
                        locator="https://example.org/c13/pf#p11",
                    ),
                )
            },
            "missing_provenance",
        ),
        (
            {
                "locations": (
                    source_contract.PassageLocation(
                        passage=2,
                        chapter="第1章",
                        page="p.11",
                        locator="https://example.org/c13/pf#p11",
                    ),
                )
            },
            "invalid_provenance",
        ),
    ]
    for overrides, reason in cases:
        bad = replace(ok, **overrides)
        assert reason in source_contract.preflight(a, bad), overrides

    # A different article version cannot reuse the old approval.
    newer = article("c13_preflight", "pf", "v2")
    assert "version_conflict" in source_contract.preflight(newer, ok)
    # The source field of a contract must match the article.
    assert "source_mismatch" in source_contract.preflight(
        a, replace(ok, source="c13_other")
    )


def test_same_batch_reimport_is_idempotent_and_gate_failures_never_answerable(kb):
    good = article("c13_ok", "ok")
    digest = source_contract.article_digest(good)

    with store.database(True) as db:
        source_contract.register(db, declaration(good))
        pending = publication.apply_batch(db, [good], "importer")
        assert pending["created"] == []
        assert pending["rejected"] == {good.source: ("unreviewed",)}
        assert good.source not in {
            a.source for a in source_contract.published_articles(db).values()
        }
        assert all(
            c["source"] != good.source for c in store.snapshot(db)[2].values()
        )

        source_contract.approve(db, good.source, digest, "审核员", "核对原书位置")
        first = publication.apply_batch(db, [good], "importer")
        assert first["rejected"] == {}
        assert len(first["created"]) == 1

    rid1 = first["created"][0]
    with store.database() as db:
        after_first = effective_counts(db)
        first_digest = source_contract.publication_digest(db)
        assert effective_counts(db)["passages"] > 0
        assert {
            c["source"] for c in store.snapshot(db)[2].values()
        } >= {good.source}

    with store.database(True) as db:
        second = publication.apply_batch(db, [good], "importer")
        assert second["created"] == []
        assert second["rejected"] == {}
        assert second["skipped"] == {good.source: "already_published"}
        assert effective_counts(db) == after_first
        assert source_contract.publication_digest(db) == first_digest
        revisions_before_gates = db.execute(
            "SELECT count(*) FROM revision"
        ).fetchone()[0]

    # No publication rights: blocked before any draft or published snapshot.
    norights = article("c13_norights", "nr")
    with store.database(True) as db:
        source_contract.register(db, declaration(norights, publication_allowed=False))
        source_contract.approve(
            db, norights.source, source_contract.article_digest(norights), "审核员"
        )
        out = publication.apply_batch(db, [norights], "importer")
        assert out["created"] == []
        assert out["rejected"] == {norights.source: ("no_publication_right",)}
        assert all(
            c["source"] != norights.source for c in store.snapshot(db)[2].values()
        )

    # Missing original location: blocked before any draft or published snapshot.
    missing = article("c13_missing", "mp")
    with store.database(True) as db:
        source_contract.register(db, declaration(missing, locations=()))
        source_contract.approve(
            db, missing.source, source_contract.article_digest(missing), "审核员"
        )
        out = publication.apply_batch(db, [missing], "importer")
        assert out["created"] == []
        assert out["rejected"] == {missing.source: ("missing_provenance",)}
        assert all(
            c["source"] != missing.source for c in store.snapshot(db)[2].values()
        )

    # Changed article content without a newly approved digest: conflict, and the
    # real store.publish path also rejects the draft.
    newer = article(good.source, "ok", "v2")
    with store.database() as db:
        active = db.execute(
            "SELECT id FROM revision WHERE source=? AND state='published'",
            (good.source,),
        ).fetchone()["id"]
    with store.database(True) as db:
        rid2 = store.create(db, newer, active, "importer")
    with pytest.raises(HTTPException) as rejected:
        with store.database(True) as db:
            store.publish(db, rid2, "importer")
    assert rejected.value.status_code == 409
    with store.database(True) as db:
        assert store.info(db, rid2)["state"] == "draft"
        out = publication.apply_batch(db, [newer], "importer")
        assert out["created"] == []
        assert out["rejected"] == {good.source: ("version_conflict",)}

    with store.database() as db:
        assert effective_counts(db) == after_first
        assert source_contract.publication_digest(db) == first_digest
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == (
            revisions_before_gates + 1
        )
        c13 = {
            pid: card["source"]
            for pid, card in store.snapshot(db)[2].items()
            if card["source"].startswith("c13_")
        }
        assert c13 == {f"{rid1}.1": good.source}
        assert store.lexical(db, "uniqokv11", 10) == [f"{rid1}.1"]
        assert publication.index_availability(db)["fts"]["state"] == "ready"


def test_citation_relation_trace_and_summary_excerpt_credit_once(kb):
    a = article("c13_trace", "tr")
    rid = publish_via_contract(a)
    pid = f"{rid}.1"

    with store.database() as db:
        cards = store.snapshot(db)[2]
        card = cards[pid]
        assert card["summary"] and card["excerpt"]
        trace = source_contract.trace_citation(db, pid)
        assert trace["citation"] == pid
        assert trace["revision"] == rid
        assert trace["version"] == 1
        assert trace["source"] == a.source
        assert trace["source_type"] == "textbook"
        assert trace["edition"] == "2024 第1版"
        assert trace["responsible"] == "来源维护员"
        assert trace["review_status"] == "approved"
        assert trace["content_digest"] == source_contract.article_digest(a)
        assert trace["locator"] == {
            "passage": 1,
            "chapter": "第1章 第1节",
            "page": "p.11",
            "locator": "https://example.org/c13/c13_trace#p11",
        }

        relation = source_contract.trace_relation(db, pid, 0)
        assert relation["relation"] == {
            "subject": "C13_tr_A",
            "predicate": "连接",
            "object": "C13_tr_B",
        }
        assert relation["support"] == pid
        assert relation["revision"] == relation["support_revision"] == trace["revision"]
        assert relation["version"] == trace["version"] == 1
        assert relation["review_status"] == trace["review_status"] == "approved"
        assert relation["locator"] == trace["locator"]

        # One passage yields one credit unit even when cited via its Wiki summary,
        # its original excerpt, and a repeated citation object.
        units = source_contract.scoring_units(
            db,
            [
                card,
                {"id": pid, "summary": card["summary"]},
                {"id": pid, "excerpt": card["excerpt"]},
                pid,
            ],
        )
        assert len(units) == 1
        assert units[0]["citations"] == [pid]
        assert units[0]["source"] == a.source
        assert units[0]["location"]["page"] == "p.11"

        for bad in (f"{rid}.99", "missing.1", f"{rid}.x"):
            with pytest.raises(LookupError):
                source_contract.trace_citation(db, bad)
        with pytest.raises(LookupError):
            source_contract.trace_relation(db, pid, 1)


def test_two_passages_at_one_original_locator_are_one_credit_unit(kb):
    a = article("c13_same_locator", "sl", passages=2)
    first = source_contract.PassageLocation(
        1, "第1章 第1节", "p.11", "https://example.org/c13/c13_same_locator#p11"
    )
    second = replace(first, passage=2)
    rid = publish_via_contract(a, locations=[first, second])
    with store.database() as db:
        units = source_contract.scoring_units(db, [f"{rid}.1", f"{rid}.2"])
        assert len(units) == 1
        assert units[0]["citations"] == [f"{rid}.1", f"{rid}.2"]
        # Both citations still resolve independently to a same-location passage.
        assert source_contract.trace_citation(db, f"{rid}.1")["unit_key"] == (
            source_contract.trace_citation(db, f"{rid}.2")["unit_key"]
        )


def test_withdraw_rollback_remove_old_evidence_and_frozen_digest_is_stable(kb):
    from benchmarks import retrieval

    retrieval.frozen()  # validates the published digest constants of the fixtures
    with retrieval.frozen_database() as (frozen_articles, _cards):
        frozen_before = source_contract.library_digest(frozen_articles)

    first = article("c13_rollback", "roll", "v1")
    second = article("c13_rollback", "roll", "v2")
    rid1 = publish_via_contract(first)
    pid1 = f"{rid1}.1"
    rid2 = publish_via_contract(second)
    pid2 = f"{rid2}.1"

    with store.database() as db:
        assert (
            set(
                p
                for p, c in store.snapshot(db)[2].items()
                if c["source"] == first.source
            )
            == {pid2}
        )
        assert store.lexical(db, "uniqrollv11", 10) == []
        assert store.lexical(db, "uniqrollv21", 10) == [pid2]

    class Graph:
        driver = True

        def __init__(self):
            self.calls = []

        def sync(self, articles):
            self.calls.append({rid: a.source for rid, a in articles.items()})

    graph = Graph()
    assert publication.rollback(rid1, "operator", graph) is True
    assert graph.calls == [{rid1: first.source}]
    assert publication.rollback(rid1, "operator", graph) is False
    assert len(graph.calls) == 1

    with store.database() as db:
        cards = store.snapshot(db)[2]
        assert set(p for p, c in cards.items() if c["source"] == first.source) == {pid1}
        assert source_contract.trace_citation(db, pid1)["version"] == 1
        with pytest.raises(LookupError):
            source_contract.trace_citation(db, pid2)
        assert store.lexical(db, "uniqrollv11", 10) == [pid1]
        assert store.lexical(db, "uniqrollv21", 10) == []
        status = publication.index_availability(db)
        assert status["sqlite"]["state"] == "ready"
        assert status["fts"]["state"] == "ready"
        assert status["vector"]["status"] == "disabled"

    assert publication.withdraw(rid1, "operator") is True
    with store.database() as db:
        assert all(
            c["source"] != first.source for c in store.snapshot(db)[2].values()
        )
        with pytest.raises(LookupError):
            source_contract.trace_citation(db, pid1)
        with pytest.raises(LookupError):
            source_contract.trace_relation(db, pid1, 0)
        assert store.lexical(db, "uniqrollv11", 10) == []
        assert publication.index_availability(db)["fts"]["state"] == "ready"

    with retrieval.frozen_database() as (frozen_articles, _cards):
        assert source_contract.library_digest(frozen_articles) == frozen_before
    retrieval.frozen()


def test_interrupted_vector_build_reports_partial_then_recovers(kb, monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    calls = {"n": 0}
    failing = {"on": False}

    def embed(texts):
        calls["n"] += 1
        if failing["on"] and calls["n"] >= 2:
            raise embeddings.EmbeddingError("interrupted")
        return [[1.0, 0.0] for _ in texts]

    monkeypatch.setattr(embeddings, "embed_texts", embed)
    vector_index.build()
    first = vector_index.availability()
    assert first["status"] == "ready"
    assert first["indexed"] == first["total"] > 0

    a = article("c13_vector", "vec", passages=2)
    publish_via_contract(a)
    pending = vector_index.availability()
    assert pending["status"] == "partial"
    assert 0 < pending["indexed"] < pending["total"]

    monkeypatch.setattr(embeddings, "BATCH_SIZE", 1)
    monkeypatch.setattr(vector_index.time, "sleep", lambda _: None)
    calls["n"] = 0
    failing["on"] = True
    with pytest.raises(embeddings.EmbeddingError):
        vector_index.build()
    interrupted = vector_index.availability()
    assert interrupted["status"] == "partial"
    assert interrupted["indexed"] == first["indexed"] + 1
    assert interrupted["total"] == first["total"] + 2
    with store.database() as db:
        info = publication.index_availability(db)
        assert info["vector"]["status"] == "partial"
        assert info["fts"]["state"] == "ready"

    failing["on"] = False
    vector_index.build()
    assert vector_index.availability()["status"] == "ready"


def test_incomplete_fts_projection_is_explicitly_partial(kb):
    a = article("c13_fts", "fts")
    rid = publish_via_contract(a)
    pid = f"{rid}.1"
    with store.database(True) as db:
        db.execute("DELETE FROM lex WHERE pid=?", (pid,))
    with store.database() as db:
        info = publication.index_availability(db)
        assert info["fts"]["state"] == "partial"
        assert pid in info["fts"]["missing"]
        assert info["fts"]["actual"] == info["fts"]["expected"] - 1
    assert publication.withdraw(rid, "operator") is True
    with store.database() as db:
        assert publication.index_availability(db)["fts"]["state"] == "ready"


def test_noncanonical_or_orphan_pids_are_not_traceable(kb):
    # A legacy source has no contract, so its unit_key falls back to
    # citation|pid.  That is the path where an alias pid would double-credit
    # the same passage.
    a = article("c13_pid_alias", "pid")
    with store.database(True) as db:
        rid = store.create(db, a, None, "importer")
        store.publish(db, rid, "importer")
    pid = f"{rid}.1"
    with store.database() as db:
        assert source_contract.trace_citation(db, pid)["locator"] is None
        assert source_contract.trace_citation(db, pid)["unit_key"] == (
            "citation|" + pid
        )
        for alias in (f"{rid}.01", f"{rid}.001", f"{rid}.１", f"{rid}.١"):
            with pytest.raises(source_contract.CitationUnavailable):
                source_contract.trace_citation(db, alias)
            with pytest.raises(source_contract.CitationUnavailable):
                source_contract.trace_relation(db, alias, 0)
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.scoring_units(db, [pid, f"{rid}.01"])
        assert len(source_contract.scoring_units(db, [pid])) == 1

    # The canonical pid must also be the actual passage row for this revision.
    with store.database(True) as db:
        db.execute("DELETE FROM passage WHERE id=?", (pid,))
    with store.database() as db:
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.trace_citation(db, pid)


def test_availability_aligns_sqlite_fts_vector_and_simulated_graph(kb, monkeypatch):
    a = article("c13_avail", "av", passages=2)
    rid = publish_via_contract(a)
    pid2 = f"{rid}.2"

    with store.database() as db:
        info = publication.index_availability(db)
        assert info["sqlite"]["state"] == "ready"
        assert info["fts"]["state"] == "ready"
        assert info["vector"]["status"] == "disabled"
        assert info["neo4j"] == {
            "state": "unavailable",
            "configured": False,
            "reason": "not_configured",
        }

        class SimulatedGraph:
            driver = True

            def __init__(self, revisions):
                self.synced_revisions = set(revisions)

        expected_revs = list(source_contract.published_articles(db))
        active = set(expected_revs)
        ready = publication.index_availability(db, SimulatedGraph(active))
        assert ready["neo4j"]["state"] == "ready"
        assert ready["neo4j"]["source"] == "synced_revisions"
        assert ready["neo4j"]["synced"] == len(active)
        assert ready["neo4j"]["missing"] == []

        stale = publication.index_availability(db, SimulatedGraph(active - {rid}))
        assert stale["neo4j"]["state"] == "stale"
        assert stale["neo4j"]["missing"] == [rid]

        class Unconfigured:
            driver = None

        assert publication.index_availability(db, Unconfigured())["neo4j"] == {
            "state": "unavailable",
            "configured": False,
            "reason": "not_configured",
            "expected": len(expected_revs),
            "synced": 0,
            "missing": expected_revs[:20],
        }

    with store.database(True) as db:
        db.execute("DELETE FROM lex WHERE pid=?", (pid2,))
    with store.database() as db:
        partial = publication.index_availability(db)
        assert partial["fts"]["state"] == "partial"
        assert partial["fts"]["missing"] == [pid2]

    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    monkeypatch.setattr(embeddings, "embed_texts", lambda texts: [[1.0, 0.0] for _ in texts])
    vector_index.build()
    unseen = {
        "missing.1": {
            "title": "新标题",
            "section": "新节",
            "summary": "新摘要",
            "terms": ["新词"],
            "excerpt": "新原文",
        }
    }
    assert vector_index.availability(unseen)["status"] == "stale"
    vector_index.path().write_bytes(b"not a sqlite database")
    vector_index._matrix.cache_clear()
    assert vector_index.availability(unseen)["status"] == "unavailable"
    with store.database() as db:
        info = publication.index_availability(db)
        assert info["vector"]["status"] == "unavailable"


def test_withdrawn_and_noncanonical_citations_raise_version_conflict(kb):
    a = article("c13_conflict", "cf")
    rid = publish_via_contract(a)
    pid = f"{rid}.1"
    with store.database() as db:
        with pytest.raises(source_contract.CitationVersionConflict):
            source_contract.trace_citation(db, f"{rid}.01")
    assert publication.withdraw(rid, "operator") is True
    with store.database() as db:
        for bad in (f"{rid}.01", pid):
            with pytest.raises(source_contract.CitationVersionConflict):
                source_contract.trace_citation(db, bad)
        with pytest.raises(source_contract.CitationVersionConflict):
            source_contract.trace_relation(db, pid, 0)


def test_fts_with_some_expected_passages_and_foreign_rows_is_partial(kb):
    a = article("c13_fts_mixed", "ftsm", passages=2)
    rid = publish_via_contract(a)
    missing_pid = f"{rid}.2"
    with store.database() as db:
        before = publication.index_availability(db)["fts"]
        assert before["state"] == "ready"
    with store.database(True) as db:
        db.execute("DELETE FROM lex WHERE pid=?", (missing_pid,))
        db.execute(
            "INSERT INTO lex(pid,content) VALUES(?,?)", ("stale.1", "stale")
        )
    with store.database() as db:
        info = publication.index_availability(db)["fts"]
        assert info["state"] == "partial"
        assert info["missing"] == [missing_pid]
        assert info["extra"] == ["stale.1"]
        assert info["expected"] == before["expected"]
        assert info["actual"] == before["actual"]

    # Only when no expected passage is indexed at all is it not_indexed.
    with store.database(True) as db:
        db.execute("DELETE FROM lex")
        db.execute("INSERT INTO lex(pid,content) VALUES('stale.1','stale')")
    with store.database() as db:
        info = publication.index_availability(db)["fts"]
        assert info["state"] == "not_indexed"
        assert len(info["missing"]) == before["expected"]
        assert info["extra"] == ["stale.1"]
