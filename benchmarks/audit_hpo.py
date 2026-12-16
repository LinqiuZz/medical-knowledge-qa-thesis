"""Independently check every rendered HPO evidence record against its frozen raw stanza."""

import argparse
import csv
import json
import re
from collections import Counter
from pathlib import Path

from app import phenotypes as hp

from .build_hpo import build
from .hpo_eval import audit, dataset


def verify(directory, corpus):
    data = hp.read()
    if build(directory) != data:
        raise ValueError("HPO extraction mismatch")
    lines = (directory / "hp.obo").read_text(encoding="utf8").splitlines()
    with (directory / "zh.tsv").open(encoding="utf8", newline="") as f:
        zh = {
            row["subject_id"]: row
            for row in csv.DictReader(f, delimiter="\t")
            if row["translation_status"] == "OFFICIAL"
            and row["predicate_id"] == "rdfs:label"
            and row["translation_language"] == "zh"
            and row["source_language"] == "en"
        }
    unique = set()
    urls = set()
    branches = Counter()
    multi = edges = 0
    for key, t in data["terms"].items():
        start = t["line"] - 1
        stanza = lines[start : lines.index("", start)]
        article = corpus[hp.source_id(key)]
        (passage,) = article.passages
        direct = [row for row in stanza if row.startswith("is_a: ")]
        definition = t["definition"]
        normalized = re.sub(r"[\W_]+", "", definition.casefold())
        if not (
            stanza[0] == "[Term]"
            and f"id: {key}" in stanza
            and f"name: {t['name']}" in stanza
            and "is_obsolete: true" not in stanza
            and any(row.startswith(f'def: "{definition}" [') for row in stanza)
            and zh[key]["source_value"] == t["name"]
            and zh[key]["translation_value"] == t["zh"]
            and str(article.url).endswith(key.replace(":", "_"))
            and str(article.url) not in urls
            and normalized
            and normalized not in unique
            and hp.RELEASE in article.publisher
            and key in passage.section
            and passage.excerpt.splitlines() == [definition, *direct]
            and direct
            and [hp.entity_id(row.split()[1]) for row in direct]
            == [r.object for r in passage.relations]
            and all(
                r.subject == hp.entity_id(key) and r.predicate == hp.UP
                for r in passage.relations
            )
        ):
            raise ValueError(
                "Broken HPO evidence, label, URL or parent relation: " + key
            )
        unique.add(normalized)
        urls.add(str(article.url))
        branches.update(t["branches"])
        edges += len(direct)
        multi += len(direct) > 1
    return {
        "source": hp.PINS,
        "release": hp.RELEASE,
        "distinct_urls": len(urls),
        "unique_definitions": len(unique),
        "matched_chinese_labels": len(unique),
        "asserted_is_a": edges,
        "branches": branches,
        "multi_parent": multi,
        "index_only": len(data["index_only"]),
        "excluded": data["excluded"],
        "old_bridges": len(
            hp.BRIDGE.keys() & (data["terms"].keys() | data["index_only"].keys())
        ),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", required=True, type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument(
        "--live",
        action="store_true",
        help="Also check local FTS, published versions and Neo4j",
    )
    args = parser.parse_args()
    _, corpus = dataset()
    result = verify(args.inputs, corpus)
    if args.live:
        result.update(inventory=audit(corpus)[2], graph_checked=True, fts_checked=True)
    if args.out:
        args.out.write_bytes(
            (json.dumps(result, indent=2, ensure_ascii=False) + "\n").encode()
        )
    print(json.dumps(result, ensure_ascii=False))
