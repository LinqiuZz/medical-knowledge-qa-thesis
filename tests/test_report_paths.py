from fastapi import FastAPI
from fastapi.testclient import TestClient

from app import board, store
from app.api import evaluation


def test_report_source_matches_v2_exports():
    assert board.REPORT.parent.name == "independent-v2"
    assert board.HISTORY.parent == board.REPORT.parent
    assert board.report()["available"]
    assert board.report_json() == board.REPORT.read_bytes()
    assert len(board.csv_bytes().splitlines()) > 1


def test_missing_public_artifact_is_404(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "ROOT", tmp_path)
    app = FastAPI()
    app.include_router(evaluation.router)
    with TestClient(app, raise_server_exceptions=False) as client:
        for path in ("passages", "bridge", "mixed", "hpo", "hpo-confirm"):
            assert client.get("/api/evaluation/" + path).status_code == 404
