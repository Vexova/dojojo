from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def analyze(text):
    return client.post("/phrases/analyze", json={"text": text})


def test_phrases_lists_all_terms():
    assert len(client.get("/phrases").json()["terms"]) == 10


def test_known_phrase():
    result = analyze("やめぇ").json()
    assert result["status"] == "match"
    assert result["term"]["romaji"] == "yame"


def test_unknown_phrase():
    result = analyze("ありがとうございます").json()
    assert result["status"] == "unknown"
    assert result["term"] is None


def test_very_long_text_is_rejected():
    assert analyze("あ" * 201).status_code == 422
