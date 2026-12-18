"""Bounded graph exploration. Published passages own facts and their direction."""

from fastapi import HTTPException

from . import store
from .graph import GraphUnavailable


def walk(root, depth, limit, fetch):
    distances = {root: 0}
    frontier = [root]
    selected = {}
    truncated = False
    edge_limit = 4 * limit
    for level in range(1, depth + 1):
        if not frontier:
            break
        rows = fetch(frontier, edge_limit + 1)
        next_layer = []
        if len(rows) > edge_limit:
            truncated = True
        for src, rel, dst, pid in rows[:edge_limit]:
            if src not in frontier and dst not in frontier:
                continue
            neighbor = dst if src in frontier else src
            key = (src, rel, dst, pid)
            if key in selected:
                continue
            if len(selected) >= edge_limit or (
                neighbor not in distances and len(distances) >= limit
            ):
                truncated = True
                continue
            if neighbor not in distances:
                distances[neighbor] = level
                next_layer.append(neighbor)
            selected[key] = None
        frontier = next_layer
    return distances, selected, truncated


def neighborhood(graph, root, depth, limit):
    with store.database() as db:
        articles, catalogue, cards, _ = store.snapshot(db)
        reviews = store.review_states(db)
    if root not in catalogue:
        raise HTTPException(404, "实体不存在或已下架")

    def remote(frontier, cap):
        rows = graph.neighborhood(frontier, list(articles), cap)
        facts = []
        for row in rows:
            src, rel, dst, pid = (
                row["src"],
                row["predicate"],
                row["dst"],
                row["support"],
            )
            if pid in cards and any(
                (r["subject"], r["predicate"], r["object"]) == (src, rel, dst)
                for r in cards[pid]["relations"]
            ):
                facts.append((src, rel, dst, pid))
        return facts

    def local(frontier, cap):
        return sorted(
            (r["subject"], r["predicate"], r["object"], pid)
            for pid, card in cards.items()
            for r in card["relations"]
            if r["subject"] in frontier or r["object"] in frontier
        )[:cap]

    try:
        source = "neo4j"
        nodes, edges, truncated = walk(root, depth, limit, remote)
    except GraphUnavailable:
        # Restart from the root, so a response never mixes two data sources.
        source = "sqlite"
        nodes, edges, truncated = walk(root, depth, limit, local)
    with store.database() as db:
        if store.active_ids(db) != articles.keys():
            raise HTTPException(409, "图谱读取期间资料发生更新，请重试")
    return {
        "root": root,
        "depth": depth,
        "source": source,
        "truncated": truncated,
        "nodes": [{**catalogue[key], "depth": value} for key, value in nodes.items()],
        "edges": [
            {
                "from": src,
                "predicate": rel,
                "to": dst,
                "support": pid,
                "revision": cards[pid]["revision"],
                "review_status": reviews[cards[pid]["revision"]],
            }
            for src, rel, dst, pid in edges
        ],
    }
