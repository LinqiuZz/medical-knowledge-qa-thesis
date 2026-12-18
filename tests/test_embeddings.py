import base64
import io

import pytest

from app import embeddings


def test_missing_key_disables_embeddings(monkeypatch):
    monkeypatch.delenv("WEMM_API_KEY", raising=False)
    assert embeddings.enabled() is False
    with pytest.raises(embeddings.EmbeddingError):
        embeddings.embed_texts(["心电图"])


def test_text_embedding_request_and_response(monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "test-token")
    monkeypatch.setenv("WEMM_BASE_URL", "https://example.test/v1")
    monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "WeMM-test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    captured = {}

    class Response:
        def raise_for_status(self):
            return None

        def json(self):
            return {
                "data": [
                    {"index": 0, "embedding": [1.0, 0.0]},
                    {"index": 1, "embedding": [0.0, 1.0]},
                ]
            }

    def post(url, **kwargs):
        captured["url"] = url
        captured["headers"] = kwargs["headers"]
        captured["payload"] = kwargs["json"]
        return Response()

    monkeypatch.setattr(embeddings.httpx, "post", post)
    assert embeddings.embed_texts(["甲", "乙"]) == [[1.0, 0.0], [0.0, 1.0]]
    assert captured["url"] == "https://example.test/v1/embeddings"
    assert captured["headers"] == {"Authorization": "Bearer test-token"}
    assert captured["payload"] == {
        "model": "WeMM-test",
        "dimensions": 2,
        "input": [{"text": "甲"}, {"text": "乙"}],
    }


def test_embedding_vectors_round_trip():
    encoded = embeddings.pack([3.0, 4.0])
    vector = embeddings.unpack(encoded)
    assert vector is not None
    assert vector.tolist() == pytest.approx([0.6, 0.8])
    assert embeddings.unpack("not-base64") is None
    assert embeddings.unit([0.0, 0.0]) is None


def test_image_is_downscaled_before_embedding():
    image = pytest.importorskip("PIL.Image")
    raw = io.BytesIO()
    image.new("RGBA", (2000, 10), (255, 0, 0, 128)).save(raw, format="PNG")
    data_url = embeddings.image_data(raw.getvalue())
    assert data_url.startswith("data:image/jpeg;base64,")
    image_io = io.BytesIO(base64.b64decode(data_url.split(",", 1)[1]))
    with image.open(image_io) as prepared:
        assert prepared.format == "JPEG"
        assert max(prepared.size) == embeddings.IMAGE_EDGE
