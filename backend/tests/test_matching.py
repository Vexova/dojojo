import pytest

from data_loader import load_json
from matching import edit_distance, find_match, normalize


def test_normalize_ignores_writing_differences():
    assert normalize("ハジメ！") == "はじめ"
    assert normalize("やめぇ") == "やめ"
    assert normalize("Sensei ni rei.") == "senseinirei"


def test_edit_distance():
    assert edit_distance("やめ", "やめ") == 0
    assert edit_distance("kitten", "sitting") == 3
    assert edit_distance("", "abc") == 3


@pytest.mark.parametrize("term", load_json("terms.json")["terms"])
def test_every_spelling_finds_its_own_term(term):
    for text in [term["japanese"], term["reading"], term["romaji"], *term["variants"]]:
        result = find_match(text)
        assert result["status"] == "match"
        assert result["term"]["id"] == term["id"]


def test_real_whisper_result():
    result = find_match("やめぇ")  # heard on 31 December 2026
    assert result["status"] == "match"
    assert result["term"]["english"] == "Stop"


def test_near_miss_is_only_possible():
    result = find_match("もくそ")
    assert result["status"] == "possible"
    assert result["term"]["id"] == "mokuso"


@pytest.mark.parametrize("text", ["ありがとうございます", "あめ", "", "。"])
def test_unrelated_text_is_unknown(text):
    result = find_match(text)
    assert result["status"] == "unknown"
    assert result["term"] is None
