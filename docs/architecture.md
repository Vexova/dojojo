# DOJOJO Architecture Plan

**Status: planned design — nothing is built yet.**

```mermaid
flowchart LR
    Student[Student]
    Frontend[Frontend: HTML, CSS, JavaScript]
    Backend[Backend: Python, FastAPI]
    Knowledge[Karate knowledge: JSON files]
    Speech[Speech recognition]
    Storage[Browser localStorage]

    Student --> Frontend
    Frontend <-->|HTTP requests and JSON responses| Backend
    Backend --> Knowledge
    Backend --> Speech
    Frontend --> Storage
```

## Parts

- **Student:** Uses the app to learn karate and complete activities.
- **Frontend (HTML, CSS, JavaScript):** Shows lessons and quizzes and sends requests to the backend.
- **Backend (Python, FastAPI):** Handles academy requests, quiz scores, and listen requests.
- **Karate knowledge (JSON files):** Stores the lesson and phrase information used by both features.
- **Speech recognition:** Converts a recorded or uploaded audio clip into text.
- **Browser localStorage:** Saves student progress on the current browser.

## Academy Flow

The student opens a lesson, the frontend requests it from the backend, the student takes a quiz, the backend scores it, and the browser saves progress.

## Listen Flow

The app records or accepts an audio clip with the speaker's permission, the backend validates and transcribes it, the text is normalized and matched to the karate knowledge, and the app shows the best match with confidence or "unknown phrase"; the student can save it for review.

## Key Decisions

- Both features share one karate dataset.
- JSON files are used before a database.
- There are no accounts, so progress is lost if browser data is cleared.
- The app supports recorded clips only, not live recording.

## Open Question

Speech recognition may need more memory than free hosting offers, so hosting will be chosen after measuring it.
