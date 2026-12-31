from fastapi import APIRouter

from data_loader import load_json

router = APIRouter()


@router.get("/courses")
def get_courses():
    """List every course with its modules and lessons."""
    return load_json("courses.json")
    