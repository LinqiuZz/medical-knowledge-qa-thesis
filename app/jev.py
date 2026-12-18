"""One System One call per question. Responses select from a closed vocabulary."""

import os

import httpx

from . import gateway
from .entity_roles import REF, scope

URL = "https://api.typesafe.ai/v1/systemone"
INTENTS = {
    "definition": "meaning, translation, function or attribute",
    "comparison": "compare concepts",
    "related": "related entities",
    "procedure": "instructions",
    "context": "other",
}
ROLES = {
    "target": "requested subject",
    "context": "background",
    "excluded": "explicitly excluded",
    "comparison": "comparison subject",
    "unknown": "ambiguous",
}


def choice(prompt, options):
    return {"type": "choice", "instructions": prompt, "criteria": options}


def validated_choices(data, questions):
    """Validate a whole closed-choice batch before applying any selection."""
    answers = data["answers"]
    if not isinstance(answers, dict) or answers.keys() != questions.keys():
        raise ValueError("unexpected answer keys")
    selected = {}
    for name, spec in questions.items():
        item = answers[name]
        if item["type"] != "choice" or item["choice"] not in spec["criteria"]:
            raise ValueError("invalid choice")
        confidence = item["confidence"]
        if type(confidence) not in (int, float) or not 0 <= confidence <= 1:
            raise ValueError("invalid confidence")
        if confidence < 0.70:
            return None
        selected[name] = item["choice"]
    return selected


def propose(q, units, catalogue, trial=None):
    plans = [scope(unit, catalogue) for unit in units]
    if q.decision != "jev":
        return plans, {"provider": "local", "reason": "offline"}
    # Preserve the workbench's Moark primary/backup route and fixed-mode privacy.
    if not trial and (os.getenv("JEV_API_KEY", "").strip() or q.mode != "auto"):
        return plans, {"provider": "local", "reason": "workbench_route"}
    key = os.getenv("TYPESAFE_API_KEY")

    def fallback(reason):
        if trial:
            trial.degradations.append(reason)
        return plans, {"provider": "local", "reason": reason, "batched": True}

    if not key:
        return fallback("jev_key_missing")
    if sum(len(p["mentions"]) for p in plans) > 24:
        return fallback("jev_budget")
    questions = {
        "split": choice(
            "Check the proposed independent or dependent units.",
            {"accept": "correct decomposition", "clarify": "ambiguous or incomplete"},
        )
    }
    for i, p in enumerate(plans):
        questions[f"intent{i}"] = choice(f"Intent of unit {i}", INTENTS)
        questions[f"route{i}"] = choice(
            f"Preferred retrieval for unit {i}",
            {"rag": "direct evidence", "sag": "related concepts or comparison"},
        )
        for j, _ in enumerate(p["mentions"]):
            questions[f"role{i}_{j}"] = choice(
                f"Role of occurrence {j} in unit {i}, respecting negation.", ROLES
            )
        if i and not p["named_term"] and REF.search(units[i]):
            questions[f"ref{i}"] = choice(
                f"Antecedent for unit {i}",
                {"clarify": "ambiguous", **{f"unit{k}": f"unit {k}" for k in range(i)}},
            )
    payload = {
        "model": os.getenv("JEV_MODEL", "jev-latest"),
        "state": {
            "question": q.question,
            "context": q.context_entity,
            "units": [
                {
                    "text": text,
                    "mentions": [
                        {k: m[k] for k in ("start", "end", "entity_id")}
                        for m in p["mentions"]
                    ],
                }
                for text, p in zip(units, plans, strict=True)
            ],
        },
        "questions": questions,
    }
    try:
        if trial:
            data = trial.post("jev", URL, key, payload)
        else:
            data = gateway.post(
                "jev",
                URL,
                json=payload,
                headers={"Authorization": "Bearer " + key},
                timeout=6,
            )
        selected = validated_choices(data, questions)
        if selected is None:
            return fallback("jev_low_confidence")
    except (ValueError, KeyError, TypeError, httpx.HTTPError):
        return fallback("jev_unavailable")
    for i, p in enumerate(plans):
        p["route"] = selected[f"route{i}"]
        reference = selected.get(f"ref{i}")
        if reference == "clarify" or selected["split"] == "clarify":
            p["ambiguous"] = True
        elif reference:
            p["antecedent"] = int(reference[4:])
        if not p["dimension"]:
            p["intent"] = selected[f"intent{i}"]
        for j, m in enumerate(p["mentions"]):
            role = selected[f"role{i}_{j}"]
            if m["role"] == "excluded":
                continue
            if role == "unknown":
                p["ambiguous"] = True
            m["role"] = role
        ids = list(
            dict.fromkeys(
                m["entity_id"]
                for m in p["mentions"]
                if m["role"] in {"target", "comparison"}
            )
        )
        if p["targets"] and not ids:
            p["ambiguous"] = True
        p["targets"] = ids
    return plans, {
        "provider": "jev",
        "reason": "choice",
        "model": payload["model"],
        "batched": True,
    }
