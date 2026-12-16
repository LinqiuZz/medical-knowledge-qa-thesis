"""Submit one local, public demo question and verify its actual Langfuse record."""

import os
import re
import time

import httpx
from langfuse import Langfuse


def main():
    base = "http://127.0.0.1:3000"
    if os.environ.get("LANGFUSE_BASE_URL") != base:
        raise RuntimeError("Run deploy/langfuse/connect.ps1 in this shell first")
    question = "P波是什么？"
    with httpx.Client(trust_env=False, timeout=30) as web:
        result = web.post(
            "http://127.0.0.1:8791/api/qa",
            json={
                "question": question,
                "decision": "trained",
                "generator": "extract",
                "semantic": False,
                "save_history": False,
            },
        ).raise_for_status().json()
    trace_id = result["trace"].get("langfuse", "")
    if not re.fullmatch(r"[a-f0-9]{32}", trace_id):
        raise RuntimeError("No Langfuse trace ID. Check HeartQA startup configuration.")
    client = Langfuse(base_url=base, environment="heartqa")
    try:
        rows = []
        for _ in range(20):
            rows = client.api.observations.get_many(
                trace_id=trace_id,
                fields="core,basic,io,metadata",
                expand_metadata=True,
                limit=100,
            ).data
            roots = [row for row in rows if row.name == "heartqa.qa"]
            meta = (roots[0].metadata or {}) if len(roots) == 1 else {}
            if len(roots) == 1 and len(rows) >= 1 + len(meta.get("nodes") or []):
                break
            time.sleep(2)
        roots = [row for row in rows if row.name == "heartqa.qa"]
        if len(roots) != 1:
            raise RuntimeError(f"Expected one root observation for {trace_id}")
        row = roots[0]
        meta = row.metadata or {}
        nodes = meta.get("nodes") or []
        children = [item for item in rows if item.name.startswith("node.")]
        if (
            len(children) != len(nodes)
            or sorted(item.name for item in children)
            != sorted("node." + item["name"] for item in nodes)
            or any(item.parent_observation_id != row.id for item in children)
        ):
            raise RuntimeError("Stored node observations do not match the execution")
        if (
            row.environment != "heartqa"
            or row.name != "heartqa.qa"
            or row.trace_id != trace_id
            or row.parent_observation_id
            or row.input
            or row.output
            or row.user_id
            or question in str(meta)
            or (result.get("answer") and result["answer"] in str(meta))
            or meta.get("status") != result["status"]
            or meta.get("citations") != len(result["citations"])
            or not meta.get("parts")
            or meta["parts"][0]["decision"] != "trained"
            or any(
                item.input
                or item.output
                or item.user_id
                or question in str(item.metadata)
                or (result.get("answer") and result["answer"] in str(item.metadata))
                for item in rows
            )
            or any("elapsed_ms" not in item or item["elapsed_ms"] < 0 for item in nodes)
        ):
            raise RuntimeError("Unexpected fields in stored observation")
        print(
            "Verified",
            trace_id,
            row.name,
            meta["status"],
            meta["citations"],
            len(children),
            "node spans",
        )
    finally:
        client.shutdown()


if __name__ == "__main__":
    main()
