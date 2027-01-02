"""Local adaptation of SAG2 §3.1 (arXiv:2610.22588v2), without a remote judge.

Only the current published projection supplies statistics. Scores express local
evidence priorities, never a probability or medical confidence.
"""

import math
import os
import re
from collections import Counter
from contextvars import ContextVar
from functools import lru_cache
from itertools import zip_longest

from . import chain, passage_model, store
from .terms import norm as normalize


# Only the offline benchmark can select this. The API contract is unchanged.
wide_initial = ContextVar("sag2_wide_initial", default=False)
INITIAL_LIMIT = 100


def tokens(text):
    return {t for t in store.tokens(text) if len(t) > 1 or t.isascii()}


def contents(card):
    return card["summary"] + "。" + card["excerpt"]


@lru_cache(maxsize=2)
def statistics(texts):
    bodies = tuple(normalize(s) for s in texts)
    counts = Counter(t for s in texts for t in tokens(s))
    return bodies, counts


def combine(lexical, rows):
    """Reciprocal rank fusion, with stable ties in input order."""
    weights = Counter()
    for sequence in (lexical, [row["id"] for row in rows]):
        for rank, pid in enumerate(sequence, 1):
            weights[pid] += 1 / (60 + rank)
    return sorted(weights, key=weights.get, reverse=True)


def activation(seeds, question, evidence, catalogue, *, property_target=None):
    bodies, df = statistics(tuple(contents(c) for c in evidence.values()))
    query = tokens(question)

    def idf(freq):
        return math.log((len(bodies) + 1) / (freq + 0.5))

    # A query may contain the destination name inside a longer anchor alias.
    # A proven relation can still need a separate location or function passage.
    property_aliases = (
        {normalize(n) for n in catalogue[property_target]["aliases"]}
        if property_target
        else set()
    )
    priorities = {}
    maximum = max(seeds.values(), default=0)
    for pid, score in seeds.items():
        c = evidence[pid]
        sentences = [s for s in re.split(r"[。！？;\n]", contents(c)) if s]
        overlap = [
            sum(idf(df[t]) for t in sorted(tokens(s) & query)) for s in sentences
        ]
        names = {n for i in c["entities"] for n in catalogue[i]["aliases"]}
        names.update(t for t in c["terms"] if len(t) > 1)
        # Use corpus terminology, including short waveform names such as T 波.
        # A term must actually occur in the seed body, not merely in metadata.
        for term in sorted(names):
            key = normalize(term)
            target_alias = property_target in c["entities"] and key in property_aliases
            if not key or (
                not target_alias
                and (key in normalize(question) or tokens(term) <= query)
            ):
                continue
            tf = [normalize(s).count(key) for s in sentences]
            if not any(tf):
                continue
            freq = sum(key in b for b in bodies)
            if freq < 2:
                continue
            weight = 0.5 + 0.5 * score / maximum if maximum else 0.5
            connection = max(g for g, f in zip(overlap, tf, strict=True) if f)
            value = weight * (1 + math.log(sum(tf))) * idf(freq) * (1 + connection)
            if key not in priorities or value > priorities[key][0]:
                priorities[key] = (value, term, pid)
    return sorted(priorities.values(), key=lambda x: (-x[0], x[1]))[:20]


def expand(db, question, active, visited, capacity, target, detail, *, shortlist):
    if not active or capacity <= 0:
        return [], []
    # FTS5 contains Han characters followed by bigrams. Match the contiguous
    # character phrase, then rank each term's list with the same OR expression.
    phrases, pivots = [], []
    for _, term, seed in active:
        # Preserve ASCII word boundaries. Match indexed bigrams between
        # runs, but allow the last Han run to continue in the document.
        runs = re.findall(r"[a-z0-9]+|[\u3400-\u9fff]+", term.casefold())
        if runs:
            words = [word for run in runs[:-1] for word in store.tokens(run)]
            words.extend([runs[-1]] if runs[-1].isascii() else list(runs[-1]))
            phrases.append('"' + " ".join(words) + '"')
            pivots.append((term, seed))
    joint = " OR ".join(
        phrases + ['"' + w + '"' for w in sorted(tokens(question))[:60]]
    )
    # Rank a requested property ahead of a generic definition for the same target.
    pattern = re.compile(detail) if detail else None
    db.create_function(
        "meets_detail",
        1,
        lambda summary: int(bool(pattern and pattern.search(summary))),
        deterministic=True,
    )
    groups = []
    for phrase in phrases:
        # The subquery enforces membership without double weighting the pivot.
        rows = db.execute(
            """SELECT pid FROM lex JOIN passage AS p ON p.id=lex.pid WHERE lex MATCH ? AND lex.rowid IN
          (SELECT rowid FROM lex WHERE lex MATCH ?)
          ORDER BY CASE WHEN json_extract(p.payload, '$.entities[0]')=? THEN 0 ELSE 1 END,
            CASE WHEN ? IS NOT NULL AND json_extract(p.payload, '$.entities[0]')=? THEN meets_detail(json_extract(p.payload,'$.summary')) ELSE 0 END DESC,
            CASE WHEN ? IS NOT NULL AND json_extract(p.payload, '$.kind')='definition' THEN 0 ELSE 1 END,
            bm25(lex),content,pid LIMIT ?""",
            (joint, phrase, target, detail, target, target, capacity + len(visited)),
        )
        groups.append([r[0] for r in rows if r[0] not in visited])
    added, via = [], []
    for group in zip_longest(*groups):
        for index, pid in enumerate(group):
            if not pid or pid in added:
                continue
            added.append(pid)
            term, seed = pivots[index]
            via.append({"term": term, "seed": seed, "passage": pid})
            if len(added) == shortlist:
                return added, via
    return added, via


def complete_relations(plan, anchor, ranked, evidence, budget, record):
    """Resolve a missing directed step using only unambiguous published support.

    Check all alternatives even if the ranker only saw one. Protect every
    path passage already in the pool, including later steps. Never borrow
    from the citation budget, skip a step or invent a terminal definition.
    Taxonomy steps must already be supported in the pool; ordinary steps can
    still be completed when the taxonomy path is present.
    """
    if not hasattr(evidence, "targets") or len(plan.steps) > 3:
        return ranked
    current = anchor
    path = []
    for i, step in enumerate(plan.steps):
        choices = chain.branches(evidence, current, plan.steps[i:])
        if not choices:
            return ranked
        if len(choices) > 1:
            record["ambiguous_step"] = len(path) + 1
            if any(s.predicate == chain.UP for s in plan.steps):
                record["branch_choices"] = sorted(choices)
            return ranked
        end, supports = next(iter(choices.items()))
        pid = next((p for p in ranked if p in supports), None)
        if pid is None:
            pid = min(supports, key=lambda p: (evidence[p]["source"], p))
        path.append((current, step, end, pid))
        current = end
    # Parent discovery remains a retrieval task: never supply a missing
    # taxonomy edge. Ordinary steps may still be completed when every
    # taxonomy edge is already present, even if it occurs after a UP step.
    if any(
        step.predicate == chain.UP and pid not in ranked
        for _, step, _, pid in path
    ):
        return ranked
    protected = {p for *_, p in path}
    if len(protected) > budget:
        return ranked
    terminal = next(
        (
            p
            for p in ranked
            if evidence[p]["entities"][0] == current
            and evidence[p]["kind"] == "definition"
        ),
        None,
    )
    pool = list(ranked)
    for src, step, dst, pid in path:
        if pid in pool:
            continue
        removed = None
        if len(pool) >= budget:
            options = [p for p in reversed(pool) if p not in protected]
            removed = next((p for p in options if p != terminal), options[0])
            pool.remove(removed)
        pool.append(pid)
        record.setdefault("joins", []).append(
            {
                "from": src,
                "predicate": step.predicate,
                "to": dst,
                "reverse": step.reverse,
                "added": pid,
                "removed": removed,
            }
        )
    return pool


def complete_endpoint(db, plan, anchor, ranked, evidence, budget, record):
    """One optional indexed join for the terminal definition. Never repair a missing edge."""
    cards = [evidence[pid] for pid in ranked]
    proof, edges, target = chain.follow(plan, anchor, cards)
    if len(edges) != len(plan.steps) or not edges:
        return ranked
    protected = {edge["support"] for edge in edges}
    if len(protected) >= budget:
        return ranked
    upgrade = target is None
    if upgrade:
        if plan.steps[-1].predicate != chain.UP or proof[-1]["kind"] != "context":
            return ranked
        target = proof[-1]["entities"][0]
    rows = db.execute(
        """SELECT p.id FROM passage p JOIN revision r ON r.id=p.revision
           WHERE json_extract(p.payload, '$.entities[0]')=? AND r.state='published'
           AND json_extract(p.payload,'$.kind') IN ('definition','context')
           ORDER BY json_extract(p.payload,'$.kind')='definition' DESC,r.source,p.id LIMIT ?""",
        (target, budget),
    )
    log = record["endpoint"] = {
        "entity": target,
        "checked": [],
        "added": None,
        "removed": None,
    }
    for (pid,) in rows:
        if pid in ranked or pid not in evidence:
            continue
        if upgrade and evidence[pid]["kind"] != "definition":
            continue
        log["checked"].append(pid)
        checked_proof, checked, missing = chain.follow(plan, anchor, [*cards, evidence[pid]])
        if missing or checked != edges or evidence[pid] not in checked_proof:
            continue
        # Only displace the lowest ranked non-support. Never expand the final budget.
        replaced = (
            next((k for k in reversed(ranked) if k not in protected), None)
            if len(ranked) == budget
            else None
        )
        log.update(added=pid, removed=replaced)
        return [k for k in ranked if k != replaced] + [pid]
    return ranked


def initial_proof_complete(plan, anchor, candidates, evidence):
    """A bounded prefix cannot by itself establish uniqueness outside the pool."""
    if not plan or not plan.steps or not hasattr(evidence, "targets"):
        return False
    cards = [evidence[pid] for pid in candidates]
    _, edges, missing = chain.follow(plan, anchor, cards)
    if missing is not None or len(edges) != len(plan.steps):
        return False
    current = anchor
    for i, (step, edge) in enumerate(zip(plan.steps, edges)):
        choices = chain.branches(evidence, current, plan.steps[i:])
        target = edge["from"] if step.reverse else edge["to"]
        if len(choices) != 1 or target not in choices:
            return False
        current = target
    return True


def search(
    db,
    question,
    initial,
    ids,
    intent,
    evidence,
    catalogue,
    budget,
    plan,
    trace,
    *,
    scorer="rules",
    endpoint_lookup=False,
    relation_lookup=False,
    prescreen=False,
    plain_definition=False,
):
    """Split the final unique passage budget between the first pool and two hops."""
    if prescreen:
        if not plan or not plan.steps or len(ids) != 1 or scorer != "rules":
            raise ValueError("wide prescreen needs one local rule-scored chain")
        initial = list(dict.fromkeys(initial[:INITIAL_LIMIT]))
    initial = [pid for pid in initial if pid in evidence]
    pool = initial[: (budget + 1) // 2]
    used = set()
    query = tokens(question)
    wanted = set(ids)

    record = {"judge": "local_rules", "initial": list(pool), "rounds": []}
    trace["expansion"] = record
    # Expansion can evict a primary definition already retrieved within K.
    # Reserve one seed for it without looking beyond K or adding any passage.
    if plain_definition and pool and not plan and intent == "definition" and len(ids) == 1:
        primary = next((
            pid for pid in initial[:budget]
            if evidence[pid]["kind"] == "definition" and evidence[pid]["entities"][0] == ids[0]
        ), None)
        if primary is not None and primary not in pool:
            pool[-1] = primary
            record.update(initial=list(pool), protected_definition=primary)
    if os.getenv("HEARTQA_SAG2_EARLY_STOP") == "1" and plan and ids:
        bounded = list(dict.fromkeys(initial))[:budget]
        if initial_proof_complete(plan, ids[0], bounded, evidence):
            pool = bounded
            record.update(initial=list(pool), early_stop="unique_initial_proof")
    weights = None
    if scorer == "rule_rerank" and plan:
        record["judge"] = scorer
    elif scorer != "rules":
        weights = passage_model.load() if plan else None
        if weights is None:
            record["reason"] = "model_unavailable" if plan else "outside_training_scope"
        else:
            record.update(
                judge=scorer, model=passage_model.VERSION, digest=passage_model.DIGEST
            )

    def judge(pids):
        cards = [evidence[pid] for pid in pids]
        prefix, missing = [], None
        if plan:
            prefix, _, missing = chain.follow(plan, ids[0], cards)
        if weights:
            return passage_model.predict(
                weights, question, ids[0], plan, cards
            ), missing
        context = {
            i for c in cards if c["entities"][0] in wanted for i in c["entities"][1:]
        }

        def score(c):
            if c in prefix:
                return 1.0
            primary = c["entities"][0]
            matched = len(query & tokens(contents(c))) / max(1, len(query))
            return round(
                0.32 * (primary in wanted)
                + 0.18 * bool(wanted.intersection(c["entities"]))
                + 0.17 * (c["kind"] == intent)
                + 0.13 * matched
                + 0.20 * (primary in context or primary == missing),
                6,
            )

        return {c["id"]: score(c) for c in cards}, missing

    if prescreen:
        screen = record["prescreen"] = dict(limit=INITIAL_LIMIT, lexical=list(initial),
                                             final_limit=budget)
        current = ids[0]
        # A single BM25 hit does not settle a fork in the published graph.
        # Keep the exact original prefix where wider ranking would be unsafe.
        if not hasattr(evidence, "targets"):
            screen["fallback"] = "missing_projection"
        elif record.get("early_stop"):
            screen["fallback"] = "unique_initial_proof"
        else:
            for i in range(len(plan.steps)):
                choices = chain.branches(evidence, current, plan.steps[i:])
                if len(choices) != 1:
                    screen["fallback"] = "ambiguous_or_missing_edge"
                    break
                current = next(iter(choices))
        if "fallback" not in screen:
            priorities, _ = judge(initial)
            # Stable ties preserve BM25 order. Do not spend the expansion
            # slots or change the scorer, maximum depth or repair budgets.
            initial = sorted(initial, key=priorities.get, reverse=True)
            pool = initial[: (budget + 1) // 2]
            # Reserving half of K for expansion can evict a complete proof
            # already in the shortlist. Keep just its verified supports if
            # every step is unique in the published projection and fits K.
            if initial_proof_complete(plan, ids[0], initial, evidence):
                proof, _, _ = chain.follow(plan, ids[0], [evidence[p] for p in initial])
                if len(pool) < len(proof) <= budget:
                    pool = [c["id"] for c in proof]
                    screen["protected"] = list(pool)
            record["initial"] = list(pool)
        else:
            initial = initial[:budget]
        screen["seed_pool"] = list(pool)

    for hop in range(2):
        if record.get("early_stop") or not pool or len(pool) >= budget:
            break
        scores, missing = judge(pool)
        if plan and missing is None:
            break
        if (
            intent == "definition"
            and not plan
            and wanted
            and all(
                any(
                    evidence[pid]["kind"] == "definition"
                    and evidence[pid]["entities"][0] == key
                    for pid in pool
                )
                for key in wanted
            )
        ):
            break
        seeds = {
            pid: scores[pid]
            for pid in sorted(pool, key=scores.get, reverse=True)
            if pid not in used and scores[pid] >= 0.3
        }
        seeds = dict(list(seeds.items())[:10])
        if not seeds:
            break
        used.update(seeds)
        active = activation(
            seeds,
            question,
            evidence,
            catalogue,
            property_target=missing
            if plan and plan.detail and missing not in wanted
            else None,
        )
        if missing:
            # An already supported relation supplies a target name. Only
            # promote a name if it occurs in the selected seed text.
            names = {normalize(v) for v in catalogue[missing]["aliases"]}
            active.sort(key=lambda entry: normalize(entry[1]) not in names)
        room = budget - len(pool)
        capacity = (room + 1) // 2 if hop == 0 else room
        # The SQL queries and their LIMITs are identical in all arms. Rerank
        # only the bounded, deduplicated rows already returned, before admission.
        added, via = expand(
            db,
            question,
            active,
            set(pool),
            capacity,
            missing,
            plan.detail if plan and missing else None,
            shortlist=budget,
        )
        stage = {"seeds": seeds, "terms": [t for _, t, _ in active], "offered": added}
        if record["judge"] in {"trained", "rule_rerank"} and added:
            predicted, _ = judge(pool + added)
            stage["offer_scores"] = {pid: predicted[pid] for pid in added}
            via.sort(key=lambda edge: predicted[edge["passage"]], reverse=True)
        stage["added"] = via[:capacity]
        added = [edge["passage"] for edge in stage["added"]]
        record["rounds"].append(stage)
        if not added:
            break
        pool.extend(added)
    # Fill unused slots without counting a passage reached by multiple paths twice.
    pool = list(dict.fromkeys(pool + initial))[:budget]
    scores, _ = judge(pool)
    ranked = sorted(pool, key=scores.get, reverse=True)
    if plan and relation_lookup:
        extended = complete_relations(plan, ids[0], ranked, evidence, budget, record)
        if extended != ranked:
            scores, _ = judge(extended)
            ranked = sorted(extended, key=scores.get, reverse=True)
    if plan and endpoint_lookup and not record.get("ambiguous_step"):
        repaired = complete_endpoint(db, plan, ids[0], ranked, evidence, budget, record)
        if repaired != ranked:
            scores, _ = judge(repaired)
            ranked = sorted(repaired, key=scores.get, reverse=True)
    if prescreen:
        screen["round_additions"] = [
            [edge["passage"] for edge in stage["added"]] for stage in record["rounds"]
        ]
        screen["final"] = list(ranked)
        considered = dict.fromkeys(screen["lexical"] + [
            pid for stage in record["rounds"] for pid in stage["offered"]
        ])
        screen["dropped"] = {
            pid: ("displaced_by_repair" if pid in pool else
                  "outside_control_prefix" if "fallback" in screen and pid not in initial else
                  "below_seed_cutoff" if pid in screen["lexical"] else "round_capacity")
            for pid in considered if pid not in ranked
        }
    record["final"] = ranked
    record["scores"] = {pid: scores[pid] for pid in ranked}
    return ranked
