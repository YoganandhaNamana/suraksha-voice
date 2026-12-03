# NOTE: the link checker used by the app runs on the device, in frontend/src/pipeline/link-check.js.
# It never opens a link. This backend module is only a placeholder and is not used by the web app.
def check_url(_url: str) -> dict[str, object]:
    """Local URL analysis stub. It deliberately makes no safety claim."""
    return {"status": "unverified", "findings": ["url_checks_not_implemented"]}

