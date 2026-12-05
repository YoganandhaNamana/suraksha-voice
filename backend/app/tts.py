"""Optional server-side voice. The web app asks here only for sentences that have no recorded clip and
only when the browser has no good voice. Only sentences from the fixed recording list can be spoken,
so this cannot be used as a general text-to-speech service. Needs the optional `edge-tts` package.
"""
import asyncio
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path

DATA = Path(__file__).parent / "data" / "audio-sentences.json"
VOICES = {"en": "en-IN-NeerjaNeural", "hi": "hi-IN-SwaraNeural", "te": "te-IN-ShrutiNeural"}
RATE = "-4%"
ACRONYMS = ["OTP", "CVV", "UPI", "KYC", "APK", "SMS", "QR", "CBI", "PAN", "IFSC", "UIDAI", "RBI", "NPCI", "TRAI", "ATM", "IP", "DHL", "SBI", "HDFC", "ICICI", "PNB", "BHIM"]
TIMEOUT_SECONDS = 20

_allowed: dict[str, set[str]] | None = None
_gate = asyncio.Semaphore(2)


class NotAllowed(Exception):
    """The sentence is not in the recording list."""


class Unavailable(Exception):
    """The voice service could not be reached or is not installed."""


def speakable(text: str) -> str:
    """Makes text easier to say well. The caller still looks things up by the ORIGINAL sentence."""
    out = text.replace("cybercrime.gov.in", "cybercrime dot gov dot in")
    for word in sorted(set(ACRONYMS), key=len, reverse=True):
        out = re.sub(rf"(?<![A-Za-z]){word}(?![A-Za-z])", " ".join(word), out)
    return out.replace("1930", "1 9 3 0")


def clip_name(lang: str, sentence: str) -> str:
    return f"{lang}/" + hashlib.sha1(f"{lang}|{sentence}".encode("utf-8")).hexdigest()[:16] + ".mp3"


def allowed_sentences() -> dict[str, set[str]]:
    global _allowed
    if _allowed is None:
        data = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}
        _allowed = {lang: set(items) for lang, items in data.items()}
    return _allowed


def cache_dir() -> Path:
    return Path(os.getenv("TTS_CACHE_DIR") or Path(tempfile.gettempdir()) / "suraksha-tts")


async def synthesize(lang: str, sentence: str) -> Path:
    if lang not in VOICES or sentence not in allowed_sentences().get(lang, set()):
        raise NotAllowed
    path = cache_dir() / clip_name(lang, sentence)
    if path.exists() and path.stat().st_size > 500:
        return path
    try:
        import edge_tts  # optional dependency
    except ImportError as error:
        raise Unavailable from error
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_suffix(".part")
    async with _gate:
        try:
            await asyncio.wait_for(edge_tts.Communicate(speakable(sentence), VOICES[lang], rate=RATE).save(str(partial)), TIMEOUT_SECONDS)
        except Exception as error:  # network errors, blocked by the service, timeouts
            partial.unlink(missing_ok=True)
            raise Unavailable from error
    if not partial.exists() or partial.stat().st_size <= 500:
        partial.unlink(missing_ok=True)
        raise Unavailable
    os.replace(partial, path)
    return path
