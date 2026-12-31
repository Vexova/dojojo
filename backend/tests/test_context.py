import pytest

from context import CONTEXTS, classify, describe
from data_loader import load_json
from matching import find_match


def test_every_term_has_a_description():
    for term in load_json("terms.json")["terms"]:
        assert term["context"] in CONTEXTS


def test_known_term_uses_its_own_context():
    term = find_match("やめ")["term"]
    assert classify("やめ", term) == "training"


@pytest.mark.parametrize("text, expected", [
    ("前蹴り", "kick"),
    ("まえげり", "kick"),
    ("追い突き", "punch"),
    ("oi zuki", "punch"),
    ("上げ受け。", "block"),
    ("前屈立ち", "stance"),
    ("神前に礼", "bow"),
])
def test_unknown_terms_are_guessed_from_their_ending(text, expected):
    assert classify(text, None) == expected


def test_no_guess_for_unrelated_text():
    assert describe("ありがとうございます", None) is None
