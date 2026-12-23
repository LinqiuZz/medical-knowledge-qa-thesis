"""Reproducible non-medical load test on a disposable database. Run as a module."""

import json
import os
import sqlite3
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from time import perf_counter

from fastapi.testclient import TestClient

from app import store
from app.main import app
from app.models import Article

from . import eval_auth
from .run import timing


def seed():
    with store.database(True) as db:
        # Drop the seeded projection only inside this isolated temporary database.
        for rid in store.active_ids(db):
            store.retire(db, rid, "bench")
        for j in range(10):
            codes = [f"LOAD{j * 30 + k:04}" for k in range(30)]
            article = Article.model_validate(
                {
                    "source": f"bench{j}",
                    "title": "合成性能测试",
                    "publisher": "工程测试",
                    "url": "https://example.org/fixture",
                    "entities": [{"id": c, "name": c, "kind": "合成"} for c in codes],
                    "passages": [
                        {
                            "entities": [codes[i % 30]],
                            "terms": [codes[i % 30]],
                            "section": str(i),
                            "excerpt": f"demo {i}",
                            "summary": f"{codes[i % 30]} 为合成负载样例 {i}。",
                            "kind": "definition",
                        }
                        for i in range(100)
                    ],
                }
            )
            store.publish(db, store.create(db, article, None, "bench"), "bench")
        records = store.published(db)
        assert (
            len(store.cards(records)) == 1000 and len(store.catalogue(records)) == 300
        )


def main():
    with tempfile.TemporaryDirectory() as tmp:
        os.environ["ECG_DB"] = str(Path(tmp) / "scale.sqlite3")
        os.environ.pop("NEO4J_URI", None)
        with TestClient(app) as c:
            seed()
            eval_auth.ensure_disposable_admin(c)

            def query(n):
                code = f"LOAD{(n * 37) % 300:04}"
                start = perf_counter()
                result = (
                    c.post(
                        "/api/qa",
                        headers=eval_auth.marker(c, "scale"),
                        json={"question": code + " 是什么？", "mode": "rag"}
                    )
                    .raise_for_status()
                    .json()
                )
                elapsed = round((perf_counter() - start) * 1000, 3)
                return [
                    result["trace"]["retrieval_ms"],
                    elapsed,
                    result["status"] == "answered" and code in result["answer"],
                ]

            for n in range(8):
                query(n)
            output = {
                "sqlite": sqlite3.sqlite_version,
                "segments": 1000,
                "entities": 300,
                "warmup": 8,
            }
            for concurrency, count in ((1, 30), (5, 100)):
                with ThreadPoolExecutor(concurrency) as pool:
                    results = list(pool.map(query, range(count)))
                output[str(concurrency)] = {
                    "lookup_ms": timing([r[0] for r in results]),
                    "full_ms": timing([r[1] for r in results]),
                    "errors": sum(not r[2] for r in results),
                }
            print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
