"""Opt-in retrieval interventions for the frozen teaching corpus only."""

import math
import os
import uuid
from collections import Counter
from contextlib import contextmanager

import httpx

from app import gateway, usage_governance
from app.decision import route
from app.graph import KnowledgeGraph
from app.jev import validated_choices

METHODS = ["bm25", "wemm", "hybrid", "graph", "post", "adaptive", "pre"]
MOARK = "https://api.moark.com/v1"
ENDPOINTS = {
    "wemm": ("WEMM", "embeddings"),
    "qwen": ("QWEN_RERANK", "rerank"),
    "lingshu": ("LINGSHU", "chat/completions"),
}


def endpoint(provider):
    prefix, path = ENDPOINTS[provider]
    url = os.getenv(prefix + "_URL")
    if url:
        return url, os.getenv(prefix + "_KEY")
    base = os.getenv("MOARK_BASE_URL", MOARK).rstrip("/")
    if base != MOARK:
        raise ValueError("Use per-provider credentials for a custom gateway")
    if not os.getenv("MOARK_API_KEY"):
        raise RuntimeError(f"Configure MOARK_API_KEY or {prefix}_URL")
    return f"{base}/{path}", os.environ["MOARK_API_KEY"]


def auth_headers(url, key):
    headers = {"Authorization": "Bearer " + key} if key else {}
    if url.startswith(MOARK + "/"):
        headers["X-Failover-Enabled"] = "true"
    return headers


def model_name(provider):
    if provider == "jev":
        return os.getenv("JEV_MODEL", "jev-latest")
    prefix, _ = ENDPOINTS[provider]
    defaults = {
        "wemm": "WeMM-Embedding-9B",
        "qwen": "Qwen/Qwen3-Reranker-8B"
        if os.getenv("QWEN_RERANK_URL")
        else "Qwen3-Reranker-8B",
        "lingshu": "Lingshu-32B",
    }
    return os.getenv(prefix + "_MODEL", defaults[provider])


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
        self.expand_only = False
        self.graph = method in {"graph", "post", "pre", "adaptive"}
        self.vector_only = method == "wemm"
        self.vectors = None
        self.reset()

    def reset(self):
        self.pool = set()
        self.eligible = set()
        self.calls = Counter()
        self.usage = Counter()
        self.failures = 0
        self.actions = []
        self.retries = 0
        self.degradations = []
        self.reranked = False

    @contextmanager
    def services(self, articles):
        required = []
        if self.method != "bm25":
            endpoint("wemm")
            if os.getenv("WEMM_URL"):
                required += ["WEMM_MODEL"]
        if self.method in {"pre", "post", "adaptive"} and not self.expand_only:
            endpoint("qwen")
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
        headers = auth_headers(url, key)
        outer = self

        class Counted:
            """Expose the trial client while counting only admitted, sent attempts."""

            def post(self, target, **options):
                outer.calls[provider] += 1
                return outer.client.post(target, **options)

        for attempt in range(2):
            try:
                # Offline trials are always `experiment` traffic, including calls
                # made after evaluate() reset the retrieval experiment context.
                with usage_governance.identity_scope("experiment", "retrieval"):
                    body = gateway.post(
                        provider,
                        url,
                        client=Counted(),
                        json=payload,
                        headers=headers,
                        timeout=20,
                    )
                usage = body.get("usage") or {}
                if usage:
                    self.usage[provider] += usage.get("total_tokens") or sum(
                        usage.get(k, 0) or 0 for k in ("input_tokens", "output_tokens")
                    )
                return body
            except (
                httpx.TimeoutException,
                httpx.ConnectError,
                httpx.HTTPStatusError,
            ) as exc:
                self.failures += 1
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
            *endpoint("wemm"),
            {"model": model_name("wemm"), "input": texts},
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
            *endpoint("qwen"),
            {
                "model": model_name("qwen"),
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
        if q._plan.get("route"):
            return q._plan["route"] == "sag"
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
        try:
            selected = validated_choices(response, {"action": {"criteria": criteria}})
        except (ValueError, KeyError, TypeError):
            self.degradations.append("jev_unavailable")
            return "clarify"
        if selected is None:
            self.degradations.append("jev_low_confidence")
            return "clarify"
        return selected["action"]

    def search(self, q, ids, intent, evidence, lexical, rows, graph):
        self.reranked = False
        dense = [] if self.method == "bm25" else self.dense(q, evidence)
        paths = {r["id"]: r["paths"] for r in rows if r["id"] in evidence}
        pool = fuse(lexical, dense, paths)
        self.channels = {
            "bm25": lexical,
            "vector": dense,
            "graph": list(paths),
            "fusion": pool.copy(),
        }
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
        if self.method != "pre" and not self.expand_only:
            pool = self.rerank(q, pool, evidence)
        return pool, paths
