from fastapi.testclient import TestClient

from data_loader import load_json
from main import app

client = TestClient(app)


def submit(answers, lesson_id="start-and-stop"):
    return client.post(
        "/quiz/submit", json={"lesson_id": lesson_id, "answers": answers}
    )


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_every_listed_lesson_opens_with_its_terms():
    for course in client.get("/courses").json()["courses"]:
        for module in course["modules"]:
            for lesson in module["lessons"]:
                response = client.get(f"/lessons/{lesson['id']}")
                assert response.status_code == 200
                term_ids = [term["id"] for term in response.json()["terms"]]
                assert term_ids == lesson["term_ids"]


def test_unknown_lesson_returns_404():
    assert client.get("/lessons/banana").status_code == 404


def test_quiz_does_not_reveal_answers():
    questions = client.get("/quiz/start-and-stop").json()["questions"]
    assert len(questions) == 4
    assert all("answer" not in question for question in questions)


def test_perfect_score():
    result = submit({"q1": 1, "q2": 2, "q3": 0, "q4": 3}).json()
    assert result["score"] == 4
    assert result["passed"] is True


def test_exactly_75_percent_passes():
    result = submit({"q1": 1, "q2": 2, "q3": 0, "q4": 0}).json()
    assert result["percent"] == 75
    assert result["passed"] is True


def test_skipped_questions_count_as_wrong():
    result = submit({"q1": 1, "q2": 2}).json()
    assert result["score"] == 2
    assert result["passed"] is False


def test_unknown_quiz_returns_404():
    assert submit({}, lesson_id="banana").status_code == 404


def test_missing_answers_are_rejected():
    response = client.post("/quiz/submit", json={"lesson_id": "start-and-stop"})
    assert response.status_code == 422


def test_term_ids_are_unique():
    ids = [term["id"] for term in load_json("terms.json")["terms"]]
    assert len(ids) == len(set(ids))


def test_every_lesson_has_a_valid_quiz():
    quizzes = {quiz["lesson_id"]: quiz for quiz in load_json("quizzes.json")["quizzes"]}
    for course in load_json("courses.json")["courses"]:
        for module in course["modules"]:
            for lesson in module["lessons"]:
                for question in quizzes[lesson["id"]]["questions"]:
                    assert 0 <= question["answer"] < len(question["options"])
