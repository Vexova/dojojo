from matching import normalize

CONTEXTS = {
    "opening_closing": "Often used when class begins or ends",
    "etiquette": "Used to show respect",
    "training": "A command used while you train",
    "counting": "Used to count repetitions",
    "technique": "The name of a technique",
    "kick": "Sounds like the name of a kick",
    "punch": "Sounds like the name of a punch",
    "block": "Sounds like the name of a block",
    "stance": "Sounds like the name of a stance",
    "bow": "Sounds like an instruction to bow",
}

# Many karate names end with the type of technique, such as mae geri.
ENDINGS = {
    "kick": ["蹴り", "げり", "けり", "geri", "keri"],
    "punch": ["突き", "ずき", "づき", "つき", "zuki", "tsuki"],
    "block": ["受け", "うけ", "uke"],
    "stance": ["立ち", "だち", "たち", "dachi", "tachi"],
    "bow": ["に礼", "にれい", "ni rei"],
}


def classify(text, term):
    """Use the matched term's context, or guess from how the text ends."""
    if term is not None:
        return term["context"]
    cleaned = normalize(text)
    for context, endings in ENDINGS.items():
        if any(cleaned.endswith(normalize(ending)) for ending in endings):
            return context
    return None


def describe(text, term):
    """Return a sentence about when the phrase is used, or None."""
    return CONTEXTS.get(classify(text, term))
