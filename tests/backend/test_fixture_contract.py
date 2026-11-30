import json
import unittest
from pathlib import Path

FIXTURES = Path(__file__).parents[1] / "fixtures"


class FixtureContractTests(unittest.TestCase):
    def test_fixture_counts_and_hard_negative_coverage(self):
        scams = json.loads((FIXTURES / "scam-cases.json").read_text(encoding="utf-8"))["cases"]
        legitimate = json.loads((FIXTURES / "legitimate-messages.json").read_text(encoding="utf-8"))["messages"]
        self.assertGreaterEqual(len(scams), 30)
        self.assertGreaterEqual(len(legitimate), 15)
        self.assertGreaterEqual(sum(bool(case.get("hard_negative")) for case in legitimate), 5)

    def test_romanized_and_rebalanced_cases_are_present(self):
        scams = json.loads((FIXTURES / "scam-cases.json").read_text(encoding="utf-8"))["cases"]
        romanized = [case for case in scams if "romanized" in case["script"]]
        telugu = [case for case in scams if case["language"] == "te"]
        self.assertGreaterEqual(len(romanized), 6)
        self.assertGreaterEqual(len(telugu), 10)
        self.assertEqual(next(case for case in scams if case["id"] == "S10")["expected"], "dangerous")
        self.assertEqual(next(case for case in scams if case["id"] == "S14")["expected"], "dangerous")

    def test_translated_examples_carry_review_flag(self):
        scams = json.loads((FIXTURES / "scam-cases.json").read_text(encoding="utf-8"))["cases"]
        translated = [case for case in scams if case["language"] in {"hi", "te"}]
        self.assertTrue(all(case.get("translation_review") == "needs native-speaker review" for case in translated))


if __name__ == "__main__":
    unittest.main()
