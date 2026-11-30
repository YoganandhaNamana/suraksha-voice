def make_guardian_alert(threat_type: str) -> dict[str, object]:
    return {
        "summary": f"Possible {threat_type} threat. Please call me.",
        "contains_raw_message": False,
        "stored_on_server": False,
        "requires_user_confirmation": True,
        "auto_send": False,
    }

