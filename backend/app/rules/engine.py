import re
import unicodedata

UNIVERSAL_CAUTION = "No warning signs found. Still never share your OTP or PIN."
MAX_INPUT_CHARS = 12000

_CREDENTIAL = r"(?:upi\s*pin|otp|pin|cvv|verification code|one-time code)"
_REQUEST = r"(?:send|share|reply|tell|give|provide|enter|submit|batao|bataiye|batayiye|bhejo|bhejiye|cheppandi|ivvandi)"
# Hindi/Telugu request verbs. No \b here: matras are combining marks, so \b is unreliable.
_LOCAL_REQUEST = r"(?:बताइए|बताइये|बताओ|बताएं|बताएँ|भेजें|दीजिए|डालें|చెప్పండి|ఇవ్వండి|నమోదు చేయండి|చెప్పమ)"
_SECRET_REQUEST = re.compile(
    rf"(?:\b{_CREDENTIAL}\b.{{0,45}}\b{_REQUEST}\b|\b{_REQUEST}\b.{{0,45}}\b{_CREDENTIAL}\b"
    rf"|\b{_CREDENTIAL}\b.{{0,45}}{_LOCAL_REQUEST}|{_LOCAL_REQUEST}.{{0,45}}\b{_CREDENTIAL}\b)",
    re.IGNORECASE,
)
_PROTECTIVE_CREDENTIAL_ADVICE = re.compile(
    rf"\b(?:never|don't|dont|do not)\b.{{0,30}}\b(?:share|send|tell|give)\b.{{0,20}}\b{_CREDENTIAL}\b",
    re.IGNORECASE,
)
_PAYMENT = re.compile(
    r"\b(pay|payment|fee|refund|transfer|upi|pin|qr|deposit|crypto|रुपये|भेजें|भुगतान|డబ్బు|చెల్లించ|పిన్)\b",
    re.IGNORECASE,
)
_TELUGU_PAYMENT = ("రుసుము", "చెల్లి", "డబ్బు")
_APK = re.compile(r"(?:\.apk\b|\bapk\b.{0,30}\b(install|download|इंस्टॉल|ఇన్‌స్టాల్)\b)", re.IGNORECASE)
_DIGITAL_ARREST = re.compile(r"digital arrest|डिजिटल अरेस्ट|డిజిటల్ అరెస్ట్", re.IGNORECASE)
_UPI_PIN_TO_RECEIVE = re.compile(
    r"\b(?:enter|share|provide|tell|submit|దయచేసి|చెప్పండి)\b.{0,35}\bupi\s*pin\b.{0,45}\b(?:receive|get|refund|credit|రీఫండ్|పొందండి)\b",
    re.IGNORECASE,
)
_KNOWN_BENIGN = re.compile(
    r"^your monthly statement is available in the bank app\.?$",
    re.IGNORECASE,
)

# --- Informational-notice rule (v2) -------------------------------------
# Positive evidence is required before a message may be called "no warning
# signs": it must point the reader to their OWN app/branch/official channel or
# carry protective advice, AND contain no risk cue (link, request for secrets,
# payment demand, urgency/threat, callback number, install/download request).
# Anything else still fails closed to "suspicious".
_SAFE_POINTER = re.compile(
    r"(?:bank app|your branch|official app|official (?:company )?e-?mail|official (?:number|website)"
    r"|app you (?:already )?(?:use|used|ordered)|service app|billing app|shopping app"
    r"|बैंक ऐप|शाखा|जिस ऐप से|आधिकारिक"
    r"|బ్యాంక్ యాప్|మీరే తెరవండి|యాప్|కార్యాలయ|అధికారిక)",
    re.IGNORECASE,
)
_PROTECTIVE_PHRASE = (
    r"\b(?:never|don't|dont|do not|will never)\b.{0,15}\b(?:share|ask for)\b"
    r".{0,25}?\b(?:it|otp|pin|cvv|code|password|details)\b"
    r"(?:\s+with\s+anyone(?:\s*,?\s*including\s+\w+(?:\s+\w+)?)?)?"
)
_PROTECTIVE_NOTICE = re.compile(_PROTECTIVE_PHRASE, re.IGNORECASE)
_RISK_CUES = re.compile(
    r"(?:\b(?:urgent|urgently|immediately|right now|act now|last chance|blocked?|suspend\w*|"
    r"arrest\w*|legal action|penalty|prize|lottery|reward|loan|click|tap|download|install|"
    r"whatsapp|telegram|anydesk|screen ?share|collect request|scan|lock(?:ed)?|deactivat\w*|disconnect\w*|"
    r"laundering|police|court|officer|customs|secret|verify|verification|update|aadhaar|pan|kyc|"
    r"tell anyone|don't tell|do not tell|not tell)\b"
    r"|within\s+\d+\s*(?:min|hour|hr)"
    r"|\b(?:pay|transfer|send|deposit|bhejo|bharo)\b.{0,25}\b(?:now|today|fee|amount|money|rs\.?|rupees)\b"
    r"|[₹]|\brs\.?\s*\d|\b\d+\s*rupees\b"
    r"|(?<!\d)(?:\+91[ -]?)?[6-9](?:[ -]?\d){9}(?!\d)"
    r"|तुरंत|अभी|ब्लॉक|बंद|सत्यापित|अपडेट|आधार|లాక్|ఆధార్|అప్‌డేట్|वెంటనే|బ్లాక్|లింక్|इंस्टॉल|डाउनलोड|ఇన్‌స్టాల్|డౌన్‌లోడ్)",
    re.IGNORECASE,
)


_LOGIN_CUE = re.compile(
    r"(?:\b(?:log ?in|sign ?in|password|card (?:details|number)|restore access)\b"
    r"|लॉगिन|साइन इन|पासवर्ड|कार्ड|లాగిన్|పాస్‌వర్డ్|కార్డ్)",
    re.IGNORECASE,
)
_PROTECTIVE_SENTENCE = _PROTECTIVE_NOTICE


def _informational_notice(folded: str) -> bool:
    """True only with positive evidence of a plain notice and no risk cue."""
    if _RISK_CUES.search(folded) or _SECRET_REQUEST.search(_PROTECTIVE_SENTENCE.sub(" ", folded)):
        return False
    return bool(_SAFE_POINTER.search(folded) or _PROTECTIVE_NOTICE.search(folded))


def _script_of(char: str) -> str | None:
    point = ord(char)
    if 0x0041 <= point <= 0x024F:
        return "latin"
    if 0x0900 <= point <= 0x097F:
        return "devanagari"
    if 0x0C00 <= point <= 0x0C7F:
        return "telugu"
    return None


def _has_mixed_scripts(text: str) -> bool:
    # v2: a Latin brand name (e.g. "DemoBank:") next to Hindi or Telugu words is
    # normal. What stays ambiguous is ONE word that mixes scripts, which is how
    # look-alike (homoglyph) tricks are written. URLs are inspected separately.
    text = re.sub(r"https?://\S+", " ", text, flags=re.IGNORECASE)
    for token in text.split():
        scripts = {_script_of(char) for char in token} - {None}
        if len(scripts) > 1:
            return True
    return False


def _ambiguous_input(text: str) -> bool:
    if not text or len(text) > MAX_INPUT_CHARS or _has_mixed_scripts(text):
        return True
    words = [char for char in text if unicodedata.category(char)[0] in {"L", "N"}]
    return len(words) == 0 or len(text.split()) <= 1


def _result(verdict: str, category: str, action: str) -> dict[str, object]:
    caution = (
        UNIVERSAL_CAUTION
        if verdict == "no_warning_signs"
        else "Never share your OTP, PIN, or CVV."
    )
    return {
        "mode": "detect",
        "verdict": verdict,
        "category": category,
        "safe_action": action,
        "universal_caution": caution,
    }


def evaluate(text: str, language: str = "en") -> dict[str, object]:
    """Small fail-closed rules stub. It does not call an LLM or inspect links."""
    value = unicodedata.normalize("NFKC", str(text or "")).strip()
    if language not in {"en", "hi", "te"} or _ambiguous_input(value):
        return _result(
            "suspicious",
            "uncertain_input",
            "Pause and verify using a number or app you already know.",
        )

    folded = value.casefold()
    request_text = _PROTECTIVE_SENTENCE.sub(" ", folded)
    if _PROTECTIVE_CREDENTIAL_ADVICE.search(folded) and _SECRET_REQUEST.search(request_text):
        # Protective words are present but the message ALSO asks for a secret.
        return _result("dangerous", "credential_request", "Do not share or enter the code or PIN.")
    if _PROTECTIVE_CREDENTIAL_ADVICE.search(folded):
        if _informational_notice(folded) and "http://" not in folded and "https://" not in folded:
            return _result("no_warning_signs", "informational_notice", "Continue to protect your OTP and PIN.")
        return _result(
            "suspicious",
            "protective_or_ambiguous_text",
            "Check the full message and verify independently.",
        )
    if _APK.search(folded):
        return _result("dangerous", "malware", "Do not install or open the APK.")
    if _UPI_PIN_TO_RECEIVE.search(folded) or _SECRET_REQUEST.search(request_text):
        return _result("dangerous", "credential_request", "Do not share or enter the code or PIN.")
    if _DIGITAL_ARREST.search(folded) and _PAYMENT.search(folded):
        return _result(
            "dangerous",
            "impersonation",
            "End the call and verify through a known official number.",
        )
    has_link = "http://" in folded or "https://" in folded
    if has_link and (_PAYMENT.search(folded) or any(term in folded for term in _TELUGU_PAYMENT)):
        return _result("dangerous", "payment_link", "Do not pay through the link; verify independently.")
    if has_link and _LOGIN_CUE.search(folded):
        return _result(
            "suspicious",
            "login_link",
            "Do not sign in through the link; open the official app yourself.",
        )
    if has_link:
        return _result("unverified", "link_unverified", "Do not open it here; verify independently.")
    if _KNOWN_BENIGN.fullmatch(value):
        return _result("no_warning_signs", "none_detected", "Continue to protect your OTP and PIN.")
    if _informational_notice(folded):
        return _result("no_warning_signs", "informational_notice", "Continue to protect your OTP and PIN.")
    return _result(
        "suspicious",
        "unrecognized_content",
        "Pause and verify using a number or app you already know.",
    )
