"""Resolve references against one owned, evidence-backed turn, never an entire transcript."""

import json
import re

from fastapi import HTTPException

from . import safety, store
from .compound import REFERENCE, ordinal_positions, split_question
from .terms import mentions

IMPLICIT = re.compile(
    r"^(?:请问|那|那么|再问一下|还有)?(?:反映什么|代表什么|是什么|有什么用途|怎么校正|指什么|有什么用|是什么意思)[？?。！!]*$"
)


def read(db, owner, entry):
    row = db.execute(
        """SELECT id, question, mode, created_at, responses, parent_id, context_entity
        FROM qa_history WHERE id=? AND owner=?""",
        (entry, owner),
    ).fetchone()
    if not row:
        raise HTTPException(404, "记录不存在")
    return {**dict(row), "responses": json.loads(row["responses"])}


def topics(db, turn):
    """Recheck immutable passage IDs against the current publication on every read."""
    _, catalogue, cards, _ = store.snapshot(db)
    choices = {}
    for result in turn["responses"]:
        for part in result["parts"]:
            ids = part.get("entities")
            if ids is None:  # Existing snapshots predate entity tracking.
                ids = [
                    key
                    for _, _, key in mentions(
                        part.get("question") or turn["question"], catalogue
                    )
                ]
            for ref in part["sources"]:
                card = cards.get(ref["id"])
                if not card:
                    ref["state"] = "unavailable"
                    continue
                ref["state"] = "published"
                ref["revision"] = card["revision"]
                for key in ids:
                    if key in catalogue and key in card["entities"]:
                        choices[key] = catalogue[key]["name"]
    return [{"id": k, "name": v} for k, v in choices.items()]


def resolve(actor, question, *, benchmark=False):
    """A guard result or a new self-contained question must not inherit an old topic."""
    triage_result = safety.ensure_triage(question)
    if not question.reply_to:
        return question, None
    if triage_result.terminal:
        cleaned = question.model_copy(
            update={"reply_to": None, "context_entity": None}
        )
        return safety.carry_triage(question, cleaned), None
    if not actor:
        raise HTTPException(401, "请登录后继续追问")
    # An admin signed in for a benchmark-marked request may keep a private
    # evaluation dialogue (used by benchmarks/followup.py). Without the marker
    # admins remain excluded from user history, exactly as before.
    if actor.role != "user" and not (benchmark and actor.role == "admin"):
        raise HTTPException(403, "仅普通用户可以继续自己的问答")
    text = question.question.strip()
    chosen = question.context_entity
    # A reference in a later clause belongs to the current question, not the last turn.
    with store.database() as db:
        parent = read(db, actor.name, question.reply_to)
        catalogue = store.snapshot(db)[1]
        units = split_question(text, catalogue)
        first = units[0]
        reference = REFERENCE.search(first.replace("其它", "其他"))
        if not chosen and (
            (not reference and not IMPLICIT.fullmatch(first.strip()))
            or (
                reference
                and mentions(first[: reference.start()], catalogue)
                and not re.search(r"与|和|跟|比", first[: reference.start()])
            )
        ):
            return safety.carry_triage(question, question.model_copy(update={"reply_to": None})), None
        options = topics(db, parent)
    ids = [item["id"] for item in options]
    if not ids or (chosen and chosen not in ids):
        raise HTTPException(
            409, "上一问没有可用的对应出处，请取消追问并重新输入完整问题。"
        )
    positions = ordinal_positions(first)
    if not chosen and positions:
        # Comparison arms may rank differently. Only the original text determines order.
        order = list(
            dict.fromkeys(i for _, _, i in mentions(parent["question"], catalogue))
        )
        if (
            len(order) == 2
            and set(order) == set(ids)
            and len(positions) == 1
        ):
            if len(units) > 1 and len(ordinal_positions(text)) == 2:
                # Preserve the original pair for both clauses, even if asked in reverse.
                linked = safety.carry_triage(question, question.model_copy())
                linked._prior_pair = (order[0], order[1])
                return linked, None
            chosen = order[next(iter(positions))]
    elif not chosen and len(ids) == 1:
        parts = [part for result in parent["responses"] for part in result["parts"]]
        incomplete = any(
            not part["sources"]
            or any(ref["state"] != "published" for ref in part["sources"])
            for part in parts
        )
        if not incomplete:
            chosen = ids[0]
    if not chosen:
        return question, options
    return safety.carry_triage(
        question, question.model_copy(update={"context_entity": chosen})
    ), None


def links(db, owner, turn):
    parent = None
    if turn["parent_id"]:
        row = db.execute(
            "SELECT id,question FROM qa_history WHERE id=? AND owner=?",
            (turn["parent_id"], owner),
        ).fetchone()
        if row:
            parent = dict(row)
    children = db.execute(
        "SELECT id,question FROM qa_history WHERE parent_id=? AND owner=? ORDER BY id DESC",
        (turn["id"], owner),
    )
    return {
        "parent": parent,
        "children": [dict(row) for row in children],
        "topics": topics(db, turn),
    }
