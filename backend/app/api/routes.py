from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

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

