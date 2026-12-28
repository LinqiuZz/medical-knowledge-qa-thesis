from fastapi import APIRouter, HTTPException, Response

from .. import ecg, store

router = APIRouter()


@router.get("/api/samples", tags=["心电样例"])
def samples():
    return [ecg.metadata(i) for i in ecg.samples()]


@router.get("/api/ecg/model", tags=["心电样例"])
def model_card():
    return ecg.model_card()


def predict(wave):
    result = ecg.infer(wave)
    if result["candidates"]:
        with store.database() as db:
            entities = store.snapshot(db)[1]
        for candidate in result["candidates"]:
            label = candidate["entity"]
            candidate["wiki_url"] = f"/api/wiki/{label}" if label in entities else None
    return result


@router.get("/api/samples/{sample_id}", tags=["心电样例"])
def sample(sample_id: str):
    if sample_id not in ecg.samples():
        raise HTTPException(404, "样例不存在")
    wave = ecg.sample(sample_id)
    return {
        **ecg.metadata(sample_id),
        "wave": wave,
        "dataset_annotations": ecg.samples()[sample_id]["annotations"],
        "annotation_source": "PTB-XL ptbxl_database.csv / scp_codes",
        "inference": predict(wave),
    }


@router.post("/api/ecg/analyze", tags=["心电样例"])
def analyze(wave: ecg.Wave, response: Response):
    """输入按导联排列的 12 × 1000 点、100 Hz、mV 波形。"""
    response.headers["Cache-Control"] = "no-store"
    return predict(wave)
