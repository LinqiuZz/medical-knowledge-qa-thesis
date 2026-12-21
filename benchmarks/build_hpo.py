"""Project an immutable bilingual index from the two pinned upstream releases."""

import argparse
import csv
import hashlib
import re
from collections import Counter
from functools import cache
from pathlib import Path

import httpx

from app.phenotypes import FILE, PINS, RELEASE, ROOTS, digest, dump


def read_inputs(directory, download):
    directory.mkdir(exist_ok=True, parents=True)
    for name, (url, sha) in PINS.items():
        path = directory / name
        if not path.exists() and download:
            raw = (
                httpx.get(url, timeout=90, follow_redirects=True)
                .raise_for_status()
                .content
            )
            if hashlib.sha256(raw).hexdigest() != sha:
                raise ValueError("Unexpected download: " + name)
            path.write_bytes(raw)
        if hashlib.sha256(path.read_bytes()).hexdigest() != sha:
            raise ValueError("Upstream digest mismatch: " + name)


def parse(directory):
    with (directory / "zh.tsv").open(encoding="utf8", newline="") as stream:
        zh = {
            row["subject_id"]: row
            for row in csv.DictReader(stream, delimiter="\t")
            if row["predicate_id"] == "rdfs:label"
            and row["translation_status"] == "OFFICIAL"
            and row["source_language"] == "en"
            and row["translation_language"] == "zh"
        }
    terms = {}
    lines = (directory / "hp.obo").read_text(encoding="utf8").splitlines()
    if "data-version: hp/releases/" + RELEASE not in lines[:10]:
        raise ValueError("Wrong HPO version")
    for index, line in enumerate(lines):
        if line != "[Term]":
            continue
        fields = {}
        parents = []
        offset = index + 1
        while offset < len(lines) and lines[offset]:
            key, _, value = lines[offset].partition(": ")
            if key == "is_a":
                parents.append(value.split()[0])
            fields[key] = value
            offset += 1
        if fields.get("is_obsolete") == "true":
            continue
        key = fields["id"]
        text = re.fullmatch(r'"(.*)" \[.*\]', fields.get("def", ""))
        translation = zh.get(key, {})
        label = (
            translation.get("translation_value", "")
            if translation.get("source_value") == fields["name"]
            else ""
        )
        if not re.search(r"[\u4e00-\u9fff]", label) or len(label) > 90 or "。" in label:
            label = ""
        terms[key] = {
            "id": key,
            "line": index + 1,
            "name": fields["name"],
            "zh": label,
            "definition": text[1] if text else "",
            "parents": parents,
        }
    return terms


def select(terms):
    @cache
    def roots(k):
        if k in ROOTS:
            return frozenset([k])
        return frozenset().union(*(roots(p) for p in terms[k]["parents"]))

    accepted = {}
    reasons = Counter()
    seen = set()
    for key, t in sorted(terms.items()):
        if not roots(key):
            continue
        d = t["definition"]
        norm = re.sub(r"[\W_]+", "", d.casefold())
        if not t["zh"] or not 2 <= len(t["zh"]) <= 80 or len(t["name"]) > 120:
            reasons["no_aligned_label"] += 1
        elif (
            not 60 <= len(d) <= 1000
            or len(re.findall(r"[a-zA-Z]+", d)) < 9
            or not d.endswith((".", "!", "?"))
        ):
            reasons["short_missing_or_malformed"] += 1
        elif norm in seen:
            reasons["duplicate"] += 1
        elif not t["parents"] or len(t["parents"]) != len(set(t["parents"])):
            raise ValueError("Invalid direct parents: " + key)
        else:
            accepted[key] = {**t, "branches": sorted(roots(key))}
            seen.add(norm)
    edges = {p for t in accepted.values() for p in t["parents"]}
    index_only = {
        k: {f: terms[k][f] for f in ("id", "zh", "name")}
        for k in sorted(edges - accepted.keys())
    }
    return {
        "release": RELEASE,
        "excluded": dict(reasons),
        "terms": accepted,
        "index_only": index_only,
    }


def build(directory, download=False):
    read_inputs(directory, download)
    return select(parse(directory))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", type=Path, required=True)
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--out", type=Path)
    options = parser.parse_args()
    result = build(options.inputs, options.download)
    if options.out:
        options.out.write_bytes(dump(result))
    elif FILE.read_bytes().replace(b"\r\n", b"\n") != dump(result):
        raise ValueError("Bundled records differ from upstream extraction")
    print(
        len(result["terms"]),
        len(result["index_only"]),
        result["excluded"],
        digest(result),
    )
