from fastapi.testclient import TestClient

from main import app
from speech import MAX_BYTES

client = TestClient(app)


def upload(data, content_type="audio/webm"):
    return client.post(
        "/audio/transcribe", files={"file": ("clip", data, content_type)}
    )


def test_audio_is_accepted():
    response = upload(b"pretend audio")
    assert response.status_code == 200
    assert response.json()["size_bytes"] == 13


def test_browser_codec_label_is_accepted():
    assert upload(b"sound", "audio/webm;codecs=opus").status_code == 200


def test_non_audio_is_rejected():
    assert upload(b"hello", "text/plain").status_code == 415


def test_empty_file_is_rejected():
    assert upload(b"").status_code == 400


def test_size_limit():
    assert upload(b"x" * MAX_BYTES).status_code == 200
    assert upload(b"x" * (MAX_BYTES + 1)).status_code == 413
