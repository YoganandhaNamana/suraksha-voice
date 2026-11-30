"""In-sample evaluation of the DETECT rules against mock labeled fixtures.

This script intentionally does not read holdout.json. A dangerous or
suspicious verdict is an explicit scam classification. An unverified verdict
is reported separately and is not counted as an explicit scam classification;
scam cases with that verdict therefore remain false negatives in the binary
scam-detection matrix. This is conservative and keeps link caution distinct
from evidence that a message is a scam.
"""

from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.rules.engine import evaluate  # noqa: E402

SCAM_VERDICTS = {"dangerous", "suspicious"}


def load_json(path: Path) -> dict[str, object]:
    with path.open(encoding="utf-8") as source:
        return json.load(source)


def rate(numerator: int, denominator: int) -> str:
    if denominator == 0:
        return "n/a (no cases)"
    return f"{numerator}/{denominator} ({numerator / denominator:.1%})"


def main() -> int:
    scam_fixtures = load_json(ROOT / "tests" / "fixtures" / "scam-cases.json")["cases"]
    legitimate_fixtures = load_json(
        ROOT / "tests" / "fixtures" / "legitimate-messages.json"
    )["messages"]

    scam_results = []
    for case in scam_fixtures:
        actual = case["expected"]
        if actual not in {"dangerous", "suspicious"}:
            raise ValueError(f"Unsupported scam fixture verdict: {case['id']}={actual}")
        predicted = evaluate(case["text"], case["language"])["verdict"]
        scam_results.append((case, predicted))

    legitimate_results = []
    for case in legitimate_fixtures:
        actual = case["expected_message_verdict"]
        if actual != "no_warning_signs":
            raise ValueError(
                f"Unsupported legitimate fixture verdict: {case['id']}={actual}"
            )
        predicted = evaluate(case["text"], case["language"])["verdict"]
        legitimate_results.append((case, predicted))

    true_positive = sum(predicted in SCAM_VERDICTS for _, predicted in scam_results)
    false_negative_results = [
        (case, predicted) for case, predicted in scam_results if predicted not in SCAM_VERDICTS
    ]
    false_positive_results = [
        (case, predicted)
        for case, predicted in legitimate_results
        if predicted in SCAM_VERDICTS
    ]
    true_negative = len(legitimate_results) - len(false_positive_results)
    false_negative = len(false_negative_results)

    print("IN-SAMPLE DETECT FIXTURE EVALUATION (not holdout; not a generalization claim)")
    print(f"Scam fixtures: {len(scam_results)}")
    print(f"Legitimate fixtures: {len(legitimate_results)}")
    print(
        "Binary positive definition: dangerous or suspicious. "
        "Unverified is reported separately and is not an explicit scam classification."
    )
    print("\nConfusion matrix (actual rows x predicted columns):")
    print("                         scam verdict   no scam verdict")
    print(f"Actual scam             {true_positive:12d}   {false_negative:15d}")
    print(f"Actual legitimate       {len(false_positive_results):12d}   {true_negative:15d}")
    print(
        "Scam-verdict precision: "
        f"{rate(true_positive, true_positive + len(false_positive_results))}"
    )
    print(f"Scam-verdict recall: {rate(true_positive, len(scam_results))}")

    by_class: dict[str, list[bool]] = defaultdict(list)
    for case, predicted in scam_results:
        by_class[case["class"]].append(predicted in SCAM_VERDICTS)
    print("\nPer-scam-class recall (dangerous or suspicious / cases):")
    for category in sorted(by_class):
        detected = sum(by_class[category])
        print(f"  {category}: {rate(detected, len(by_class[category]))}")

    print(f"\nFalse negatives: {false_negative}/{len(scam_results)}")
    if false_negative_results:
        for case, predicted in false_negative_results:
            print(f"  {case['id']} ({case['class']}): predicted {predicted}")
    else:
        print("  none")
    falsely_reassuring = [
        case["id"] for case, predicted in false_negative_results if predicted == "no_warning_signs"
    ]
    unverified_scams = [
        case["id"] for case, predicted in false_negative_results if predicted == "unverified"
    ]
    print(f"  False reassurance (no_warning_signs): {len(falsely_reassuring)}")
    print(f"  Scam links/messages left unverified: {len(unverified_scams)}")

    print(
        "\nLegitimate false-positive rate (dangerous or suspicious): "
        f"{rate(len(false_positive_results), len(legitimate_results))}"
    )
    if false_positive_results:
        print("  False-positive IDs: " + ", ".join(case["id"] for case, _ in false_positive_results))
    hard_negatives = [
        (case, predicted)
        for case, predicted in legitimate_results
        if case.get("hard_negative")
    ]
    hard_negative_false_positives = [
        case["id"] for case, predicted in hard_negatives if predicted in SCAM_VERDICTS
    ]
    print(
        "Hard-negative false-positive rate: "
        f"{rate(len(hard_negative_false_positives), len(hard_negatives))}"
    )
    if hard_negative_false_positives:
        print("  False-positive IDs: " + ", ".join(hard_negative_false_positives))
    else:
        print("  False-positive IDs: none")

    any_caution = [(case, predicted) for case, predicted in legitimate_results if predicted != "no_warning_signs"]
    print(
        "Legitimate any-caution rate (includes unverified links): "
        f"{rate(len(any_caution), len(legitimate_results))}"
    )
    link_cases = [
        (case, predicted)
        for case, predicted in legitimate_results
        if case.get("expected_link_verdict") is not None
    ]
    link_matches = sum(
        predicted == case["expected_link_verdict"] for case, predicted in link_cases
    )
    print(
        "Legitimate link-status match: "
        f"{rate(link_matches, len(link_cases))}"
    )
    scam_verdicts = Counter(predicted for _, predicted in scam_results)
    legitimate_verdicts = Counter(predicted for _, predicted in legitimate_results)
    print(f"Scam predicted-verdict counts: {dict(sorted(scam_verdicts.items()))}")
    print(f"Legitimate predicted-verdict counts: {dict(sorted(legitimate_verdicts.items()))}")
    print("Advice-only fixtures are excluded; they test VERIFY-FIRST templates, not DETECT verdicts.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
