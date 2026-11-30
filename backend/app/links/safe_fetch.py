"""Fail-closed placeholder. No DNS lookup or outbound request is performed."""


def inspect_redirects(_url: str) -> dict[str, object]:
    return {
        "status": "unverified",
        "redirect_count": 0,
        "network_request_made": False,
        "reason": "safe_fetch_disabled_in_scaffold",
    }

