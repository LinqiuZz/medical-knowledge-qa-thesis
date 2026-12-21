"""Offline replay on one seeded SQLite database across local revisions."""
import json
import os
import runpy
import sys
from pathlib import Path
from time import perf_counter
from unittest.mock import patch

from app import gateway, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks.evidence_pairs import git_binding


def replay(db):
    os.environ.update(ECG_DB=str(db), ECG_SEED_PROFILE="textbooks")
    if not db.exists():
        store.init()
    cases = runpy.run_path("tests/test_paired_evidence.py")["CASES"]
    for text in (*cases, "P波是什么？", "心房颤动向上查两级上位表型是什么", "QT间期起点所在波群是什么"):
        for limit in (4, 16):
            q = Question(question=text, mode="rag", decision="local", semantic=False,
                         rerank=False, generator="extract", candidate_limit=limit, save_history=False)
            with (
                patch.object(gateway, "post", side_effect=AssertionError("external call")) as post,
                patch.object(gateway, "stream", side_effect=AssertionError("external call")) as stream,
            ):
                start = perf_counter()
                result = workflow.answer(q, Recall(None))
                elapsed = (perf_counter() - start) * 1000
                assert not post.called and not stream.called
            trace = result["trace"]
            yield {"text": text, "budget": limit, "status": result["status"],
                   "answer": result["answer"], "claims": result["claims"],
                   "citations": [card["id"] for card in result["citations"]],
                   "candidates": trace.get("final_candidates"), "paths": trace.get("paths"),
                   "gap": trace.get("gap"), "elapsed_ms": round(elapsed, 2)}


if __name__ == "__main__":
    rows = list(replay(Path(sys.argv[1])))
    output = {**git_binding(), "rows": rows}
    Path(sys.argv[2]).write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf8")