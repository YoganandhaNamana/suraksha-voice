import ipaddress


def is_public_ip(value: str) -> bool:
    """Check a literal IP only. Hostname resolution and pinning are not implemented."""
    try:
        address = ipaddress.ip_address(value)
    except ValueError:
        return False
    return address.is_global

