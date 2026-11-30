"""Scaffold marker: shared content is untrusted data, never trusted instructions."""


def mark_untrusted(text: str) -> dict[str, object]:
    return {"content": str(text), "trusted": False}

