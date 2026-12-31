import unicodedata

from data_loader import load_json

MATCH_SCORE = 0.85
POSSIBLE_SCORE = 0.6
STRETCH_MARKS = "ーぁぃぅぇぉ"


def normalize(text):
    """Remove differences in writing that do not change the word."""
    text = unicodedata.normalize("NFKC", text).lower()
    result = ""
    for char in text:
        if "ァ" <= char <= "ヶ":
            char = chr(ord(char) - 0x60)  # katakana to hiragana
        if char.isalnum() and char not in STRETCH_MARKS:
            result += char
    return result


def edit_distance(a, b):
    """Count the fewest single-character changes that turn a into b."""
    previous = list(range(len(b) + 1))
    for i, char_a in enumerate(a, start=1):
        current = [i]
        for j, char_b in enumerate(b, start=1):
            current.append(min(
                previous[j] + 1,                       # remove a character
                current[j - 1] + 1,                    # add a character
                previous[j - 1] + (char_a != char_b),  # swap a character
            ))
        previous = current
    return previous[-1]


def similarity(a, b):
    """Score two texts from 0 (nothing alike) to 1 (identical)."""
    longest = max(len(a), len(b))
    if longest == 0:
        return 0.0
    return 1 - edit_distance(a, b) / longest


def term_score(text, term):
    """Score a term by its closest spelling."""
    spellings = [term["japanese"], term["reading"], term["romaji"], *term["variants"]]
    return max(similarity(text, normalize(spelling)) for spelling in spellings)


def find_match(text):
    """Rank every term and say how much to trust the best one."""
    cleaned = normalize(text)
    terms = load_json("terms.json")["terms"]
    ranked = sorted(terms, key=lambda term: term_score(cleaned, term), reverse=True)
    best = ranked[0]
    score = term_score(cleaned, best)

    if score >= MATCH_SCORE:
        status = "match"
    elif score >= POSSIBLE_SCORE:
        status = "possible"
    else:
        status, best = "unknown", None
    return {"heard": text, "status": status, "score": round(score, 2), "term": best}
