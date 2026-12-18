"""Optional transport check using the actual SDK and a disposable HTTP receiver."""

import argparse
import gzip
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from langfuse import Langfuse
from opentelemetry.proto.collector.trace.v1.trace_service_pb2 import (
    ExportTraceServiceRequest,
)

from .export_langfuse import BRIDGE, emit, records


class Receiver(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_POST(self):
        raw = self.rfile.read(int(self.headers["Content-Length"]))
        if self.headers.get("Content-Encoding") == "gzip":
            raw = gzip.decompress(raw)
        assert self.headers.get("Authorization", "").startswith("Basic ")
        self.server.events.append((self.path, raw))
        self.send_response(200)
        if "otel" in self.path:
            self.send_header("Content-Type", "application/x-protobuf")
        else:
            self.send_header("Content-Type", "application/json")
        self.end_headers()
        if "otel" not in self.path:
            self.wfile.write(b'{"successes":[],"errors":[]}')


def main(dataset="passages"):
    with ThreadingHTTPServer(("127.0.0.1", 0), Receiver) as server:
        server.events = []
        Thread(target=server.serve_forever, daemon=True).start()
        os.environ["NO_PROXY"] = "127.0.0.1"
        client = Langfuse(
            base_url=f"http://127.0.0.1:{server.server_port}",
            public_key="pk-lf-loopback",
            secret_key="sk-lf-loopback",
            environment="offline-eval",
            sample_rate=1.0,
        )
        expected = {
            emit(client, record): record
            for record in records("hybrid", 8, dataset=dataset)
        }
        client.flush()
        client.shutdown()
        server.shutdown()
    spans = []
    scores = []
    for path, raw in server.events:
        assert "房颤".encode() not in raw and b"sk-lf-loopback" not in raw
        assert path in {"/api/public/otel/v1/traces", "/api/public/scores"}
        if "otel" in path:
            req = ExportTraceServiceRequest.FromString(raw)
            spans.extend(
                s
                for r in req.resource_spans
                for scope in r.scope_spans
                for s in scope.spans
            )
        else:
            payload = json.loads(raw)
            scores.extend(payload)
    assert (len(expected), len(spans), len(scores)) == {
        "passages": (144, 378, 576),
        "hpo": (120, 324, 480),
        "mixed": (96, 226, 380),
        "mixed-lookup": (96, 226, 380),
        "bridge": (96, 223, 384),
        "bridge-terminal": (96, 223, 384),
        "bridge-regression": (96, 236, 384),
        "bridge-replay": (96, 238, 384),
    }[dataset]
    assert {s.trace_id.hex() for s in spans} == set(expected)
    assert len({s["metadata"]["run_id"] for s in scores}) == 1
    for score in scores:
        meta = expected[score["traceId"]]["metadata"]
        for key in ("run_id", "dataset_digest", "arm"):
            assert score["metadata"][key] == meta[key]
    for tid, record in expected.items():
        group = [s for s in spans if s.trace_id.hex() == tid]
        (parent,) = [s for s in group if s.name == "heartqa.passage-replay"]
        assert [s.name for s in group if s.parent_span_id == parent.span_id] == [
            f"expand.{i + 1}" for i in range(len(record["rounds"]))
        ]
        assert {s["name"]: s["value"] for s in scores if s["traceId"] == tid} == record[
            "scores"
        ]
    print(
        "SDK loopback verified",
        len(expected),
        "traces",
        len(spans),
        "spans",
        len(scores),
        "scores",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--dataset",
        choices=["passages", "hpo", "mixed", "mixed-lookup", *BRIDGE],
        default="passages",
    )
    main(parser.parse_args().dataset)
