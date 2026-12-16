"""Audit the Chinese evidence against frozen public HTML blocks and live graph."""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path

from app import store
from app.models import Article
from app.terms import norm

from .hpo_eval import audit
from .hpo_eval import dataset as previous

PINS = {
    "zh-cardiology": "c0c310e29a38214bc1301ca13d032bafbd6fb762cb30c25a7f7a97b08b9cf1bd",
    "zh-sources": "5107903b6ae55ceaf9a05a8d22860ceb1414a38b690bf3610f79cd518606468b",
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def frozen(name):
    raw = (store.ROOT / "data" / (name + ".json")).read_bytes().replace(b"\r\n", b"\n")
    if sha(raw) != PINS[name]:
        raise ValueError("Changed Chinese snapshot: " + name)
    return json.loads(raw)


def corpus():
    _, items = previous()
    for obj in frozen("zh-cardiology"):
        a = Article.model_validate(obj)
        if a.source in items or not a.source.startswith("zh_"):
            raise ValueError(a.source)
        items[a.source] = a
    return items


def verify(items, directory=None, *, download=False):
    meta = frozen("zh-sources")
    refs = meta["pages"]
    sources = {k: a for k, a in items.items() if k.startswith("zh_")}
    if sources.keys() != refs.keys() or len({r["url"] for r in refs.values()}) != len(
        refs
    ):
        raise ValueError("Missing or duplicate sources")
    counts = Counter()
    blocks, labels, edges = set(), set(), set()
    changed_html = []
    for key, a in sources.items():
        ref = refs[key]
        if str(a.url) != ref["url"] or a.title not in ref["title"]:
            raise ValueError(key)
        if directory is not None:
            from bs4 import BeautifulSoup

            path = directory / (key + ".html")
            if download and not path.exists():
                import httpx

                directory.mkdir(exist_ok=True, parents=True)
                raw = (
                    httpx.get(ref["url"], timeout=30, follow_redirects=True)
                    .raise_for_status()
                    .content
                )
                path.write_bytes(raw)
            raw = path.read_bytes()
            if sha(raw) != ref["html_sha256"]:
                changed_html.append(key)
            soup = BeautifulSoup(raw, "html.parser")
            if soup.title.get_text(" ", strip=True) != ref["title"]:
                raise ValueError("Page title changed: " + key)
            texts = [
                "".join(e.get_text(" ", strip=True).split())
                for e in soup.select(meta["blocks"])
            ]
        for p, location in zip(a.passages, ref["blocks"], strict=True):
            n = location["block"]
            if (
                meta["checked"] not in p.section
                or f"内容块 {n} ·" not in p.section
                or norm(p.summary) in labels
            ):
                raise ValueError((key, p.section))
            if directory is not None:
                block = texts[n - 1]
                if sha(block.encode()) != location["sha256"] or p.excerpt not in block:
                    raise ValueError(("Source block or quote changed", key, n))
            blocks.add((key, location["sha256"]))
            labels.add(norm(p.summary))
            for r in p.relations:
                edges.add((r.subject, r.predicate, r.object))
                counts[r.predicate] += 1
    return {
        "pages": len(refs),
        "distinct_blocks": len(blocks),
        "summaries": len(labels),
        "relations": counts.total(),
        "distinct_edges": len(edges),
        "predicates": len(counts),
        "verified_html": directory is not None,
        "page_hash_changes": changed_html,
        "hashes": PINS,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", type=Path, required=True)
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    items = corpus()
    result = verify(items, args.inputs, download=args.download)
    if args.live:
        result["inventory"] = audit(items)[2]
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if args.out:
        args.out.write_bytes((text + "\n").encode())
    print(text)
