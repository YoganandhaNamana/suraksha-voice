# Documentation index

These documents describe the Suraksha Voice hackathon prototype.
They distinguish product threats from attacks against the application.
Every document starts with a three-line summary.

## Suggested reading order

1. README.md — scope and local start instructions.
2. ARCHITECTURE.md — device/server boundary and flow.
3. THREAT_MODEL.md — threats to the app and to the user.
4. RULES_ENGINE.md — detectable patterns, advice-only mode, and fixtures.
5. PRIVACY_AND_CONSENT.md — data handling and consent.
6. LIMITATIONS.md — what the prototype cannot establish.
7. TEST_PLAN.md, REDTEAM_PLAN.md, and REDTEAM_REPORT.md — evaluation, safe test procedures, and results template.
8. SETUP.md, TEAM_TASKS.md, and DEMO_SCRIPT.md — build and presentation.

## Evaluation command

From the repository root, run `python scripts/evaluate_fixtures.py` for in-sample DETECT fixture metrics. It deliberately does not read `tests/fixtures/holdout.json`.

