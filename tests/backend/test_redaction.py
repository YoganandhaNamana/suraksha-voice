import unittest

from app.security.redaction import redact_text


class RedactionTests(unittest.TestCase):
    def test_contextual_otp_and_pin_values_are_removed(self):
        result = redact_text("OTP: 123456; UPI PIN is 9876")
        self.assertNotIn("123456", result)
        self.assertNotIn("9876", result)
        self.assertIn("[REDACTED]", result)

    def test_long_identity_and_card_numbers_are_removed(self):
        result = redact_text("ID 1234 5678 9012 Card 4111 1111 1111 1111")
        self.assertNotIn("1234", result)
        self.assertNotIn("4111", result)

    def test_indian_mobile_number_is_removed(self):
        result = redact_text("Call +91 98765 43210")
        self.assertNotIn("98765", result)


if __name__ == "__main__":
    unittest.main()

