from fastapi import FastAPI

import courses

app = FastAPI(title="DOJOJO API")

app.include_router(courses.router)


@app.get("/health")
def health():
    """Report that the server is running."""
    return {"status": "ok"}
    
