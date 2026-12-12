"""Optional one-turn evidence filter over a fixed local model endpoint."""

import json
import secrets
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from importlib.metadata import version
from pathlib import Path
from time import monotonic

import httpx

MODEL = "qwen3.5:4b"
SDK = "0.2.3a3"
URL = "http://127.0.0.1:11434/v1/messages"
SYSTEM = "你是证据审核员，只输出 JSON。"


def allowed(body):
    return (
        isinstance(body, dict)
        and body.get("model") == MODEL
        and body.get("tools", []) == []
        and "tool_choice" not in body
        and isinstance(body.get("messages"), list)
    )


class Relay(BaseHTTPRequestHandler):
    """One authenticated request to a fixed loopback destination, never a general proxy."""

    def log_message(self, *args):
        pass

    def setup(self):
        self.request.settimeout(max(0.01, min(2, self.server.deadline - monotonic())))
        super().setup()

    def do_POST(self):
        server = self.server
        info = server.info
        if (
            self.path.split("?")[0] != "/v1/messages"
            or server.used
            or not (
                self.headers.get("x-api-key") == server.key
                or self.headers.get("Authorization") == "Bearer " + server.key
            )
        ):
            self.send_error(403)
            return
        server.used = True
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 512_000:
                raise ValueError
            body = json.loads(self.rfile.read(n))
            if not allowed(body):
                raise ValueError
        except (ValueError, TypeError, RecursionError):
            info["decision"] = "blocked"
            self.send_error(422)
            return
        info["tools"] = []
        # The SDK can append its temporary working directory to the user message.
        # Forward the original application prompt without runtime context.
        payload = {
            k: body[k]
            for k in ("model", "stream", "max_tokens")
            if k in body
        }
        payload.update(
            system=SYSTEM,
            messages=[{"role": "user", "content": server.prompt}],
            temperature=0,
            thinking={"type": "disabled"},
        )
        try:
            with httpx.stream(
                "POST",
                URL,
                json=payload,
                trust_env=False,
                follow_redirects=False,
                headers={"anthropic-version": "2023-06-01", "x-api-key": "local"},
                timeout=httpx.Timeout(
                    max(0.01, server.deadline - monotonic()), connect=2
                ),
            ) as r:
                info["http_status"] = r.status_code
                r.raise_for_status()
                self.send_response(200)
                self.send_header(
                    "Content-Type", r.headers.get("content-type", "application/json")
                )
                self.end_headers()
                for chunk in r.iter_bytes():
                    if monotonic() >= server.deadline:
                        raise TimeoutError
                    self.wfile.write(chunk)
                    self.wfile.flush()
        except (httpx.TimeoutException, TimeoutError):
            info["decision"] = "timeout"
        except (httpx.HTTPError, OSError):
            info["decision"] = "unavailable"


def invoke(text, deadline, info):
    info["sdk"] = version("deepseek-harness-sdk")
    if info["sdk"] != SDK:
        raise RuntimeError("SDK version")
    from deepseek_harness import DeepSeekHarness

    with (
        tempfile.TemporaryDirectory(prefix="ecg-dsh-") as tmp,
        HTTPServer(("127.0.0.1", 0), Relay) as relay,
    ):
        root = Path(tmp)
        work = root / "work"
        work.mkdir()
        relay.deadline, relay.info, relay.used = deadline, {}, False
        relay.prompt = text
        relay.key = secrets.token_hex(24)
        relay.timeout = 0.05
        stop = threading.Event()

        def listen():
            while not stop.is_set() and monotonic() < deadline and not relay.used:
                relay.handle_request()

        worker = threading.Thread(target=listen, daemon=True)
        remaining = deadline - monotonic()
        if remaining <= 0:
            raise TimeoutError
        h = DeepSeekHarness(
            provider="deepseek-official",
            model=MODEL,
            reasoning_effort="off",
            max_tokens=256,
            profile="sdk-minimal",
            patches=(str(Path(__file__).with_suffix(".yml").resolve()),),
            base_url=f"http://127.0.0.1:{relay.server_port}",
            api_key=relay.key,
            dsh_home=str(root / "home"),
            cwd=str(work),
            runtime_cwd=str(work),
            initialize_timeout_seconds=min(20, remaining),
            request_timeout_seconds=min(20, remaining),
            shutdown_timeout_seconds=0.5,
            env={
                "DSH_SYSTEM_PROMPT": SYSTEM,
                "NO_PROXY": "127.0.0.1,localhost",
                "no_proxy": "127.0.0.1,localhost",
            },
        )
        worker.start()
        # SDK admission timeout does not bound subscription.next() during generation.
        timer = threading.Timer(remaining, h.close)
        try:
            timer.start()
            result = h.run(text)
            info["finish_reason"] = result.finish_reason
            if (
                result.finish_reason != "completed"
                or relay.info.get("http_status") != 200
                or relay.info.get("tools") != []
                or "decision" in relay.info
            ):
                raise RuntimeError("incomplete turn")
            return result.final_response
        finally:
            stop.set()
            timer.cancel()
            timer.join()
            h.close()
            worker.join(2)
            info.update(relay.info)
