"""Count published seed evidence and contract gaps without exporting source text."""
import json
import os
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

from app import source_contract as contract, store


def audit(db):
    articles = store.published(db)
    groups = defaultdict(Counter)
    units = defaultdict(set)
    edges = defaultdict(set)
    sources = defaultdict(set)
    missing = []
    for rid, article in articles.items():
        source = article.source
        family = next((name for name in ("hpo", "zh", "book") if source.startswith(name + "_")), "other")
        stats = groups[family]
        stats["sources"] += 1
        digest = contract.article_digest(article)
        decl = contract.contract(db, source, digest)
        reasons = contract.preflight(article, decl) if decl else ("no_contract",)
        for index, passage in enumerate(article.passages, 1):
            stats["published_passages"] += 1
            stats["published_relations"] += len(passage.relations)
            if reasons:
                # A passage can lack a contract even when it asserts no edges.
                missing.append({"source": source, "ordinal": index,
                                "count": len(passage.relations), "reasons": list(reasons)})
                continue
            stats["approved_passages"] += 1
            pid = f"{rid}.{index}"
            tr = contract.trace_citation(db, pid)
            key = tr["unit_key"]
            units[family].add(key)
            for position, relation in enumerate(passage.relations):
                row = contract.trace_relation(db, pid, position)
                if row["support_revision"] != rid or row["unit_key"] != key:
                    raise ValueError("relation provenance drift")
                edge = (relation.subject, relation.predicate, relation.object)
                sources[edge].add(source)
                edges[family].add((key, edge))
    return {
        "schema": "seed-source-coverage.v1",
        "content_sha256": contract.library_digest({a.source: a for a in articles.values()}),
        "groups": {
            k: {
                **v,
                "approved_passages": v["approved_passages"],
                "unapproved_passages": v["published_passages"] - v["approved_passages"],
                "approved_units": len(units[k]),
                "approved_relation_units": len(edges[k]),
            }
            for k, v in sorted(groups.items())
        },
        "multi_source_edges": sum(len(s) > 1 for s in sources.values()),
        "contract_gaps": sorted(missing, key=lambda x: (x["source"], x["ordinal"])),
    }


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        os.environ.update(ECG_DB=str(Path(tmp) / "audit.db"), ECG_SEED_PROFILE="textbooks")
        store.init()
        with store.database() as connection:
            print(json.dumps(audit(connection), ensure_ascii=False, indent=2))
