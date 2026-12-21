"""Deterministic offline delivery report for issue #13."""

from benchmarks.source_report import build_report, render_summary


def test_source_report_is_deterministic_and_checks_import_consistency():
    first = build_report("core")
    second = build_report("core")
    assert first == second
    assert first["schema"] == "issue13-source-governance-report-v1"
    inventory = first["inventory"]
    assert inventory["sources"] > 0
    assert inventory["effective_passages"] <= inventory["raw_passages"]
    assert inventory["effective_relations"] <= inventory["raw_relations"]
    assert "unregistered" in first["source_types"]
    assert first["non_hpo_chinese_coverage"]["sources"] > 0
    assert first["hpo_projection"]["sources"] == 0
    assert first["cross_source_examples"]
    assert first["missing_proof_relations"]["total"] == inventory[
        "missing_proof_relations"
    ]

    consistency = first["import_consistency"]
    assert consistency["synthetic"] is True
    repeat = consistency["repeat_import"]
    assert repeat["created"] == []
    assert repeat["effective_passages_unchanged"] is True
    assert repeat["effective_relations_unchanged"] is True
    assert repeat["publication_digest_stable"] is True
    assert repeat["skipped"]

    gates = consistency["gates"]
    assert gates["synth13_unreviewed"]["rejected"] == {
        "synth13_unreviewed": ("unreviewed",)
    }
    assert gates["synth13_noright"]["rejected"] == {
        "synth13_noright": ("no_publication_right",)
    }
    assert gates["synth13_missing"]["rejected"] == {
        "synth13_missing": ("missing_provenance",)
    }
    assert gates["synth13_conflict"]["rejected"] == {
        "synth13_conflict": ("version_conflict",)
    }
    for source in (
        "synth13_unreviewed",
        "synth13_noright",
        "synth13_missing",
        "synth13_conflict",
    ):
        assert gates[source]["answerable"] is False
    assert gates["synth13_unreviewed"]["source_published"] is False
    assert gates["synth13_conflict"]["source_published"] is True
    assert "synth13_conflict" in render_summary(first)