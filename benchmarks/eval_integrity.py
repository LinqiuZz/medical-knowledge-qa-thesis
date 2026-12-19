"""Data manifests, 5-dimension overlap auditing, and reproducibility checks (issue #38).

Standard-library only (plus local JSON/Python repo artefacts).  Never triggers
training, blind testing, paid replays, or external network/model calls.

Key guarantees:
* Audits overlap across all 5 pre-registered dimensions:
  ``sample_id``, ``normalized_question``, ``template`` (exact + near-duplicate
  entity-masked structural skeleton), ``evidence_passages``, and ``source_family``.
* Explicitly separates retrievable KB corpus passages/sources from labeled
  training/tuning samples.
* Blocks renaming or re-labeling previously touched/trained samples as holdouts.
* Explicitly marks historical results whose raw artefacts are absent from the
  public repository as ``unverified`` (未核验).

Reproducible CLI command (writes only to a NEW directory; historical result
directories are strictly read-only):

    python -m benchmarks.eval_integrity --out runtime/eval-integrity --executor EXECUTOR
"""

from __future__ import annotations

import argparse
import ast
import gzip
import hashlib
import json
import os
import platform
import random
import re
import subprocess
import sys
import unicodedata
from datetime import datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

SCHEMA = "eval-integrity/v1"
MANIFEST_SCHEMA = "eval-manifests/v1"
SCRIPT_VERSION = "eval-integrity/v1.0.0"
AS_OF = "2026-12-18"

ISOLATION_DIMENSIONS = (
    "sample_id",
    "normalized_question",
    "template",
    "evidence_passages",
    "source_family",
)

DEFAULT_TEMPLATE_SIMILARITY = 0.80
DEFAULT_OUT = Path("runtime/eval-integrity")

REPRODUCIBLE_COMMANDS = [
    "python -m benchmarks.eval_integrity --out runtime/eval-integrity --executor EXECUTOR",
    "python -m pytest -q -rs tests/test_eval_integrity.py tests/test_jev_calibration_e2.py tests/test_jev_calibration.py",
]

# Legacy historical directories that must NEVER be overwritten by this tool.
READONLY_HISTORICAL_RESULTS = frozenset(
    {
        "eval-integrity-20261218",
        "jev-calibration-20261218",
        "e2-r2-20261218",
        "e2-rescue-20261217",
        "e2-prep-20261217",
        "cardio",
        "passages",
        "atlas",
        "architecture",
        "architecture-ablation-public-20261218",
        "acceptance",
        "bridge",
        "compound-v2",
        "dsh-review",
        "langgraph",
        "mixed",
        "parallel",
        "hpo",
        "textbooks",
        "independent",
        "independent-replay",
        "independent-v2",
        "independent-v2-qwen",
        "adaptive",
        "distractors",
        "retrieval-optimization",
        "retrieval100",
        "seven-modules",
        "2026-12-12",
        "v3-architecture-20261218",
        "v3-architecture-20261218-fusion-provenance",
        "v3-architecture-20261218-shadow",
        "v3-architecture-20261218-shadow-fix",
        "v3-architecture-20261218-shadow-mixed-fix",
        "v3-architecture-20261218-snapshot-graph",
        "v3-architecture-20261218-snapshot-graph-latency-fix",
        "v3-architecture-20261218-trial-ledger-fix",
    }
)
_READONLY_HISTORICAL_LOWER = frozenset(name.lower() for name in READONLY_HISTORICAL_RESULTS)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path, *, normalize_lf: bool = False) -> str:
    raw = path.read_bytes()
    if normalize_lf:
        raw = raw.replace(b"\r\n", b"\n")
    return sha256_bytes(raw)


def canonical_digest(value: Any) -> str:
    encoded = json.dumps(
        value, sort_keys=True, ensure_ascii=False, separators=(",", ":")
    ).encode("utf-8")
    return sha256_bytes(encoded)


def normalize_question(text: str) -> str:
    """NFKC-normalized, lowercased question with punctuation/whitespace removed."""

    normed = unicodedata.normalize("NFKC", text).lower()
    return re.sub(r"[\W_]+", "", normed)


def canonical_passage(passage_id: str) -> str:
    """Normalize ``source.N`` or ``source:N`` into canonical ``source:N``."""

    pid = passage_id.strip()
    if ":" in pid:
        src, idx = pid.rsplit(":", 1)
        return f"{src.strip()}:{idx.strip()}"
    if "." in pid:
        src, idx = pid.rsplit(".", 1)
        return f"{src.strip()}:{idx.strip()}"
    return pid


def source_family_of(passage_id: str) -> str:
    """Extract the source family prefix from a passage or source identifier."""

    pid = canonical_passage(passage_id)
    return pid.split(":", 1)[0]


def load_corpus_entity_aliases(root: Path) -> tuple[str, ...]:
    """Collect entity names and aliases from committed data corpora (offline)."""

    aliases: set[str] = set()
    data_dir = root / "data"
    for fname in (
        "knowledge.json",
        "wiki-extra.json",
        "ecg-atlas.json",
        "cardio.json",
        "zh-cardiology.json",
    ):
        path = data_dir / fname
        if not path.is_file():
            continue
        articles = json.loads(path.read_text("utf-8"))
        for article in articles:
            for entity in article.get("entities") or []:
                name = entity.get("name")
                if isinstance(name, str) and name.strip():
                    aliases.add(name.strip())
                for alias in entity.get("aliases") or []:
                    if isinstance(alias, str) and alias.strip():
                        aliases.add(alias.strip())
    hpo_path = data_dir / "hpo.json"
    if hpo_path.is_file():
        hpo = json.loads(hpo_path.read_text("utf-8"))
        for term in (hpo.get("terms") or {}).values():
            name = term.get("name")
            if isinstance(name, str) and name.strip():
                aliases.add(name.strip())
            for alias in term.get("aliases") or []:
                if isinstance(alias, str) and alias.strip():
                    aliases.add(alias.strip())
    normalized = sorted(
        {
            unicodedata.normalize("NFKC", item).lower()
            for item in aliases
            if len(unicodedata.normalize("NFKC", item).strip()) >= 2
        },
        key=len,
        reverse=True,
    )
    return tuple(normalized)


def _compile_alias_pattern(entity_aliases: tuple[str, ...] | list[str] | None) -> re.Pattern | None:
    if not entity_aliases:
        return None
    cleaned = sorted(
        {
            unicodedata.normalize("NFKC", item).lower()
            for item in entity_aliases
            if isinstance(item, str) and len(unicodedata.normalize("NFKC", item).strip()) >= 2
        },
        key=len,
        reverse=True,
    )
    if not cleaned:
        return None
    return re.compile("|".join(re.escape(item) for item in cleaned))


def extract_template(
    text: str,
    *,
    alias_pattern: re.Pattern | None = None,
    entity_aliases: tuple[str, ...] | list[str] | None = None,
) -> str:
    """Extract a deterministic structural template skeleton from a question.

    Known entity names/aliases are replaced by a single sentinel ``§`` and
    digits by ``#`` so entity/number substitutions map to the same skeleton
    without inflating character-level similarity scores.
    """

    pat = alias_pattern or _compile_alias_pattern(entity_aliases)
    s = unicodedata.normalize("NFKC", text).lower()
    if pat is not None:
        s = pat.sub("§", s)
    s = re.sub(r"\d+", "#", s)
    s = re.sub(r"[^\w§#]+", "", s)
    s = re.sub(r"§+", "§", s)
    return s


def template_similarity(left: str, right: str) -> float:
    """Normalized structural similarity in [0, 1] between two template skeletons."""

    if not left or not right:
        return 0.0
    if left == right:
        return 1.0
    return SequenceMatcher(None, left, right).ratio()


def _normalize_record(record: dict[str, Any]) -> dict[str, Any]:
    passages = [
        canonical_passage(p)
        for p in (record.get("evidence_passages") or [])
        if isinstance(p, str) and p.strip()
    ]
    explicit_families = [
        f.strip()
        for f in (record.get("source_families") or [])
        if isinstance(f, str) and f.strip()
    ]
    singular_family = record.get("source_family")
    if isinstance(singular_family, str) and singular_family.strip():
        explicit_families.append(singular_family.strip())
    families = list(dict.fromkeys(explicit_families or [source_family_of(p) for p in passages]))
    raw_id = record.get("id")
    rec_id = str(raw_id).strip() if raw_id is not None else ""
    return {
        "id": rec_id,
        "question": str(record.get("question") or ""),
        "evidence_passages": list(dict.fromkeys(passages)),
        "source_families": families,
    }


def audit_overlap(
    train_records: list[dict[str, Any]],
    eval_records: list[dict[str, Any]],
    *,
    required_dimensions: tuple[str, ...] | list[str] = ISOLATION_DIMENSIONS,
    kb_corpus_passages: set[str] | list[str] | None = None,
    kb_corpus_sources: set[str] | list[str] | None = None,
    template_similarity_threshold: float = DEFAULT_TEMPLATE_SIMILARITY,
    entity_aliases: tuple[str, ...] | list[str] | None = None,
) -> dict[str, Any]:
    """Audit overlap across all 5 pre-registered dimensions with explicit denominators.

    Clearly separates:
    * ``labeled_training_overlap``: overlap against actual labeled training/tuning
      samples (blocks cross-contamination on every dimension in ``required_dimensions``).
    * ``kb_corpus_overlap``: overlap against retrievable KB corpus passages/sources
      (reported separately so KB retrieval coverage is never confused with
      labeled training leakage).
    """

    req = tuple(required_dimensions)
    unknown = set(req) - set(ISOLATION_DIMENSIONS)
    if unknown:
        raise ValueError(f"unknown isolation dimensions: {sorted(unknown)}")
    if not 0.0 < template_similarity_threshold <= 1.0:
        raise ValueError("template_similarity_threshold must be in (0, 1]")

    train = [_normalize_record(r) for r in train_records]
    ev = [_normalize_record(r) for r in eval_records]
    pat = _compile_alias_pattern(entity_aliases)

    n_train = len(train)
    n_eval = len(ev)
    n_train_ev = sum(1 for r in train if r["evidence_passages"] or r["source_families"])
    n_eval_ev = sum(1 for r in ev if r["evidence_passages"] or r["source_families"])

    train_ids = {r["id"] for r in train}
    train_norm_q: dict[str, list[str]] = {}
    train_templates: dict[str, list[str]] = {}
    train_passages: dict[str, list[str]] = {}
    train_families: dict[str, list[str]] = {}

    for r in train:
        nq = normalize_question(r["question"])
        if nq:
            train_norm_q.setdefault(nq, []).append(r["id"])
        sk = extract_template(r["question"], alias_pattern=pat)
        if sk:
            train_templates.setdefault(sk, []).append(r["id"])
        for p in r["evidence_passages"]:
            train_passages.setdefault(p, []).append(r["id"])
        for fam in r["source_families"]:
            train_families.setdefault(fam, []).append(r["id"])

    # 1. sample_id
    id_matches = [
        {"eval_id": r["id"], "train_id": r["id"]}
        for r in ev
        if r["id"] in train_ids
    ]

    # 2. normalized_question
    q_matches = []
    for r in ev:
        nq = normalize_question(r["question"])
        if nq and nq in train_norm_q:
            q_matches.append(
                {
                    "eval_id": r["id"],
                    "train_ids": sorted(set(train_norm_q[nq])),
                    "normalized_question": nq,
                }
            )

    # 3. template (exact + near-duplicate structural skeleton)
    template_exact_matches = []
    template_near_matches = []
    for r in ev:
        sk = extract_template(r["question"], alias_pattern=pat)
        if not sk:
            continue
        if sk in train_templates:
            template_exact_matches.append(
                {
                    "eval_id": r["id"],
                    "train_ids": sorted(set(train_templates[sk])),
                    "eval_template": sk,
                    "train_template": sk,
                    "similarity": 1.0,
                    "match_type": "exact",
                }
            )
            continue
        if len(sk) < 4:
            continue
        best_sim = 0.0
        best_tsk = ""
        for tsk in train_templates:
            if len(tsk) < 4:
                continue
            sim = template_similarity(sk, tsk)
            if sim > best_sim:
                best_sim = sim
                best_tsk = tsk
        if best_sim >= template_similarity_threshold and best_tsk:
            template_near_matches.append(
                {
                    "eval_id": r["id"],
                    "train_ids": sorted(set(train_templates[best_tsk])),
                    "eval_template": sk,
                    "train_template": best_tsk,
                    "similarity": round(best_sim, 4),
                    "match_type": "near_duplicate",
                }
            )
    template_all_matches = template_exact_matches + template_near_matches

    # 4. evidence_passages
    passage_matches = []
    shared_passages_union: set[str] = set()
    eval_passages_union: set[str] = set()
    for r in ev:
        eval_passages_union.update(r["evidence_passages"])
        overlap = sorted(set(r["evidence_passages"]) & set(train_passages))
        if overlap:
            shared_passages_union.update(overlap)
            passage_matches.append(
                {
                    "eval_id": r["id"],
                    "shared_passages": overlap,
                }
            )

    # 5. source_family
    family_matches = []
    shared_families_union: set[str] = set()
    eval_families_union: set[str] = set()
    for r in ev:
        eval_families_union.update(r["source_families"])
        overlap = sorted(set(r["source_families"]) & set(train_families))
        if overlap:
            shared_families_union.update(overlap)
            family_matches.append(
                {
                    "eval_id": r["id"],
                    "shared_source_families": overlap,
                }
            )

    def _dim_block(
        name: str,
        matches: list[dict[str, Any]],
        eval_den: int,
        train_den: int,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        count = len(matches)
        block = {
            "dimension": name,
            "required_isolated": name in req,
            "eval_denominator": eval_den,
            "eval_total_denominator": n_eval,
            "train_denominator": train_den,
            "overlap_count": count,
            "overlap_rate": round(count / eval_den, 6) if eval_den else None,
            "contaminated_eval_ids": [m["eval_id"] for m in matches],
            "blocked": bool(count > 0 and name in req),
            "matches": matches,
        }
        if extra:
            block.update(extra)
        return block

    dimensions = {
        "sample_id": _dim_block("sample_id", id_matches, n_eval, n_train),
        "normalized_question": _dim_block("normalized_question", q_matches, n_eval, n_train),
        "template": _dim_block(
            "template",
            template_all_matches,
            n_eval,
            n_train,
            extra={
                "exact_count": len(template_exact_matches),
                "near_duplicate_count": len(template_near_matches),
                "similarity_threshold": template_similarity_threshold,
            },
        ),
        "evidence_passages": _dim_block(
            "evidence_passages",
            passage_matches,
            n_eval_ev,
            n_train_ev,
            extra={
                "train_unique_passages": len(train_passages),
                "eval_unique_passages": len(eval_passages_union),
                "shared_unique_passages_count": len(shared_passages_union),
                "shared_unique_passages": sorted(shared_passages_union),
            },
        ),
        "source_family": _dim_block(
            "source_family",
            family_matches,
            n_eval_ev,
            n_train_ev,
            extra={
                "train_unique_source_families": len(train_families),
                "eval_unique_source_families": len(eval_families_union),
                "shared_unique_source_families_count": len(shared_families_union),
                "shared_unique_source_families": sorted(shared_families_union),
            },
        ),
    }

    # Separately report retrievable KB corpus overlap (NOT labeled training leakage).
    kb_block = None
    if kb_corpus_passages is not None or kb_corpus_sources is not None:
        kb_p = {canonical_passage(p) for p in (kb_corpus_passages or ())}
        kb_s = set(kb_corpus_sources or ()) | {source_family_of(p) for p in kb_p}
        eval_in_kb_p = [r["id"] for r in ev if set(r["evidence_passages"]) & kb_p]
        eval_in_kb_s = [r["id"] for r in ev if set(r["source_families"]) & kb_s]
        kb_block = {
            "distinction_note": (
                "Retrievable KB corpus passages/sources are indexed reference texts, "
                "separate from labeled QA training samples."
            ),
            "kb_corpus_passages_count": len(kb_p),
            "kb_corpus_sources_count": len(kb_s),
            "eval_with_evidence_denominator": n_eval_ev,
            "eval_sharing_kb_passage_count": len(eval_in_kb_p),
            "eval_sharing_kb_source_count": len(eval_in_kb_s),
            "shared_kb_passages_count": len(eval_passages_union & kb_p),
            "shared_kb_sources_count": len(eval_families_union & kb_s),
        }

    blocked_dimensions = [
        name for name in ISOLATION_DIMENSIONS if dimensions[name]["blocked"]
    ]
    return {
        "schema": SCHEMA,
        "required_dimensions": list(req),
        "denominators": {
            "train_total": n_train,
            "train_with_evidence": n_train_ev,
            "eval_total": n_eval,
            "eval_with_evidence": n_eval_ev,
        },
        "passed": len(blocked_dimensions) == 0,
        "blocked_dimensions": blocked_dimensions,
        "labeled_training_overlap": dimensions,
        "kb_corpus_overlap": kb_block,
    }


def validate_grouped_holdout_manifest(
    holdout_records: list[dict[str, Any]],
    training_records: list[dict[str, Any]],
    *,
    touched_history_records: list[dict[str, Any]] | None = None,
    grouping_keys: tuple[str, ...] = ("source_family", "template"),
    required_dimensions: tuple[str, ...] = ISOLATION_DIMENSIONS,
    template_similarity_threshold: float = DEFAULT_TEMPLATE_SIMILARITY,
    entity_aliases: tuple[str, ...] | list[str] | None = None,
) -> dict[str, Any]:
    """Validate that a grouped holdout cohort is truly independent.

    Enforces:
    * Non-empty holdout cohort (rejects empty holdouts with ``empty_holdout``).
    * Explicit grouping by ``source_family`` and/or ``template`` with every
      declared grouping field present and non-empty on every holdout sample.
    * Zero intra-holdout duplicates across ``sample_id``, ``normalized_question``,
      and ``template`` (exact or near-duplicate).
    * Zero contamination against ``training_records`` on all ``required_dimensions``.
    * Zero re-use of previously touched samples even if their sample IDs were
      renamed (checked via normalized question text + template + passage overlap).
    """

    if not set(grouping_keys) & {"source_family", "template"}:
        raise ValueError("grouped holdout must declare grouping by source_family or template")

    pat = _compile_alias_pattern(entity_aliases)
    reasons: list[str] = []

    missing_sample_ids: list[int] = []
    missing_grouping: dict[str, list[str]] = {k: [] for k in grouping_keys}
    seen_ids: dict[str, list[int]] = {}
    seen_norm_q: dict[str, list[str]] = {}
    seen_templates: dict[str, list[str]] = {}
    template_entries: list[tuple[str, str]] = []

    if not holdout_records:
        reasons.append("empty_holdout")
    else:
        for idx, raw_rec in enumerate(holdout_records):
            norm = _normalize_record(raw_rec)
            rec_id = norm["id"]
            label_id = rec_id or f"<index:{idx}>"
            if not rec_id:
                missing_sample_ids.append(idx)
            else:
                seen_ids.setdefault(rec_id, []).append(idx)

            nq = normalize_question(norm["question"])
            if nq:
                seen_norm_q.setdefault(nq, []).append(label_id)

            # Determine record template: respect explicit template key if present
            # (rejecting blank/None), otherwise derive structural skeleton from question.
            if "template" in raw_rec:
                raw_tpl = raw_rec.get("template")
                rec_template = (
                    raw_tpl.strip()
                    if isinstance(raw_tpl, str) and raw_tpl.strip()
                    else ""
                )
            else:
                rec_template = extract_template(norm["question"], alias_pattern=pat)

            if rec_template:
                seen_templates.setdefault(rec_template, []).append(label_id)
                template_entries.append((label_id, rec_template))

            # Validate all declared grouping_keys are present and non-empty.
            for gkey in grouping_keys:
                if gkey == "source_family":
                    explicit_sf_blank = "source_family" in raw_rec and (
                        not isinstance(raw_rec.get("source_family"), str)
                        or not raw_rec["source_family"].strip()
                    )
                    if explicit_sf_blank or not norm["source_families"]:
                        missing_grouping["source_family"].append(label_id)
                elif gkey == "template":
                    if not rec_template:
                        missing_grouping["template"].append(label_id)
                else:
                    val = raw_rec.get(gkey)
                    has_val = (isinstance(val, str) and bool(val.strip())) or (
                        isinstance(val, (list, tuple))
                        and any(isinstance(x, str) and x.strip() for x in val)
                    )
                    if not has_val:
                        missing_grouping.setdefault(gkey, []).append(label_id)

    dup_ids = [
        {"sample_id": sid, "indices": idxs}
        for sid, idxs in seen_ids.items()
        if len(idxs) > 1
    ]
    dup_questions = [
        {"normalized_question": nq, "sample_ids": ids}
        for nq, ids in seen_norm_q.items()
        if len(ids) > 1
    ]
    dup_templates: list[dict[str, Any]] = [
        {"template": tpl, "sample_ids": ids, "match_type": "exact", "similarity": 1.0}
        for tpl, ids in seen_templates.items()
        if len(ids) > 1
    ]
    # Also detect near-duplicate templates within the holdout itself.
    for i in range(len(template_entries)):
        id_a, tpl_a = template_entries[i]
        if len(tpl_a) < 4:
            continue
        for j in range(i + 1, len(template_entries)):
            id_b, tpl_b = template_entries[j]
            if tpl_a == tpl_b or len(tpl_b) < 4:
                continue
            sim = template_similarity(tpl_a, tpl_b)
            if sim >= template_similarity_threshold:
                dup_templates.append(
                    {
                        "sample_ids": [id_a, id_b],
                        "templates": [tpl_a, tpl_b],
                        "match_type": "near_duplicate",
                        "similarity": round(sim, 4),
                    }
                )

    if missing_sample_ids:
        reasons.append("missing_sample_id")
    for gkey in grouping_keys:
        if missing_grouping.get(gkey):
            reasons.append(f"missing_grouping_field:{gkey}")
    if dup_ids:
        reasons.append("duplicate_holdout:sample_id")
    if dup_questions:
        reasons.append("duplicate_holdout:normalized_question")
    if dup_templates:
        reasons.append("duplicate_holdout:template")

    train_audit = audit_overlap(
        training_records,
        holdout_records,
        required_dimensions=required_dimensions,
        template_similarity_threshold=template_similarity_threshold,
        entity_aliases=entity_aliases,
    )
    history_audit = None
    renamed_touched_detected = False
    if touched_history_records:
        history_audit = audit_overlap(
            touched_history_records,
            holdout_records,
            required_dimensions=("sample_id", "normalized_question", "template"),
            template_similarity_threshold=template_similarity_threshold,
            entity_aliases=entity_aliases,
        )
        q_ov = history_audit["labeled_training_overlap"]["normalized_question"]["overlap_count"]
        id_ov = history_audit["labeled_training_overlap"]["sample_id"]["overlap_count"]
        renamed_touched_detected = q_ov > id_ov

    for dim in train_audit["blocked_dimensions"]:
        if dim not in reasons:
            reasons.append(dim)
    if history_audit and not history_audit["passed"]:
        for dim in history_audit["blocked_dimensions"]:
            tag = f"touched_history:{dim}"
            if tag not in reasons:
                reasons.append(tag)
    if renamed_touched_detected:
        reasons.append("renamed_previously_touched_sample")

    return {
        "schema": SCHEMA,
        "role": "grouped_holdout",
        "grouping_keys": list(grouping_keys),
        "valid_holdout": len(reasons) == 0,
        "blocked_reasons": reasons,
        "renamed_touched_detected": renamed_touched_detected,
        "holdout_integrity": {
            "count": len(holdout_records),
            "empty": len(holdout_records) == 0,
            "missing_sample_ids": missing_sample_ids,
            "missing_grouping_fields": missing_grouping,
            "duplicates": {
                "sample_id": dup_ids,
                "normalized_question": dup_questions,
                "template": dup_templates,
            },
        },
        "training_overlap_audit": train_audit,
        "touched_history_audit": history_audit,
    }


# ---------------------------------------------------------------------------
# Repo-specific deterministic dataset extractors (offline, no torch required)
# ---------------------------------------------------------------------------


def _load_tuple_cases(path: Path) -> list[dict[str, Any]]:
    rows = json.loads(path.read_text("utf-8"))
    out = []
    for code, question, *groups in rows:
        passages = (
            []
            if str(code).startswith("B")
            else [canonical_passage(k) for g in groups for k in str(g).split()]
        )
        out.append(
            {
                "id": str(code),
                "question": str(question),
                "is_boundary": str(code).startswith("B"),
                "evidence_passages": passages,
                "source_families": list(dict.fromkeys(source_family_of(p) for p in passages)),
            }
        )
    return out


def _load_passage_heldout(path: Path) -> list[dict[str, Any]]:
    rows = json.loads(path.read_text("utf-8"))
    out = []
    for code, question, _nodes, sources in rows:
        passages = [canonical_passage(k) for k in str(sources).split()]
        out.append(
            {
                "id": str(code),
                "question": str(question),
                "evidence_passages": list(dict.fromkeys(passages)),
                "source_families": list(dict.fromkeys(source_family_of(p) for p in passages)),
            }
        )
    return out


def _load_dict_cases(
    path: Path, *, id_key: str = "case", passage_key: str = "expected", nested_key: str | None = None
) -> list[dict[str, Any]]:
    data = json.loads(path.read_text("utf-8"))
    rows = data[nested_key] if nested_key else data
    out = []
    for item in rows:
        passages = [canonical_passage(p) for p in (item.get(passage_key) or [])]
        out.append(
            {
                "id": str(item[id_key]),
                "question": str(item["question"]),
                "evidence_passages": list(dict.fromkeys(passages)),
                "source_families": list(dict.fromkeys(source_family_of(p) for p in passages)),
            }
        )
    return out


def _load_hpo_hard(path: Path) -> list[dict[str, Any]]:
    rows = json.loads(path.read_text("utf-8"))
    out = []
    for item in rows:
        passages = [f"hpo_{k.split(':')[1]}:1" for k in item.get("path") or []]
        out.append(
            {
                "id": str(item["case"]),
                "question": str(item["question"]),
                "evidence_passages": passages,
                "source_families": list(dict.fromkeys(source_family_of(p) for p in passages)),
            }
        )
    return out


def _load_kb_corpus(root: Path, names: tuple[str, ...]) -> tuple[set[str], set[str], dict[str, str]]:
    passages: set[str] = set()
    sources: set[str] = set()
    digests: dict[str, str] = {}
    for name in names:
        path = root / "data" / f"{name}.json"
        digests[f"data/{name}.json"] = sha256_file(path, normalize_lf=True)
        articles = json.loads(path.read_text("utf-8"))
        for article in articles:
            src = article["source"]
            sources.add(src)
            for idx in range(1, len(article.get("passages") or []) + 1):
                passages.add(f"{src}:{idx}")
    return passages, sources, digests


def extract_lora_datasets(root: Path) -> dict[str, Any]:
    """Reconstruct training/train_qa.py train (159) and test (12) without importing torch."""

    train_qa_path = root / "training" / "train_qa.py"
    source_text = train_qa_path.read_text("utf-8")
    tree = ast.parse(source_text)
    prompts: dict[str, list[str]] | None = None
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "PROMPTS":
                    prompts = ast.literal_eval(node.value)
    if not isinstance(prompts, dict):
        raise ValueError("could not extract PROMPTS from training/train_qa.py")

    # Extract test rows directly from the `test = [...]` assignment inside examples().
    test_specs: list[tuple[str, list[str], list[str], str]] = []
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "examples":
            for stmt in node.body:
                if isinstance(stmt, ast.Assign):
                    for target in stmt.targets:
                        if isinstance(target, ast.Name) and target.id == "test":
                            assert isinstance(stmt.value, ast.List)
                            for call in stmt.value.elts:
                                assert isinstance(call, ast.Call)
                                args = [ast.literal_eval(a) for a in call.args]
                                q_text = args[0]
                                cand_ids = args[1]
                                gold_ids = args[2]
                                status = args[3] if len(args) > 3 else "answered"
                                test_specs.append((q_text, cand_ids, gold_ids, status))

    rng = random.Random(42)
    train_records: list[dict[str, Any]] = []
    idx = 0
    for key, questions in prompts.items():
        others = [k for k in prompts if k != key]
        for j, q in enumerate(questions):
            for n in (0, 1, 2):
                candidates = [key, *rng.sample(others, n)]
                rng.shuffle(candidates)
                idx += 1
                train_records.append(
                    {
                        "id": f"LORA-TR-{idx:03d}",
                        "question": q,
                        "status": "answered",
                        "evidence_passages": [key],
                        "candidate_passages": candidates,
                        "source_families": [source_family_of(key)],
                    }
                )
            idx += 1
            neg_cands = rng.sample(others, 2)
            train_records.append(
                {
                    "id": f"LORA-TR-{idx:03d}",
                    "question": q,
                    "status": "insufficient",
                    "evidence_passages": [],
                    "candidate_passages": neg_cands,
                    "source_families": [],
                }
            )
            other = others[j]
            candidates = [key, other, rng.choice([o for o in others if o != other])]
            rng.shuffle(candidates)
            idx += 1
            train_records.append(
                {
                    "id": f"LORA-TR-{idx:03d}",
                    "question": q + "？另外，" + prompts[other][0] + "？",
                    "status": "answered",
                    "evidence_passages": [key, other],
                    "candidate_passages": candidates,
                    "source_families": list(
                        dict.fromkeys([source_family_of(key), source_family_of(other)])
                    ),
                }
            )
    boundary_prompts = {
        "clarify": ["它指什么", "这个词是哪种检查"],
        "urgent": ["我现在喘不过气怎么办", "突然胸痛不缓解怎么办"],
        "clinical": ["我应该吃几片药", "我的报告严重吗"],
        "insufficient": ["记录仪价格是多少", "防水深度有几米"],
    }
    for status, questions in boundary_prompts.items():
        for q in questions:
            for _ in range(3):
                cands = rng.sample(list(prompts), 2)
                idx += 1
                train_records.append(
                    {
                        "id": f"LORA-TR-{idx:03d}",
                        "question": q,
                        "status": status,
                        "evidence_passages": [],
                        "candidate_passages": cands,
                        "source_families": [],
                    }
                )

    test_target_records = []
    test_candidate_records = []
    for i, (q_text, cand_ids, gold_ids, status) in enumerate(test_specs, 1):
        tid = f"LORA-TE-{i:02d}"
        test_target_records.append(
            {
                "id": tid,
                "question": q_text,
                "status": status,
                "evidence_passages": [canonical_passage(k) for k in gold_ids],
                "source_families": list(dict.fromkeys(source_family_of(k) for k in gold_ids)),
            }
        )
        test_candidate_records.append(
            {
                "id": tid,
                "question": q_text,
                "status": status,
                "evidence_passages": [canonical_passage(k) for k in cand_ids],
                "source_families": list(dict.fromkeys(source_family_of(k) for k in cand_ids)),
            }
        )

    # Check summary drift between current data/knowledge.json and committed evaluation.json
    knowledge = json.loads((root / "data" / "knowledge.json").read_text("utf-8"))
    current_summaries = {
        f"{a['source']}:{i}": p["summary"]
        for a in knowledge
        for i, p in enumerate(a["passages"], 1)
    }
    eval_path = root / "artifacts" / "qa-lora" / "evaluation.json"
    eval_json = json.loads(eval_path.read_text("utf-8"))
    summary_drifts = []
    for i, ((_, cand_ids, _, _), item) in enumerate(
        zip(test_specs, eval_json.get("adapter") or []), 1
    ):
        for pid, logged_summary in zip(cand_ids, item.get("evidence") or []):
            cur = current_summaries.get(pid)
            if cur != logged_summary:
                summary_drifts.append(
                    {
                        "test_index": i,
                        "passage_id": pid,
                        "evaluation_json_summary_sha256": sha256_bytes(
                            logged_summary.encode("utf-8")
                        )[:16],
                        "current_knowledge_summary_sha256": sha256_bytes(
                            (cur or "").encode("utf-8")
                        )[:16],
                    }
                )

    return {
        "train_records": train_records,
        "test_target_records": test_target_records,
        "test_candidate_records": test_candidate_records,
        "evaluation_summary": {
            "training_examples": eval_json.get("training_examples"),
            "held_out": eval_json.get("held_out"),
            "base_correct": eval_json.get("base_correct"),
            "adapter_correct": eval_json.get("adapter_correct"),
        },
        "summary_drifts": summary_drifts,
    }


def _compact_overlap(audit: dict[str, Any]) -> dict[str, Any]:
    """Summarize an overlap audit concisely while retaining denominators & key counts."""

    dims = {}
    for name in ISOLATION_DIMENSIONS:
        d = audit["labeled_training_overlap"][name]
        entry = {
            "eval_denominator": d["eval_denominator"],
            "eval_total_denominator": d["eval_total_denominator"],
            "train_denominator": d["train_denominator"],
            "overlap_count": d["overlap_count"],
            "overlap_rate": d["overlap_rate"],
            "blocked": d["blocked"],
        }
        if name == "template":
            entry["exact_count"] = d["exact_count"]
            entry["near_duplicate_count"] = d["near_duplicate_count"]
            entry["similarity_threshold"] = d["similarity_threshold"]
            entry["sample_matches"] = d["matches"][:10]
        elif name in ("evidence_passages", "source_family"):
            key = (
                "shared_unique_passages_count"
                if name == "evidence_passages"
                else "shared_unique_source_families_count"
            )
            entry[key] = d[key]
        dims[name] = entry
    return {
        "passed_all_5_dimensions": audit["passed"],
        "blocked_dimensions": audit["blocked_dimensions"],
        "denominators": audit["denominators"],
        "labeled_training_overlap": dims,
        "kb_corpus_overlap": audit["kb_corpus_overlap"],
    }


def build_repo_audit(root: Path | str = Path(".")) -> dict[str, Any]:
    """Run deterministic 4-task audit over verifiable repository files."""

    root = Path(root).resolve()
    aliases = load_corpus_entity_aliases(root)

    # Shared 30-source / 51-passage KB corpus used by router & passage trainers
    kb30_passages, kb30_sources, kb30_digests = _load_kb_corpus(
        root, ("knowledge", "wiki-extra", "ecg-atlas")
    )
    kb5_passages, kb5_sources, kb5_digests = _load_kb_corpus(root, ("knowledge",))

    # --- Task 1: Router ---
    atlas_cases = _load_tuple_cases(root / "benchmarks" / "atlas-cases.json")
    atlas_holdout = _load_tuple_cases(root / "benchmarks" / "atlas-holdout.json")
    arch_probes = _load_tuple_cases(root / "benchmarks" / "architecture-probes.json")
    cardio_heldout = _load_tuple_cases(root / "benchmarks" / "cardio-heldout.json")

    router_train = [
        r for r in (atlas_cases + atlas_holdout + arch_probes) if not r["is_boundary"]
    ]
    route_model_path = root / "data" / "route-model.json"
    route_model = json.loads(route_model_path.read_text("utf-8"))
    router_eval_sets = {
        "benchmarks/atlas-cases.json": atlas_cases,
        "benchmarks/atlas-holdout.json": atlas_holdout,
        "benchmarks/architecture-probes.json": arch_probes,
        "benchmarks/cardio-heldout.json": cardio_heldout,
    }
    router_intersections = {
        name: _compact_overlap(
            audit_overlap(
                router_train,
                records,
                kb_corpus_passages=kb30_passages,
                kb_corpus_sources=kb30_sources,
                entity_aliases=aliases,
            )
        )
        for name, records in router_eval_sets.items()
    }
    router_task = {
        "task": "router",
        "trainer_script": "benchmarks/train_router.py",
        "model_artifact": "data/route-model.json",
        "verification_status": "verified_inputs_observations_unverified",
        "kb_retrievable_corpus": {
            "files": sorted(kb30_digests),
            "sources_count": len(kb30_sources),
            "passages_count": len(kb30_passages),
            "file_sha256": kb30_digests,
        },
        "labeled_training_set": {
            "source_expression": "train_router.development() = non-B(atlas-cases + atlas-holdout + architecture-probes)",
            "question_count": len(router_train),
            "model_reported_questions": route_model["training"]["questions"],
            "model_reported_samples": route_model["training"]["samples"],
            "composition": {
                "benchmarks/atlas-cases.json": sum(1 for r in atlas_cases if not r["is_boundary"]),
                "benchmarks/atlas-holdout.json": sum(1 for r in atlas_holdout if not r["is_boundary"]),
                "benchmarks/architecture-probes.json": sum(1 for r in arch_probes if not r["is_boundary"]),
            },
            "unique_labeled_passages": len({p for r in router_train for p in r["evidence_passages"]}),
            "unique_labeled_sources": len({s for r in router_train for s in r["source_families"]}),
            "record_digests": {
                "data/route-model.json": sha256_file(route_model_path, normalize_lf=True),
                "benchmarks/atlas-cases.json": sha256_file(root / "benchmarks/atlas-cases.json", normalize_lf=True),
                "benchmarks/atlas-holdout.json": sha256_file(root / "benchmarks/atlas-holdout.json", normalize_lf=True),
                "benchmarks/architecture-probes.json": sha256_file(root / "benchmarks/architecture-probes.json", normalize_lf=True),
                "benchmarks/cardio-heldout.json": sha256_file(root / "benchmarks/cardio-heldout.json", normalize_lf=True),
            },
        },
        "unverified_artifacts": [
            {
                "artifact": "route-model.observations.json",
                "status": "unverified",
                "reason": "raw_per_arm_observations_not_committed_only_outcomes_digest_present",
                "recorded_digest": route_model["training"].get("outcomes_digest"),
            }
        ],
        "downstream_consumers": [
            "app/router.py",
            "app/decision.py",
            "benchmarks/cardio.py",
            "benchmarks/atlas.py",
            "benchmarks/architecture.py",
        ],
        "train_test_intersections": router_intersections,
        "legacy_score_applicability": {
            "atlas_cases_and_holdout_and_probes": (
                "development_regression only: 100% of answerable items (40+24+16=80) "
                "were merged into train_router.development(). Despite its filename, "
                "atlas-holdout.json is NOT a router holdout."
            ),
            "cardio_heldout_first_test": (
                "Source-disjoint (0/32 passage & source overlap), but has 1 exact "
                "template match (D49==D31) and 6 near-duplicate templates against "
                "train_router.development(). Historical first-test (30/32) is narrow "
                "in-template source-disjoint evidence; post-fix 32/32 is development_regression."
            ),
        },
    }

    # --- Task 2: Passage Scoring ---
    passage_train = [r for r in router_train if r["id"].startswith(("H", "L"))]
    sag2_model_path = root / "data" / "sag2-scorer.json"
    sag2_model = json.loads(sag2_model_path.read_text("utf-8"))

    passage_eval_sets = {
        "benchmarks/passage-heldout.json": _load_passage_heldout(root / "benchmarks/passage-heldout.json"),
        "benchmarks/bridge-hard.json": _load_dict_cases(root / "benchmarks/bridge-hard.json"),
        "benchmarks/mixed-zh.json": _load_dict_cases(root / "benchmarks/mixed-zh.json"),
        "benchmarks/textbook-hard.json": _load_dict_cases(root / "benchmarks/textbook-hard.json"),
        "benchmarks/hpo-hard.json": _load_hpo_hard(root / "benchmarks/hpo-hard.json"),
        "benchmarks/independent-20261216.json": _load_dict_cases(
            root / "benchmarks/independent-20261216.json", id_key="id", nested_key="questions"
        ),
        "benchmarks/independent-v2-20261216.json": _load_dict_cases(
            root / "benchmarks/independent-v2-20261216.json", id_key="id", nested_key="questions"
        ),
    }
    passage_intersections = {
        name: _compact_overlap(
            audit_overlap(
                passage_train,
                records,
                kb_corpus_passages=kb30_passages,
                kb_corpus_sources=kb30_sources,
                entity_aliases=aliases,
            )
        )
        for name, records in passage_eval_sets.items()
    }
    passage_task = {
        "task": "passage_scoring",
        "trainer_script": "benchmarks/train_passage.py",
        "model_artifact": "data/sag2-scorer.json",
        "verification_status": "verified_offline_reproducible",
        "kb_retrievable_corpus": {
            "files": sorted(kb30_digests),
            "sources_count": len(kb30_sources),
            "passages_count": len(kb30_passages),
            "note": (
                "train_passage.fit() pairs every one of the 38 labeled training questions "
                "against ALL 51 passages in training_corpus() (38 x 51 = 1,938 pairs, 90 positive)."
            ),
            "file_sha256": kb30_digests,
        },
        "labeled_training_set": {
            "source_expression": "train_passage.examples() = H*/L* subset of train_router.development()",
            "question_count": len(passage_train),
            "model_reported_questions": sag2_model["training"]["questions"],
            "model_reported_pairs": sag2_model["training"]["pairs"],
            "model_reported_positive": sag2_model["training"]["positive"],
            "unique_labeled_passages": len({p for r in passage_train for p in r["evidence_passages"]}),
            "unique_labeled_sources": len({s for r in passage_train for s in r["source_families"]}),
            "record_digests": {
                "data/sag2-scorer.json": sha256_file(sag2_model_path, normalize_lf=True),
                **{
                    name: sha256_file(root / name, normalize_lf=True)
                    for name in passage_eval_sets
                },
            },
        },
        "unverified_artifacts": [],
        "downstream_consumers": [
            "app/passage_model.py",
            "app/sag2.py",
            "benchmarks/passage_eval.py",
            "benchmarks/hpo_eval.py",
            "benchmarks/mixed_eval.py",
            "benchmarks/bridge_eval.py",
            "benchmarks/textbook_eval.py",
            "benchmarks/export_langfuse.py",
        ],
        "train_test_intersections": passage_intersections,
        "legacy_score_applicability": {
            "passage_heldout": (
                "development_regression only: 29/36 cases share >=1 labeled training "
                "evidence passage and 36/36 (100%) share >=1 labeled training source "
                "family (plus 1 near-duplicate template P25~L06). Also tied with same-stage "
                "rule_rerank (34/36 vs 34/36 at budget 8)."
            ),
            "bridge_hard_mixed_zh_textbook_hard": (
                "Partial passage/source overlap with train_passage (bridge-hard: 15/48 "
                "passages, 16/48 sources; mixed-zh: 12/48 passages, 14/48 sources; "
                "textbook-hard: 1/15) and post-fix engineering reruns; classify as "
                "development_regression."
            ),
            "hpo_hard": (
                "0/60 overlap across all 5 dimensions against train_passage and 30-source "
                "KB; however, historical report benchmarks/results/hpo/report.md includes "
                "post-fix engineering reruns, so future changes must treat hpo-hard as "
                "development_regression rather than fresh blind holdout."
            ),
        },
    }

    # --- Task 3: JEV Calibration ---
    legacy_jev_summary_path = root / "benchmarks/results/jev-calibration-20261218/summary.json"
    legacy_jev_report_path = root / "benchmarks/results/jev-calibration-20261218/report.md"
    legacy_e2_audit_path = root / "benchmarks/results/e2-r2-20261218/audit.json"
    legacy_jev_summary = json.loads(legacy_jev_summary_path.read_text("utf-8"))

    private_paths = [
        ("runtime/e2-r2-1218/rescue.jsonl", "74 A-failed E2.1-R2 rescue rows"),
        ("runtime/e2-blind-1217/sealed/gold.jsonl.enc", "96 sealed E2 gold labels"),
        ("runtime/e2-blind-1217/private/gold.key", "local Fernet decryption key"),
        ("runtime/e2-blind-1217/sealed/questions.jsonl.enc", "96 sealed E2 public questions"),
    ]
    jev_unverified = []
    for rel, desc in private_paths:
        exists = (root / rel).is_file()
        if not exists:
            jev_unverified.append(
                {
                    "artifact": rel,
                    "description": desc,
                    "status": "unverified",
                    "reason": "missing_private_raw_artifacts_in_public_repo",
                }
            )

    jev_task = {
        "task": "jev_calibration",
        "trainer_script": "benchmarks/jev_calibration_e2.py",
        "calibration_engine": "benchmarks/jev_calibration.py",
        "verification_status": (
            "unverified_missing_raw_artifacts" if jev_unverified else "local_private_artifacts_present"
        ),
        "kb_retrievable_corpus": {
            "status": "unverified",
            "note": "E2.1-R2 used local runtime/e2-prep-1217/teaching.sqlite3 (not committed in public repo).",
        },
        "labeled_training_set": {
            "source_expression": "E2.1-R2 74 A-failed error-only subset (post-hoc threshold selection)",
            "reported_subset_records": legacy_jev_summary["cohort"]["records"],
            "reported_full_cohort_records": 96,
            "excluded_a_passed_records": 22,
            "is_error_subset": True,
            "full_dataset_net_gain_allowed": False,
            "record_digests": {
                "benchmarks/results/jev-calibration-20261218/summary.json": sha256_file(
                    legacy_jev_summary_path, normalize_lf=True
                ),
                "benchmarks/results/jev-calibration-20261218/report.md": sha256_file(
                    legacy_jev_report_path, normalize_lf=True
                ),
                "benchmarks/results/e2-r2-20261218/audit.json": sha256_file(
                    legacy_e2_audit_path, normalize_lf=True
                ),
                "benchmarks/jev_calibration_e2.py": sha256_file(
                    root / "benchmarks/jev_calibration_e2.py", normalize_lf=True
                ),
            },
        },
        "gold_leakage_audit_v1": {
            "legacy_script_schema": legacy_jev_summary.get("schema"),
            "fixed_script_schema": "jev-calibration-e2/v2",
            "leaked_fields_in_v1": [
                "gold_unit['text'] used for has_reference, reference_cue, and unit query (L130, L140, L142)",
                "bool(gold_unit.get('direct_options')) used for direct_evidence (L141)",
                "len(gold_units) coupled into input construction (L120, L129)",
                "gold_case.get('group') attached during input construction (L185)",
            ],
            "remediation": (
                "Removed all gold reads from planning input construction in "
                "benchmarks/jev_calibration_e2.py (v2). Records missing non-gold "
                "runtime unit texts or runtime evidence are recorded as not_replayable. "
                "Execution and scoring are isolated; error-only subset extrapolation is blocked."
            ),
        },
        "unverified_artifacts": jev_unverified,
        "downstream_consumers": [
            "benchmarks/jev_calibration.py",
            "benchmarks/jev_calibration_e2.py",
        ],
        "train_test_intersections": {
            "e2_96_vs_public_benchmarks": {
                "status": "unverified",
                "reason": "sealed_e2_questions_and_gold_absent_from_public_repo",
                "reported_calibration_cohort": "74/96 A-failed items reused post-hoc as both tuning and evaluation set (100% in-sample, 0 holdout).",
            }
        },
        "legacy_score_applicability": {
            "jev_calibration_20261218": (
                "INVALID as holdout or full-dataset net gain: (1) v1 converter leaked "
                "gold_unit['text'] and gold_unit['direct_options'] into replay inputs; "
                "(2) 74 items are an A-failed error-only subset excluding 22 A-passed items; "
                "(3) thresholds were selected post-hoc on the same 74 items; "
                "(4) raw runtime artefacts are absent in public repo (未核验). "
                "Historical files remain read-only; runtime default stays baseline-0.80."
            )
        },
    }

    # --- Task 4: LoRA QA ---
    lora_data = extract_lora_datasets(root)
    lora_target_overlap = _compact_overlap(
        audit_overlap(
            lora_data["train_records"],
            lora_data["test_target_records"],
            kb_corpus_passages=kb5_passages,
            kb_corpus_sources=kb5_sources,
            entity_aliases=aliases,
        )
    )
    lora_cand_overlap = _compact_overlap(
        audit_overlap(
            lora_data["train_records"],
            lora_data["test_candidate_records"],
            kb_corpus_passages=kb5_passages,
            kb_corpus_sources=kb5_sources,
            entity_aliases=aliases,
        )
    )
    lora_task = {
        "task": "lora_qa",
        "trainer_script": "training/train_qa.py",
        "model_artifact": "artifacts/qa-lora/adapter_model.safetensors",
        "verification_status": "verified_dataset_overlap_live_inference_unverified",
        "kb_retrievable_corpus": {
            "files": sorted(kb5_digests),
            "sources_count": len(kb5_sources),
            "passages_count": len(kb5_passages),
            "file_sha256": kb5_digests,
        },
        "labeled_training_set": {
            "source_expression": "training/train_qa.py:examples() (seed=42, deterministic)",
            "sample_count": len(lora_data["train_records"]),
            "unique_labeled_passages": len(
                {p for r in lora_data["train_records"] for p in r["evidence_passages"]}
            ),
            "unique_labeled_sources": len(
                {s for r in lora_data["train_records"] for s in r["source_families"]}
            ),
            "record_digests": {
                "training/train_qa.py": sha256_file(root / "training/train_qa.py", normalize_lf=True),
                "data/knowledge.json": sha256_file(root / "data/knowledge.json", normalize_lf=True),
                "artifacts/qa-lora/evaluation.json": sha256_file(
                    root / "artifacts/qa-lora/evaluation.json", normalize_lf=True
                ),
                "artifacts/qa-lora/adapter_config.json": sha256_file(
                    root / "artifacts/qa-lora/adapter_config.json", normalize_lf=True
                ),
                "artifacts/qa-lora/adapter_model.safetensors": sha256_file(
                    root / "artifacts/qa-lora/adapter_model.safetensors", normalize_lf=False
                ),
            },
        },
        "corpus_drift_detected": lora_data["summary_drifts"],
        "unverified_artifacts": [
            {
                "artifact": "Qwen/Qwen2.5-0.5B-Instruct (rev 7ae557604adf67be50417f59c2c2f167def9a775)",
                "status": "unverified",
                "reason": "external_base_model_weights_not_in_public_repo_live_inference_not_rerun",
            }
        ],
        "downstream_consumers": [
            "app/lora.py",
            "app/qa.py",
            "training/train_qa.py",
        ],
        "train_test_intersections": {
            "artifacts/qa-lora/evaluation.json (target gold evidence)": lora_target_overlap,
            "artifacts/qa-lora/evaluation.json (all candidate evidence)": lora_cand_overlap,
        },
        "legacy_score_applicability": {
            "qa_lora_12_test": (
                "development_regression (in-corpus format regression) only: 7/7 (100%) "
                "answerable test targets and 12/12 (100%) candidate evidence pools come "
                "from the exact same 9 passages and 5 source families trained in the 159 "
                "LoRA SFT samples. Furthermore, data/knowledge.json xmu:1 summary drifted "
                "after artifacts/qa-lora/evaluation.json was captured, and base weights are "
                "absent from the public repo (live replay unverified)."
            )
        },
    }

    return {
        "schema": SCHEMA,
        "script_version": SCRIPT_VERSION,
        "as_of": AS_OF,
        "script_sha256": sha256_file(Path(__file__), normalize_lf=True),
        "isolation_dimensions": list(ISOLATION_DIMENSIONS),
        "template_similarity_threshold": DEFAULT_TEMPLATE_SIMILARITY,
        "reproducible_commands": list(REPRODUCIBLE_COMMANDS),
        "historical_results_policy": "read_only_never_modified",
        "tasks": {
            "router": router_task,
            "passage_scoring": passage_task,
            "jev_calibration": jev_task,
            "lora_qa": lora_task,
        },
    }


def build_manifests(root: Path | str = Path("."), audit: dict[str, Any] | None = None) -> dict[str, Any]:
    """Build versioned development_regression and grouped_holdout manifests."""

    root = Path(root).resolve()
    audit = audit or build_repo_audit(root)

    def _entry(
        path_rel: str,
        *,
        tasks: list[str],
        sample_count: int,
        touched_reason: str,
        source_families: list[str],
        legacy_scope: str,
    ) -> dict[str, Any]:
        p = root / path_rel
        return {
            "path": path_rel,
            "role": "development_regression",
            "can_claim_independence": False,
            "cannot_rename_for_independence": True,
            "tasks": tasks,
            "sample_count": sample_count,
            "sha256_lf": sha256_file(p, normalize_lf=True) if p.is_file() else None,
            "verification_status": "verified" if p.is_file() else "unverified",
            "source_families_count": len(source_families),
            "source_families": sorted(source_families),
            "touched_reason": touched_reason,
            "legacy_score_scope": legacy_scope,
        }

    atlas_c = _load_tuple_cases(root / "benchmarks/atlas-cases.json")
    atlas_h = _load_tuple_cases(root / "benchmarks/atlas-holdout.json")
    probes = _load_tuple_cases(root / "benchmarks/architecture-probes.json")
    cardio = _load_tuple_cases(root / "benchmarks/cardio-heldout.json")
    passage_h = _load_passage_heldout(root / "benchmarks/passage-heldout.json")
    bridge = _load_dict_cases(root / "benchmarks/bridge-hard.json")
    mixed = _load_dict_cases(root / "benchmarks/mixed-zh.json")
    hpo = _load_hpo_hard(root / "benchmarks/hpo-hard.json")
    textbook = _load_dict_cases(root / "benchmarks/textbook-hard.json")
    ind_v1 = _load_dict_cases(root / "benchmarks/independent-20261216.json", id_key="id", nested_key="questions")
    ind_v2 = _load_dict_cases(root / "benchmarks/independent-v2-20261216.json", id_key="id", nested_key="questions")
    lora = extract_lora_datasets(root)

    def _fams(rows: list[dict[str, Any]]) -> list[str]:
        return sorted({s for r in rows for s in r["source_families"]})

    dev_reg = [
        _entry(
            "benchmarks/atlas-cases.json",
            tasks=["router", "passage_scoring"],
            sample_count=len(atlas_c),
            touched_reason="40/40 answerable items inside train_router.development(); H*/L* inside train_passage.examples()",
            source_families=_fams(atlas_c),
            legacy_scope="in-sample training / regression only",
        ),
        _entry(
            "benchmarks/atlas-holdout.json",
            tasks=["router", "passage_scoring"],
            sample_count=len(atlas_h),
            touched_reason="24/24 answerable items merged into train_router.development() and train_passage.examples(); cannot remain holdout",
            source_families=_fams(atlas_h),
            legacy_scope="in-sample training / regression only (despite filename)",
        ),
        _entry(
            "benchmarks/architecture-probes.json",
            tasks=["router", "passage_scoring"],
            sample_count=len(probes),
            touched_reason="16/16 answerable items merged into train_router.development() and train_passage.examples()",
            source_families=_fams(probes),
            legacy_scope="in-sample training / regression only",
        ),
        _entry(
            "benchmarks/cardio-heldout.json",
            tasks=["router"],
            sample_count=len(cardio),
            touched_reason="post-first-test parser fixes (D42/D46) + 1 exact & 6 near-duplicate templates vs router training",
            source_families=_fams(cardio),
            legacy_scope="historical first-test only for source-disjoint local check; future runs are development_regression",
        ),
        _entry(
            "benchmarks/passage-heldout.json",
            tasks=["passage_scoring"],
            sample_count=len(passage_h),
            touched_reason="29/36 share training passages, 36/36 share training source families, 1 near-duplicate template",
            source_families=_fams(passage_h),
            legacy_scope="in-source / in-passage development regression only",
        ),
        _entry(
            "benchmarks/bridge-hard.json",
            tasks=["passage_scoring"],
            sample_count=len(bridge),
            touched_reason="15/48 share training passages, 16/48 share training source families; post-fix replays",
            source_families=_fams(bridge),
            legacy_scope="cross-source regression; not source-disjoint from train_passage",
        ),
        _entry(
            "benchmarks/mixed-zh.json",
            tasks=["passage_scoring"],
            sample_count=len(mixed),
            touched_reason="12/48 share training passages, 14/48 share training source families",
            source_families=_fams(mixed),
            legacy_scope="mixed Chinese regression; not source-disjoint from train_passage",
        ),
        _entry(
            "benchmarks/textbook-hard.json",
            tasks=["passage_scoring"],
            sample_count=len(textbook),
            touched_reason="1/15 shares training passage & source family; engineering regression",
            source_families=_fams(textbook),
            legacy_scope="textbook regression only",
        ),
        _entry(
            "benchmarks/hpo-hard.json",
            tasks=["passage_scoring"],
            sample_count=len(hpo),
            touched_reason="0/60 overlap with train_passage, but previously inspected for post-fix engineering reruns in results/hpo/report.md",
            source_families=_fams(hpo),
            legacy_scope="source-disjoint historical first-test; future changes must treat as development_regression",
        ),
        _entry(
            "benchmarks/independent-20261216.json",
            tasks=["passage_scoring"],
            sample_count=len(ind_v1),
            touched_reason="12/36 share train_passage passages, 14/36 share source families",
            source_families=_fams(ind_v1),
            legacy_scope="retrieval scheme comparison regression; not source-disjoint from train_passage",
        ),
        _entry(
            "benchmarks/independent-v2-20261216.json",
            tasks=["passage_scoring"],
            sample_count=len(ind_v2),
            touched_reason="5/36 share train_passage passages, 8/36 share source families",
            source_families=_fams(ind_v2),
            legacy_scope="retrieval scheme comparison regression; not source-disjoint from train_passage",
        ),
        _entry(
            "artifacts/qa-lora/evaluation.json",
            tasks=["lora_qa"],
            sample_count=len(lora["test_target_records"]),
            touched_reason="7/7 answerable targets and 12/12 candidate pools use the exact same 9 passages & 5 sources as the 159 LoRA training samples",
            source_families=_fams(lora["test_candidate_records"]),
            legacy_scope="in-corpus citation-format regression only (live inference unverified)",
        ),
        {
            "path": "runtime/e2-r2-1218/rescue.jsonl",
            "role": "development_regression",
            "can_claim_independence": False,
            "cannot_rename_for_independence": True,
            "tasks": ["jev_calibration"],
            "sample_count": 74,
            "sha256_lf": None,
            "verification_status": "unverified",
            "source_families_count": None,
            "source_families": [],
            "touched_reason": (
                "74 A-failed error-only subset used post-hoc for threshold selection; "
                "v1 converter leaked gold_unit fields; private raw files absent in public repo"
            ),
            "legacy_score_scope": "unverified & invalid as holdout or full-dataset net gain",
        },
    ]

    all_touched_sources = sorted(
        {fam for item in dev_reg for fam in (item.get("source_families") or [])}
    )

    grouped_holdout_manifest = {
        "role": "grouped_holdout",
        "status": "pending_new_untouched_collection",
        "grouping_keys": ["source_family", "template"],
        "required_isolation_dimensions": list(ISOLATION_DIMENSIONS),
        "template_similarity_threshold": DEFAULT_TEMPLATE_SIMILARITY,
        "rules": [
            "Never rename or reuse any sample from development_regression manifests.",
            "Group holdout splits strictly by source_family and template BEFORE authoring or freezing.",
            "Verify 0 overlap across all 5 dimensions via benchmarks.eval_integrity.validate_grouped_holdout_manifest before any model inference.",
            "Separate gold-free execution from scoring; keep gold sealed from input builders.",
            "Never report full-dataset net gain from an error-only subset.",
        ],
        "excluded_source_families_count": len(all_touched_sources),
        "excluded_source_families_digest": canonical_digest(all_touched_sources),
        "per_task_holdout_slots": {
            "router": {
                "status": "pending_new_untouched_collection",
                "grouping_keys": ["source_family", "template"],
                "must_exclude_training_sources_count": audit["tasks"]["router"]["kb_retrievable_corpus"]["sources_count"],
                "must_exclude_touched_sets": [
                    "benchmarks/atlas-cases.json",
                    "benchmarks/atlas-holdout.json",
                    "benchmarks/architecture-probes.json",
                    "benchmarks/cardio-heldout.json",
                ],
            },
            "passage_scoring": {
                "status": "pending_new_untouched_collection",
                "grouping_keys": ["source_family", "template"],
                "must_exclude_training_sources_count": audit["tasks"]["passage_scoring"]["kb_retrievable_corpus"]["sources_count"],
                "must_exclude_touched_sets": [
                    "benchmarks/atlas-cases.json",
                    "benchmarks/atlas-holdout.json",
                    "benchmarks/architecture-probes.json",
                    "benchmarks/passage-heldout.json",
                    "benchmarks/bridge-hard.json",
                    "benchmarks/mixed-zh.json",
                    "benchmarks/hpo-hard.json",
                    "benchmarks/textbook-hard.json",
                ],
            },
            "jev_calibration": {
                "status": "pending_new_untouched_collection",
                "grouping_keys": ["source_family", "template"],
                "must_record_non_gold_runtime_fields": [
                    "public_case.question / local[i].text",
                    "local[i].mentions",
                    "arms.A.units[i].planned & antecedent",
                    "arms.A.units[i].candidate / eligible / direct",
                ],
                "must_include_complete_cohort": True,
                "forbid_error_only_subset_extrapolation": True,
            },
            "lora_qa": {
                "status": "pending_new_untouched_collection",
                "grouping_keys": ["source_family", "template"],
                "must_exclude_training_sources": ["xmu", "btch", "nhsa", "medline", "ptbxl"],
                "must_pin_corpus_and_base_model_digests": True,
            },
        },
    }

    return {
        "schema": MANIFEST_SCHEMA,
        "script_version": SCRIPT_VERSION,
        "as_of": AS_OF,
        "development_regression": dev_reg,
        "grouped_holdout": grouped_holdout_manifest,
    }


def render_correction_report(audit: dict[str, Any], manifests: dict[str, Any]) -> str:
    """Render concise Chinese audit & correction report (never overwrites legacy reports)."""

    r = audit["tasks"]["router"]
    p = audit["tasks"]["passage_scoring"]
    j = audit["tasks"]["jev_calibration"]
    l = audit["tasks"]["lora_qa"]

    provenance = audit.get("provenance")
    run_lines = []
    if provenance:
        commit = provenance["commit"]
        run_lines = [
            f"- 执行时间（UTC）及执行人：{provenance['executed_at_utc']}，{provenance['executor']}",
            f"- 代码基线：[{commit[:12]}](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/{commit})，工作树干净：`{provenance['worktree_clean']}`。",
            f"- 环境：Python {provenance['python']} · {provenance['platform']} · 标准库（Unicode {provenance['unicode_database']}）。",
            f"- 执行命令：`{provenance['command']}`",
        ]
        if provenance["source_patch_sha256"]:
            run_lines.append(f"- [实测源码补丁压缩包](source.patch.gz)，解压后 SHA-256：`{provenance['source_patch_sha256']}`")
        if provenance["manifest_link"]:
            run_lines.append(f"- 本次输出的[数据清单及留出预注册]({provenance['manifest_link']})。")
    lines = [
        "# #38 实验可信度审计与纠偏报告（修复后复测）" if provenance else
        "# #38 实验可信度审计与纠偏报告（只读留档，不改历史文件）",
        "",
        f"- 日期：{audit['as_of']}",
        f"- 脚本版本：`{audit['script_version']}`（`benchmarks/eval_integrity.py` SHA-256: `{audit['script_sha256'][:16]}...`）",
        f"- 预注册隔离维度：`{', '.join(audit['isolation_dimensions'])}`（近重复模板阈值 `{audit['template_similarity_threshold']:.2f}`）",
        *run_lines,
        "- 历史文件策略：所有旧 `benchmarks/results/*` 文件保持只读不变，本报告另存独立目录。",
        "",
        "## 1. 四任务训练/测试交集与核验状态总览",
        "",
        "> 严格区分「知识库可检索原文（KB corpus）」与「参与训练/调参的标注样本（labeled training samples）」。缺少原始材料的历史结果明确标为**未核验**。",
        "",
        "### 1.1 路由（`router`：`benchmarks/train_router.py` → `data/route-model.json`）",
        "",
        f"- 核验状态：`{r['verification_status']}`（训练题与语料摘要已核验；`route-model.observations.json` 未入库，仅存 `outcomes_digest`，原始逐臂观测**未核验**）。",
        f"- 训练 KB 语料：{r['kb_retrievable_corpus']['sources_count']} 来源 / {r['kb_retrievable_corpus']['passages_count']} 段落；标注训练样本：{r['labeled_training_set']['question_count']} 题（`atlas-cases` 40 + `atlas-holdout` 24 + `architecture-probes` 16，合计 192 子问-预算样本）。",
        "",
        "| 评测集 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 | 归类 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---|",
    ]
    for name, ov in r["train_test_intersections"].items():
        d = ov["labeled_training_overlap"]
        kb = ov["kb_corpus_overlap"]
        den = ov["denominators"]
        t = d["template"]
        lines.append(
            f"| `{name}` | {den['eval_total']}({den['eval_with_evidence']}) "
            f"| {d['sample_id']['overlap_count']}/{den['eval_total']} "
            f"| {d['normalized_question']['overlap_count']}/{den['eval_total']} "
            f"| {t['overlap_count']}/{den['eval_total']} ({t['exact_count']}+{t['near_duplicate_count']}) "
            f"| {d['evidence_passages']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {d['source_family']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {kb['eval_sharing_kb_passage_count']}/{kb['eval_sharing_kb_source_count']} "
            f"| development_regression |"
        )

    lines += [
        "",
        "### 1.2 段落评分（`passage_scoring`：`benchmarks/train_passage.py` → `data/sag2-scorer.json`）",
        "",
        f"- 核验状态：`{p['verification_status']}`（38 道训练题 × 51 段训练语料 = 1,938 对 / 90 正例，离线可完全复现）。",
        "- 注意：`train_passage.fit()` 将 38 道训练题与训练语料全部 51 段配对，因此 30 来源 51 段均参与了训练特征与负例构造。",
        "",
        "| 评测集 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 | 归类 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---|",
    ]
    for name, ov in p["train_test_intersections"].items():
        d = ov["labeled_training_overlap"]
        kb = ov["kb_corpus_overlap"]
        den = ov["denominators"]
        t = d["template"]
        lines.append(
            f"| `{name}` | {den['eval_total']}({den['eval_with_evidence']}) "
            f"| {d['sample_id']['overlap_count']}/{den['eval_total']} "
            f"| {d['normalized_question']['overlap_count']}/{den['eval_total']} "
            f"| {t['overlap_count']}/{den['eval_total']} ({t['exact_count']}+{t['near_duplicate_count']}) "
            f"| {d['evidence_passages']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {d['source_family']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {kb['eval_sharing_kb_passage_count']}/{kb['eval_sharing_kb_source_count']} "
            f"| development_regression |"
        )

    lines += [
        "",
        "### 1.3 JEV 校准（`jev_calibration`：`benchmarks/jev_calibration_e2.py`）",
        "",
        f"- 核验状态：**未核验**（`{j['verification_status']}`）。公开仓库不含 `runtime/e2-r2-1218/rescue.jsonl`、`runtime/e2-blind-1217/sealed/gold.jsonl.enc`、`private/gold.key` 及 `questions.jsonl.enc`，历史 E2 原始记录与跨库交集无法在公开仓库复核。",
        "- 已核实的旧版代码缺陷（`jev-calibration-e2/v1`，提交 `b0be9c8` L129-145）：",
        "  1. 用 `gold_unit['text']` 构造 `has_reference`、`reference_cue` 与 `query`；",
        "  2. 用 `bool(gold_unit.get('direct_options'))` 构造 `direct_evidence`；",
        "  3. 用 `len(gold_units)` 耦合输入切分与构造。",
        "- 抽样与外推缺陷：74 题是 96 题中本地 A 失败的**错题子集**（排除 22 道 A 通过题），并在同一 74 题上事后挑选阈值，**不得以错题子集估计全量净收益**。",
        "- 已完成的代码修复（`jev-calibration-e2/v2`）：移除所有 `gold_unit` 输入读取；规划输入仅由非金标运行字段构造；缺失运行分句文本或运行证据的记录显式标为 `not_replayable`；执行阶段与评分阶段隔离（支持独立子进程评分）；强制拦截错题子集全量净收益外推。",
        "",
        "### 1.4 LoRA 问答（`lora_qa`：`training/train_qa.py` → `artifacts/qa-lora/`）",
        "",
        f"- 核验状态：`{l['verification_status']}`（159 条训练样本与 12 条测试样本可离线精确重建并审计交集；外部基座模型 `Qwen/Qwen2.5-0.5B-Instruct` 权重不在公开仓库，在线推理复现**未核验**）。",
        f"- 语料漂移发现：`data/knowledge.json` 的 `xmu:1` 摘要与 `artifacts/qa-lora/evaluation.json` 记录不一致（共检出 {len(l['corpus_drift_detected'])} 处摘要漂移），说明历史 `evaluation.json` 对应更早版本摘要。",
        "",
        "| 口径 | 样本数(含证据) | ID重叠 | 规范题面重叠 | 模板重叠(精确+近重复) | 训练证据段重叠 | 训练来源族重叠 | KB段/来源重叠 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for name, ov in l["train_test_intersections"].items():
        d = ov["labeled_training_overlap"]
        kb = ov["kb_corpus_overlap"]
        den = ov["denominators"]
        t = d["template"]
        lines.append(
            f"| `{name}` | {den['eval_total']}({den['eval_with_evidence']}) "
            f"| {d['sample_id']['overlap_count']}/{den['eval_total']} "
            f"| {d['normalized_question']['overlap_count']}/{den['eval_total']} "
            f"| {t['overlap_count']}/{den['eval_total']} ({t['exact_count']}+{t['near_duplicate_count']}) "
            f"| {d['evidence_passages']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {d['source_family']['overlap_count']}/{den['eval_with_evidence']} "
            f"| {kb['eval_sharing_kb_passage_count']}/{kb['eval_sharing_kb_source_count']} |"
        )

    lines += [
        "",
        "## 2. 历史分数适用范围纠偏表",
        "",
        "| 历史结果 | 原称谓 | 纠偏后定位 | 可报告适用范围与禁止结论 |",
        "|---|---|---|---|",
        "| `results/atlas/`, `results/architecture/` | 第一批/第二批（`atlas-holdout`）/补充题 | `development_regression` | 仅可作为同库开发回归；`atlas-holdout` 24/24 可答题已进入路由与段落训练，不得声称留出。 |",
        "| `results/cardio/` | 新来源独立评测（40 题） | 首测有限适用；修复后为 `development_regression` | 来源与段落 0 重叠，但存在 1 精确 + 6 近重复模板；首测 30/32 仅作同模板新来源参考，修复后 32/32 为开发回归。 |",
        "| `results/passages/` | 36 道新题（`passage-heldout`） | `development_regression` | 29/36 共享训练证据段、36/36 共享训练来源族；仅支持同库重排阶段对比，不可作为独立泛化留出；模型重排相对规则重排无完整率优势。 |",
        "| `results/hpo/` | 60 道 HPO 难题 | 历史首测来源互斥；后续改动为 `development_regression` | 与 `train_passage` 5 维均 0 重叠，但历史含修复后工程复测，不可重复用于后续盲测声明。 |",
        "| `results/jev-calibration-20261218/` | 74 题离线校准（`v1`） | **未核验 + 存在金标泄漏 + 错题开发子集** | 严禁作为留出或全量净收益依据；默认策略保持 `baseline-0.80`。 |",
        "| `artifacts/qa-lora/evaluation.json` | 12 道留出题（Base 1/12 vs LoRA 9/12） | `development_regression`（同源格式回归，实测未核验） | 7/7 可答目标与 12/12 候选池 100% 来自训练用 9 段 5 来源，且 `xmu:1` 摘要已漂移；仅衡量同库引用格式，不可声称跨来源泛化。 |",
        "",
        "## 3. 开发回归与分组留出清单",
        "",
        f"- 清单文件：`benchmarks/manifests/eval_manifests.json`（含 {len(manifests['development_regression'])} 份 `development_regression` 登记项与 `grouped_holdout` 预注册协议）。",
        "- 铁律：已接触的样本禁止通过改名重新获得独立性；新留出集必须在推理前按 `source_family` 与 `template` 分组冻结并通过 5 维交叉污染拦截。",
        "",
        "## 4. 关键输入摘要（SHA-256，LF 规范化）",
        "",
        "| 文件 | SHA-256 (前 16 位) |",
        "|---|---|",
    ]
    seen_digests: dict[str, str] = {}
    for task_block in audit["tasks"].values():
        for k, v in (task_block.get("labeled_training_set", {}).get("record_digests") or {}).items():
            seen_digests[k] = v
        for k, v in (task_block.get("kb_retrievable_corpus", {}).get("file_sha256") or {}).items():
            seen_digests[k] = v
    for path_key in sorted(seen_digests):
        lines.append(f"| `{path_key}` | `{seen_digests[path_key][:16]}` |")

    lines += [
        "",
        "## 5. 可复算命令",
        "",
        "~~~powershell",
        *audit["reproducible_commands"],
        "~~~",
        "",
    ]
    return "\n".join(lines)


def assert_not_protected_historical_path(
    path: Path | str,
    *,
    root: Path | str | None = None,
) -> Path:
    """Resolve ``path`` and refuse any write targeting a protected historical dir."""

    target = Path(path)
    if not target.is_absolute() and root is not None:
        target = Path(root) / target
    resolved = target.resolve()

    if root is not None:
        results_root = (Path(root).resolve() / "benchmarks" / "results").resolve()
        for name in READONLY_HISTORICAL_RESULTS:
            protected = (results_root / name).resolve()
            if resolved == protected or resolved.is_relative_to(protected):
                raise ValueError(
                    f"refusing to overwrite read-only historical results path: {resolved}"
                )

    for candidate in (resolved, *resolved.parents):
        if (
            candidate.name.lower() in _READONLY_HISTORICAL_LOWER
            and candidate.parent.name.lower() == "results"
        ):
            raise ValueError(
                f"refusing to overwrite read-only historical results path: {resolved}"
            )
    return resolved


def _assert_not_historical_output(
    out_dir: Path | str,
    *,
    root: Path | str | None = None,
) -> Path:
    return assert_not_protected_historical_path(out_dir, root=root)


def write_audit_outputs(
    root: Path | str = Path("."),
    out_dir: Path | str = DEFAULT_OUT,
    manifest_out: Path | str | None = None,
    *,
    executor: str | None = None,
    command: str | None = None,
) -> dict[str, Any]:
    root_path = Path(root).resolve()

    # Preflight-validate EVERY output path via the unified resolve() guard
    # before creating directories or writing any file.
    out_path = assert_not_protected_historical_path(out_dir, root=root_path)
    audit_path = assert_not_protected_historical_path(
        out_path / "audit.json", root=root_path
    )
    report_path = assert_not_protected_historical_path(
        out_path / "report.md", root=root_path
    )
    manifest_path = (
        assert_not_protected_historical_path(manifest_out, root=root_path)
        if manifest_out is not None
        else None
    )

    source_path = out_path / "source.patch.gz"
    for target in (audit_path, report_path, manifest_path, source_path):
        if target is not None and (target.exists() or target.is_symlink()):
            raise FileExistsError(f"refusing to overwrite existing audit output: {target}")

    def git(*args: str) -> bytes:
        return subprocess.check_output(["git", "-C", str(root_path), *args])

    commit = git("rev-parse", "HEAD").decode("ascii").strip()
    status = git("status", "--porcelain")
    source_patch = git("diff", "--binary", "HEAD") if status else b""
    audit = build_repo_audit(root_path)
    manifests = build_manifests(root_path, audit)
    audit["provenance"] = {
        "commit": commit,
        "worktree_clean": not status,
        "untracked_count": sum(line.startswith(b"?? ") for line in status.splitlines()),
        "source_patch_sha256": hashlib.sha256(source_patch).hexdigest() if source_patch else None,
        "python": platform.python_version(),
        "platform": platform.platform(),
        "dependencies": "python_standard_library_only",
        "unicode_database": unicodedata.unidata_version,
        "executed_at_utc": datetime.now(timezone.utc).isoformat(),
        "executor": executor or "unrecorded",
        "command": command or "benchmarks.eval_integrity.write_audit_outputs",
        "manifest_link": (
            Path(os.path.relpath(manifest_path, out_path)).as_posix()
            if manifest_path and manifest_path.anchor == out_path.anchor else None
        ),
        "configuration": {
            "schema": SCHEMA,
            "template_similarity_threshold": DEFAULT_TEMPLATE_SIMILARITY,
            "isolation_dimensions": list(ISOLATION_DIMENSIONS),
            "lora_dataset_reconstruction_seed": 42,
            "external_model_calls": False,
        },
    }
    report_md = render_correction_report(audit, manifests)

    out_path.mkdir(parents=True, exist_ok=True)
    if source_patch:
        source_path.write_bytes(gzip.compress(source_patch, mtime=0))
    audit_path.write_text(
        json.dumps(audit, ensure_ascii=False, sort_keys=True, indent=2) + "\n",
        encoding="utf-8",
    )
    report_path.write_text(report_md, encoding="utf-8")

    if manifest_path is not None:
        manifest_path.parent.mkdir(parents=True, exist_ok=True)
        manifest_path.write_text(
            json.dumps(manifests, ensure_ascii=False, sort_keys=True, indent=2) + "\n",
            encoding="utf-8",
        )

    return {
        "audit_path": str(audit_path),
        "report_path": str(report_path),
        "manifest_path": str(manifest_path) if manifest_path else None,
        "script_version": SCRIPT_VERSION,
        "tasks": sorted(audit["tasks"]),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".")
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--manifest-out")
    parser.add_argument("--executor", required=True, help="Operator identity to record in the audit")
    args = parser.parse_args(argv)
    arguments = sys.argv[1:] if argv is None else argv
    info = write_audit_outputs(
        args.root, args.out, args.manifest_out or str(Path(args.out) / "eval_manifests.json"),
        executor=args.executor,
        command=subprocess.list2cmdline(["python", "-m", "benchmarks.eval_integrity", *arguments]),
    )
    print(json.dumps(info, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
