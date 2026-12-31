from fastapi import FastAPI

import courses
import lessons

app = FastAPI(title="DOJOJO API")

app.include_router(courses.router)
app.include_router(lessons.router)


@app.get("/health")
def health():
    """Report that the server is running."""
    return {"status": "ok"}
