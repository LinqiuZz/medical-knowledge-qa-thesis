"""Read-only HPO projection. A term with a definition is one passage, regardless of edge count."""

import hashlib
import json
from pathlib import Path

from .models import Article, Entity, Passage, Relation

FILE = Path(__file__).resolve().parents[1] / "data" / "hpo.json"
RELEASE = "2026-12-09"
PINS = {
    "hp.obo": (
        "https://raw.githubusercontent.com/obophenotype/human-phenotype-ontology/c4d36cbb9e567363432f784ae04ef71436c1d9f9/hp.obo",
        "af1b95a96840e915d9560005d736443c106d3fc6274f1e88b4536e8089ea53b4",
    ),
    "zh.tsv": (
        "https://raw.githubusercontent.com/obophenotype/hpo-translations/f2ac721931906eafbffc95adfc1d5ef034bb752b/babelon/hp-zh.babelon.tsv",
        "64a30d5f065e1180fa6a30c192dd84aa403cd1b44f2b24ee883fcde948b1ca53",
    ),
}
SHA = "f6de1f9113ffe965a9f7e7bf1c0e1e58a8ea40378fa39bdca8c85de12ae133b4"
ROOTS = {"HP:0001626": "心血管", "HP:0001871": "血液与造血", "HP:0002086": "呼吸"}
UP = "直接上位表型"
# Explicit identity crosswalk, never infer equivalent concepts from a substring.
BRIDGE = {
    "HP:0000822": "HTN",
    "HP:0001649": "TACHY",
    "HP:0001650": "ASV",
    "HP:0001653": "MR",
    "HP:0001662": "BRADY",
    "HP:0001688": "SBRAD",
    "HP:0001718": "MS",
    "HP:0004756": "VT",
    "HP:0005110": "AFIB",
    "HP:0005180": "TR",
    "HP:0006682": "PVC",
    "HP:0006699": "PAC",
    "HP:0011675": "ARR",
    "HP:0011703": "STACH",
}


def dump(data):
    return (
        json.dumps(data, ensure_ascii=False, sort_keys=True, indent=1) + "\n"
    ).encode()


def digest(data):
    return hashlib.sha256(dump(data)).hexdigest()


def read():
    data = json.loads(FILE.read_bytes())
    if data["release"] != RELEASE or digest(data) != SHA:
        raise ValueError("HPO projection does not match its pinned inputs")
    return data


def entity_id(k):
    return BRIDGE.get(k, k.replace(":", "_"))


def source_id(k):
    return k.replace("HP:", "hpo_")


def articles(base):
    data = read()
    labels = {**data["index_only"], **data["terms"]}

    def node(key):
        t = labels[key]
        ident = entity_id(key)
        name = t["zh"] or t["name"]
        original = base.get(ident, {})
        return Entity(
            id=ident,
            name=original.get("name", name),
            kind=original.get(
                "kind", "HPO 表型" if key in data["terms"] else "HPO 关联索引"
            ),
            aliases=list(dict.fromkeys([key, name, t["name"]])),
        )

    for key, t in data["terms"].items():
        main = node(key)
        parents = [node(p) for p in t["parents"]]
        refs = "、".join(p.name for p in parents)
        heading = f"{t['zh']}（{key}）的直接上位表型为{refs}。"
        summary = heading + "HPO 英文定义为 “" + t["definition"] + "”"
        excerpt = (
            t["definition"]
            + "\n"
            + "\n".join(f"is_a: {p} ! {labels[p]['name']}" for p in t["parents"])
        )
        passage = Passage(
            kind="context" if key in BRIDGE else "definition",
            section=f"{key} · hp.obo L{t['line']} · def / is_a",
            summary=summary,
            excerpt=excerpt,
            terms=list(
                dict.fromkeys([t["zh"], t["name"], key, *[p.name for p in parents]])
            ),
            entities=[main.id, *[p.id for p in parents]],
            relations=[
                Relation(subject=main.id, predicate=UP, object=p.id) for p in parents
            ],
        )
        yield Article(
            source=source_id(key),
            title=f"{t['zh']} · {key}",
            publisher=f"Human Phenotype Ontology Consortium · HPO {RELEASE}",
            url="https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F"
            + key.replace(":", "_"),
            entities=[main, *parents],
            passages=[passage],
        )
