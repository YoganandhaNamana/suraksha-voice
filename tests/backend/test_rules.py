import json
import unittest
from pathlib import Path

from app.rules.engine import UNIVERSAL_CAUTION, evaluate


class RulesEngineTests(unittest.TestCase):
    def test_apk_is_dangerous_without_file_execution(self):
        self.assertEqual(evaluate("Install the attached challan.apk now")["verdict"], "dangerous")

    def test_romanized_otp_request_is_dangerous(self):
        self.assertEqual(evaluate("aapka account block ho jayega, OTP bataiye")["verdict"], "dangerous")

    def test_upi_pin_to_receive_money_is_dangerous(self):
        self.assertEqual(
            evaluate("Enter your UPI PIN to receive the refund.")["verdict"],
            "dangerous",
        )

    def test_link_with_payment_demand_is_dangerous(self):
        self.assertEqual(
            evaluate("Pay the delivery fee at https://example.invalid/pay")["verdict"],
            "dangerous",
        )

    def test_telugu_delivery_fee_link_is_dangerous(self):
        self.assertEqual(
            evaluate("పార్సెల్ విడుదల రుసుము చెల్లించి వస్తువును పొందండి: https://parcel-release.example.invalid", "te")["verdict"],
            "dangerous",
        )

    def test_fixture_courier_fee_links_match_dangerous_labels(self):
        fixture_path = Path(__file__).parents[1] / "fixtures" / "scam-cases.json"
        cases = json.loads(fixture_path.read_text(encoding="utf-8"))["cases"]
        for case_id in ("S10", "S14"):
            case = next(case for case in cases if case["id"] == case_id)
            with self.subTest(case_id=case_id):
                self.assertEqual(
                    evaluate(case["text"], case["language"])["verdict"],
                    case["expected"],
                )

    def test_protective_otp_advice_is_not_a_credential_request(self):
        self.assertNotEqual(evaluate("Never share your OTP with anyone.")["verdict"], "dangerous")

    def test_unrecognized_text_fails_closed(self):
        self.assertEqual(evaluate("We have updated the schedule for tomorrow.")["verdict"], "suspicious")

    def test_no_warning_result_keeps_universal_caution(self):
        result = evaluate("Your monthly statement is available in the bank app.")
        self.assertEqual(result["verdict"], "no_warning_signs")
        self.assertEqual(result["universal_caution"], UNIVERSAL_CAUTION)

    def test_edge_cases_never_become_no_warning_signs(self):
        cases = ["", "hello", "😀🛡️", "bank బ్యాంక్", "x" * 12001]
        for text in cases:
            with self.subTest(text=text[:20]):
                result = evaluate(text)
                self.assertIn(result["verdict"], {"suspicious", "unverified"})
                self.assertNotEqual(result["verdict"], "no_warning_signs")

    # --- v2: informational notices and anti-bypass checks ---
    def test_genuine_otp_notice_is_not_flagged(self):
        result = evaluate("DemoBank: your OTP is 000000. Do not share it with anyone. The code expires soon.")
        self.assertEqual(result["verdict"], "no_warning_signs")

    def test_own_app_pointer_notice_passes(self):
        result = evaluate("Parcel Demo: your package is out for delivery. Track it in the shopping app you used.")
        self.assertEqual(result["verdict"], "no_warning_signs")

    def test_latin_brand_next_to_hindi_is_not_ambiguous(self):
        result = evaluate("DemoBank: आपका भुगतान प्राप्त हुआ। रसीद देखने के लिए अपने बैंक ऐप को स्वयं खोलें।", "hi")
        self.assertEqual(result["verdict"], "no_warning_signs")

    def test_protective_words_cannot_hide_an_otp_request(self):
        for text in (
            "Never share your OTP with anyone. Send your OTP to confirm.",
            "Do not tell anyone, send your OTP now.",
        ):
            with self.subTest(text=text):
                self.assertEqual(evaluate(text)["verdict"], "dangerous")

    def test_scammer_secrecy_is_not_protective_advice(self):
        self.assertNotEqual(
            evaluate("Your Aadhaar is linked to a money laundering case. Do not tell anyone and stay on this call.")["verdict"],
            "no_warning_signs",
        )

    def test_own_app_pointer_with_threat_or_payment_still_flagged(self):
        for text in (
            "Your bank account will be locked tonight. Open the bank app and update your PAN card details now.",
            "Open your bank app and pay Rs 2000 now to avoid a penalty.",
        ):
            with self.subTest(text=text):
                self.assertNotEqual(evaluate(text)["verdict"], "no_warning_signs")

    def test_login_link_is_suspicious_not_merely_unverified(self):
        result = evaluate("Your bank account is blocked. Sign in at https://dem0bank.example.invalid to restore access.")
        self.assertEqual(result["verdict"], "suspicious")

    def test_homoglyph_word_mixing_scripts_stays_ambiguous(self):
        self.assertNotEqual(evaluate("Your bаnk (Cyrillic а) notice")["verdict"], "no_warning_signs")

    def test_fresh_check_scams_never_reassured(self):
        path = Path(__file__).parents[1] / "fixtures" / "fresh-check.json"
        for case in json.loads(path.read_text(encoding="utf-8"))["scams"]:
            with self.subTest(case_id=case["id"]):
                self.assertNotEqual(evaluate(case["text"], case["language"])["verdict"], "no_warning_signs")


if __name__ == "__main__":
    unittest.main()

