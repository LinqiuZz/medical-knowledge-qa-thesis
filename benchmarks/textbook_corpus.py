"""Rebuild or verify the Open RN plain-text shelf from the NLM OA BITS XML."""

import argparse
import gzip
import hashlib
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parents[1] / "data" / "books"
# Official archives listed by https://ftp.ncbi.nlm.nih.gov/pub/litarch/file_list.txt
BOOKS = {
    "openrnas": ("进阶护理技能", "f8/62", "594492"),
    "openrnns2e": ("护理技能", "14/eb", "596735"),
    "openrnmt2e": ("医学术语", "88/05", "607454"),
    "openrnha": ("健康问题与疾病护理", "b9/2a", "613078"),
    "openrnnf2e": ("基础护理", "89/91", "610815"),
    "openrnnhp": ("健康促进护理", "45/dd", "615319"),
}
CC = "https://creativecommons.org/licenses/by/4.0/"


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def content(node):
    return " ".join("".join(node.itertext()).split()) if node is not None else ""


def chapter_number(key):
    match = re.match(r"ch(\d+)", key)
    if match:
        return int(match[1])
    numbers = {"i": 1, "v": 5, "x": 10}
    n = key[2:]
    return sum(
        -numbers[c] if i + 1 < len(n) and numbers[c] < numbers[n[i + 1]] else numbers[c]
        for i, c in enumerate(n)
    )


def paragraphs(body):
    def walk(node, section, title, anchor):
        if node.tag == "sec":
            heading = content(node.find("title"))
            if re.search(
                "learning objectives|learning activities|answer key|references|checklist|spotlight application|putting it all together|case study|interactive learning|apply what you|review questions",
                heading,
                re.IGNORECASE,
            ):
                return
            section = content(node.find("label")) or section
            title = heading or title
            anchor = node.get("id") or anchor
        for child in node:
            if child.tag == "p":
                if any(
                    x.tag
                    in {
                        "disp-quote",
                        "attrib",
                        "table-wrap",
                        "fig",
                        "ref-list",
                        "boxed-text",
                    }
                    for x in child.iter()
                ):
                    continue
                text = content(child)
                if len(text) < 50 or re.match(
                    r"(?:Video|Figure|Table|Read more|View the|Click |Visit |https?://|See Figure|Review the)",
                    text,
                    re.IGNORECASE,
                ):
                    continue
                if len(text) > 6000:
                    continue
                yield section, title, anchor, text
            elif child.tag in {"sec", "list", "list-item"}:
                yield from walk(child, section, title, anchor)

    yield from walk(body, "", "", "")


def build(inputs):
    titles = json.loads((BASE / "titles.json").read_bytes())
    manifest = {}
    output = []
    seen = set()
    for key, (name, sub, number) in BOOKS.items():
        archive = f"{key}_NBK{number}.tar.gz"
        record = {
            "name": name,
            "url": f"https://www.ncbi.nlm.nih.gov/books/NBK{number}/",
            "archive": f"https://ftp.ncbi.nlm.nih.gov/pub/litarch/{sub}/{archive}",
            "license": CC,
            "chapters": {},
        }
        manifest[key] = record
        folder = inputs / key
        expected = {k.split("/")[1] for k in titles if k.startswith(key + "/")}
        discovered = set()
        for path in folder.glob("*.nxml"):
            root = ET.parse(path).getroot()
            if (
                root.get("content-type") in {"chapter", "part"}
                and content(root.find(".//book-part-meta/title-group/title")).upper()
                != "ANSWER KEY"
            ):
                discovered.add(path.stem)
        if discovered != expected:
            raise ValueError((key, discovered ^ expected))
        for slug in sorted(expected, key=chapter_number):
            raw = (folder / (slug + ".nxml")).read_bytes()
            root = ET.fromstring(raw)
            meta = root.find("book-meta")
            license = meta.find("permissions/license").get(
                "{http://www.w3.org/1999/xlink}href"
            )
            if (
                license.replace("http://", "https://") != CC
                or meta.findtext("book-id") != key
                or root.get("id") != slug
            ):
                raise ValueError(slug)
            record.update(
                title=meta.findtext("book-title-group/book-title"),
                year=meta.findtext("pub-date/year"),
                edition=meta.findtext("edition", "1st"),
                publisher=meta.findtext("publisher/publisher-name"),
                author=meta.findtext("contrib-group/contrib/collab"),
                editors=[
                    " ".join(
                        (x.findtext("name/given-names"), x.findtext("name/surname"))
                    )
                    for x in meta.findall(
                        "contrib-group/contrib[@contrib-type='editor']"
                    )
                ],
            )
            chapter = {
                "number": chapter_number(slug),
                "name": titles[key + "/" + slug],
                "title": content(root.find(".//book-part-meta/title-group/title")),
                "sha256": sha(raw),
                "count": 0,
            }
            record["chapters"][slug] = chapter
            for i, (part, heading, anchor, text) in enumerate(
                paragraphs(root.find(".//body")), 1
            ):
                normalized = re.sub(r"\W+", "", text.casefold())
                # Exclude conflicting descriptions of pulmonary blood flow, plus media credits.
                if (
                    key == "openrnmt2e" and slug == "ch9cardio" and i in {13, 16}
                ) or re.search(
                    r"licensed under|CC BY|creativecommons\.org|©", text, re.IGNORECASE
                ):
                    continue
                if not normalized or normalized in seen:
                    continue
                seen.add(normalized)
                output.append([key, slug, i, part, heading, anchor, text])
                chapter["count"] += 1
            if not chapter["count"]:
                raise ValueError(slug)
        record["count"] = sum(c["count"] for c in record["chapters"].values())
    return manifest, output


def encode(rows):
    return "".join(
        json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n" for r in rows
    ).encode()


def audit(inputs=None):
    meta = json.loads((BASE / "index.json").read_bytes())
    raw = gzip.decompress((BASE / "body.jsonl.gz").read_bytes())
    if sha(raw) != meta["body_sha256"]:
        raise ValueError("Invalid textbook content hash")
    rows = [json.loads(line) for line in raw.splitlines()]
    if inputs and (meta["books"], rows) != build(inputs):
        raise ValueError("Upstream chapter mismatch")
    print(
        len(meta["books"]),
        "books",
        sum(len(b["chapters"]) for b in meta["books"].values()),
        "chapters",
        len(rows),
        "blocks",
    )
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", type=Path)
    parser.add_argument("--build", action="store_true")
    args = parser.parse_args()
    if args.build:
        if not args.inputs:
            parser.error(
                "--build requires --inputs pointing to the six extracted archives"
            )
        books, items = build(args.inputs)
        data = encode(items)
        (BASE / "index.json").write_bytes(
            (
                json.dumps(
                    {"books": books, "body_sha256": sha(data)},
                    ensure_ascii=False,
                    indent=2,
                )
                + "\n"
            ).encode()
        )
        (BASE / "body.jsonl.gz").write_bytes(gzip.compress(data, mtime=0))
    audit(args.inputs)
