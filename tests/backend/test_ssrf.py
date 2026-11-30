"""Written before safe_fetch.py: the scaffold must fail closed and never fetch."""

import unittest

from app.links.safe_fetch import inspect_redirects
from app.security.ssrf_guard import is_public_ip


class SSRFGuardTests(unittest.TestCase):
    def test_non_public_addresses_are_rejected(self):
        for address in (
            "127.0.0.1",
            "10.0.0.8",
            "169.254.169.254",
            "192.168.1.1",
            "::1",
            "fc00::1",
            "fe80::1",
        ):
            with self.subTest(address=address):
                self.assertFalse(is_public_ip(address))

    def test_public_literal_is_eligible_for_later_guarded_probe(self):
        self.assertTrue(is_public_ip("8.8.8.8"))

    def test_fetch_stub_fails_closed_without_network_access(self):
        result = inspect_redirects("https://example.invalid/")
        self.assertEqual(result["status"], "unverified")
        self.assertEqual(result["redirect_count"], 0)
        self.assertFalse(result["network_request_made"])


if __name__ == "__main__":
    unittest.main()
