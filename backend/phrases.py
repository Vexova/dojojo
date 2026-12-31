from fastapi import APIRouter
from pydantic import BaseModel, Field

from context import describe
from data_loader import load_json
from matching import find_match

router = APIRouter()


class Phrase(BaseModel):
    text: str = Field(max_length=200)


@router.get("/phrases")
def get_phrases():
    """List every karate term DOJOJO knows."""
    return load_json("terms.json")


@router.post("/phrases/analyze")
def analyze_phrase(phrase: Phrase):
    """Find the karate term closest to some text."""
    result = find_match(phrase.text)
    result["context"] = describe(phrase.text, result["term"])
    return result
