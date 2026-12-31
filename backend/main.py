from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import courses
import lessons
import phrases
import quizzes
import speech

app = FastAPI(title="DOJOJO API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(courses.router)
app.include_router(lessons.router)
app.include_router(phrases.router)
app.include_router(quizzes.router)
app.include_router(speech.router)


@app.get("/health")
def health():
    """Report that the server is running."""
    return {"status": "ok"}
