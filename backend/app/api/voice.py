from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/voice", tags=["voice"])


class SynthesizeRequest(BaseModel):
    text: str
    language: str = "en"


@router.post("/transcribe")
async def transcribe(audio: UploadFile = File(...)):
    """
    Fallback STT for browsers without Web Speech API support.
    Phase 4 scope: stub that returns a clear 501 so the frontend can detect
    and message the user, rather than silently failing. Full Whisper-small
    integration is a documented stretch goal, not required this phase.
    """
    raise HTTPException(
        status_code=501,
        detail="Server-side transcription not yet implemented. Use a browser with Web Speech API support (e.g. Chrome).",
    )


@router.post("/synthesize")
async def synthesize(request: SynthesizeRequest):
    """
    Fallback TTS for browsers without Web Speech API support.
    Phase 4 scope: stub, same reasoning as /transcribe above.
    """
    raise HTTPException(
        status_code=501,
        detail="Server-side speech synthesis not yet implemented. Use a browser with Web Speech API support (e.g. Chrome).",
    )
