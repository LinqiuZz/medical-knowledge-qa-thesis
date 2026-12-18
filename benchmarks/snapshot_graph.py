"""Offline replay of the read-only graph arm from a frozen snapshot.

This module is a benchmark adapter, not a Neo4j client and not a production
fallback.  It projects the same Article/Passage/Relation rows that
``KnowledgeGraph.sync`` would write and reproduces the one read used by
``Recall``: the current ``KnowledgeGraph.retrieve`` query.  The runner labels
the result as a local snapshot arm; live Neo4j connectivity remains a
separate, unverified deployment check.
"""

from collections import defaultdict
from dataclasses import dataclass


@dataclass(frozen=True)
class _Passage:
    id: str
    revision: str
    sort_key: str
    primary: str
    mentions: tuple[str, ...]


class SnapshotGraph:
    """In-memory graph view for the four-arm ablation only.

    The input is the ``articles`` mapping returned by ``store.snapshot``;
    passage ids follow ``KnowledgeGraph.sync`` (``<revision>.<n>``).  Only
    ``retrieve()`` is implemented because that is the sole graph operation
    used by ``Recall`` on the offline v3 chain path.
    """

    def __init__(self, articles):
        self._revisions = frozenset(str(rid) for rid in articles)
        self._passages: dict[str, _Passage] = {}
        self._passages_by_entity = defaultdict(list)
        self._adjacent = defaultdict(list)
        self._fact_count = 0
        for raw_rid, article in articles.items():
            rid = str(raw_rid)
            for number, passage in enumerate(article.passages, 1):
                pid = f"{rid}.{number}"
                node = _Passage(
                    id=pid,
                    revision=rid,
                    sort_key=f"{article.source}:{number:04d}",
                    primary=passage.entities[0],
                    mentions=tuple(passage.entities),
                )
                self._passages[pid] = node
                for entity in node.mentions:
                    self._passages_by_entity[entity].append(node)
                for relation in passage.relations:
                    self._fact_count += 1
                    if relation.subject == relation.object:
                        # The Cypher branch filters ``other<>start`` so a
                        # self-relation cannot contribute a one-hop path.
                        continue
                    via = (
                        relation.subject,
                        relation.predicate,
                        relation.object,
                        pid,
                    )
                    self._adjacent[relation.subject].append(
                        (rid, relation.object, via)
                    )
                    self._adjacent[relation.object].append(
                        (rid, relation.subject, via)
                    )

    def stats(self):
        """Return non-content counts for the runner environment block."""
        return {
            "revision_count": len(self._revisions),
            "passage_count": len(self._passages),
            "fact_count": self._fact_count,
        }

    def retrieve(self, anchors, revisions, limit):
        """Mirror ``KnowledgeGraph.retrieve(anchors, revisions, limit)``.

        Coverage counts distinct anchors that reach a passage directly or
        through one fact.  Hops, primary match, lexical sort key and passage
        id follow the ORDER BY in ``app/graph.py``.  ``collect(DISTINCT via)``
        excludes the direct branch's null path; paths here are de-duplicated
        in encounter order (Cypher does not promise an order for a set).
        """
        from app.graph import GraphUnavailable

        requested = list(revisions)
        revision_set = set(requested)
        if len(revision_set) != len(requested) or not revision_set <= self._revisions:
            raise GraphUnavailable("图谱尚未同步当前资料版本")

        anchor_order = list(dict.fromkeys(anchors))
        anchor_set = set(anchor_order)
        candidates = {}

        def add(pid, hops, anchor, via=None):
            item = candidates.get(pid)
            if item is None:
                passage = self._passages[pid]
                item = candidates[pid] = {
                    "id": pid,
                    "hops": hops,
                    "anchors": set(),
                    "paths": [],
                    "seen_paths": set(),
                    "primaryMatch": 1 if passage.primary in anchor_set else 0,
                    "sortKey": passage.sort_key,
                }
            if hops < item["hops"]:
                item["hops"] = hops
            item["anchors"].add(anchor)
            if via is not None and via not in item["seen_paths"]:
                item["seen_paths"].add(via)
                item["paths"].append(via)

        for anchor in anchor_order:
            for passage in self._passages_by_entity.get(anchor, ()):
                if passage.revision in revision_set:
                    add(passage.id, 0, anchor)

        for anchor in anchor_order:
            for revision, other, via in self._adjacent.get(anchor, ()):
                if revision not in revision_set:
                    continue
                for passage in self._passages_by_entity.get(other, ()):
                    if passage.revision in revision_set:
                        add(passage.id, 1, anchor, via)

        rows = [
            {
                "id": item["id"],
                "hops": item["hops"],
                "coverage": len(item["anchors"]),
                "paths": [
                    {
                        "from": via[0],
                        "predicate": via[1],
                        "to": via[2],
                        "support": via[3],
                    }
                    for via in item["paths"]
                ],
                "primaryMatch": item["primaryMatch"],
                "sortKey": item["sortKey"],
            }
            for item in candidates.values()
        ]
        rows.sort(
            key=lambda row: (
                -row["coverage"],
                row["hops"],
                -row["primaryMatch"],
                row["sortKey"],
                row["id"],
            )
        )
        return rows[:limit]

