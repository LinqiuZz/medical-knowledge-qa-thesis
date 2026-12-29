"""Offline local tool demo and paired public regression. No persisted questions."""
import argparse
import hashlib
import json
import os
import tempfile
from pathlib import Path
from time import perf_counter


def demo_app(app):
    """Limit alternative answers to the local demo's QA and stream requests."""
    from app.retrieval_tools import offline_replay

    async def wrapped(scope, receive, send):
        active = scope["type"] == "http" and scope["path"] in {"/api/qa", "/api/qa/stream"}
        token = offline_replay.set(active)
        try:
            await app(scope, receive, send)
        finally:
            offline_replay.reset(token)

    return wrapped


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--web", action="store_true", help="在临时库中启动本地 Vue 问答演示")
    modes.add_argument("--interactive", action="store_true", help="在本地逐题体验工具补查")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as folder:
        for key in list(os.environ):
            if key.endswith("_API_KEY") or key.startswith(("NEO4J_", "LANGFUSE_", "HEARTQA_", "SMTP_", "ECG_")):
                os.environ.pop(key)
        os.environ.update(ECG_DB=str(Path(folder) / "demo.db"), ECG_SEED_PROFILE="textbooks")
        if args.web:
            import sys
            import uvicorn

            def deny_outbound(event, args):
                if event == "socket.connect" and isinstance(args[1], tuple):
                    raise PermissionError("Network disabled in the offline demo")

            os.environ["ECG_ATTACHMENT_DIR"] = str(Path(folder) / "uploads")
            sys.addaudithook(deny_outbound)
            from app.main import create_app

            print("本地工具实验 · 临时数据将在退出时清除 · http://127.0.0.1:8765/#ask", flush=True)
            uvicorn.run(demo_app(create_app()), host="127.0.0.1", port=8765,
                        access_log=False, proxy_headers=False)
            return
        from app import retrieval_tools, store, workflow
        from app.models import Question
        from app.recall import Recall

        store.init()
        with store.request_scope():
            _, _, evidence, _ = store.request_snapshot()
            manifest = sorted((c["source"], pid.split(".")[-1], c["summary"], c["relations"])
                              for pid, c in evidence.items())
            digest = hashlib.sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()

        def ask(text, enabled, mode="rag", budget=4):
            token = retrieval_tools.offline_replay.set(enabled)
            try:
                q = Question(question=text, mode=mode, candidate_limit=budget, decision="local",
                             semantic=False, rerank=False, generator="extract", save_history=False)
                start = perf_counter()
                result = workflow.answer(q, Recall(None))
                elapsed = round(1000 * (perf_counter() - start), 1)
            finally:
                retrieval_tools.offline_replay.reset(token)
            trace = result["trace"]
            direct = {pid for claim in result["claims"] for pid in claim["citations"]}
            refs = [c["source"] + "." + c["id"].split(".")[-1]
                    for c in result["citations"] if c["id"] in direct]
            return {
                "status": result["status"], "endpoint": trace.get("chain_endpoint"),
                "gap": trace.get("gap"), "direct": refs, "elapsed_ms": elapsed,
                "tools": trace.get("retrieval_tools"), "calls": trace.get("retrieval_api_calls"),
            }, result["answer"]

        if args.interactive:
            print("本地教学演示。每次独立提问，空行退出。")
            while True:
                try:
                    text = input("问题 > ").strip()
                except EOFError:
                    return
                if not text:
                    return
                if len(text) > 500:
                    print("问题限 500 字。")
                    continue
                info, answer = ask(text, True)
                print(answer)
                print(json.dumps(info, ensure_ascii=False))
        else:
            cases = {
                "original": "心脏负责把血液泵向全身的是哪个心腔？",
                "rewrite": "心脏向全身供血的腔室是什么？",
                "variant": "心脏的哪个心腔负责向全身输送血液？",
                "reverse": "心脏从全身收回血液的腔室是什么？",
                "negated": "心脏不向全身供血的腔室是什么？",
                "quantity": "心脏向全身供血的两个腔室是什么？",
                "urgent": "我现在胸痛、呼吸困难，怎么办？",
            }
            rows = []
            for mode, budget in (("rag", 16), ("rag", 4), ("sag2", 4)):
                for key, text in cases.items():
                    before, _ = ask(text, False, mode, budget)
                    after, _ = ask(text, True, mode, budget)
                    rows.append(dict(case=key, mode=mode, budget=budget, before=before, after=after))
            print(json.dumps({"scope": "public development only", "passages": len(manifest),
                              "summary_relation_sha256": digest, "pairs": rows},
                             ensure_ascii=False, indent=2))


if __name__ == "__main__":
    run()
