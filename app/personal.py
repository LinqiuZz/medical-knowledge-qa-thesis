"""Private QA snapshots. Never persist files, attachment references or retrieval traces."""

import json
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query

from . import auth, dialogue, store, subquestion_result

router = APIRouter(prefix="/api/history", tags=["我的问答"])


def _common_selected(values):
    """Aggregate per-subquestion routes like qa.assemble.common."""

    values = {value for value in values if value not in ("none", None)}
    if len(values) == 1:
        return values.pop()
    return "mixed" if values else None


def _selected_method(result):
    rows = result.get("subanswers") or ()
    if rows:
        selected = _common_selected(
            subquestion_result.view(part).get("selected") for part in rows
        )
        # A valid v1 contract is authoritative even when selected is null;
        # only contract-less legacy responses fall through to the aggregate trace.
        if selected is not None or any(
            subquestion_result.get(part) is not None for part in rows
        ):
            return selected
    return subquestion_result.view(result).get("selected")


Owner = Annotated[str, Depends(auth.member)]
Entry = Annotated[int, Path(gt=0, le=2**63 - 1)]


def _check_publication(db, revisions, comparison):
    if comparison is not None:
        if store.publication_state(db) != comparison or not revisions <= comparison.revisions:
            raise HTTPException(409, "对照期间资料发生更新，请重试")
    elif not store.all_published(db, revisions):
        raise HTTPException(409, "生成期间来源已更新，请重新提问。")


def finalize(actor, question, responses, mode, *, benchmark=False, comparison=None):
    """Validate the final delivery, atomically with history insertion when enabled."""
    revisions = set()
    for result in responses.values():
        revisions.update(card.get("revision") for card in result.get("citations") or ())
        for part in result.get("subanswers") or [result]:
            contract = subquestion_result.get(part)
            if contract:
                revisions.update((contract.get("source_revisions") or {}).values())
    allowed = actor and (
        actor.role == "user" or (benchmark and actor.role == "admin")
    )
    if not allowed or not question.save_history:
        if revisions or comparison is not None:
            with store.database() as db:
                _check_publication(db, revisions, comparison)
        return
    snapshots = []
    for key, result in responses.items():
        sources = {c["id"]: c for c in result.get("citations", [])}
        parts = []
        for part in result.get("subanswers") or [result]:
            ids = dict.fromkeys(
                pid for claim in part.get("claims", []) for pid in claim["citations"]
            )
            parts.append(
                {
                    "question": part.get("question"),
                    "answer": part["answer"],
                    "entities": list(subquestion_result.view(part).get("entities") or ()),
                    "sources": [
                        {
                            "id": pid,
                            "title": sources[pid].get("title")
                            or sources[pid].get("publisher")
                            or pid,
                        }
                        for pid in ids
                        if pid in sources
                    ],
                }
            )
        snapshots.append(
            {
                "method": _selected_method(result) or key,
                "status": result["status"],
                "parts": parts,
            }
        )
    with store.database(True) as db:
        _check_publication(db, revisions, comparison)
        # A slow retrieval may finish after logout or a password change.
        if question.reply_to:
            # A parent can be deleted or its supporting version withdrawn while retrieving.
            parent = dialogue.read(db, actor.name, question.reply_to)
            required = set(question._prior_pair or (question.context_entity,))
            if not required <= {choice["id"] for choice in dialogue.topics(db, parent)}:
                raise HTTPException(409, "追问依据发生变化，请刷新后重新选择。")
        cursor = db.execute(
            """INSERT INTO qa_history(owner,question,mode,created_at,responses,parent_id,context_entity)
             SELECT name,?,?,unixepoch(),?,?,? FROM session WHERE token=? AND name=? AND expires>unixepoch()""",
            (
                question.question,
                mode,
                json.dumps(snapshots, ensure_ascii=False),
                question.reply_to,
                question.context_entity,
                actor.key,
                actor.name,
            ),
        )
        if not cursor.rowcount:
            raise auth.unauthorized()
        return {
            "id": cursor.lastrowid,
            "parent_id": question.reply_to,
            "context_entity": question.context_entity,
            "topics": dialogue.topics(db, {"responses": snapshots}),
        }


@router.get("")
def listing(
    owner: Owner,
    q: str = Query("", max_length=500),
    offset: int = Query(0, ge=0, le=10**8),
    limit: int = Query(10, ge=1, le=50),
):
    scope = " FROM qa_history WHERE owner=? AND instr(lower(question),lower(?))>0"
    args = (owner, q.strip())
    with store.database() as db:
        count = db.execute("SELECT count(*)" + scope, args).fetchone()[0]
        rows = db.execute(
            "SELECT id,question,mode,created_at,parent_id,context_entity"
            + scope
            + " ORDER BY id DESC LIMIT ? OFFSET ?",
            (*args, limit, offset),
        )
        return {"total": count, "items": [dict(r) for r in rows]}


@router.get("/{entry}")
def detail(entry: Entry, owner: Owner):
    with store.database() as db:
        turn = dialogue.read(db, owner, entry)
        return {**turn, **dialogue.links(db, owner, turn)}


@router.delete("/{entry}")
def remove(entry: Entry, owner: Owner):
    with store.database(True) as db:
        if not db.execute(
            "DELETE FROM qa_history WHERE owner=? AND id=?", (owner, entry)
        ).rowcount:
            raise HTTPException(404, "记录不存在")
    return {"deleted": 1}


@router.delete("")
def clear(owner: Owner):
    with store.database(True) as db:
        return {
            "deleted": db.execute(
                "DELETE FROM qa_history WHERE owner=?", (owner,)
            ).rowcount
        }
