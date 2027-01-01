"""Local non-HPO review inventory. Han characters are a screening signal only."""
import json
import os
from collections import Counter, defaultdict
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from app import source_contract as contract, store

_HAN = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\U00020000-\U000323af]")


def signal(passage):
    if _HAN.search(passage.excerpt):
        return "excerpt_han"
    return "summary_only_han" if _HAN.search(passage.summary) else "no_han"


def inventory(db):
    articles = store.published(db)
    rows, counts = [], Counter()
    approved, relations = set(), set()
    by_edge = defaultdict(set)
    for rid, article in sorted(articles.items()):
        source = article.source
        if source.startswith("hpo_"):
            continue
        digest = contract.article_digest(article)
        declaration = contract.contract(db, source, digest)
        gaps = contract.preflight(article, declaration) if declaration else ("no_contract",)
        for ordinal, passage in enumerate(article.passages, 1):
            pid = f"{rid}.{ordinal}"
            kind = signal(passage)
            counts[kind] += 1
            edges = [r.model_dump() for r in passage.relations]
            row = dict(source=source, revision=rid, digest=digest, ordinal=ordinal,
                       signal=kind, gaps=list(gaps), edges=edges, unit=None)
            rows.append(row)
            if gaps:
                continue
            citation = contract.trace_citation(db, pid)
            if (citation["content_digest"] != digest or citation["revision"] != rid
                    or citation["source"] != source or not citation["locator"]):
                raise ValueError("citation provenance drift")
            unit = row["unit"] = citation["unit_key"]
            if kind == "excerpt_han":
                approved.add(unit)
            for i, edge in enumerate(edges):
                trace = contract.trace_relation(db, pid, i)
                if (trace["support_revision"] != rid or trace["unit_key"] != unit
                        or trace["support"] != pid or trace["relation"] != edge):
                    raise ValueError("relation provenance drift")
                triple = (edge["subject"], edge["predicate"], edge["object"])
                by_edge[triple].add(source)
                if kind == "excerpt_han":
                    relations.add((unit, triple))
    return dict(schema="non-hpo-review.v1",
                library=contract.library_digest({a.source: a for a in articles.values()}),
                signals=dict(counts), missing_contract_or_review=sum(bool(r["gaps"]) for r in rows),
                approved_excerpt_han_units=len(approved),
                approved_excerpt_han_relation_units=len(relations),
                cross_source_edges=[dict(subject=s, predicate=p, object=o, sources=sorted(sources))
                                    for (s, p, o), sources in sorted(by_edge.items()) if len(sources) > 1],
                rows=rows)


if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        os.environ.update(ECG_DB=str(Path(tmp) / "review.db"), ECG_SEED_PROFILE="textbooks",
                          ECG_ATTACHMENT_DIR=str(Path(tmp) / "attachments"))
        store.init()
        with store.database() as db:
            print(json.dumps(inventory(db), ensure_ascii=False, indent=2))
