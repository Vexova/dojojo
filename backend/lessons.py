from fastapi import APIRouter, HTTPException

from data_loader import load_json

router = APIRouter()


def find_lesson(lesson_id):
    """Search every course and module for one lesson."""
    for course in load_json("courses.json")["courses"]:
        for module in course["modules"]:
            for lesson in module["lessons"]:
                if lesson["id"] == lesson_id:
                    return lesson
    return None


@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str):
    """Return one lesson with the full details of its terms."""
    lesson = find_lesson(lesson_id)
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")

    terms_by_id = {term["id"]: term for term in load_json("terms.json")["terms"]}
    terms = [terms_by_id[term_id] for term_id in lesson["term_ids"]]
    return {**lesson, "terms": terms}
