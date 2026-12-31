from fastapi import APIRouter, HTTPException, UploadFile

router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def read_valid_audio(file):
    """Return the uploaded bytes, or stop with a clear error."""
    if not (file.content_type or "").startswith("audio/"):
        raise HTTPException(status_code=415, detail="Please send an audio file")

    data = file.file.read(MAX_BYTES + 1)
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="The audio file is empty")
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="The audio file is over 5 MB")
    return data


@router.post("/audio/transcribe")
def transcribe_audio(file: UploadFile):
    """Check an audio clip. Speech recognition is added in the next step."""
    data = read_valid_audio(file)
    return {"content_type": file.content_type, "size_bytes": len(data)}
