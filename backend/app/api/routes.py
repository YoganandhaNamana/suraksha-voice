from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app import tts
from app.links import page_scan, safe_browsing
from app.security.rate_limit import RateLimitConfig, SlidingLimiter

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


_scan_limiter = SlidingLimiter(RateLimitConfig.from_environment().links_per_minute)


def _client_key(request: Request) -> str:
    # Behind a host such as Render the LAST address in X-Forwarded-For is the one the host added.
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[-1].strip() or (request.client.host if request.client else "unknown")


@router.get("/api/v1/version")
def version() -> dict[str, str]:
    from app.main import APP_VERSION

    return {"version": APP_VERSION}


@router.post("/api/v1/link-scan")
async def link_scan(request: LinkRequest, http: Request) -> dict[str, object]:
    """Opt-in page check: opens the page once, safely, without running its code. See app/links/page_scan.py."""
    if not _scan_limiter.allow(_client_key(http)):
        raise HTTPException(status_code=429, detail="too many page checks, try again in a minute")
    return await page_scan.scan(request.url)
