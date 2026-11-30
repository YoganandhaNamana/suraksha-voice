# File scope inventory

This index marks every scaffold file MVP or STRETCH.
MVP means needed for the three-day text-first demo.
STRETCH means defer when it competes with the Round 1 Idea submission.

| Path | Scope |
|---|---|
| README.md | MVP |
| SECURITY.md | MVP |
| LICENSE | MVP |
| .env.example | MVP |
| .gitignore | MVP |
| frontend/index.html | MVP |
| frontend/package.json | MVP |
| frontend/package-lock.json | MVP; npm dependency lockfile |
| frontend/vite.config.js | MVP |
| frontend/public/manifest.webmanifest | MVP |
| frontend/public/sw.js | MVP |
| frontend/public/offline.html | MVP |
| frontend/public/icons/icon.svg | MVP |
| frontend/public/icons/icon-192.svg | MVP |
| frontend/public/icons/icon-512.svg | MVP |
| frontend/src/main.jsx | MVP |
| frontend/src/App.jsx | MVP |
| frontend/src/styles.css | MVP |
| frontend/src/pipeline/input.js | MVP |
| frontend/src/pipeline/analysis.js | MVP; stub |
| frontend/src/pipeline/voice-output.js | MVP; stub |
| frontend/src/pipeline/action.js | MVP; draft-only stub |
| frontend/src/services/api.js | MVP |
| frontend/src/services/speech.js | MVP; typed fallback remains |
| frontend/src/services/share-target.js | MVP; query parsing only |
| frontend/src/services/ocr.js | STRETCH; stub only |
| frontend/src/components/ConsentGate.jsx | MVP; component stub |
| frontend/src/components/LanguageSwitcher.jsx | MVP; component stub |
| frontend/src/components/ShareInput.jsx | MVP; component stub |
| frontend/src/components/VerdictCard.jsx | MVP; component stub |
| frontend/src/components/ReplyDraft.jsx | MVP; draft-only stub |
| frontend/src/components/GuardianAlert.jsx | MVP; draft-only stub |
| backend/pyproject.toml | MVP |
| backend/app/__init__.py | MVP |
| backend/app/main.py | MVP |
| backend/app/api/__init__.py | MVP |
| backend/app/api/routes.py | MVP; analysis stub |
| backend/app/security/__init__.py | MVP |
| backend/app/security/redaction.py | MVP |
| backend/app/security/ssrf_guard.py | MVP; literal-IP check only |
| backend/app/security/rate_limit.py | MVP; configuration only, enforcement is not implemented |
| backend/app/security/injection_filter.py | MVP; untrusted marker only |
| backend/app/links/__init__.py | MVP |
| backend/app/links/url_checker.py | STRETCH; stub returns unverified |
| backend/app/links/lookalike.py | STRETCH; stub only |
| backend/app/links/safe_fetch.py | STRETCH; fail-closed stub, no network |
| backend/app/links/scanners.py | STRETCH; no provider calls |
| backend/app/rules/__init__.py | MVP |
| backend/app/rules/engine.py | MVP; minimal starter rules only |
| backend/app/rules/templates.json | MVP; translations need native-speaker review |
| backend/app/llm/__init__.py | STRETCH |
| backend/app/llm/explain.py | STRETCH; local fallback stub |
| backend/app/actions/__init__.py | MVP |
| backend/app/actions/reply_draft.py | MVP; draft stub, no send |
| backend/app/actions/guardian_alert.py | MVP; minimal-summary stub |
| tests/backend/test_redaction.py | MVP |
| tests/backend/test_rules.py | MVP |
| tests/backend/test_ssrf.py | MVP; written before safe_fetch.py |
| tests/backend/test_links.py | MVP |
| tests/backend/test_injection.py | MVP |
| tests/backend/test_fixture_contract.py | MVP |
| tests/fixtures/scam-cases.json | MVP corpus; expanded to 39 synthetic cases |
| tests/fixtures/legitimate-messages.json | MVP corpus; includes 5 hard negatives |
| tests/fixtures/advice-scenarios.json | MVP; translated text needs native-speaker review |
| tests/fixtures/holdout.json | MVP; empty user-authored template, do not fill with Codex |
| tests/redteam/promptfooconfig.yaml | STRETCH; no provider configured |
| tests/redteam/injection-cases.yaml | STRETCH |
| scripts/evaluate_fixtures.py | MVP; in-sample fixture metrics only, never reads holdout |
| docs/INDEX.md | MVP |
| docs/FILE_SCOPE.md | MVP |
| docs/ARCHITECTURE.md | MVP |
| docs/THREAT_MODEL.md | MVP |
| docs/RULES_ENGINE.md | MVP |
| docs/PRIVACY_AND_CONSENT.md | MVP |
| docs/TEST_PLAN.md | MVP |
| docs/REDTEAM_PLAN.md | MVP; test procedures only, no results claimed |
| docs/DEMO_SCRIPT.md | MVP |
| docs/SETUP.md | MVP |
| docs/TEAM_TASKS.md | MVP |
| docs/REDTEAM_REPORT.md | MVP template; results not claimed |
| docs/LIMITATIONS.md | MVP |

