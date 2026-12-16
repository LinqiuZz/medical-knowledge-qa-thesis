"""Opt-in retrieval interventions for the frozen teaching corpus only."""

import math
import os
import uuid
from collections import Counter
from contextlib import contextmanager

import httpx

from app.decision import route
from app.graph import KnowledgeGraph

METHODS = ["bm25", "wemm", "hybrid", "graph", "post", "adaptive", "pre"]


def fuse(*lists):
    scores = Counter()
    for ranking in lists:
        for rank, pid in enumerate(dict.fromkeys(ranking), 1):
            scores[pid] += 1 / (60 + rank)
    return list(dict(scores.most_common()))


def normalize(vector):
    if not isinstance(vector, list) or not all(type(x) in (float, int) for x in vector):
        raise ValueError("Invalid embedding")
    scale = math.hypot(*vector)
    if not scale or not math.isfinite(scale):
        raise ValueError("Invalid vector norm")
    return [x / scale for x in vector]


def ordered(items, n):
    indexes = [r["index"] for r in items]
    if any(type(i) != int for i in indexes) or sorted(indexes) != list(range(n)):
        raise ValueError("Incomplete or invalid provider ranking")
    return indexes


class Trial:
    def __init__(self, method):
        if method not in METHODS:
            raise ValueError(method)
        self.method = method
        self.graph = method in {"graph", "post", "pre", "adaptive"}
        self.vector_only = method == "wemm"
        self.vectors = None
        self.reset()

    def reset(self):
        self.pool = set()
        self.eligible = set()
        self.calls = Counter()
        self.actions = []
        self.retries = 0
        self.degradations = []
        self.reranked = False

    @contextmanager
    def services(self, articles):
        required = []
        if self.method != "bm25":
            required += ["WEMM_URL", "WEMM_MODEL"]
        if self.method in {"pre", "post", "adaptive"}:
            required += ["QWEN_RERANK_URL"]
        if self.graph:
            required += ["NEO4J_URI", "ECG_BENCH_GRAPH_WRITE"]
        if self.method == "adaptive":
            required += ["TYPESAFE_API_KEY"]
        missing = [k for k in required if not os.getenv(k)]
        if missing:
            raise RuntimeError("Missing settings: " + ", ".join(missing))
        if self.graph and os.getenv("ECG_BENCH_GRAPH_WRITE") != "1":
            raise RuntimeError("Use a dedicated test graph and opt in to writes")
        self.vectors = None
        with httpx.Client(timeout=20) as self.client:
            if not self.graph:
                yield None
                return
            graph = KnowledgeGraph()
            graph.scope = "retrieval100-" + uuid.uuid4().hex
            try:
                graph.sync(articles)
                yield graph
            finally:
                try:
                    graph.run(
                        lambda tx: tx.run(
                            "MATCH (n:ECGEdu) WHERE n.key STARTS WITH $prefix DETACH DELETE n",
                            prefix=graph.scope + "/",
                        ).consume(),
                        True,
                    )
                finally:
                    graph.close()

    def post(self, provider, url, key, payload):
        headers = {"Authorization": "Bearer " + key} if key else {}
        for attempt in range(2):
            self.calls[provider] += 1
            try:
                response = self.client.post(url, json=payload, headers=headers)
                response.raise_for_status()
                return response.json()
            except (
                httpx.TimeoutException,
                httpx.ConnectError,
                httpx.HTTPStatusError,
            ) as exc:
                if attempt or (
                    isinstance(exc, httpx.HTTPStatusError)
                    and exc.response.status_code not in {429, 502, 503, 504}
                ):
                    raise
                self.retries += 1
                self.actions.append({"retry": provider, "error": type(exc).__name__})

    def embed(self, texts):
        data = self.post(
            "wemm",
            os.environ["WEMM_URL"],
            os.getenv("WEMM_KEY"),
            {"model": os.environ["WEMM_MODEL"], "input": texts},
        )["data"]
        ordered(data, len(texts))
        return [
            normalize(r["embedding"]) for r in sorted(data, key=lambda r: r["index"])
        ]

    def dense(self, q, cards):
        if self.vectors is None:
            self.vectors = dict(
                zip(
                    cards,
                    self.embed([c["summary"] for c in cards.values()]),
                    strict=True,
                )
            )
        query = self.embed([q.question])[0]

        def cosine(pid):
            return sum(a * b for a, b in zip(query, self.vectors[pid], strict=True))

        return sorted(cards, key=cosine, reverse=True)[: q.candidate_limit]

    def rerank(self, q, pool, cards):
        if not pool:
            return pool
        response = self.post(
            "qwen",
            os.environ["QWEN_RERANK_URL"],
            os.getenv("QWEN_RERANK_KEY"),
            {
                "model": os.getenv("QWEN_RERANK_MODEL", "Qwen/Qwen3-Reranker-8B"),
                "query": q.question,
                "documents": [cards[i]["summary"] for i in pool],
                "top_n": len(pool),
            },
        )
        indices = ordered(response["results"], len(pool))
        self.reranked = True
        self.actions.append({"reranked": len(pool)})
        return [pool[i] for i in indices]

    def use_graph(self, q, ids, intent):
        if self.method != "adaptive":
            return True
        self.calls["jev"] += 1
        decision = route(
            q.model_copy(update={"mode": "auto", "decision": "jev"}),
            ids,
            intent,
            self.client,
        )
        self.actions.append({"route": decision["mode"]})
        if decision["provider"] != "jev":
            self.degradations.append(decision["reason"])
        return decision["mode"] == "sag"

    def decide(self, q, pool, cards, missing):
        criteria = {
            "answer": "Evidence is sufficient",
            "rerank": "Confusable evidence",
            "clarify": "Question is ambiguous",
        }
        if missing:
            criteria["expand"] = "Retrieve missing graph support"
        response = self.post(
            "jev",
            "https://api.typesafe.ai/v1/systemone",
            os.environ["TYPESAFE_API_KEY"],
            {
                "model": os.getenv("JEV_MODEL", "jev-latest"),
                "state": {
                    "question": q.question,
                    "candidates": [cards[i]["summary"] for i in pool],
                    "missing": missing,
                },
                "questions": {
                    "action": {
                        "type": "choice",
                        "instructions": "Assess evidence for the educational question.",
                        "criteria": criteria,
                    }
                },
            },
        )
        item = response["answers"]["action"]
        if item["type"] != "choice" or item["choice"] not in criteria:
            raise ValueError("Invalid evidence action")
        if not 0.7 <= float(item["confidence"]) <= 1:
            self.degradations.append("low_confidence")
            return "clarify"
        return item["choice"]

    def search(self, q, ids, intent, evidence, lexical, rows, graph):
        self.reranked = False
        dense = [] if self.method == "bm25" else self.dense(q, evidence)
        paths = {r["id"]: r["paths"] for r in rows if r["id"] in evidence}
        pool = fuse(lexical, dense, paths)
        self.pool.update(pool)
        if self.method not in {"pre", "post", "adaptive"}:
            return pool, paths
        if self.method == "pre":
            pool = self.rerank(q, pool, evidence)
        visited = set()
        frontier = set(ids)
        edges = [link for links in paths.values() for link in links]
        for hop in range(2):
            # Follow only cited edges. Ask Neo4j for absent endpoint definitions.
            missing = {}
            for link in edges:
                pid = link["support"]
                if pid not in evidence or not any(
                    (rel["subject"], rel["predicate"], rel["object"])
                    == (link["from"], link["predicate"], link["to"])
                    for rel in evidence[pid]["relations"]
                ):
                    continue
                ends = {link["from"], link["to"]}
                if not ends & frontier:
                    continue
                if pid not in pool:
                    pool.append(pid)
                for target in ends - frontier - visited:
                    if not any(
                        evidence[p]["entities"][0] == target
                        and evidence[p]["kind"] == "definition"
                        for p in pool
                    ):
                        missing[target] = link
            self.pool.update(pool)
            if not missing:
                break
            if self.method == "adaptive":
                action = self.decide(q, pool, evidence, sorted(missing))
                self.actions.append(action)
                if action == "clarify":
                    return None, {}
                if action == "rerank":
                    return self.rerank(q, pool, evidence), paths
                if action == "answer":
                    return pool, paths
            visited.update(frontier)
            frontier = set(missing)
            revisions = sorted({c["revision"] for c in evidence.values()})
            extra = graph.retrieve(sorted(frontier), revisions, q.candidate_limit)
            edges = [link for row in extra for link in row["paths"]]
            self.actions.append({"hop": hop + 1, "targets": sorted(frontier)})
            for row in extra:
                pid = row["id"]
                if pid not in evidence:
                    continue
                target = evidence[pid]["entities"][0]
                if target in missing and evidence[pid]["kind"] == "definition":
                    if pid not in pool:
                        pool.append(pid)
                    paths[pid] = [missing[target], *row["paths"]]
            self.pool.update(pool)
        if self.method == "adaptive":
            action = self.decide(q, pool, evidence, [])
            self.actions.append(action)
            if action == "clarify":
                return None, {}
            if action == "answer":
                return pool, paths
        if self.method != "pre":
            pool = self.rerank(q, pool, evidence)
        return pool, paths
