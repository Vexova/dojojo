import io
import wave

import pytest
from fastapi.testclient import TestClient

import speech
from main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def fake_whisper(monkeypatch):
    """Replace the slow model, so these tests only check our own code."""
    monkeypatch.setattr(speech, "recognize", lambda samples: "始め")


def make_wav(seconds):
    """Build a silent WAV file."""
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as audio:
        audio.setnchannels(1)
        audio.setsampwidth(2)
        audio.setframerate(16000)
        audio.writeframes(b"\x00\x00" * 16000 * seconds)
    return buffer.getvalue()


def upload(data, content_type="audio/wav"):
    return client.post(
        "/audio/transcribe", files={"file": ("clip", data, content_type)}
    )


def test_audio_is_transcribed():
    response = upload(make_wav(2))
    assert response.status_code == 200
    assert response.json() == {"text": "始め", "seconds": 2.0}


def test_non_audio_is_rejected():
    assert upload(b"hello", "text/plain").status_code == 415


def test_fake_audio_is_rejected():
    assert upload(b"pretend audio").status_code == 400


def test_empty_file_is_rejected():
    assert upload(b"").status_code == 400


def test_large_file_is_rejected():
    assert upload(b"x" * (speech.MAX_BYTES + 1)).status_code == 413


def test_long_clip_is_rejected():
    assert upload(make_wav(16)).status_code == 413
