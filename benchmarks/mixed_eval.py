"""Sealed, cross-document questions. No retrieval or parser preselection."""

import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

import httpx

from app import store
from app.terms import norm

from . import eval_auth
from .hpo_eval import ARMS, run_paired
from .passage_eval import HERE
from .run import fingerprint, load
from .zh_corpus import corpus, verify

QUESTIONS = "9501b32df7d6bab67d61e5627be07e77c554b7624ca3e6d57d9ec53bde8bd344"


def validate(cases, articles):
    # The question file is curated independently of online search. Validate
    # each edge against the cited original and require a separate terminal.
    cards = {
        f"{a.source}:{n}": p
        for a in articles.values()
        for n, p in enumerate(a.passages, 1)
    }
    seen = set()
    chains = set()
    names = store.catalogue(articles)
    refs = {}
    for q in cases:
        labels = q["nodes"]
        links = q["links"]
        keys = q["expected"]
        docs = [articles[key.split(":")[0]] for key in keys]
        pages = [urlsplit(str(d.url)) for d in docs]
        distinct = {(p.hostname, p.path.rstrip("/")) for p in pages}
        hosts = {p.hostname for p in pages}
        q["cross_publisher"] = len(hosts) > 1
        q["labels"] = [names[k]["name"] for k in labels]
        # Exclude all old-only paths, repeated relations and duplicate pages.
        if (
            len(links) not in (2, 3)
            or len(keys) != len(links) + 1
            or len(distinct) != len(keys)
            or len(set(labels)) != len(keys)
            or len(labels) != len(keys)
            or len({t[1] for t in links}) < 2
            or not any(l[3].startswith("zh_") for l in links)
            or cards[keys[-1]].entities[0] != labels[-1]
            or cards[keys[-1]].kind != "definition"
            or norm(q["question"]) in seen
            or tuple(labels) in chains
        ):
            raise ValueError(("Invalid mixed chain", q["case"]))
        seen.add(norm(q["question"]))
        chains.add(tuple(labels))
        for j, (start, predicate, end, pid) in enumerate(links):
            if (
                pid != keys[j]
                or labels[j : j + 2] != [start, end]
                or not any(
                    (r.subject, r.predicate, r.object) == (start, predicate, end)
                    for r in cards[pid].relations
                )
            ):
                raise ValueError(("Missing source support", q["case"], pid))
        for key, d in zip(keys, docs, strict=True):
            refs[key] = {
                "title": d.title,
                "url": str(d.url),
                "publisher": d.publisher,
                "section": cards[key].section,
            }
    return refs


def dataset():
    docs = corpus()
    verify(docs)
    cases = load(HERE / "mixed-zh.json")
    if fingerprint(cases) != QUESTIONS:
        raise ValueError("Changed mixed questions")
    refs = validate(cases, docs)
    return cases, docs, refs


def metrics(group, cases):
    rows = group["rows"]
    output = {}
    for arm in ARMS:
        vals = [r[arm] for r in rows]
        output[arm] = {
            "retrieved": sum(not v["absent"] for v in vals),
            "required": sum(len(q["expected"]) for q in cases),
            "missing": sum(len(v["absent"]) for v in vals),
            "complete_edges": sum(
                v["proven"] == len(q["links"]) for q, v in zip(cases, vals, strict=True)
            ),
            "unresolved": [r["case"] for r in rows if r[arm].get("error")],
            "wrong_answer": [
                r["case"]
                for r in rows
                if not r[arm]["complete"] and r[arm]["status"] == "answered"
            ],
            "complete_cross": sum(
                v["complete"]
                for q, v in zip(cases, vals, strict=True)
                if q["cross_publisher"]
            ),
            "complete_by_hops": {
                str(n): sum(r[arm]["complete"] for r in rows if r["hops"] == n)
                for n in (2, 3)
            },
        }
    return output


def run(client, *, endpoint_lookup=False):
    cases, docs, refs = dataset()
    report = run_paired(
        client,
        2,
        cases,
        docs,
        schema="mixed-zh-v1",
        questions=QUESTIONS,
        endpoint_lookup=endpoint_lookup,
        count_misses=True,
    )
    report["references"] = refs
    report["cross_publishers"] = sum(c["cross_publisher"] for c in cases)
    for g in report["groups"]:
        g["diagnostics"] = metrics(g, cases)
    return report


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--base", default="http://127.0.0.1:8791")
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--endpoint-lookup", action="store_true")
    args = p.parse_args()
    with httpx.Client(base_url=args.base, trust_env=False, timeout=60) as c:
        eval_auth.require_admin(c)
        result = run(c, endpoint_lookup=args.endpoint_lookup)
    args.out.write_bytes(
        (json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    )
