import unittest

from app.links.url_checker import check_url


class LinkCheckerTests(unittest.TestCase):
    def test_scaffold_never_claims_link_is_verified(self):
        self.assertEqual(check_url("https://demo.example.invalid")["status"], "unverified")


if __name__ == "__main__":
    unittest.main()

