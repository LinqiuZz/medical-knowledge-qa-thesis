"""Offline evaluation data-integrity and train/eval overlap audit (issue #38).

Standard-library only.  Builds data inventories for four tasks (router,
passage scoring, JEV calibration, LoRA QA) and audits train/eval overlap over
five pre-registered dimensions:

1. ``sample_id``            - exact case/sample identifier;
2. ``canonical_question``   - NFKC/lowercase alphanumeric-normalized question;
3. ``template_near_dup``    - SequenceMatcher similarity >= 0.80 on normalized
                              question templates;
4. ``evidence_passage``     - evidence ``source:index`` passages, reported
                              separately against labeled training passages and
                              against the retrievable knowledge base;
5. ``source_family``        - source IDs (``source`` before ``:``), separated
                              into labeled-training sources and KB sources.

The audit distinguishes knowledge-base originals that a retriever can return
from labeled training samples.  Public outputs contain only counts,
intersections, hashes and source-family IDs; question text, gold answers and
annotation text never enter the output.

Historical result directories under ``benchmarks/results`` are read-only.
Output paths are resolved and checked by ``guard_output_path``; the only
writable results namespace is a new ``eval-integrity-YYYYMMDD`` directory.

Run from the repository root::

    python -m benchmarks.eval_integrity
"""

from __future__ import annotations

import argparse
import ast
import difflib
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

SCHEMA = "eval-integrity/v1"
MANIFEST_SCHEMA = "eval-manifests/v1"
SCRIPT_VERSION = "eval-integrity/v1.0.0"
AS_OF = "2026-12-18"
NEAR_DUPLICATE_THRESHOLD = 0.80
DIMENSIONS = (
    "sample_id",
    "canonical_question",
    "template_near_dup",
    "evidence_passage",
    "source_family",
)
ROOT = Path(__file__).resolve().parents[1]
RESULTS_DIR = ROOT / "benchmarks" / "results"
_UNAUDIT_RESULTS_DIR = re.compile(r"^eval-integrity-\d{8}$")
_UNAUDIT_RESULTS_FILES = frozenset({"audit.json", "report.md"})


class PathGuardError(ValueError):
    """Refused to write into a historical benchmark results directory."""


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path | str) -> str:
    return sha256_bytes(Path(path).read_bytes())


def _sha256_text(text: str) -> str:
    return sha256_bytes(text.encode("utf-8"))


def guard_output_path(
    path: Path | str, *, root: Path | str | None = None
) -> Path:
    """Resolve an output path, refusing every historical results location.

    Writes outside ``benchmarks/results`` are allowed.  Inside
    ``benchmarks/results`` only ``eval-integrity-YYYYMMDD/audit.json`` and
    ``eval-integrity-YYYYMMDD/report.md`` are allowed; any historical result
    directory (``atlas``, ``jev-calibration-20261218``, ...) is rejected.
    """

    base = Path(root).resolve() if root is not None else ROOT
    results = base / "benchmarks" / "results"
    resolved = Path(path).resolve()
    try:
        rel = resolved.relative_to(results.resolve())
    except ValueError:
        return resolved
    parts = rel.parts
    if (
        len(parts) != 2
        or not _UNAUDIT_RESULTS_DIR.match(parts[0])
        or parts[1] not in _UNAUDIT_RESULTS_FILES
    ):
        raise PathGuardError(f"refusing to write historical results path: {resolved}")
    if resolved.exists() and resolved.is_dir():
        raise PathGuardError(f"refusing to write to a directory: {resolved}")
    return resolved


def canonical_text(text: str) -> str:
    """NFKC case-folded alphanumeric-only canonical form."""

    normalized = unicodedata.normalize("NFKC", text or "").lower()
    return "".join(ch for ch in normalized if ch.isalnum())


def template_text(text: str) -> str:
    """Canonical template with digit runs collapsed (slot filler masking)."""

    return re.sub(r"\d+", "#", canonical_text(text))


def template_similarity(a: str, b: str) -> float:
    left, right = template_text(a), template_text(b)
    if not left and not right:
        return 1.0
    if not left or not right:
        return 0.0
    return difflib.SequenceMatcher(None, left, right).ratio()


def is_near_duplicate(
    a: str, b: str, *, threshold: float = NEAR_DUPLICATE_THRESHOLD
) -> bool:
    return template_similarity(a, b) >= threshold


def source_family(passage_key: str) -> str:
    return passage_key.split(":", 1)[0]


def _dedupe(values):
    return list(dict.fromkeys(values))


def _load_json(path: Path) -> object:
    return json.loads(path.read_text("utf-8"))


def _load_corpus(root: Path, names=("knowledge", "wiki-extra", "ecg-atlas")):
    articles = []
    for name in names:
        data = _load_json(root / "data" / f"{name}.json")
        if isinstance(data, list):
            articles.extend(data)
    passages = {
        f"{article['source']}:{i}": passage
        for article in articles
        for i, passage in enumerate(article.get("passages", []), 1)
    }
    sources = {article["source"] for article in articles}
    return articles, passages, sources


def _router_row_keys(row: list) -> set[str]:
    keys = set()
    for group in row[2:]:
        for token in str(group or "").split():
            if ":" in token and not token.startswith("!"):
                keys.add(token)
    return keys


def _router_row_sample(code: str, question: str, keys: set[str]) -> dict:
    return {
        "sample_id": code,
        "question": question,
        "evidence_passages": set(keys),
        "source_families": {source_family(k) for k in keys},
    }


def _eval_item(
    sample_id: str, question: str, keys: set[str], *, scored: bool = True
) -> dict:
    return {
        "sample_id": sample_id,
        "question": question,
        "evidence_passages": set(keys),
        "source_families": {source_family(k) for k in keys},
        "scored": bool(scored),
    }


def _overlap_block(
    eval_items: list[dict],
    train_items: list[dict],
    *,
    kb_passages: set[str] | None = None,
    kb_sources: set[str] | None = None,
) -> dict:
    kb_passages = set(kb_passages or set())
    kb_sources = set(kb_sources or set())
    train_ids = {item["sample_id"] for item in train_items}
    train_canon = {canonical_text(item["question"]) for item in train_items}
    train_templates = [template_text(item["question"]) for item in train_items]
    train_passages = set().union(*(item["evidence_passages"] for item in train_items)) if train_items else set()
    train_sources = set().union(*(item["source_families"] for item in train_items)) if train_items else set()

    total = len(eval_items)
    scored_items = [item for item in eval_items if item.get("scored", True)]
    scored_n = len(scored_items)

    id_hits = sorted(item["sample_id"] for item in eval_items if item["sample_id"] in train_ids)
    canon_hits = sorted(
        item["sample_id"]
        for item in eval_items
        if canonical_text(item["question"]) in train_canon
    )
    near_hits = []
    for item in eval_items:
        tmpl = template_text(item["question"])
        if canonical_text(item["question"]) in train_canon:
            continue  # exact duplicate is reported under canonical_question
        if any(
            difflib.SequenceMatcher(None, tmpl, other).ratio() >= NEAR_DUPLICATE_THRESHOLD
            for other in train_templates
        ):
            near_hits.append(item["sample_id"])

    eval_passages = set().union(*(item["evidence_passages"] for item in scored_items)) if scored_items else set()
    eval_sources = set().union(*(item["source_families"] for item in scored_items)) if scored_items else set()
    labeled_passage_hits = sorted(eval_passages & train_passages)
    kb_passage_hits = sorted(eval_passages & kb_passages)
    labeled_source_hits = sorted(eval_sources & train_sources)
    kb_source_hits = sorted(eval_sources & kb_sources)

    evidence_labeled_items = [item for item in scored_items if item["evidence_passages"] & train_passages]
    evidence_kb_items = [item for item in scored_items if item["evidence_passages"] & kb_passages]
    source_labeled_items = [item for item in scored_items if item["source_families"] & train_sources]
    source_kb_items = [item for item in scored_items if item["source_families"] & kb_sources]
    refs_total = sum(len(item["evidence_passages"]) for item in scored_items)
    refs_labeled = sum(len(item["evidence_passages"] & train_passages) for item in scored_items)
    refs_kb = sum(len(item["evidence_passages"] & kb_passages) for item in scored_items)

    def ratio(hits, den):
        return (hits / den) if den else None

    def hashed(ids):
        return _sha256_text("\n".join(sorted(ids))) if ids else None

    return {
        "records_total": total,
        "scored_records": scored_n,
        "sample_id": {
            "denominator": total,
            "denominator_basis": "all_records",
            "flagged": len(id_hits),
            "rate": ratio(len(id_hits), total),
            "overlap_ids_sha256": hashed(id_hits),
        },
        "canonical_question": {
            "denominator": total,
            "denominator_basis": "all_records",
            "flagged": len(canon_hits),
            "rate": ratio(len(canon_hits), total),
            "overlap_ids_sha256": hashed(canon_hits),
        },
        "template_near_dup": {
            "denominator": total,
            "denominator_basis": "all_records",
            "threshold": NEAR_DUPLICATE_THRESHOLD,
            "flagged": len(near_hits),
            "rate": ratio(len(near_hits), total),
            "overlap_ids_sha256": hashed(near_hits),
        },
        "evidence_passage": {
            "denominator": scored_n,
            "denominator_basis": "scored_records",
            "flagged": len(evidence_labeled_items),
            "rate": ratio(len(evidence_labeled_items), scored_n),
            "unique_eval_passages": len(eval_passages),
            "passage_refs_total": refs_total,
            "passage_refs_overlap": refs_labeled,
            "labeled_training": {
                "items_any_overlap": len(evidence_labeled_items),
                "unique_overlap": len(labeled_passage_hits),
                "overlap_ids_sha256": hashed(labeled_passage_hits),
            },
            "kb_retrievable": {
                "items_any_overlap": len(evidence_kb_items),
                "unique_overlap": len(kb_passage_hits),
                "passage_refs_overlap": refs_kb,
                "overlap_ids_sha256": hashed(kb_passage_hits),
            },
        },
        "source_family": {
            "denominator": scored_n,
            "denominator_basis": "scored_records",
            "flagged": len(source_labeled_items),
            "rate": ratio(len(source_labeled_items), scored_n),
            "unique_eval_families": len(eval_sources),
            "labeled_training": {
                "items_any_overlap": len(source_labeled_items),
                "overlap_source_families": labeled_source_hits,
            },
            "kb_retrievable": {
                "items_any_overlap": len(source_kb_items),
                "overlap_source_families": kb_source_hits,
                "overlap_ids_sha256": hashed(kb_source_hits),
            },
        },
    }


def _file_hashes(root: Path, rel_paths: list[str]) -> list[dict]:
    out = []
    for rel in rel_paths:
        path = root / rel
        out.append(
            {
                "path": rel,
                "present": path.exists(),
                "sha256_lf": sha256_file(path) if path.exists() else None,
            }
        )
    return out


def build_router_inventory(root: Path) -> dict:
    training_articles, kb_passages, kb_sources = _load_corpus(root)
    sources = [
        ("atlas-cases.json", False),
        ("atlas-holdout.json", False),
        ("architecture-probes.json", False),
    ]
    train_items = []
    total_parts = 0
    for name, _ in sources:
        rows = _load_json(root / "benchmarks" / name)
        for row in rows:
            code = str(row[0])
            if code.startswith("B"):
                continue
            keys = _router_row_keys(row)
            train_items.append(_router_row_sample(code, str(row[1]), keys))
            total_parts += max(0, len(row) - 2)
    route_model = _load_json(root / "data" / "route-model.json")
    training_meta = route_model.get("training", {})

    eval_sets = {}
    dataset_specs = (
        ("atlas-cases", "atlas-cases.json"),
        ("atlas-holdout", "atlas-holdout.json"),
        ("architecture-probes", "architecture-probes.json"),
        ("cardio-heldout", "cardio-heldout.json"),
    )
    for name, filename in dataset_specs:
        rows = _load_json(root / "benchmarks" / filename)
        items = []
        for row in rows:
            code = str(row[0])
            scored = not code.startswith("B")
            items.append(
                _eval_item(
                    code,
                    str(row[1]),
                    _router_row_keys(row),
                    scored=scored,
                )
            )
        eval_sets[name] = {
            "artifact": f"benchmarks/{filename}",
            "sha256_lf": sha256_file(root / "benchmarks" / filename),
            "records": len(rows),
            "scored_records": sum(not str(r[0]).startswith("B") for r in rows),
            "overlap": _overlap_block(
                items,
                train_items,
                kb_passages=kb_passages,
                kb_sources=kb_sources,
            ),
        }
    return {
        "task": "router",
        "status": "verified_inputs_observations_unverified",
        "inventory": {
            "training": {
                "labeled_questions": len(train_items),
                "subquestions": total_parts,
                "samples_two_budgets": total_parts * 2,
                "route_model_training": {
                    "questions": training_meta.get("questions"),
                    "samples": training_meta.get("samples"),
                    "budgets": training_meta.get("budgets"),
                    "outcomes_digest": training_meta.get("outcomes_digest"),
                    "observations_present": False,
                    "observations_note": (
                        "route-model.observations.json 未入库，逐臂原始观测未核验；"
                        "仅训练样本集合与元数据可核验"
                    ),
                },
                "labeled_evidence_passages": len(
                    set().union(*(i["evidence_passages"] for i in train_items))
                    if train_items
                    else set()
                ),
                "labeled_source_families": sorted(
                    set().union(*(i["source_families"] for i in train_items))
                    if train_items
                    else set()
                ),
            },
            "kb_retrievable": {
                "sources": len(kb_sources),
                "passages": len(kb_passages),
                "source_families": sorted(kb_sources),
                "files": _file_hashes(
                    root,
                    ["data/knowledge.json", "data/wiki-extra.json", "data/ecg-atlas.json"],
                ),
            },
            "training_artifact": _file_hashes(root, ["data/route-model.json"])[0],
        },
        "eval_sets": eval_sets,
    }


def build_passage_inventory(root: Path) -> dict:
    _, kb_passages, kb_sources = _load_corpus(root)
    from_rows = []
    for name in ("atlas-cases.json", "atlas-holdout.json", "architecture-probes.json"):
        from_rows.extend(_load_json(root / "benchmarks" / name))
    train_rows = [
        row
        for row in from_rows
        if not str(row[0]).startswith("B") and str(row[0])[0] in {"H", "L"}
    ]
    train_items = [
        _router_row_sample(str(row[0]), str(row[1]), _router_row_keys(row))
        for row in train_rows
    ]
    scorer = _load_json(root / "data" / "sag2-scorer.json")
    training_meta = scorer.get("training", {})
    computed_pairs = len(train_items) * len(kb_passages)
    kb_passage_set = set(kb_passages)
    computed_positive = sum(
        len(item["evidence_passages"] & kb_passage_set) for item in train_items
    )

    heldout = _load_json(root / "benchmarks" / "passage-heldout.json")
    items = [
        _eval_item(str(row[0]), str(row[1]), set(str(row[3]).split()), scored=True)
        for row in heldout
    ]
    overlap = _overlap_block(
        items, train_items, kb_passages=kb_passages, kb_sources=kb_sources
    )
    return {
        "task": "passage_scoring",
        "status": "verified_offline_reproducible",
        "inventory": {
            "training": {
                "labeled_questions": len(train_items),
                "passages_per_question": len(kb_passages),
                "labeled_pairs": computed_pairs,
                "positive_pairs": computed_positive,
                "labeled_evidence_passages": len(
                    set().union(*(i["evidence_passages"] for i in train_items))
                ),
                "labeled_source_families": sorted(
                    set().union(*(i["source_families"] for i in train_items))
                ),
                "scorer_training": {
                    "sources": training_meta.get("sources"),
                    "passages": training_meta.get("passages"),
                    "questions": training_meta.get("questions"),
                    "pairs": training_meta.get("pairs"),
                    "positive": training_meta.get("positive"),
                    "matches_computed": (
                        training_meta.get("pairs") == computed_pairs
                        and training_meta.get("positive") == computed_positive
                        and training_meta.get("questions") == len(train_items)
                        and training_meta.get("passages") == len(kb_passages)
                    ),
                },
            },
            "kb_retrievable": {
                "sources": len(kb_sources),
                "passages": len(kb_passages),
                "source_families": sorted(kb_sources),
            },
            "training_artifact": _file_hashes(root, ["data/sag2-scorer.json"])[0],
        },
        "eval_sets": {
            "passage-heldout": {
                "artifact": "benchmarks/passage-heldout.json",
                "sha256_lf": sha256_file(root / "benchmarks" / "passage-heldout.json"),
                "records": len(items),
                "scored_records": len(items),
                "overlap": overlap,
            }
        },
    }


def build_jev_inventory(root: Path) -> dict:
    summary_path = root / "benchmarks" / "results" / "jev-calibration-20261218" / "summary.json"
    summary = _load_json(summary_path) if summary_path.exists() else {}
    cohort = summary.get("cohort", {}) if isinstance(summary, dict) else {}
    sources = summary.get("sources", {}) if isinstance(summary, dict) else {}
    records = cohort.get("records")
    raw_paths = [
        "runtime/e2-r2-1218/rescue.jsonl",
        "runtime/e2-blind-1217/sealed/gold.jsonl.enc",
        "runtime/e2-blind-1217/private/gold.key",
        "runtime/e2-blind-1217/sealed/questions.jsonl.enc",
    ]
    missing = [
        {
            "path": rel,
            "present": (root / rel).exists(),
            "declared_sha256": (
                sources.get("rescue", {}).get("sha256")
                if rel.endswith("rescue.jsonl")
                else sources.get("gold", {}).get("ciphertext_sha256")
                if rel.endswith("gold.jsonl.enc")
                else None
            ),
        }
        for rel in raw_paths
    ]
    dims = {
        dim: {
            "denominator": records,
            "denominator_basis": "selected_records_declared",
            "flagged": None,
            "rate": None,
            "status": "unverified",
            "reason": "missing_raw_record_digest",
        }
        for dim in DIMENSIONS
    }
    return {
        "task": "jev_calibration",
        "status": "unverified_missing_raw_artifacts",
        "inventory": {
            "evaluation": {
                "artifact": "benchmarks/results/jev-calibration-20261218/summary.json",
                "sha256_lf": sha256_file(summary_path) if summary_path.exists() else None,
                "schema": summary.get("schema"),
                "evidence_class": summary.get("evidence_class"),
                "is_holdout": summary.get("is_holdout"),
                "records": records,
                "units": cohort.get("units"),
                "gold_status": cohort.get("gold_status"),
                "mention_aligned_records": cohort.get("mention_aligned_records"),
                "default_policy": summary.get("default_policy"),
                "default_changed": summary.get("default_changed"),
                "switch_gate": summary.get("switch_gate"),
            },
            "training_or_tuning": {
                "touched_same_records": records,
                "note": (
                    "同一 A 失败 74/96 错题子集同时用于事后选定候选阈值，"
                    "属于已接触开发回归样本，不可作为留出"
                ),
                "raw_record_digest_available": False,
            },
            "missing_raw_materials": missing,
        },
        "eval_sets": {
            "jev-calibration-20261218": {
                "artifact": "benchmarks/results/jev-calibration-20261218/summary.json",
                "sha256_lf": sha256_file(summary_path) if summary_path.exists() else None,
                "records": records,
                "scored_records": records,
                "overlap": {
                    "status": "unverified",
                    "reason": "missing_raw_record_digest",
                    "dimensions": dims,
                },
            }
        },
    }


def _extract_train_qa_definition(root: Path) -> tuple[dict, dict, str]:
    source = (root / "training" / "train_qa.py").read_text("utf-8")
    tree = ast.parse(source)
    prompts = None
    statuses = None
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "PROMPTS":
                    prompts = ast.literal_eval(node.value)
    required = {"clarify", "urgent", "clinical", "insufficient"}
    for node in ast.walk(tree):
        if isinstance(node, ast.Dict):
            keys = [
                key.value
                for key in node.keys
                if isinstance(key, ast.Constant) and isinstance(key.value, str)
            ]
            if required <= set(keys):
                parsed = {}
                for key, value in zip(node.keys, node.values):
                    if isinstance(key, ast.Constant) and isinstance(key.value, str):
                        try:
                            parsed[key.value] = ast.literal_eval(value)
                        except (ValueError, TypeError):
                            continue
                if required <= set(parsed) and all(
                    isinstance(parsed[k], list)
                    and all(isinstance(x, str) for x in parsed[k])
                    for k in required
                ):
                    statuses = parsed
                    break
    if not isinstance(prompts, dict) or not isinstance(statuses, dict):
        raise ValueError("cannot parse train_qa PROMPTS/status fixtures")
    return prompts, statuses, source


def _strip_punct(text: str) -> str:
    return "".join(
        ch for ch in unicodedata.normalize("NFKC", text or "") if ch.isalnum() or ch.isspace()
    ).strip()


def _map_summary_to_key(text: str, summary_to_key: dict[str, str], kb_summaries: dict[str, str]):
    if text in summary_to_key:
        return summary_to_key[text], False
    stripped = _strip_punct(text)
    best_key = None
    best_ratio = 0.0
    for key, summary in kb_summaries.items():
        candidate = _strip_punct(summary)
        if not stripped or not candidate:
            continue
        # Historical summaries may be a truncated/expanded version of the
        # current KB summary (drift).  Resolve only clear prefix/suffix cases.
        if (stripped in candidate or candidate in stripped) and min(
            len(stripped), len(candidate)
        ) >= 0.5 * max(len(stripped), len(candidate)):
            return key, True
        ratio = difflib.SequenceMatcher(None, stripped, candidate).ratio()
        if ratio > best_ratio:
            best_ratio = ratio
            best_key = key
    if best_key is not None and best_ratio >= 0.95:
        return best_key, True
    return None, False


def build_lora_inventory(root: Path) -> dict:
    prompts, statuses, train_source = _extract_train_qa_definition(root)
    knowledge = _load_json(root / "data" / "knowledge.json")
    kb_summaries = {
        f"{article['source']}:{i}": passage["summary"]
        for article in knowledge
        for i, passage in enumerate(article.get("passages", []), 1)
    }
    summary_to_key = {v: k for k, v in kb_summaries.items()}
    training_passages = set(prompts)
    training_sources = {source_family(k) for k in training_passages}

    train_questions = []
    prompt_rows = 0
    prompt_keys = list(prompts)
    for key, questions in prompts.items():
        others = [other for other in prompt_keys if other != key]
        for j, question in enumerate(questions):
            train_questions.extend([question] * 4)
            other = others[j % len(others)]
            train_questions.append(f"{question}？另外，{prompts[other][0]}？")
            prompt_rows += 5
    status_rows = 0
    for status, questions in statuses.items():
        for question in questions:
            for _ in range(3):
                train_questions.append(question)
                status_rows += 1
    derived_rows = len(train_questions)
    unique_train_questions = list(dict.fromkeys(train_questions))
    train_items = [
        {
            "sample_id": f"lora-train-{index:04d}",
            "question": question,
            "evidence_passages": set(training_passages),
            "source_families": set(training_sources),
        }
        for index, question in enumerate(unique_train_questions)
    ]

    eval_path = root / "artifacts" / "qa-lora" / "evaluation.json"
    evaluation = _load_json(eval_path)
    base_rows = evaluation.get("base", [])
    adapter_rows = evaluation.get("adapter", [])
    eval_items = []
    drift_strings = set()
    drift_rows_base = 0
    drift_rows_adapter = 0
    fuzzy_resolved = set()
    expected_targets_total = 0
    expected_targets_overlap = 0
    answerable_rows = 0
    answerable_rows_covered = 0
    for index, row in enumerate(base_rows):
        question = row["question"]
        evidence = list(row.get("evidence", []))
        pool_keys = []
        row_drift = False
        for text in evidence:
            key, fuzzy = _map_summary_to_key(text, summary_to_key, kb_summaries)
            if key is not None and text not in summary_to_key:
                row_drift = True
                drift_strings.add(text)
                if fuzzy:
                    fuzzy_resolved.add(text)
            if key is not None:
                pool_keys.append(key)
        if row_drift:
            drift_rows_base += 1
        item = _eval_item(
            f"lora-eval-{index + 1:02d}",
            question,
            set(pool_keys),
            scored=True,
        )
        # Expected targets refer to evidence by 1-based index.
        expected = str(row.get("expected", ""))
        target_keys = set()
        if expected.startswith("["):
            for line in expected.split("\n"):
                match = re.match(r"^\[(\d+)\]\s*(.*)$", line)
                if not match:
                    continue
                position = int(match.group(1))
                if 1 <= position <= len(evidence) and evidence[position - 1] == match.group(2):
                    key, _ = _map_summary_to_key(
                        evidence[position - 1], summary_to_key, kb_summaries
                    )
                    if key is not None:
                        target_keys.add(key)
        expected_targets_total += len(target_keys)
        expected_targets_overlap += len(target_keys & training_passages)
        if target_keys:
            answerable_rows += 1
            answerable_rows_covered += int(target_keys <= training_passages)
        item["expected_target_passages"] = target_keys
        eval_items.append(item)
    for index, row in enumerate(adapter_rows):
        row_drift = any(text not in summary_to_key for text in row.get("evidence", []))
        if row_drift:
            drift_rows_adapter += 1

    overlap = _overlap_block(
        eval_items,
        train_items,
        kb_passages=set(kb_summaries),
        kb_sources={source_family(k) for k in kb_summaries},
    )
    overlap["expected_targets"] = {
        "answerable_records": answerable_rows,
        "answerable_records_all_targets_in_training": answerable_rows_covered,
        "labeled_target_refs": expected_targets_total,
        "overlap_with_training_passages": expected_targets_overlap,
        "scope": "answerable test rows (expected citation sets)",
    }
    return {
        "task": "lora_qa",
        "status": "verified_dataset_overlap_live_inference_unverified",
        "inventory": {
            "training": {
                "labeled_rows": derived_rows,
                "prompt_rows": prompt_rows,
                "status_rows": status_rows,
                "unique_questions": len(unique_train_questions),
                "evaluation_training_examples": evaluation.get("training_examples"),
                "matches_reported_training_examples": evaluation.get("training_examples") == derived_rows,
                "labeled_evidence_passages": len(training_passages),
                "labeled_source_families": sorted(training_sources),
                "definition_sha256_lf": _sha256_text(train_source),
            },
            "kb_retrievable": {
                "sources": len({source_family(k) for k in kb_summaries}),
                "passages": len(kb_summaries),
                "source_families": sorted({source_family(k) for k in kb_summaries}),
                "file": _file_hashes(root, ["data/knowledge.json"])[0],
            },
            "evaluation_summary": {
                "held_out": evaluation.get("held_out"),
                "base_correct": evaluation.get("base_correct"),
                "adapter_correct": evaluation.get("adapter_correct"),
                "evidence_summary_drift": {
                    "unique_unmatched_summary_texts": len(drift_strings),
                    "fuzzy_resolved_unique": len(fuzzy_resolved),
                    "rows_base_with_drift": drift_rows_base,
                    "rows_adapter_with_drift": drift_rows_adapter,
                },
            },
        },
        "eval_sets": {
            "qa-lora-evaluation": {
                "artifact": "artifacts/qa-lora/evaluation.json",
                "sha256_lf": sha256_file(eval_path),
                "records": len(eval_items),
                "scored_records": len(eval_items),
                "overlap": overlap,
            }
        },
    }


HISTORICAL_SCOPE = [
    {
        "results": "benchmarks/results/atlas/, benchmarks/results/architecture/",
        "classification": "development_regression",
        "can_claim_independence": False,
        "reason": "atlas-holdout / architecture-probes / atlas-cases 已进入 train_router.development() 训练集；仅同库开发回归",
    },
    {
        "results": "benchmarks/results/cardio/",
        "classification": "first_test_source_disjoint_then_development_regression",
        "can_claim_independence": False,
        "reason": "五维与训练集 0 重叠（本轮实测）；但已被评测并据结果修复，后续只能算开发回归",
    },
    {
        "results": "benchmarks/results/passages/",
        "classification": "development_regression",
        "can_claim_independence": False,
        "reason": "passage-heldout 与训练证据段落/来源族大量重叠（见审计分母）；只支持同库重排对比",
    },
    {
        "results": "benchmarks/results/jev-calibration-20261218/",
        "classification": "unverified_gold_leakage_error_subset",
        "can_claim_independence": False,
        "reason": "v1 用 gold_unit['text']/direct_options 构造输入；原始材料未入库未核验；74/96 为 A 失败错题事后开发子集，禁止作为留出或全量净收益依据",
    },
    {
        "results": "artifacts/qa-lora/evaluation.json",
        "classification": "development_regression",
        "can_claim_independence": False,
        "reason": "12 题候选池来自训练同 9 段 5 来源；1 段证据摘要相对当前知识库已漂移；外部基座权重不在库，在线推理未核验",
    },
    {
        "results": "benchmarks/results/hpo/",
        "classification": "not_audited_in_four_task_scope",
        "can_claim_independence": False,
        "reason": "不在本四任务清单内，未重新核验其历史首测/复测；不可据此声称独立留出",
    },
]


def build_audit(root: str | Path = ROOT) -> dict:
    root = Path(root).resolve()
    router = build_router_inventory(root)
    passage = build_passage_inventory(root)
    jev = build_jev_inventory(root)
    lora = build_lora_inventory(root)
    script_sha256 = sha256_file(root / "benchmarks" / "eval_integrity.py") if (root / "benchmarks" / "eval_integrity.py").exists() else None
    return {
        "schema": SCHEMA,
        "script_version": SCRIPT_VERSION,
        "script_sha256": script_sha256,
        "as_of": AS_OF,
        "near_duplicate_threshold": NEAR_DUPLICATE_THRESHOLD,
        "pre_registered_dimensions": list(DIMENSIONS),
        "method": {
            "sample_id": "exact case/sample identifier intersection",
            "canonical_question": "NFKC + lowercase + alphanumeric-only exact intersection",
            "template_near_dup": "difflib.SequenceMatcher ratio >= 0.80 on normalized templates (digits collapsed), excluding exact canonical duplicates already counted under canonical_question",
            "evidence_passage": "source:index passage intersection, reported separately vs labeled training passages and vs retrievable KB passages",
            "source_family": "source ID (prefix before ':') intersection, reported separately vs labeled training sources and KB sources",
        },
        "tasks": {
            "router": router,
            "passage_scoring": passage,
            "jev_calibration": jev,
            "lora_qa": lora,
        },
        "historical_results_scope": HISTORICAL_SCOPE,
        "verification": {
            "script_version": SCRIPT_VERSION,
            "script_sha256": script_sha256,
            "unverified": [
                {
                    "task": "jev_calibration",
                    "reason": "missing_raw_record_digest",
                    "detail": "runtime E2 rescue/gold/questions/key 不在公开仓库，历史 74 条逐记录不可核验",
                },
                {
                    "task": "router",
                    "reason": "observations_not_committed",
                    "detail": "route-model.observations.json 未入库，逐臂原始观测未核验；训练输入集合可核验",
                },
                {
                    "task": "lora_qa",
                    "reason": "external_base_weights_not_in_repo",
                    "detail": "外部基座权重不在库，在线推理未核验；仅数据集重叠可核验",
                },
                {
                    "task": "hpo",
                    "reason": "out_of_four_task_scope",
                    "detail": "未在四任务审计中重新核验",
                },
            ],
            "raw_record_digest_policy": "missing raw-record digest => unverified (never reported as clean)",
        },
        "commands": [
            "python -m benchmarks.eval_integrity",
            "python -m benchmarks.eval_integrity --out-dir <tmp> --manifest-out <tmp>/eval_manifests.json",
            "python -X utf8 -m pytest -q -rs tests/test_eval_integrity.py tests/test_jev_calibration_e2.py",
            "python -X utf8 -m pytest -q -rs",
        ],
    }


def build_manifest(root: str | Path = ROOT, audit: dict | None = None) -> dict:
    root = Path(root).resolve()
    if audit is None:
        audit = build_audit(root)
    router_sets = audit["tasks"]["router"]["eval_sets"]
    passage_sets = audit["tasks"]["passage_scoring"]["eval_sets"]
    jev_sets = audit["tasks"]["jev_calibration"]["eval_sets"]
    lora_sets = audit["tasks"]["lora_qa"]["eval_sets"]

    def overlap_counts(overlap: dict) -> dict:
        if "dimensions" in overlap:
            return {
                "status": overlap["status"],
                "reason": overlap["reason"],
                "sample_id": None,
                "canonical_question": None,
                "template_near_dup": None,
                "evidence_passage": None,
                "source_family": None,
            }
        return {
            "sample_id": overlap["sample_id"]["flagged"],
            "canonical_question": overlap["canonical_question"]["flagged"],
            "template_near_dup": overlap["template_near_dup"]["flagged"],
            "evidence_passage": overlap["evidence_passage"]["flagged"],
            "source_family": overlap["source_family"]["flagged"],
            "denominators": {
                "records_total": overlap["records_total"],
                "scored_records": overlap["scored_records"],
                "evidence_passage": overlap["evidence_passage"]["denominator"],
                "source_family": overlap["source_family"]["denominator"],
            },
        }

    datasets = []

    def add_eval(
        dataset_id: str,
        task: str,
        artifact: str,
        records: int | None,
        scored: int | None,
        sha: str | None,
        *,
        evidence_class: str,
        touched_reason: str,
        source_families: list[str] | None,
        overlap: dict | None,
        verification_status: str,
    ):
        datasets.append(
            {
                "id": dataset_id,
                "role": "evaluation",
                "task": task,
                "artifact": artifact,
                "sha256_lf": sha,
                "records": records,
                "scored_records": scored,
                "evidence_class": evidence_class,
                "touched": True,
                "can_claim_independence": False,
                "touched_reason": touched_reason,
                "source_families": source_families or [],
                "verification_status": verification_status,
                "overlap": overlap_counts(overlap) if overlap is not None else None,
            }
        )

    for name, block in router_sets.items():
        overlap = block["overlap"]
        families = overlap["source_family"]["kb_retrievable"]["overlap_source_families"]
        add_eval(
            f"router:{name}",
            "router",
            block["artifact"],
            block["records"],
            block["scored_records"],
            block["sha256_lf"],
            evidence_class="development_regression",
            touched_reason=(
                "进入 train_router.development() 训练集合"
                if overlap["canonical_question"]["flagged"] > 0
                else "已于历史 result 中评测并据结果迭代，不可再作为独立留出"
            ),
            source_families=families,
            overlap=overlap,
            verification_status="verified",
        )
    for name, block in passage_sets.items():
        overlap = block["overlap"]
        add_eval(
            f"passage:{name}",
            "passage_scoring",
            block["artifact"],
            block["records"],
            block["scored_records"],
            block["sha256_lf"],
            evidence_class="development_regression",
            touched_reason="已评测且与段落训练证据/来源族重叠，仅同库开发回归",
            source_families=overlap["source_family"]["labeled_training"]["overlap_source_families"],
            overlap=overlap,
            verification_status="verified",
        )
    for name, block in lora_sets.items():
        overlap = block["overlap"]
        add_eval(
            f"lora:{name}",
            "lora_qa",
            block["artifact"],
            block["records"],
            block["scored_records"],
            block["sha256_lf"],
            evidence_class="development_regression",
            touched_reason="12 题候选池来自训练同 9 段 5 来源，仅同库引用格式回归",
            source_families=overlap["source_family"]["labeled_training"]["overlap_source_families"],
            overlap=overlap,
            verification_status="verified_dataset_overlap_live_inference_unverified",
        )
    for name, block in jev_sets.items():
        add_eval(
            f"jev:{name}",
            "jev_calibration",
            block["artifact"],
            block["records"],
            block["scored_records"],
            block["sha256_lf"],
            evidence_class="development_post_hoc",
            touched_reason="A 失败 74/96 错题事后子集，用于选择候选阈值；原始记录未入库",
            source_families=[],
            overlap=block["overlap"],
            verification_status="unverified_missing_raw_artifacts",
        )

    # Training artifacts and missing private raw materials are explicit too.
    for task, rel in (
        ("router", "data/route-model.json"),
        ("passage_scoring", "data/sag2-scorer.json"),
        ("lora_qa", "training/train_qa.py"),
    ):
        path = root / rel
        datasets.append(
            {
                "id": f"train:{task}",
                "role": "training_artifact",
                "task": task,
                "artifact": rel,
                "sha256_lf": sha256_file(path) if path.exists() else None,
                "records": None,
                "scored_records": None,
                "evidence_class": "training_input",
                "touched": True,
                "can_claim_independence": False,
                "touched_reason": "参与训练/定义训练样本",
                "source_families": [],
                "verification_status": (
                    "verified" if task != "router" else "verified_inputs_observations_unverified"
                ),
                "overlap": None,
            }
        )
    for rel in (
        "runtime/e2-r2-1218/rescue.jsonl",
        "runtime/e2-blind-1217/sealed/gold.jsonl.enc",
        "runtime/e2-blind-1217/private/gold.key",
        "runtime/e2-blind-1217/sealed/questions.jsonl.enc",
    ):
        path = root / rel
        datasets.append(
            {
                "id": f"private:{Path(rel).name}",
                "role": "private_raw_material",
                "task": "jev_calibration",
                "artifact": rel,
                "sha256_lf": None,
                "records": None,
                "scored_records": None,
                "evidence_class": "sealed_private_missing",
                "touched": True,
                "can_claim_independence": False,
                "touched_reason": "私有原始材料不在公开仓库，缺失原始记录摘要=未核验",
                "source_families": [],
                "verification_status": "unverified" if not path.exists() else "verified_local_only",
                "overlap": None,
            }
        )

    return {
        "schema": MANIFEST_SCHEMA,
        "script_version": SCRIPT_VERSION,
        "script_sha256": audit["script_sha256"],
        "as_of": AS_OF,
        "pre_registered_dimensions": list(DIMENSIONS),
        "near_duplicate_threshold": NEAR_DUPLICATE_THRESHOLD,
        "datasets": datasets,
        "grouped_holdout": {
            "status": "pending_new_untouched_collection",
            "pre_registered": True,
            "group_by": ["source_family", "template"],
            "gates": [
                {
                    "dimension": dim,
                    "rule": (
                        "template similarity < 0.80 against every training/development item"
                        if dim == "template_near_dup"
                        else "zero intersection with any labeled training/tuning item"
                    ),
                }
                for dim in DIMENSIONS
            ],
            "requirements": [
                "新收集未接触样本，不能靠改名复活旧题",
                "按 source_family + template 分组后通过全部 5 维预注册门",
                "冻结题集与 SHA-256 manifest 后再评测",
            ],
            "note": "本清单只登记预注册协议；目前尚无已满足条件的独立留出集",
        },
    }


def _fmt_rate(block: dict) -> str:
    rate = block.get("rate")
    rate_text = "—" if rate is None else f"{rate:.3f}"
    return f"{block.get('flagged')}/{block.get('denominator')} ({rate_text})"


def render_report(audit: dict) -> str:
    lines = [
        "# #38 评测数据隔离与重叠审计（纠偏报告）",
        "",
        f"日期：{audit['as_of']}；schema：`{audit['schema']}`；"
        f"脚本版本：`{audit['script_version']}`；脚本 SHA-256：`{audit['script_sha256']}`；"
        f"近重复模板阈值：{audit['near_duplicate_threshold']:.2f}。",
        "",
        "本审计离线、仅用标准库，基于仓库公开数据实跑；仅输出计数、交集、哈希与来源族 ID，"
        "不含题面、金标或答案文本。静态历史结果不覆盖，本报告为只读纠偏。",
        "",
        "## 预注册隔离维度与定义",
        "",
    ]
    for dim in audit["pre_registered_dimensions"]:
        lines.append(f"- `{dim}`：{audit['method'][dim]}")
    lines += [
        "",
        "## 四任务训练/评测交集（实算）",
        "",
        "| 任务 | 评测集 | 记录/计分 | sample_id | 规范题面 | 近重复模板 | 证据段落(标注) | 来源族(标注) |",
        "|---|---|---:|---:|---:|---:|---:|---:|",
    ]
    task_order = (
        ("router", audit["tasks"]["router"]),
        ("passage_scoring", audit["tasks"]["passage_scoring"]),
        ("lora_qa", audit["tasks"]["lora_qa"]),
    )
    for task_name, task in task_order:
        for set_name, block in task["eval_sets"].items():
            ov = block["overlap"]
            lines.append(
                f"| {task_name} | {set_name} | {block['records']}/{block['scored_records']} | "
                f"{_fmt_rate(ov['sample_id'])} | {_fmt_rate(ov['canonical_question'])} | "
                f"{_fmt_rate(ov['template_near_dup'])} | {_fmt_rate(ov['evidence_passage'])} | "
                f"{_fmt_rate(ov['source_family'])} |"
            )
    jev = audit["tasks"]["jev_calibration"]
    jev_block = jev["eval_sets"]["jev-calibration-20261218"]
    lines += [
        f"| jev_calibration | jev-calibration-20261218 | {jev_block['records']}/{jev_block['scored_records']} | "
        "未核验 | 未核验 | 未核验 | 未核验 | 未核验 |",
        "",
        "### 区分知识库可检索原文与参与训练的标注样本",
        "",
    ]
    for task_name, task in task_order:
        kb = task["inventory"]["kb_retrievable"]
        train = task["inventory"]["training"]
        lines.append(
            f"- **{task_name}**：知识库可检索 {kb['sources']} 来源 / {kb['passages']} 段"
            f"（来源族 IDs：{', '.join(kb['source_families'])}）；"
            f"标注训练样本：{train.get('labeled_questions', train.get('labeled_rows'))} 条，"
            f"标注证据段落 {train.get('labeled_evidence_passages')} 段，"
            f"标注来源族 {len(train.get('labeled_source_families', []))} 个。"
        )
    lines += [
        "",
        "### 关键分母与交集细节",
        "",
    ]
    for task_name, task in task_order:
        for set_name, block in task["eval_sets"].items():
            ov = block["overlap"]
            ev = ov["evidence_passage"]
            sf = ov["source_family"]
            lines.append(
                f"- **{task_name}/{set_name}**：总记录 {ov['records_total']}，计分分母 {ov['scored_records']}；"
                f"证据段落分母 {ev['denominator']}，标注训练重叠 {ev['labeled_training']['items_any_overlap']}"
                f"（唯一段落 {ev['labeled_training']['unique_overlap']}/{ev['unique_eval_passages']}，"
                f"引用 {ev['passage_refs_overlap']}/{ev['passage_refs_total']}），"
                f"KB 可检索重叠 {ev['kb_retrievable']['items_any_overlap']}"
                f"（唯一段落 {ev['kb_retrievable']['unique_overlap']}/{ev['unique_eval_passages']}）；"
                f"来源族分母 {sf['denominator']}，标注训练重叠 {sf['labeled_training']['items_any_overlap']}"
                f"（{', '.join(sf['labeled_training']['overlap_source_families']) or '无'}）；"
                f"KB 来源族重叠 {sf['kb_retrievable']['items_any_overlap']}。"
            )
    lora_extra = audit["tasks"]["lora_qa"]["eval_sets"]["qa-lora-evaluation"]["overlap"]["expected_targets"]
    lora_inv = audit["tasks"]["lora_qa"]["inventory"]
    lora_drift = lora_inv["evaluation_summary"]["evidence_summary_drift"]
    lines += [
        f"- **lora_qa 期望引用集合**：可答题 {lora_extra['answerable_records']} 条"
        f"（全部目标落在训练段落集合 {lora_extra['answerable_records_all_targets_in_training']} 条），"
        f"期望引用 {lora_extra['labeled_target_refs']} 个目标引用，"
        f"其中 {lora_extra['overlap_with_training_passages']} 个落在训练段落集合；"
        f"证据摘要漂移：唯一未匹配摘要 {lora_drift['unique_unmatched_summary_texts']} 段（fuzzy 解析 {lora_drift['fuzzy_resolved_unique']}），"
        f"base/adapter 各 {lora_drift['rows_base_with_drift']}/{lora_drift['rows_adapter_with_drift']} 行受影响；"
        f"训练行数 {lora_inv['training']['labeled_rows']} 与 evaluation.training_examples="
        f"{lora_inv['training']['evaluation_training_examples']} 一致={lora_inv['training']['matches_reported_training_examples']}。",
        "",
        "## 未核验项（缺失原始记录摘要=未核验）",
        "",
    ]
    for item in audit["verification"]["unverified"]:
        lines.append(f"- **{item['task']}**：{item['reason']} — {item['detail']}")
    lines += [
        "",
        "JEV 历史 74 条（A 失败 74/96 错题子集）原始 rescue/gold/questions/key 不在公开仓库，"
        "逐记录交集、输入构造与金标一致性均标为未核验；不得以 v1 汇总文件替代原始记录复核。",
        "",
        "## 纠偏报告：历史结果适用范围",
        "",
        "| 历史结果 | 纠偏定位 | 独立性 | 说明 |",
        "|---|---|---|---|",
    ]
    for row in audit["historical_results_scope"]:
        lines.append(
            f"| {row['results']} | {row['classification']} | "
            f"{'可' if row['can_claim_independence'] else '不可'} | {row['reason']} |"
        )
    lines += [
        "",
        "以上历史结果中除特别标注为未核验外，均只能作为**开发回归**；"
        "新的独立留出集需按 `eval_manifests.json` 的 `grouped_holdout` 协议收集未接触样本后冻结。",
        "",
        "## 复算命令",
        "",
        "~~~powershell",
    ]
    lines += audit["commands"]
    lines += ["~~~", ""]
    return "\n".join(lines)


def write_audit(
    out_dir: Path | str,
    manifest_out: Path | str,
    *,
    root: str | Path = ROOT,
) -> tuple[Path, Path, Path]:
    root = Path(root).resolve()
    out_dir_path = Path(out_dir)
    audit_path = guard_output_path(out_dir_path / "audit.json", root=root)
    report_path = guard_output_path(out_dir_path / "report.md", root=root)
    manifest_path = guard_output_path(Path(manifest_out), root=root)
    audit = build_audit(root)
    manifest = build_manifest(root, audit)
    report = render_report(audit)
    for path in (audit_path, report_path, manifest_path):
        path.parent.mkdir(parents=True, exist_ok=True)
    # Pin LF newlines so regenerated artifacts are byte-identical to the
    # committed files on Windows as well as POSIX.
    audit_path.write_text(
        json.dumps(audit, ensure_ascii=False, sort_keys=True, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    report_path.write_text(report, encoding="utf-8", newline="\n")
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    return audit_path, report_path, manifest_path


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out-dir",
        default="benchmarks/results/eval-integrity-20261218",
    )
    parser.add_argument(
        "--manifest-out",
        default="benchmarks/manifests/eval_manifests.json",
    )
    args = parser.parse_args(argv)
    root = ROOT
    out_dir = Path(args.out_dir)
    if not out_dir.is_absolute():
        out_dir = root / out_dir
    manifest_out = Path(args.manifest_out)
    if not manifest_out.is_absolute():
        manifest_out = root / manifest_out
    audit_path, report_path, manifest_path = write_audit(
        out_dir, manifest_out, root=root
    )
    print(
        json.dumps(
            {
                "audit": str(audit_path),
                "report": str(report_path),
                "manifest": str(manifest_path),
                "script_version": SCRIPT_VERSION,
                "script_sha256": sha256_file(root / "benchmarks" / "eval_integrity.py"),
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())