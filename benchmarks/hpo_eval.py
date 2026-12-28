"""Frozen HPO challenge. Read the actual local SQLite and Neo4j scope before/after HTTP trials."""

import argparse
import json
from pathlib import Path

import httpx

from app import phenotypes as hp
from app import store
from app.graph import KnowledgeGraph
from app.models import Article
from app.terms import norm

from . import eval_auth
from .passage_eval import HERE, model, paired, trial
from .passage_eval import dataset as old_cases
from .run import fingerprint, load

QUESTIONS = "52583f923765876a23fb8322a6370e96d963f00151a3edac0a03d7018277bd4b"
ARMS = ("rule_rerank", "trained")


def dataset():
    previous, original, _ = old_cases()
    original = {a["source"]: Article.model_validate(a) for a in original}
    additions = {a.source: a for a in hp.articles(store.catalogue(original))}
    terms = hp.read()["terms"]
    cases = load(HERE / "hpo-hard.json")
    if fingerprint(cases) != QUESTIONS:
        raise ValueError("Changed holdout")
    texts = {norm(q["question"]) for q in previous}
    anchors = set()
    result = []
    for q in cases:
        path = q["path"]
        if (
            len(path) not in (3, 4)
            or norm(q["question"]) in texts
            or path[0] in anchors
        ):
            raise ValueError(q["case"])
        texts.add(norm(q["question"]))
        anchors.add(path[0])
        nodes = [hp.entity_id(k) for k in path]
        keys = [hp.source_id(k) + ":1" for k in path]
        links = []
        for i, key in enumerate(path[:-1]):
            if terms[key]["parents"] != [path[i + 1]] or path[i + 1] not in terms:
                raise ValueError("Ambiguous or unsupported gold path")
            links.append([nodes[i], hp.UP, nodes[i + 1], keys[i]])
        result.append({**q, "nodes": nodes, "expected": keys, "links": links})
    if set(additions) & set(original):
        raise ValueError("Training source overlap")
    return result, {**original, **additions}


def validate_graph(graph, articles, cards):
    def query(tx):
        graph._require_revisions(tx, list(articles))
        common = {"ns": graph.scope + "/", "revs": list(articles)}
        facts = tx.run(
            """MATCH (f:ECGFact) WHERE f.key STARTS WITH $ns AND f.rev IN $revs
          OPTIONAL MATCH (s:ECGConcept)-[:SUBJECT_OF]->(f)-[:OBJECT]->(t:ECGConcept),
            (f)-[:SUPPORTED_BY]->(p:ECGPassage)
          RETURN s.id AS src,f.predicate AS pred,t.id AS dst,p.id AS pid,f.rev AS rev,p.rev AS support""",
            **common,
        )
        actual = []
        for r in facts:
            if r["rev"] != r["support"]:
                raise ValueError("Unsupported fact")
            actual.append((r["src"], r["pred"], r["dst"], r["pid"]))
        expected = [
            (r["subject"], r["predicate"], r["object"], pid)
            for pid, c in cards.items()
            for r in c["relations"]
        ]
        if sorted(actual) != sorted(expected):
            raise ValueError("Neo4j facts differ from published relations")
        mentions = tx.run(
            """MATCH (p:ECGPassage) WHERE p.key STARTS WITH $ns AND p.rev IN $revs
          OPTIONAL MATCH (p)-[:MENTIONS]->(n:ECGConcept)
          RETURN p.id AS pid,p.primary AS first,collect(n.id) AS ids""",
            **common,
        )
        found = {r["pid"]: (r["first"], sorted(r["ids"])) for r in mentions}
        if found != {
            k: (v["entities"][0], sorted(v["entities"])) for k, v in cards.items()
        }:
            raise ValueError("Passage coverage changed")
        return len(actual)

    return graph.run(query)


def audit(corpus):
    with store.database() as db:
        articles, cat, cards, _ = store.snapshot(db)
        if {a.source: a for a in articles.values()} != corpus:
            raise ValueError(
                "Use an isolated extended-profile database with the frozen sources"
            )
        payloads = db.execute(
            "SELECT p.id,p.payload FROM passage p JOIN revision r ON r.id=p.revision WHERE r.state='published'"
        )
        if {r[0]: json.loads(r[1]) for r in payloads} != {
            f"{rid}.{i}": p.model_dump()
            for rid, a in articles.items()
            for i, p in enumerate(a.passages, 1)
        }:
            raise ValueError("Stored passage payload differs from approved version")
        rows = db.execute("SELECT pid,content FROM lex").fetchall()
        lex = dict(rows)
        if len(rows) != len(cards) or set(lex) != set(cards):
            raise ValueError("FTS index incomplete")
        status = store.review_states(db)
        for pid, c in cards.items():
            text = " ".join([c["summary"], c["section"], c["excerpt"], *c["terms"]])
            if (
                lex[pid] != " ".join(store.tokens(text))
                or status[c["revision"]] != "teaching_seed"
            ):
                raise ValueError(pid)
    graph = KnowledgeGraph()
    try:
        edges = validate_graph(graph, articles, cards)
    finally:
        graph.close()
    inventory = {
        "sources": len(articles),
        "entities": len(cat),
        "passages": len(cards),
        "relations": edges,
    }
    ids = {pid: c["source"] + ":" + pid.split(".")[-1] for pid, c in cards.items()}
    return ids, {ids[k]: c for k, c in cards.items()}, inventory


def run(client, repeats, *, endpoint_lookup=False):
    return run_paired(
        client,
        repeats,
        *dataset(),
        schema="hpo-eval-v1",
        questions=QUESTIONS,
        endpoint_lookup=endpoint_lookup,
    )


def run_paired(
    client,
    repeats,
    cases,
    corpus,
    *,
    schema,
    questions,
    endpoint_lookup,
    count_misses=False,
    relation_lookup=None,
    modes=("hybrid", "sag2"),
    budgets=(8, 4, 16),
):
    ids, passages, inventory = audit(corpus)
    health = client.get("/health").raise_for_status().json()
    if (
        health["neo4j"] != "ready"
        or health["published_sources"] != len(corpus)
        or any(v != inventory[k] for k, v in health["inventory"].items())
    ):
        raise ValueError("Wrong HTTP target")
    print(inventory, flush=True)
    report = {
        "schema": schema,
        "endpoint_lookup": endpoint_lookup,
        "model": model.VERSION,
        "digest": model.DIGEST,
        "corpus_digest": fingerprint(
            [a.model_dump(mode="json") for a in corpus.values()]
        ),
        "cases_digest": questions,
        "inventory": inventory,
        "repeats": repeats,
        "cases": cases,
        "groups": [],
        "summaries": {k: passages[k]["summary"] for c in cases for k in c["expected"]},
    }
    for mode in modes:
        for budget in budgets:
            rows = [{"case": q["case"], "hops": len(q["links"])} for q in cases]
            for turn in range(repeats):
                for i, (q, row) in enumerate(zip(cases, rows, strict=True)):
                    for arm in ARMS if (turn + i) % 2 == 0 else ARMS[::-1]:
                        item = trial(
                            client,
                            ids,
                            passages,
                            q,
                            mode,
                            budget,
                            arm,
                            endpoint_lookup=endpoint_lookup,
                            count_misses=count_misses,
                            relation_lookup=relation_lookup,
                        )
                        if turn == 0:
                            row[arm] = item
                        else:
                            first = row[arm]
                            for field in ("ms", "retrieval_ms"):
                                first[field].extend(item.pop(field))
                            if any(first[k] != v for k, v in item.items()):
                                raise ValueError(
                                    ("Unstable trace", q["case"], mode, budget, arm)
                                )
                    if row[ARMS[0]]["initial"] != row[ARMS[1]]["initial"]:
                        raise ValueError("Different initial candidates")
            metrics = {arm: paired(rows, arm, ARMS[0]) for arm in ARMS}
            report["groups"].append(
                {"mode": mode, "budget": budget, "rows": rows, "metrics": metrics}
            )
            print(mode, budget, metrics, flush=True)
    if audit(corpus)[0] != ids:
        raise ValueError("Revision changed")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8791")
    parser.add_argument("--repeats", type=int, choices=(2, 4, 6), default=2)
    parser.add_argument(
        "--endpoint-lookup",
        action="store_true",
        help="Separate engineering replay with terminal definition lookup",
    )
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    with httpx.Client(base_url=args.base, timeout=60, trust_env=False) as client:
        eval_auth.require_admin(client)
        report = run(client, args.repeats, endpoint_lookup=args.endpoint_lookup)
    args.out.write_bytes(
        (json.dumps(report, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    )
