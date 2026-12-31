from fastapi import FastAPI

import courses
import lessons
import quizzes

app = FastAPI(title="DOJOJO API")

app.include_router(courses.router)
app.include_router(lessons.router)
app.include_router(quizzes.router)


@app.get("/health")
def health():
    """Report that the server is running."""
    return {"status": "ok"}
