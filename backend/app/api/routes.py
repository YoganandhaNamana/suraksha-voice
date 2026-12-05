from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app import tts
from app.links import safe_browsing

from app.rules.engine import evaluate
from app.security.redaction import redact_text

router = APIRouter()


class AnalyzeRequest(BaseModel):
    text: str = Field(max_length=12000)
    language: Literal["en", "hi", "te"] = "en"


@router.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok", "stage": "rules-mvp"}


@router.post("/api/v1/analyze")
def analyze_message(request: AnalyzeRequest) -> dict[str, object]:
    redacted = redact_text(request.text)
    return evaluate(redacted, request.language)



class LinkRequest(BaseModel):
    url: str = Field(min_length=4, max_length=2048)


@router.get("/api/v1/link-reputation/status")
def link_reputation_status() -> dict[str, bool]:
    return {"available": safe_browsing.is_available()}


@router.post("/api/v1/link-reputation")
async def link_reputation(request: LinkRequest) -> dict[str, object]:
    """Only called when the person taps the button, because it sends the link to Google."""
    try:
        return await safe_browsing.lookup(request.url)
    except ValueError:
        raise HTTPException(status_code=422, detail="not a web address")
    except safe_browsing.Unavailable:
        raise HTTPException(status_code=503, detail="reputation lookup unavailable")


@router.get("/api/v1/tts")
async def speak_sentence(lang: Literal["en", "hi", "te"], text: str = Query(min_length=1, max_length=400)) -> FileResponse:
    """A natural voice for one fixed sentence (only sentences from the recording list)."""
    try:
        path = await tts.synthesize(lang, text)
    except tts.NotAllowed:
        raise HTTPException(status_code=404, detail="sentence not available")
    except tts.Unavailable:
        raise HTTPException(status_code=503, detail="voice service unavailable")
    return FileResponse(path, media_type="audio/mpeg", headers={"Cache-Control": "public, max-age=604800"})
