from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from data_loader import load_json

router = APIRouter()

PASS_PERCENT = 75


class QuizSubmission(BaseModel):
    lesson_id: str
    answers: dict[str, int]


def find_questions(lesson_id):
    """Return the questions for one lesson, or a 404 error."""
    for quiz in load_json("quizzes.json")["quizzes"]:
        if quiz["lesson_id"] == lesson_id:
            return quiz["questions"]
    raise HTTPException(status_code=404, detail="Quiz not found")


def grade(questions, answers):
    """Compare a student's answers with the correct ones."""
    results = []
    for question in questions:
        results.append({
            "id": question["id"],
            "correct": answers.get(question["id"]) == question["answer"],
            "correct_option": question["options"][question["answer"]],
        })
    score = sum(result["correct"] for result in results)
    percent = round(100 * score / len(questions))
    return {
        "score": score,
        "total": len(questions),
        "percent": percent,
        "passed": percent >= PASS_PERCENT,
        "results": results,
    }


@router.get("/quiz/{lesson_id}")
def get_quiz(lesson_id: str):
    """Return the questions without the answers."""
    questions = find_questions(lesson_id)
    return {
        "lesson_id": lesson_id,
        "questions": [
            {"id": q["id"], "prompt": q["prompt"], "options": q["options"]}
            for q in questions
        ],
    }


@router.post("/quiz/submit")
def submit_quiz(submission: QuizSubmission):
    """Score a student's answers."""
    questions = find_questions(submission.lesson_id)
    return grade(questions, submission.answers)
