"""Offline, deterministic source-governance report for issue #13.

Run with ``python -m benchmarks.source_report``.  The default profile is the
in-repo ``zhmix`` seed (HPO projection + zh-cardiology + existing open sources)
inside a temporary SQLite database, so no live database, network, model, vector
service or Neo4j instance is touched.  Synthetic articles exercise contract
registration, idempotent re-import and rejection gates only; they contain no
medical claims and are labelled ``synthetic`` in the report.

Output is sanitized: counts, source metadata/IDs, relation IDs and citation
locations only.  No passage excerpt or summary text is emitted.
"""

from __future__ import annotations

import argparse
import itertools
import json
import os
import re
import uuid
from collections import Counter, defaultdict
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import source_contract, store, workflow
from app.models import Article, Question
from app.recall import Recall

SCHEMA = "issue13-source-governance-report-v1"
CJK = re.compile(r"[\u3400-\u9fff]")
CLOUD_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
)


@contextmanager
def _temporary_database(profile: str):
    with TemporaryDirectory() as tmp:
        env = {"ECG_DB": str(Path(tmp) / "report.sqlite3"), "ECG_SEED_PROFILE": profile}
        with (
            patch.dict(os.environ, env),
            patch.object(store, "uuid") as seed_ids,
            patch.object(store, "_last_snapshot", None),
        ):
            for name in CLOUD_ENV:
                os.environ.pop(name, None)
            seed_ids.uuid4.side_effect = (
                uuid.UUID(int=i) for i in itertools.count(1)
            )
            store.init()
            yield


def _cjk(article: Article) -> bool:
    text = [article.title, article.publisher]
    for passage in article.passages:
        text.extend((passage.section, passage.summary, passage.excerpt))
    return bool(CJK.search("\n".join(text)))


def _synthetic_article(source: str, tag: str, version: str = "v1") -> Article:
    """Clearly synthetic non-medical fixture used for consistency checks."""
    a = f"SYN13_{tag}_A"
    b = f"SYN13_{tag}_B"
    return Article.model_validate(
        {
            "source": source,
            "title": f"合成来源治理样例 {tag} {version}",
            "publisher": "合成测试发布者",
            "url": f"https://example.org/synth13/{source}#{version}",
            "entities": [
                {"id": a, "name": f"合成甲{tag}", "kind": "结构"},
                {"id": b, "name": f"合成乙{tag}", "kind": "结构"},
            ],
            "passages": [
                {
                    "section": f"合成章节{tag}",
                    "excerpt": f"合成甲与合成乙直接相连。唯一串 synth13{tag}{version}",
                    "summary": f"合成甲与合成乙关系的摘要。synth13{tag}{version}",
                    "terms": [f"合成甲{tag}", f"合成乙{tag}"],
                    "entities": [a, b],
                    "relations": [
                        {"subject": a, "predicate": "合成关联", "object": b}
                    ],
                    "kind": "definition",
                }
            ],
        }
    )


def _synthetic_declaration(
    article: Article,
    *,
    source_type: str = "textbook",
    edition: str = "合成第1版",
    publication_allowed: bool = True,
    locations: bool = True,
):
    items = (
        [
            {
                "passage": index,
                "chapter": f"合成章节{index}",
                "page": f"合成页{index}",
                "locator": f"https://example.org/synth13/{article.source}#p{index}",
            }
            for index in range(1, len(article.passages) + 1)
        ]
        if locations
        else []
    )
    return source_contract.make_declaration(
        article,
        source_type=source_type,
        license_scope="合成测试许可；仅用于离线一致性检查",
        publication_allowed=publication_allowed,
        edition=edition,
        responsible="合成测试维护员",
        locations=items,
    )


def _effective_counts(con) -> dict:
    articles = source_contract.published_articles(con)
    units = set()
    relations = set()
    for rid, article in articles.items():
        for number, passage in enumerate(article.passages, 1):
            pid = f"{rid}.{number}"
            trace = source_contract.trace_citation(con, pid)
            units.add(trace["unit_key"])
            for index, relation in enumerate(passage.relations):
                result = source_contract.trace_relation(con, pid, index)
                relations.add(
                    (
                        result["unit_key"],
                        relation.subject,
                        relation.predicate,
                        relation.object,
                    )
                )
    return {"passages": len(units), "relations": len(relations)}


def _answerable(con, source: str, token: str) -> dict:
    with store.database() as db:
        cards = store.snapshot(db)[2]
    if any(card["source"] == source for card in cards.values()):
        return {"answerable": True, "reason": "published_card_visible"}
    hits = store.lexical(con, token, 10)
    if hits:
        return {"answerable": True, "reason": "fts_hit", "hits": hits[:5]}
    question = Question(
        question=token,
        decision="local",
        mode="rag",
        generator="extract",
        semantic=False,
        rerank=False,
        save_history=False,
    )
    result = workflow.answer(question, Recall(None))
    cited = [c for c in result.get("citations", []) if source in str(c)]
    return {
        "answerable": bool(cited),
        "status": result.get("status"),
        "citations": len(result.get("citations", [])),
        "reason": "insufficient" if result.get("status") == "insufficient" else None,
    }


def _import_consistency() -> dict:
    """Exercise idempotent import and rejection gates on synthetic fixtures."""
    with _temporary_database("core"):
        items = [
            ("synth13_text", "text", "textbook"),
            ("synth13_society", "soc", "professional_society"),
            ("synth13_hospital", "hos", "hospital_teaching"),
            ("synth13_guideline", "gui", "guideline"),
        ]
        articles = [
            _synthetic_article(source, tag) for source, tag, _ in items
        ]
        with store.database(True) as db:
            baseline = _effective_counts(db)
            for article, (_, _, source_type) in zip(articles, items, strict=True):
                declaration = _synthetic_declaration(
                    article, source_type=source_type
                )
                source_contract.register(db, declaration)
                source_contract.approve(
                    db,
                    article.source,
                    declaration.content_digest,
                    "合成审核员",
                    "仅合成数据核对",
                )
            first = source_contract.apply_batch(db, articles, "synth-importer")
            after_first = _effective_counts(db)
            digest_first = source_contract.publication_digest(db)
        with store.database(True) as db:
            second = source_contract.apply_batch(db, articles, "synth-importer")
            after_second = _effective_counts(db)
            digest_second = source_contract.publication_digest(db)

        gates: dict[str, dict] = {}

        def gate(source: str, tag: str, article: Article, **kwargs) -> None:
            with store.database(True) as db:
                declaration = _synthetic_declaration(article, **kwargs)
                source_contract.register(db, declaration)
                source_contract.approve(
                    db,
                    article.source,
                    declaration.content_digest,
                    "合成审核员",
                    "仅合成数据核对",
                )
                outcome = source_contract.apply_batch(db, [article], "synth-importer")
                answer = _answerable(db, article.source, f"synth13{tag}v1")
                published = {
                    a.source
                    for a in source_contract.published_articles(db).values()
                }
            gates[source] = {
                "rejected": outcome["rejected"],
                "created": outcome["created"],
                "source_published": source in published,
                **answer,
            }

        unreviewed = _synthetic_article("synth13_unreviewed", "unrev")
        with store.database(True) as db:
            declaration = _synthetic_declaration(unreviewed)
            source_contract.register(db, declaration)
            outcome = source_contract.apply_batch(
                db, [unreviewed], "synth-importer"
            )
            answer = _answerable(db, unreviewed.source, "synth13unrevv1")
            published = {
                a.source for a in source_contract.published_articles(db).values()
            }
        gates[unreviewed.source] = {
            "rejected": outcome["rejected"],
            "created": outcome["created"],
            "source_published": unreviewed.source in published,
            **answer,
        }

        gate(
            "synth13_noright",
            "noright",
            _synthetic_article("synth13_noright", "noright"),
            publication_allowed=False,
        )
        gate(
            "synth13_missing",
            "missing",
            _synthetic_article("synth13_missing", "missing"),
            locations=False,
        )

        conflict_v1 = _synthetic_article("synth13_conflict", "conf", "v1")
        conflict_v2 = _synthetic_article("synth13_conflict", "conf", "v2")
        with store.database(True) as db:
            declaration = _synthetic_declaration(conflict_v1)
            source_contract.register(db, declaration)
            source_contract.approve(
                db,
                conflict_v1.source,
                declaration.content_digest,
                "合成审核员",
                "仅合成数据核对",
            )
            applied_v1 = source_contract.apply_batch(
                db, [conflict_v1], "synth-importer"
            )
            conflict = source_contract.apply_batch(
                db, [conflict_v2], "synth-importer"
            )
            answer_v2 = _answerable(
                db, conflict_v2.source, "synth13confv2"
            )
            active = {
                a.source: a.title
                for a in source_contract.published_articles(db).values()
            }
        gates[conflict_v2.source] = {
            "created_v1": applied_v1["created"],
            "rejected": conflict["rejected"],
            "created": conflict["created"],
            "source_published": conflict_v2.source in active,
            "active_version_title": active.get(conflict_v2.source),
            **answer_v2,
        }

        with store.database() as db:
            articles_by_source = source_contract.published_articles(db)
            synthetic_sources = {
                source: declaration_eval(db, source, article)
                for source, article in sorted(articles_by_source.items())
                if source.startswith("synth13_")
            }
    return {
        "synthetic": True,
        "sources": list(synthetic_sources.values()),
        "first_import": {
            "created": len(first["created"]),
            "skipped": dict(first["skipped"]),
            "rejected": dict(first["rejected"]),
        },
        "repeat_import": {
            "created": second["created"],
            "skipped": dict(second["skipped"]),
            "rejected": dict(second["rejected"]),
            "effective_passages_unchanged": after_first["passages"]
            == after_second["passages"]
            == baseline["passages"] + len(articles),
            "effective_relations_unchanged": after_first["relations"]
            == after_second["relations"]
            == baseline["relations"] + len(articles),
            "publication_digest_stable": digest_first == digest_second,
            "effective_passages": after_second["passages"],
            "effective_relations": after_second["relations"],
        },
        "gates": gates,
    }


def declaration_eval(con, source: str, article: Article) -> dict:
    digest = source_contract.article_digest(article)
    declaration = source_contract.contract(con, source, digest)
    if declaration is None:
        return {
            "source": source,
            "source_type": "unregistered",
            "review_status": "unreviewed",
        }
    return {
        "source": source,
        "source_type": declaration.source_type,
        "edition": declaration.edition,
        "review_status": declaration.review_status,
        "publication_allowed": declaration.publication_allowed,
        "preflight_reasons": list(source_contract.preflight(article, declaration)),
    }


def _analyse(profile: str) -> dict:
    with _temporary_database(profile):
        with store.database() as db:
            articles = source_contract.published_articles(db)
            review_states = store.review_states(db)
            units: dict[str, dict] = {}
            unit_relations: defaultdict[str, set] = defaultdict(set)
            relations: dict[tuple, dict] = {}
            missing_proof: list[dict] = []
            locator_sources: defaultdict[str, set] = defaultdict(set)
            locator_records: defaultdict[str, list] = defaultdict(list)
            source_rows: dict[str, dict] = {}
            entity_sources: defaultdict[str, dict] = defaultdict(dict)
            entity_names: dict[str, str] = {}
            raw_passages = 0
            raw_relations = 0

            for rid, article in sorted(articles.items()):
                digest = source_contract.article_digest(article)
                declaration = source_contract.contract(db, article.source, digest)
                if declaration is not None:
                    source_type = declaration.source_type
                    edition = declaration.edition
                    review_status = declaration.review_status
                    publication_allowed = declaration.publication_allowed
                    preflight = list(source_contract.preflight(article, declaration))
                    has_contract = True
                else:
                    source_type = "unregistered"
                    edition = None
                    review_status = review_states.get(rid, "prior_publication")
                    publication_allowed = None
                    preflight = ["unregistered_contract"]
                    has_contract = False
                verified_article = not preflight
                chinese = _cjk(article)
                row = source_rows.setdefault(
                    article.source,
                    {
                        "source": article.source,
                        "source_type": source_type,
                        "has_contract": has_contract,
                        "edition": edition,
                        "review_status": review_status,
                        "publication_allowed": publication_allowed,
                        "chinese": chinese,
                        "raw_passages": 0,
                        "effective_passages": 0,
                        "verified_effective_passages": 0,
                        "raw_relations": 0,
                        "effective_relations": 0,
                        "missing_proof_relations": 0,
                        "preflight_reasons": preflight,
                    },
                )
                for entity in article.entities:
                    entity_names.setdefault(entity.id, entity.name)
                    entity_sources[entity.id].setdefault(
                        article.source,
                        {
                            "source": article.source,
                            "source_type": source_type,
                            "edition": edition,
                            "review_status": review_status,
                            "pid": None,
                            "locator": None,
                        },
                    )

                for number, passage in enumerate(article.passages, 1):
                    raw_passages += 1
                    row["raw_passages"] += 1
                    pid = f"{rid}.{number}"
                    trace = source_contract.trace_citation(db, pid)
                    unit_key = trace["unit_key"]
                    locator = trace["locator"]
                    for entity_id in passage.entities:
                        entity_names.setdefault(
                            entity_id,
                            next(
                                (
                                    entity.name
                                    for entity in article.entities
                                    if entity.id == entity_id
                                ),
                                entity_id,
                            ),
                        )
                        item = entity_sources[entity_id].setdefault(
                            article.source,
                            {
                                "source": article.source,
                                "source_type": source_type,
                                "edition": edition,
                                "review_status": trace["review_status"],
                                "pid": pid,
                                "locator": locator,
                            },
                        )
                        if item["pid"] is None:
                            item["pid"] = pid
                            item["locator"] = locator
                            item["review_status"] = trace["review_status"]
                    locator_string = (
                        f"{locator['chapter']}|{locator['page']}|{locator['locator']}"
                        if locator
                        else None
                    )
                    if locator_string:
                        locator_sources[locator_string].add(article.source)
                        locator_records[locator_string].append(
                            (article.source, rid, pid)
                        )
                    unit_record = units.setdefault(
                        unit_key,
                        {
                            "unit_key": unit_key,
                            "source": article.source,
                            "source_type": source_type,
                            "edition": edition,
                            "review_status": review_status,
                            "locator": locator,
                            "verified": False,
                            "citations": [],
                        },
                    )
                    unit_record["verified"] = unit_record["verified"] or (
                        verified_article and locator is not None
                    )
                    if pid not in unit_record["citations"]:
                        unit_record["citations"].append(pid)

                    passage_relations = {
                        (r.subject, r.predicate, r.object)
                        for r in passage.relations
                    }
                    unit_relations[unit_key].add(
                        frozenset(passage_relations)
                    )
                    for index, relation in enumerate(passage.relations):
                        raw_relations += 1
                        row["raw_relations"] += 1
                        traced = source_contract.trace_relation(db, pid, index)
                        support_locator = traced["locator"]
                        reasons = list(preflight)
                        if support_locator is None:
                            reasons.append("missing_provenance")
                        if traced["support"] != pid:
                            reasons.append("support_revision_mismatch")
                        if declaration is not None and declaration.review_status != "approved":
                            reasons.append("unreviewed")
                        if not reasons:
                            reasons = []
                        key = (
                            unit_key,
                            relation.subject,
                            relation.predicate,
                            relation.object,
                        )
                        record = relations.get(key)
                        if record is None:
                            record = {
                                "relation_id": {
                                    "subject": relation.subject,
                                    "predicate": relation.predicate,
                                    "object": relation.object,
                                },
                                "direction": "subject->predicate->object",
                                "source": article.source,
                                "source_type": source_type,
                                "support": pid,
                                "support_revision": traced["revision"],
                                "source_version": traced["version"],
                                "edition": edition,
                                "review_status": traced["review_status"],
                                "locator": support_locator,
                                "unit_key": unit_key,
                                "supports": [pid],
                                "reasons": reasons,
                            }
                            relations[key] = record
                            row["effective_relations"] += 1
                            if reasons:
                                row["missing_proof_relations"] += 1
                                missing_proof.append(record)
                        else:
                            if pid not in record["supports"]:
                                record["supports"].append(pid)

                        entity_sources[relation.subject].setdefault(
                            article.source,
                            {
                                "source": article.source,
                                "source_type": source_type,
                                "edition": edition,
                                "review_status": traced["review_status"],
                                "pid": pid,
                                "locator": support_locator,
                            },
                        )
                        entity_sources[relation.object].setdefault(
                            article.source,
                            {
                                "source": article.source,
                                "source_type": source_type,
                                "edition": edition,
                                "review_status": traced["review_status"],
                                "pid": pid,
                                "locator": support_locator,
                            },
                        )

            for unit in units.values():
                row = source_rows[unit["source"]]
                row["effective_passages"] += 1
                if unit["verified"]:
                    row["verified_effective_passages"] += 1

            by_type: dict[str, dict] = {}
            for row in source_rows.values():
                bucket = by_type.setdefault(
                    row["source_type"],
                    {
                        "sources": 0,
                        "raw_passages": 0,
                        "effective_passages": 0,
                        "verified_effective_passages": 0,
                        "raw_relations": 0,
                        "effective_relations": 0,
                        "missing_proof_relations": 0,
                    },
                )
                bucket["sources"] += 1
                for field in (
                    "raw_passages",
                    "effective_passages",
                    "verified_effective_passages",
                    "raw_relations",
                    "effective_relations",
                    "missing_proof_relations",
                ):
                    bucket[field] += row[field]

            conflicts: list[dict] = []
            for locator_string, sources in sorted(locator_sources.items()):
                if len(sources) > 1:
                    conflicts.append(
                        {
                            "type": "same_locator_multiple_sources",
                            "locator": locator_string,
                            "sources": sorted(sources),
                            "citations": [
                                pid
                                for _, _, pid in sorted(
                                    locator_records[locator_string]
                                )
                            ],
                        }
                    )
            for unit_key, variants in sorted(unit_relations.items()):
                if len(variants) > 1:
                    conflicts.append(
                        {
                            "type": "same_unit_divergent_relations",
                            "unit_key": unit_key,
                            "variants": [
                                sorted(list(item))
                                for item in sorted(
                                    variants, key=lambda value: sorted(value)
                                )
                            ],
                        }
                    )

            cross_source = []
            for entity_id, by_source in entity_sources.items():
                if len(by_source) < 2:
                    continue
                evidence = []
                for source in sorted(by_source):
                    item = by_source[source]
                    evidence.append(
                        {
                            "source": source,
                            "source_type": item["source_type"],
                            "edition": item["edition"],
                            "review_status": item["review_status"],
                            "pid": item["pid"],
                            "locator_present": item["locator"] is not None,
                        }
                    )
                cross_source.append(
                    {
                        "entity_id": entity_id,
                        "entity_name": entity_names.get(entity_id),
                        "source_count": len(by_source),
                        "evidence": evidence,
                    }
                )
            cross_source.sort(key=lambda item: (-item["source_count"], item["entity_id"]))
            cross_source_non_hpo = [
                item
                for item in cross_source
                if sum(
                    not edge["source"].startswith("hpo_")
                    for edge in item["evidence"]
                )
                >= 2
                and any(
                    edge["source"].startswith("zh_")
                    for edge in item["evidence"]
                )
            ]

            non_hpo_chinese = {
                "sources": 0,
                "effective_passages": 0,
                "verified_effective_passages": 0,
                "effective_relations": 0,
                "missing_proof_relations": 0,
                "by_source_type": {},
            }
            hpo = {
                "sources": 0,
                "effective_passages": 0,
                "effective_relations": 0,
            }
            for row in source_rows.values():
                if row["source"].startswith("hpo_"):
                    hpo["sources"] += 1
                    hpo["effective_passages"] += row["effective_passages"]
                    hpo["effective_relations"] += row["effective_relations"]
                    continue
                if not row["chinese"]:
                    continue
                non_hpo_chinese["sources"] += 1
                non_hpo_chinese["effective_passages"] += row["effective_passages"]
                non_hpo_chinese["verified_effective_passages"] += row[
                    "verified_effective_passages"
                ]
                non_hpo_chinese["effective_relations"] += row["effective_relations"]
                non_hpo_chinese["missing_proof_relations"] += row[
                    "missing_proof_relations"
                ]
                bucket = non_hpo_chinese["by_source_type"].setdefault(
                    row["source_type"], {"sources": 0, "effective_passages": 0}
                )
                bucket["sources"] += 1
                bucket["effective_passages"] += row["effective_passages"]

            missing_sorted = sorted(
                missing_proof,
                key=lambda item: (
                    item["source"],
                    item["support"],
                    item["relation_id"]["predicate"],
                    item["relation_id"]["subject"],
                    item["relation_id"]["object"],
                ),
            )
            return {
                "schema": SCHEMA,
                "seed_profile": profile,
                "publication_digest": source_contract.publication_digest(db),
                "inventory": {
                    "sources": len(source_rows),
                    "raw_passages": raw_passages,
                    "effective_passages": len(units),
                    "verified_effective_passages": sum(
                        1 for unit in units.values() if unit["verified"]
                    ),
                    "raw_relations": raw_relations,
                    "effective_relations": len(relations),
                    "missing_proof_relations": len(missing_sorted),
                    "conflicts": len(conflicts),
                },
                "source_types": {
                    key: by_type[key] for key in sorted(by_type)
                },
                "sources": [
                    source_rows[source] for source in sorted(source_rows)
                ],
                "non_hpo_chinese_coverage": non_hpo_chinese,
                "hpo_projection": hpo,
                "missing_proof_relations": {
                    "total": len(missing_sorted),
                    "sample": missing_sorted[:50],
                },
                "cross_source_examples": cross_source[:5],
                "cross_source_examples_non_hpo": cross_source_non_hpo[:5],
                "conflicts": conflicts[:50],
            }


def build_report(profile: str = "zhmix") -> dict:
    report = _analyse(profile)
    report["import_consistency"] = _import_consistency()
    return report


def render_summary(report: dict) -> str:
    inv = report["inventory"]
    lines = [
        f"# Issue #13 来源治理报告（profile={report['seed_profile']}）",
        "",
        f"- 发布摘要：`{report['publication_digest']}`",
        f"- 来源数：{inv['sources']}；原始段落 {inv['raw_passages']} → 有效独立段落 {inv['effective_passages']}；原始关系 {inv['raw_relations']} → 有效关系 {inv['effective_relations']}",
        f"- 有完整出处与已审核契约的有效段落：{inv['verified_effective_passages']}；缺证关系：{inv['missing_proof_relations']}；冲突记录：{inv['conflicts']}",
        "",
        "## 来源类型分布",
        "",
        "| 类型 | 来源 | 有效独立段落 | 可溯源段落 | 有效关系 | 缺证关系 |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name, row in report["source_types"].items():
        lines.append(
            f"| {name} | {row['sources']} | {row['effective_passages']} | {row['verified_effective_passages']} | {row['effective_relations']} | {row['missing_proof_relations']} |"
        )
    chinese = report["non_hpo_chinese_coverage"]
    lines.extend(
        [
            "",
            "## 非 HPO 中文资料覆盖（单列）",
            "",
            f"- 来源 {chinese['sources']}，有效独立段落 {chinese['effective_passages']}，其中契约可溯源 {chinese['verified_effective_passages']}，有效关系 {chinese['effective_relations']}，缺证关系 {chinese['missing_proof_relations']}。",
            f"- HPO 投影另计：来源 {report['hpo_projection']['sources']}，有效段落 {report['hpo_projection']['effective_passages']}，有效关系 {report['hpo_projection']['effective_relations']}。",
            "",
            "## 跨来源示例",
            "",
        ]
    )
    non_hpo_examples = report.get("cross_source_examples_non_hpo", [])
    lines.append("非 HPO 中文相关：")
    for item in non_hpo_examples:
        sources = "、".join(edge["source"] for edge in item["evidence"])
        lines.append(
            f"- `{item['entity_id']}`（{item['entity_name']}）跨 {item['source_count']} 个来源：{sources}"
        )
    if not non_hpo_examples:
        lines.append("- 无")
    lines.append("")
    lines.append("整体前 3：")
    for item in report["cross_source_examples"][:3]:
        lines.append(
            f"- `{item['entity_id']}`（{item['entity_name']}）跨 {item['source_count']} 个来源"
        )
    lines.extend(["", "## 重复导入与门禁一致性（合成样片）", ""])
    consistency = report["import_consistency"]
    repeat = consistency["repeat_import"]
    lines.append(
        f"- 首次导入创建 {consistency['first_import']['created']}；重复导入创建 {len(repeat['created'])}、跳过 {len(repeat['skipped'])}；有效段落/关系不变={repeat['effective_passages_unchanged']}/{repeat['effective_relations_unchanged']}；发布摘要稳定={repeat['publication_digest_stable']}。"
    )
    for source, gate in consistency["gates"].items():
        lines.append(
            f"- 门禁 `{source}`：rejected={gate['rejected']}，source_published={gate['source_published']}，answerable={gate['answerable']}。"
        )
    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile", default="zhmix")
    parser.add_argument(
        "--format", choices=("json", "summary"), default="json"
    )
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    report = build_report(args.profile)
    if args.format == "summary":
        text = render_summary(report)
        if args.out:
            args.out.write_text(text, encoding="utf8")
        print(text, end="")
        return
    payload = json.dumps(report, ensure_ascii=False, sort_keys=True, indent=2) + "\n"
    if args.out:
        args.out.write_text(payload, encoding="utf8")
    print(payload, end="")


if __name__ == "__main__":
    main()