"""教学回归题：对同一服务比较检索路径，可另测显式启用的 Jev 路由。"""

import argparse
import json

import httpx

CASES = [
    ("Holter 是什么检查？", "answered", {"xmu"}),
    ("普通心电图与 Holter 有什么不同？", "answered", {"btch"}),
    ("佩戴 Holter 为什么要写活动日记？", "answered", {"nhsa"}),
    ("心电图包含哪些波形？", "answered", {"medline"}),
    ("QRS 波群是什么意思？", "answered", {"medline"}),
    ("附近做 Holter 一次多少钱？", "insufficient", set()),
]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8791")
    parser.add_argument(
        "--jev", action="store_true", help="额外向已配置 Jev 的服务提交公开示例"
    )
    args = parser.parse_args()
    modes = ["rag", "sag"] + (["auto"] if args.jev else [])
    with httpx.Client(base_url=args.url, timeout=25, trust_env=False) as client:
        for mode in modes:
            for question, status, sources in CASES:
                r = client.post(
                    "/api/qa",
                    json={
                        "question": question,
                        "mode": mode,
                        "decision": "jev" if mode == "auto" else "local",
                    },
                )
                r.raise_for_status()
                result = r.json()
                got = {c["source"] for c in result["citations"]}
                trace = result["trace"]
                print(
                    json.dumps(
                        {
                            "requested": mode,
                            "selected": trace["selected"],
                            "decision": trace["decision"],
                            "question": question,
                            "status": result["status"],
                            "expected_sources": sorted(sources),
                            "sources": sorted(got),
                            "matched": result["status"] == status and got == sources,
                            "elapsed_ms": trace["elapsed_ms"],
                        },
                        ensure_ascii=False,
                    )
                )


if __name__ == "__main__":
    main()
