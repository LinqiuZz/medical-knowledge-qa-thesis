"""Send three small synthetic requests, without logging keys or generated text."""

import json

from app.models import Question

from .strategies import Trial, auth_headers, endpoint, model_name


def check_stream(client):
    url, key = endpoint("lingshu")
    payload = {
        "model": model_name("lingshu"),
        "messages": [{"role": "user", "content": "Reply only with OK."}],
        "stream": True,
        "max_tokens": 32,
    }
    content = False
    with client.stream(
        "POST", url, headers=auth_headers(url, key), json=payload
    ) as response:
        response.raise_for_status()
        for line in response.iter_lines():
            if not line.startswith("data:"):
                continue
            data = line[5:].strip()
            if data == "[DONE]":
                if content:
                    return
                break
            chunk = json.loads(data)
            if "error" in chunk:
                raise RuntimeError("Chat stream returned an error")
            for choice in chunk.get("choices", []):
                if (choice.get("delta", {}).get("content") or "").strip():
                    content = True
    raise RuntimeError("Chat stream incomplete or empty")


def main():
    trial = Trial("wemm")
    with trial.services({}):
        vectors = trial.embed(["blue", "green"])
        if len(vectors[0]) != len(vectors[1]):
            raise ValueError("Embedding dimensions differ")
        print(model_name("wemm"), "dimensions", len(vectors[0]))
        cards = {c: {"summary": c} for c in ("green", "blue")}
        ranking = trial.rerank(Question(question="blue"), list(cards), cards)
        if ranking[0] != "blue":
            raise ValueError("Unexpected ranking")
        print(model_name("qwen"), "ranking OK")
        check_stream(trial.client)
        print(model_name("lingshu"), "stream OK")


if __name__ == "__main__":
    main()
