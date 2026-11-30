def make_reply_draft(_category: str, language: str = "en") -> dict[str, object]:
    return {
        "language": language,
        "text": "I will verify this using an official number I already have.",
        "requires_user_confirmation": True,
        "auto_send": False,
    }

