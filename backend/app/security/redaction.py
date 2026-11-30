import re

REDACTED = "[REDACTED]"

_SECRET_VALUE = re.compile(
    r"\b(otp|one[- ]time password|pin|upi pin|cvv)\b(\s*(?:is|:|=|-)?\s*)(\d{3,8})",
    re.IGNORECASE,
)
_AADHAAR = re.compile(r"(?<!\d)(?:\d[ -]?){11}\d(?!\d)")
_CARD = re.compile(r"(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)")
_INDIAN_PHONE = re.compile(r"(?<!\d)(?:\+91[ -]?)?[6-9](?:[ -]?\d){9}(?!\d)")


def redact_text(text: str) -> str:
    """Best-effort redaction of common secrets; not a guarantee of anonymization."""
    value = str(text or "")
    value = _SECRET_VALUE.sub(lambda match: f"{match.group(1)}{match.group(2)}{REDACTED}", value)
    value = _AADHAAR.sub(REDACTED, value)
    value = _CARD.sub(REDACTED, value)
    value = _INDIAN_PHONE.sub(REDACTED, value)
    return value

