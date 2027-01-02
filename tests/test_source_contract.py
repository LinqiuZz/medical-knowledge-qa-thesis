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


def test_duplicate_source_batch_rejects_all_versions_without_writing(kb):
    first = article("c13_duplicate", "dup", "v1")
    second = article("c13_duplicate", "dup", "v2")
    other = article("c13_duplicate_other", "dupo", "v1")
    with store.database(True) as db:
        for item in (first, second, other):
            source_contract.register(db, declaration(item))
            source_contract.approve(
                db, item.source, source_contract.article_digest(item), "审核员"
            )
        revisions = db.execute("SELECT count(*) FROM revision").fetchone()[0]
        counts = effective_counts(db)
        digest = source_contract.publication_digest(db)

        plan = source_contract.preflight_batch(db, [first, second])
        assert plan.accepted == ()
        assert plan.skipped == {}
        assert plan.rejected == {first.source: ("duplicate_source_in_batch",)}

        result = publication.apply_batch(db, [first, second], "importer")
        assert result["created"] == []
        assert result["skipped"] == {}
        assert result["rejected"] == {first.source: ("duplicate_source_in_batch",)}
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == revisions
        assert effective_counts(db) == counts
        assert source_contract.publication_digest(db) == digest
        assert all(
            card["source"] != first.source for card in store.snapshot(db)[2].values()
        )
        assert source_contract.gate_draft_import(db, [second, first]).accepted == ()

        # A duplicate only removes that source; an unrelated valid source in the
        # same batch still follows the normal accepted/created classification.
        mixed = publication.apply_batch(db, [first, second, other], "importer")
        assert mixed["rejected"] == {first.source: ("duplicate_source_in_batch",)}
        assert len(mixed["created"]) == 1
        published = source_contract.published_articles(db)
        assert [a.source for a in published.values()].count(other.source) == 1
        assert all(a.source != first.source for a in published.values())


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


def test_source_coverage_separates_legacy_deduplicates_and_excludes_withdrawn(kb):
    from benchmarks.source_coverage import audit

    with store.database() as db:
        baseline = audit(db)
    sample = article("zh_fixture", "fixture", passages=2)
    loc = source_contract.PassageLocation(1, "章", "页", "https://example.org/original")
    rid = publish_via_contract(sample, locations=[loc, replace(loc, passage=2)])
    with store.database() as db:
        result = audit(db)
        assert result == audit(db)
    assert result["groups"]["zh"] == {
        "sources": 1, "published_passages": 2, "published_relations": 2,
        "approved_passages": 2, "unapproved_passages": 0,
        "approved_units": 1, "approved_relation_units": 1,
    }
    assert result["contract_gaps"] == baseline["contract_gaps"]
    assert result["content_sha256"] != baseline["content_sha256"]
    assert sample.passages[0].excerpt not in str(result)
    publication.withdraw(rid, "editor")
    with store.database() as db:
        assert audit(db) == baseline


def test_source_coverage_counts_unreviewed_passages_without_edges(kb, monkeypatch):
    from benchmarks.source_coverage import audit

    sample = article("zh_missing", "gap", passages=2)
    sample.passages[0].relations.clear()
    monkeypatch.setattr(store, "published", lambda db: {"r1": sample})
    with store.database() as db:
        result = audit(db)
    stats = result["groups"]["zh"]
    assert stats["published_passages"] == stats["unapproved_passages"] == 2
    assert stats["approved_passages"] == stats["approved_units"] == 0
    assert result["contract_gaps"] == [
        {"source": sample.source, "ordinal": i, "count": count, "reasons": ["no_contract"]}
        for i, count in [(1, 0), (2, 1)]
    ]
    assert sum(item["count"] for item in result["contract_gaps"]) == stats["published_relations"]
    assert sample.passages[0].excerpt not in str(result)


def test_inventory_screens_excerpts_without_granting_approval(kb, monkeypatch):
    from benchmarks.source_review_inventory import inventory

    sample = article("other_fixture", "mixed", passages=3)
    sample.passages[1].excerpt = "English excerpt"
    sample.passages[2].excerpt = sample.passages[2].summary = "No Han"
    sample.passages[2].relations.clear()
    hpo = article("hpo_fixture", "ignore")
    monkeypatch.setattr(store, "published", lambda db: {"r": sample, "h": hpo})
    with store.database() as db:
        report = inventory(db)
    assert report["signals"] == {"excerpt_han": 1, "summary_only_han": 1, "no_han": 1}
    assert report["missing_contract_or_review"] == 3
    assert report["approved_excerpt_han_units"] == 0
    assert report["rows"][0]["edges"] == [sample.passages[0].relations[0].model_dump()]
    assert all(row["unit"] is None for row in report["rows"])
    assert all(p.excerpt not in str(report) and p.summary not in str(report) for p in sample.passages)


def test_inventory_deduplicates_and_tracks_withdrawal(kb):
    from benchmarks.source_review_inventory import inventory

    with store.database() as db:
        before = inventory(db)
    a = article("book_fixture", "invent", passages=2)
    loc = source_contract.PassageLocation(1, "章", "页", "https://example.org/original")
    rid = publish_via_contract(a, locations=[loc, replace(loc, passage=2)])
    with store.database() as db:
        current = inventory(db)
        assert current == inventory(db)
    rows = [r for r in current["rows"] if r["source"] == a.source]
    assert len(rows) == 2 and rows[0]["unit"] == rows[1]["unit"]
    assert all(not r["gaps"] and r["revision"] == rid for r in rows)
    for field in ("approved_excerpt_han_units", "approved_excerpt_han_relation_units"):
        assert current[field] == before[field] + 1
    publication.withdraw(rid, "editor")
    with store.database() as db:
        assert inventory(db) == before


def test_register_cannot_replace_live_approval_with_unusable_metadata(kb):
    item = article()
    rid = publish_via_contract(item)
    for invalid in (
        declaration(item),
        declaration(item, review_status="approved", reviewer="审核员", publication_allowed=False),
    ):
        with store.database(True) as db:
            with pytest.raises(HTTPException) as conflict:
                source_contract.register(db, invalid)
            assert conflict.value.status_code == 409
            source_contract.enforce_publication(db, rid, item)


def test_late_contract_can_be_completed_but_not_rejected_while_live(kb):
    item = article()
    pending = declaration(item)
    with store.database(True) as db:
        rid = store.create(db, item, None, "editor")
        store.publish(db, rid, "editor")
        for _ in range(2):
            source_contract.register(db, pending)
        with pytest.raises(HTTPException) as conflict:
            source_contract.review(db, item.source, pending.content_digest, "rejected", "editor")
        assert conflict.value.status_code == 409
        assert source_contract.contract(db, item.source, pending.content_digest).review_status == "pending"
        source_contract.approve(db, item.source, pending.content_digest, "editor")
        assert source_contract.trace_citation(db, f"{rid}.1")["review_status"] == "approved"


@pytest.mark.parametrize(
    "change",
    [
        lambda contract: replace(
            contract, locations=(replace(contract.locations[0], page="p.99"),)
        ),
        lambda contract: replace(contract, reviewer="复核员"),
        lambda contract: replace(contract, updated_at="2000-01-01T00:00:00+00:00"),
    ],
    ids=["page", "reviewer", "updated_at"],
)
def test_register_cannot_overwrite_live_approved_declaration_with_single_change(
    kb, change
):
    item = article("c13_live_page", "livepage")
    rid = publish_via_contract(item)
    pid = f"{rid}.1"
    digest = source_contract.article_digest(item)

    with store.database() as db:
        before_contract = source_contract.contract(db, item.source, digest)
        before_trace = source_contract.trace_citation(db, pid)
        before_relation = source_contract.trace_relation(db, pid, 0)
        before_logs = [
            tuple(row)
            for row in db.execute(
                "SELECT id,decision,reviewer,note FROM source_review_log "
                "WHERE source=? AND digest=? ORDER BY id",
                (item.source, digest),
            ).fetchall()
        ]
        assert before_trace["locator"]["page"] == "p.11"
        assert before_relation["locator"] == before_trace["locator"]

    changed = change(before_contract)
    assert changed != before_contract
    with store.database(True) as db:
        with pytest.raises(HTTPException) as conflict:
            source_contract.register(db, changed)
        assert conflict.value.status_code == 409

    with store.database() as db:
        after_trace = source_contract.trace_citation(db, pid)
        assert after_trace["locator"] == before_trace["locator"]
        assert after_trace["locator"]["page"] == "p.11"
        assert after_trace["unit_key"] == before_trace["unit_key"]
        assert source_contract.trace_relation(db, pid, 0)["locator"] == (
            before_relation["locator"]
        )
        assert source_contract.contract(db, item.source, digest) == before_contract
        assert [
            tuple(row)
            for row in db.execute(
                "SELECT id,decision,reviewer,note FROM source_review_log "
                "WHERE source=? AND digest=? ORDER BY id",
                (item.source, digest),
            ).fetchall()
        ] == before_logs

    with store.database(True) as db:
        assert source_contract.register(db, before_contract) == before_contract

    with store.database() as db:
        assert source_contract.trace_citation(db, pid)["locator"] == (
            before_trace["locator"]
        )
        assert source_contract.trace_relation(db, pid, 0)["locator"] == (
            before_relation["locator"]
        )
        assert source_contract.contract(db, item.source, digest) == before_contract
        assert [
            tuple(row)
            for row in db.execute(
                "SELECT id,decision,reviewer,note FROM source_review_log "
                "WHERE source=? AND digest=? ORDER BY id",
                (item.source, digest),
            ).fetchall()
        ] == before_logs


def test_declarations_equivalent_ignores_order_but_not_duplicate_positions(kb):
    item = article("c13_equiv", "eq", passages=2)
    base = declaration(item)
    reordered = replace(base, locations=tuple(reversed(base.locations)))
    assert source_contract.declarations_equivalent(base, reordered)
    duplicated = replace(
        base, locations=(base.locations[0], base.locations[0])
    )
    assert not source_contract.declarations_equivalent(base, duplicated)
