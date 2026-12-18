from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request

from .. import auth, explore, store, textbooks, vector_index
from ..qa import public_card
from ..terms import norm

router = APIRouter()


@router.get("/api/textbooks", tags=["教材"])
def textbook_list():
    with store.database() as db:
        shelf = textbooks.shelf(db)
        cards = vector_index.reading_cards(db)
    return {**shelf, "vectors": vector_index.coverage(cards, reading=True)}


@router.get("/api/textbooks/search", tags=["教材"])
def textbook_search(
    actor: auth.OptionalActor,
    semantic: bool = False,
    q: Annotated[str, Query(max_length=100)] = "",
    book: Annotated[str, Query(max_length=64)] = "",
    chapter: Annotated[str, Query(max_length=64)] = "",
    seq: Annotated[int | None, Query(gt=0, le=100000)] = None,
    offset: Annotated[int, Query(ge=0, le=1000000)] = 0,
    limit: Annotated[int, Query(ge=1, le=30)] = 10,
):
    if semantic and q.strip() and seq is None:
        return vector_index.reading_search(q.strip(), book, chapter, offset, limit)
    with store.database() as db:
        return textbooks.search(db, q, book, chapter, seq, offset, limit)


@router.get("/api/wiki", tags=["Wiki 与图谱"])
def wiki_index(q: str = Query(default="", max_length=160)):
    with store.database() as db:
        items = store.snapshot(db)[1].values()
    return sorted(
        (x for x in items if any(norm(q) in norm(a) for a in [x["id"], *x["aliases"]])),
        key=lambda x: x["id"],
    )


@router.get("/api/wiki/{entity}", tags=["Wiki 与图谱"])
def wiki(entity: str):
    with store.database() as db:
        _, catalogue, cards, _ = store.snapshot(db)
        review_states = store.review_states(db)
    entry = catalogue.get(entity)
    if not entry:
        matches = [
            e
            for e in catalogue.values()
            if norm(entity) in {norm(a) for a in e["aliases"]}
        ]
        if len(matches) > 1:
            raise HTTPException(
                409,
                {"message": "别名对应多个条目", "entities": [e["id"] for e in matches]},
            )
        entry = matches[0] if matches else None
    if not entry:
        raise HTTPException(404, "没有已发布的条目")
    entity = entry["id"]
    evidence = [c for c in cards.values() if entity in c["entities"]]
    return {
        **entry,
        "misconceptions": [
            {"text": c["misconception"], "citation": c["id"]}
            for c in evidence
            if c.get("misconception") and c["entities"][0] == entity
        ],
        "definitions": [
            {"text": c["summary"], "citation": c["id"]}
            for c in evidence
            if c["kind"] == "definition" and c["entities"][0] == entity
        ],
        "sections": [
            {"kind": c["kind"], "text": c["summary"], "citation": c["id"]}
            for c in evidence
        ],
        "related": sorted({i for c in evidence for i in c["entities"] if i != entity}),
        "relations": [
            {
                **r,
                "citation": c["id"],
                "revision": c["revision"],
                "review_status": review_states[c["revision"]],
            }
            for c in evidence
            for r in c["relations"]
            if entity in (r["subject"], r["object"])
        ],
        "citations": [public_card(c) for c in evidence],
        "versions": sorted({c["revision"] for c in evidence}),
    }


@router.get("/api/evidence/{pid}", tags=["Wiki 与图谱"])
def evidence(pid: str):
    with store.database() as db:
        c = store.snapshot(db)[2].get(pid)
        if not c:
            raise HTTPException(404, "段落不存在或已下架")
        rid = c["revision"]
        return {
            **public_card(c),
            "review_status": store.review_states(db)[rid],
            "version": store.info(db, rid)["version"],
        }


@router.get("/api/explore/{entity}", tags=["Wiki 与图谱"])
def explore_graph(
    entity: str,
    request: Request,
    depth: int = Query(2, ge=1, le=3),
    limit: int = Query(20, ge=5, le=50),
):
    """从指定术语逐层读取有出处的关系。图服务离线时使用已发布的本地关系。"""
    return explore.neighborhood(request.app.state.graph, entity, depth, limit)


@router.get("/api/graph/{entity}", tags=["Wiki 与图谱"])
def graph_view(entity: str, request: Request):
    with store.database() as db:
        articles, catalog, _, _ = store.snapshot(db)
        review_states = store.review_states(db)
    if entity not in catalog:
        raise HTTPException(404, "实体不存在或已下架")
    rows = request.app.state.graph.retrieve([entity], list(articles), 100)
    with store.database() as db:
        if store.active_ids(db) != articles.keys():
            raise HTTPException(409, "图谱读取期间资料发生更新，请重试")
    paths = {
        (p["from"], p["predicate"], p["to"], p["support"]): p
        for row in rows
        for p in row["paths"]
    }
    nodes = sorted(
        {entity} | {node for p in paths.values() for node in [p["from"], p["to"]]}
    )
    return {
        "nodes": [catalog[i] for i in nodes],
        "versions": sorted(
            rid
            for rid, article in articles.items()
            if any(entity in p.entities for p in article.passages)
        ),
        "edges": [
            {
                **p,
                "revision": p["support"].split(".")[0],
                "review_status": review_states[p["support"].split(".")[0]],
            }
            for p in paths.values()
        ],
        "passages": [r["id"] for r in rows],
    }
