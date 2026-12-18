"""Explicit and reversible upgrade of unmodified teaching sources from 2b2fbc1."""

import argparse
import hashlib
import json

from . import backup, store
from .models import Article


def upgrade(apply=False):
    root = store.ROOT / "data"
    baseline = json.loads((root / "seed-baseline.json").read_text(encoding="utf-8"))
    if not store.path().is_file():
        raise FileNotFoundError("请先启动一次应用初始化资料库")
    replacements = []
    skipped = []
    with store.database(write=apply) as db:
        review = store.review_states(db)
        for name in ("knowledge", "wiki-extra"):
            for item in json.loads((root / f"{name}.json").read_text(encoding="utf-8")):
                article = Article.model_validate(item)
                source = article.source
                rid = store.active(db, source)
                if not rid:
                    skipped.append(source)
                    continue
                row = store.info(db, rid)
                current = Article.model_validate_json(row["article"])
                if current == article:
                    continue
                digest = hashlib.sha256(current.model_dump_json().encode()).hexdigest()
                draft = db.execute(
                    "SELECT 1 FROM revision WHERE source=? AND state='draft'", (source,)
                ).fetchone()
                if (
                    digest != baseline.get(source)
                    or row["version"] != 1
                    or review.get(rid) != "teaching_seed"
                    or draft
                ):
                    skipped.append(source)
                else:
                    replacements.append((rid, article))
        saved = None
        if apply and replacements:
            saved = backup.snapshot()
            for rid, article in replacements:
                new = store.create(db, article, rid, "demo-seed")
                store.publish(db, new, "demo-seed")
    return {
        "apply": apply,
        "sources": [a.source for _, a in replacements],
        "skipped": skipped,
        "backup": str(saved) if saved else None,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--apply", action="store_true", help="备份并发布新版本，随后请重启服务同步图谱"
    )
    print(json.dumps(upgrade(parser.parse_args().apply), ensure_ascii=False, indent=2))
