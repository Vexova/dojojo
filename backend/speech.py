import io
from functools import lru_cache
from pathlib import Path

from av.error import FFmpegError
from fastapi import APIRouter, HTTPException, UploadFile
from faster_whisper import WhisperModel, decode_audio

router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_SECONDS = 15
SAMPLE_RATE = 16000  # Whisper listens at 16,000 samples per second
MODEL_FOLDER = Path(__file__).parent / "models"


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


def decode(data):
    """Turn an audio file into the plain sound samples Whisper needs."""
    try:
        samples = decode_audio(io.BytesIO(data), sampling_rate=SAMPLE_RATE)
    except (FFmpegError, IndexError, ValueError):
        raise HTTPException(status_code=400, detail="This audio could not be read")
    if len(samples) > MAX_SECONDS * SAMPLE_RATE:
        raise HTTPException(
            status_code=413, detail=f"Please keep clips under {MAX_SECONDS} seconds"
        )
    return samples


@lru_cache
def get_model():
    """Load Whisper once and reuse it. The first call downloads the model."""
    return WhisperModel(
        "small", device="cpu", compute_type="int8", download_root=str(MODEL_FOLDER)
    )


def recognize(samples):
    """Turn Japanese speech into text. Silence gives an empty string."""
    segments, _ = get_model().transcribe(samples, language="ja", vad_filter=True)
    return "".join(segment.text for segment in segments).strip()


@router.post("/audio/transcribe")
def transcribe_audio(file: UploadFile):
    """Turn a short Japanese audio clip into text."""
    samples = decode(read_valid_audio(file))
    return {
        "text": recognize(samples),
        "seconds": round(len(samples) / SAMPLE_RATE, 1),
    }
