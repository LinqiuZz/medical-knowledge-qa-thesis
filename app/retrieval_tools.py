"""Bounded local tool policy. No model, arbitrary SQL, or caller-supplied tool names."""

import os
import re
from contextvars import ContextVar

from . import chain, qualification, sag2, store
from .terms import norm

# Only offline replay may consume the alternative proof. No client option.
offline_replay = ContextVar("offline_tool_replay", default=False)

# Match the complete complement after a resolved subject. Keep the direction
# and destination together. Unconsumed constraints invalidate the proposal.
_DEST = r"(?:全身|身体各处)"
_SEND = rf"(?:向|为|给){_DEST}(?:供血|输送血液)|(?:把|将)?血液?(?:泵送|泵|输送|送)(?:往|向|到|至){_DEST}"
_CHAMBER = r"(?:心腔|腔室)"
_ROLES = (
    (rf"(?:主要)?(?:负责)?(?:{_SEND})的(?:{_CHAMBER}是(?:什么|哪一?个)|是?(?:什么|哪一?个){_CHAMBER})", "主要体循环泵"),
    (rf"(?:哪一?个|什么){_CHAMBER}(?:主要)?(?:负责)?(?:{_SEND})", "主要体循环泵"),
)


def proposed_relation(text, aliases, predicates):
    """Only propose a forward label actually published on this subject."""
    text = norm(text).rstrip("?。")
    options = set()
    for alias in map(norm, aliases):
        if not alias or not text.startswith(alias):
            continue
        tail = text[len(alias):].removeprefix("的")
        for pattern, label in _ROLES:
            if label in predicates and re.fullmatch(pattern, tail):
                options.add(label)
        # Also support new catalogue predicates without a hand-written cue.
        for label in predicates:
            if label != chain.UP and tail in (norm(label) + "是什么", norm(label) + "是哪一个"):
                options.add(label)
    return next(iter(options)) if len(options) == 1 else None


def direct_support(card, anchor, label, target, catalogue):
    """An indexed edge alone cannot prove a claim about its endpoint."""
    if not card["entities"] or card["entities"][0] != anchor:
        return False
    if label == "主要体循环泵":
        # Require an affirmative pump action by the actual endpoint in the
        # supporting passage. Do not join a chamber name to the next clause.
        name = re.escape(norm(catalogue[target]["name"]))
        return bool(re.search(
            rf"(?:^|[，,。；;])(?:再)?(?:由)?{name}(?:负责)?(?:{_SEND})(?:[，,。；;]|$)",
            norm(card["summary"]),
        ))
    snapshot = qualification.PublishedSnapshot(
        revisions={card["id"]: card["revision"]},
        aliases={i: (item["name"], *item["aliases"]) for i, item in catalogue.items()},
        relations=((anchor, label, target),),
    )
    constraint = qualification.Constraint(
        predicate=label, value=catalogue[target]["name"], unique=True,
    )
    unit = qualification.Subquestion("", anchor, (constraint,))
    return bool(qualification.qualify(unit, snapshot, [card], budget=1).eligible_ids)


def inspect(q, query, catalogue, evidence, candidates, trace):
    """Observe the current pool, repair only missing proof steps, then recheck."""
    if not offline_replay.get() and os.getenv("HEARTQA_RETRIEVAL_TOOLS") != "shadow":
        return None
    if (
        not query.ids or query.excluded or query.context
        or query.scope or query.direct or q.context_entity or q.attachments
        or q._plan.get("reference") or q._plan.get("linked") or q.reply_to
        or q.reviewer != "none" or q.generator != "extract"
    ):
        return None
    actions = []
    report = trace["retrieval_tools"] = {"actions": actions, "outcome": "unsupported"}
    try:
        anchor = query.ids[0]
        # A second mention can be a noun inside the action itself. Only a
        # fully consumed role frame can absorb it, never an arbitrary pair.
        aliases = catalogue[anchor]["aliases"]
        actions.append("list_relations")
        label = proposed_relation(q.question, aliases, evidence.predicates.get(anchor, ()))
        if not label:
            return None
        step = chain.Step(label)
        if query.path and (query.path.steps != (step,) or query.path.detail):
            return None
        if len(query.ids) > 1 and (
            label not in {predicate for _, predicate in _ROLES}
            or any(norm(catalogue[i]["name"]) not in {"血液", "血"} for i in query.ids[1:])
        ):
            return None
        choices = evidence.targets(anchor, step)
        if len(choices) != 1:
            report["outcome"] = "ambiguous"
            return None
        target = next(iter(choices))
        if target not in catalogue or target == anchor:
            report["outcome"] = "invalid_target"
            return None
        plan = query.path or chain.Plan((step,), None)
        budget = q.candidate_limit
        pool = [c["id"] for c in candidates][:budget]
        record = {}
        for _ in range(3):
            cards = [evidence[pid] for pid in pool]
            proof, edges, missing = chain.follow(plan, anchor, cards)
            if missing is None:
                support = evidence[edges[0]["support"]]
                if not direct_support(support, anchor, label, target, catalogue):
                    report["outcome"] = "unsupported_edge"
                    return None
                active = store.request_active_ids()
                if len(proof) > q.limit or any(c["revision"] not in active for c in proof):
                    report["outcome"] = "unavailable"
                    return None
                report.update(outcome="proven", evidence_count=len(proof))
                return plan, cards
            action = "read_definition" if edges else "find_support"
            if action in actions or len(actions) >= 3:
                break
            actions.append(action)
            if edges:
                with store.database() as db:
                    pool = sag2.complete_endpoint(db, plan, anchor, pool, evidence, budget, record)
            else:
                pool = sag2.complete_relations(plan, anchor, pool, evidence, budget, record)
        report["outcome"] = "incomplete"
    except Exception:
        # Never propagate database details or question text in the public trace.
        report["outcome"] = "error"
    return None
