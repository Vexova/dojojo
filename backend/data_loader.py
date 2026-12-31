import json
from pathlib import Path

DATA_FOLDER = Path(__file__).parent / "data"


def load_json(filename):
    """Read one JSON file from the data folder."""
    with open(DATA_FOLDER / filename, encoding="utf-8") as file:
        return json.load(file)
