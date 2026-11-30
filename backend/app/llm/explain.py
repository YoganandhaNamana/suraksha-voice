def explain(_redacted_text: str, verdict: str, language: str) -> dict[str, str]:
    """Local fallback only; dangerous verdicts must never call an LLM."""
    if verdict == "dangerous":
        return {"source": "template", "text": "Do not act on this message. Verify independently."}
    return {"source": "template", "text": f"Explanation template pending for {language}."}

