import json

import pytest

from app import ecg


def test_onnx_contract(tmp_path, monkeypatch):
    # Constant scores are only a runtime fixture, never a clinical classifier.
    onnx = pytest.importorskip("onnx")
    pytest.importorskip("onnxruntime")
    from onnx import TensorProto, helper

    node = helper.make_node(
        "Constant",
        [],
        ["scores"],
        value=helper.make_tensor("v", TensorProto.FLOAT, [1, 2], [0.8, 0.1]),
    )
    graph = helper.make_graph(
        [node],
        "contract",
        [helper.make_tensor_value_info("wave", TensorProto.FLOAT, [1, 12, 1000])],
        [helper.make_tensor_value_info("scores", TensorProto.FLOAT, [1, 2])],
    )
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)])
    model.ir_version = 9
    onnx.save(model, str(tmp_path / "model.onnx"))
    (tmp_path / "model.json").write_text(
        json.dumps(
            {"version": "fixture-only", "labels": {"TEST_A": 0.6, "TEST_B": 0.3}}
        )
    )
    monkeypatch.setenv("ECG_MODEL_DIR", str(tmp_path))
    prediction = ecg.infer(ecg.sample())
    assert prediction["status"] == "predicted" and [
        p["label"] for p in prediction["candidates"]
    ] == ["TEST_A"]
