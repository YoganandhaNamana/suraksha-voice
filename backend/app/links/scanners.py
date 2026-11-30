def third_party_status(_url: str, *, consent: bool) -> dict[str, str]:
    if not consent:
        return {"status": "not_requested"}
    return {"status": "skipped", "reason": "scanner_adapters_not_implemented"}

