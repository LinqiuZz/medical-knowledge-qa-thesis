from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse, Response

from .. import auth, board, store

router = APIRouter()


def _public_report(path):
    if not path.is_file():
        raise HTTPException(404, "评测报告暂不可用")
    return FileResponse(path, media_type="application/json", headers={"Cache-Control": "no-store"})


@router.get("/api/evaluation/passages", response_class=FileResponse)
def passage_evaluation():
    """Frozen public teaching benchmark only. No runtime requests or database access."""
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "passages" / "run.json",
    )


@router.get("/api/evaluation/bridge", response_class=FileResponse)
@router.get("/api/evaluation/bridge-terminal", response_class=FileResponse)
@router.get("/api/evaluation/bridge-replay", response_class=FileResponse)
@router.get("/api/evaluation/bridge-regression", response_class=FileResponse)
def bridge_report(request: Request):
    filename = {
        "bridge": "complete.json",
        "bridge-terminal": "terminal.json",
        "bridge-regression": "regression.json",
        "bridge-replay": "replay.json",
    }[request.url.path.rsplit("/", 1)[-1]]
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "bridge" / filename,
    )


def _mixed_report(filename: str):
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "mixed" / filename,
    )


@router.get("/api/evaluation/mixed", response_class=FileResponse)
def mixed_evaluation():
    return _mixed_report("run.json")


@router.get("/api/evaluation/mixed-lookup", response_class=FileResponse)
def mixed_lookup_evaluation():
    return _mixed_report("lookup.json")


@router.get("/api/evaluation/hpo", response_class=FileResponse)
def hpo_evaluation():
    """Paired scores over the HPO holdout, never runtime questions."""
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "hpo" / "run.json",
    )


@router.get("/api/evaluation/hpo-lookup", response_class=FileResponse)
def hpo_lookup_evaluation():
    """Engineering replay, separate from the frozen blind comparison."""
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "hpo" / "lookup.json",
    )


@router.get("/api/evaluation/hpo-confirm", response_class=FileResponse)
def hpo_confirmation():
    """New terms, four conditions, before the clause-boundary repair."""
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "hpo" / "confirm.json",
    )


@router.get("/api/evaluation/hpo-repaired", response_class=FileResponse)
def hpo_repaired():
    """Replay the confirmation set with repaired clause boundaries."""
    return _public_report(
        store.ROOT / "benchmarks" / "results" / "hpo" / "repaired.json",
    )


@router.get("/api/admin/evaluation/dashboard", tags=["评测"])
def evaluation_dashboard(actor: str = Depends(auth.admin)):
    return board.dashboard()


@router.get("/api/admin/evaluation/report", tags=["评测"])
def evaluation_report(actor: str = Depends(auth.admin)):
    try:
        payload = board.report_json()
    except FileNotFoundError as exc:
        raise HTTPException(404, "尚无独立评测报告") from exc
    return Response(
        content=payload,
        media_type="application/json",
        headers={
            "Content-Disposition": 'attachment; filename="heartqa-independent-report.json"'
        },
    )


@router.get("/api/admin/evaluation/export.csv", tags=["评测"])
def evaluation_csv(actor: str = Depends(auth.admin)):
    try:
        payload = board.csv_bytes()
    except FileNotFoundError as exc:
        raise HTTPException(404, "尚无独立评测报告") from exc
    return Response(
        content=payload,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="heartqa-independent-cases.csv"'
        },
    )
