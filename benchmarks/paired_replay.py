"""Offline replay on one seeded SQLite database across local revisions."""
import json
import os
import runpy
import sys
from pathlib import Path

from app import store, workflow
from app.models import Question
from app.recall import Recall

def replay(db):
    os.environ.update(ECG_DB=str(db), ECG_SEED_PROFILE="textbooks")
    if not db.exists():
        store.init()
    cases = runpy.run_path("tests/test_paired_evidence.py")["CASES"]
    for text in (*cases, "P波是什么？", "心房颤动向上查两级上位表型是什么", "QT间期起点所在波群是什么"):
        for limit in (4, 16):
            q = Question(question=text, mode="rag", decision="local", semantic=False,
                         rerank=False, generator="extract", candidate_limit=limit, save_history=False)
            result = workflow.answer(q, Recall(None))
            trace = result["trace"]
            yield {"text": text, "budget": limit, "status": result["status"],
                   "answer": result["answer"], "claims": result["claims"],
                   "citations": [card["id"] for card in result["citations"]],
                   "candidates": trace.get("final_candidates"), "paths": trace.get("paths"),
                   "elapsed_ms": trace.get("elapsed_ms")}

if __name__ == "__main__":
    rows = list(replay(Path(sys.argv[1])))
    Path(sys.argv[2]).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf8")
