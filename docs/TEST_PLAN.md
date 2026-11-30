# Test plan

The MVP tests redaction, core rule boundaries, fail-closed link stubs, and fixture quality.
Measure false positives as well as false negatives on labeled synthetic messages.
The fixture evaluation is in-sample only; no holdout, red-team, or field result is claimed.

## MVP test set

- 39 mock scam examples across DETECT classes 1–4 and 7.
- 15 legitimate examples, including OTP, delivery link, branch KYC, bill reminder, and family fee-receipt hard negatives.
- Six romanized Hindi/Telugu scam examples.
- Three VERIFY-FIRST scenarios, each in English, Hindi, and Telugu.
- Edge cases: empty, one word, emoji-only, mixed scripts, and oversized content must never return no_warning_signs.

All translated examples require native-speaker review. All fixtures use synthetic identities and reserved non-routable domains. Full 70 + 20 cases and Promptfoo are stretch.

## Checks

- Redaction: labeled OTP/PIN, Aadhaar, card, and phone patterns; document misses.
- Rules: hard triggers, negation, multilingual/romanized phrases, hard negatives, and score boundary behavior.
- Links/SSRF: private and metadata addresses, DNS rebinding, redirect-to-internal, loops, timeouts, and HEAD-only behavior. Write SSRF tests before safe_fetch implementation.
- Injection: untrusted instructions inside shared text and unsafe/contradictory model output. Dangerous verdict must make zero LLM calls.
- Actions: drafts only, minimal guardian text, no auto-send, local contact storage and delete control.
- Accessibility/fallback: large text, contrast, offline card, visible-text fallback when speech fails.
- Fixture metrics: run `python scripts/evaluate_fixtures.py`; results are exploratory because rules were already iterated against some fixture examples.

## Metrics table template

| Metric | Result | Method and caveat |
|---|---|---|
| Labeled scam cases / languages | 39 scam, 15 legitimate; English, Hindi, Telugu | Synthetic DETECT fixtures; five legitimate hard negatives |
| Precision | 38/52 (73.1%) | In-sample; dangerous/suspicious are explicit scam verdicts |
| Recall | 38/39 (97.4%) | In-sample; per-attack-class recall printed by the script |
| False negatives | 1/39 | S12 predicted `unverified`; no `no_warning_signs` verdict on scam fixtures |
| False-positive rate on legitimate | 14/15 (93.3%) | Dangerous/suspicious verdicts; unverified is reported separately |
| False-positive rate on hard negatives | 4/5 (80.0%) | Dangerous/suspicious verdicts among the five tagged hard negatives |
| Time to safe action | Not measured | Median from share to recommended action |

### Fixture evaluation interpretation

`scripts/evaluate_fixtures.py` reads `scam-cases.json` and `legitimate-messages.json`; it does not read the holdout template. It treats `dangerous` and `suspicious` as explicit scam classifications. `unverified` is not counted as an explicit scam classification: a scam case with that verdict is counted as a false negative and separately reported as an unverified caution. Legitimate message false positives count only dangerous/suspicious verdicts; the all-caution rate is also printed to show how often legitimate messages still receive caution. Advice-only fixtures are excluded because they evaluate VERIFY-FIRST text, not DETECT verdicts.

The 39 scam and 15 legitimate messages are development fixtures, and some rules were tuned while reviewing them. These metrics are in-sample observations, not a generalization estimate, and must not be presented as independent accuracy.

### Holdout protocol

`tests/fixtures/holdout.json` is an empty template for about 10 scam and 5 legitimate mock cases. The user or teammate authors the cases, including Telugu/Hindi and romanized text where possible. Keep the content hidden from Codex until the rules are frozen and the first holdout run is captured. **After Codex sees any holdout result, Codex must not edit the rules engine or labels in response to it.** If a later rules change is necessary, mark the holdout as consumed and create a fresh unseen holdout set; do not reuse the revealed cases as an independent evaluation.

### Time-to-safe-action measurement plan

Use synthetic scenarios and volunteers who consent to a short usability measurement. Aim for at least 15 trials total, with five trials in each supported language if available. Start a stopwatch when the participant taps Share or begins the paste flow. Stop when the participant can state the recommended safe next step after seeing or hearing it. Record the first visible safe-action time separately from the participant's comprehension time; report the median and range by language and input mode (share, paste, speech, typed fallback). Log failed or incomplete trials instead of silently excluding them. Store only anonymized timings and test conditions; do not retain message text, audio, or participant names. No time-to-safe-action result is claimed until this protocol is run.

## Execution record — 2026-11-15

Environment: Python 3.13.2, Node.js 24.19.0, npm 10.9.9. Initial installs in the default sandbox failed on DNS. Retrying dependency installs with network-enabled execution succeeded.

### Backend install and pytest

Command from `backend`:

```powershell
python -m pip install -e ".[dev]"
```

Exit code: 0. Verbatim completion output:

```text
Successfully built suraksha-voice-backend
Successfully installed annotated-doc-0.0.6 annotated-types-0.8.0 anyio-4.16.0 certifi-2026.10.23 click-8.5.1 colorama-0.4.6 fastapi-0.163.0 h11-0.16.0 httpcore-1.0.9 httptools-0.9.0 httpx-0.28.1 idna-3.20 iniconfig-2.3.1 opentelemetry-api-1.45.2 packaging-26.3 pluggy-1.7.0 pydantic-2.14.3 pydantic-core-2.50.4 pygments-2.21.0 pytest-8.4.2 python-dotenv-1.2.4 pyyaml-6.0.3 starlette-1.10.0 suraksha-voice-backend-0.1.0 typing-extensions-4.16.0 typing-inspection-0.4.5 uvicorn-0.54.0 watchfiles-1.3.0 websockets-17.4
```

Command from `backend`:

```powershell
pytest ..\tests
```

Output:

```text
============================= test session starts =============================
platform win32 -- Python 3.13.2, pytest-8.4.2, pluggy-1.7.0
rootdir: C:\Users\nanda\Documents\Codex\2026-11-15\files-pasted-by-the-user-you\outputs\suraksha-voice
plugins: anyio-4.16.0
collected 21 items

..\tests\backend\test_fixture_contract.py ...                            [ 14%]
..\tests\backend\test_injection.py .                                     [ 19%]
..\tests\backend\test_links.py .                                         [ 23%]
..\tests\backend\test_redaction.py ...                                   [ 38%]
..\tests\backend\test_rules.py ..........                                [ 85%]
..\tests\backend\test_ssrf.py ...                                        [100%]

============================= 21 passed in 0.23s ==============================
```

### Frontend install and build

Command from `frontend`:

```powershell
npm install
```

Exit code: 0. Verbatim output:

```text
added 19 packages, and audited 20 packages in 43s

8 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm notice
npm notice New major version of npm available! 10.9.9 -> 12.2.2
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.2
npm notice To update run: npm install -g npm@12.2.2
```

Command from `frontend`:

```powershell
npm run build
```

Exit code: 0. Verbatim output:

```text
> suraksha-voice-frontend@0.1.0 build
> vite build

vite v8.3.8 building client environment for production...
transforming...
✓ 16 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.76 kB │ gzip:  0.42 kB
dist/assets/index-CH92Rr66.css    1.13 kB │ gzip:  0.55 kB
dist/assets/index-DdoaLK8S.js   221.99 kB │ gzip: 69.72 kB

✓ built in 236ms
```

Summary: pytest collected 21 tests; 21 passed, 0 failed. `npm install` completed and reported 0 vulnerabilities; the production build succeeded. The build and unit-test results alone do not measure classifier performance; the separate in-sample evaluation below is not a generalization result. No time-to-safe-action result is claimed.

### In-sample fixture evaluation — 2026-11-15

Command from the repository root:

```powershell
python scripts/evaluate_fixtures.py
```

Exit code: 0. Exact output:

```text
IN-SAMPLE DETECT FIXTURE EVALUATION (not holdout; not a generalization claim)
Scam fixtures: 39
Legitimate fixtures: 15
Binary positive definition: dangerous or suspicious. Unverified is reported separately and is not an explicit scam classification.

Confusion matrix (actual rows x predicted columns):
                         scam verdict   no scam verdict
Actual scam                       38                 1
Actual legitimate                 14                 1
Scam-verdict precision: 38/52 (73.1%)
Scam-verdict recall: 38/39 (97.4%)

Per-scam-class recall (dangerous or suspicious / cases):
  impersonation: 11/11 (100.0%)
  investment_task: 6/6 (100.0%)
  malware: 6/6 (100.0%)
  payment_rail: 8/8 (100.0%)
  phishing: 7/8 (87.5%)

False negatives: 1/39
  S12 (phishing): predicted unverified
  False reassurance (no_warning_signs): 0
  Scam links/messages left unverified: 1

Legitimate false-positive rate (dangerous or suspicious): 14/15 (93.3%)
  False-positive IDs: L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L13, L14, L15
Hard-negative false-positive rate: 4/5 (80.0%)
  False-positive IDs: L11, L13, L14, L15
Legitimate any-caution rate (includes unverified links): 15/15 (100.0%)
Legitimate link-status match: 1/1 (100.0%)
Scam predicted-verdict counts: {'dangerous': 15, 'suspicious': 23, 'unverified': 1}
Legitimate predicted-verdict counts: {'dangerous': 1, 'suspicious': 13, 'unverified': 1}
Advice-only fixtures are excluded; they test VERIFY-FIRST templates, not DETECT verdicts.
```

The high in-sample scam recall is paired with a 93.3% explicit scam-verdict false-positive rate on legitimate fixtures. This is a development-set diagnostic, not an accuracy claim. Rules were not changed in response to holdout results; the holdout file remains empty and unexamined.

### Repeat local verification after Phase 6 scaffolding — 2026-11-15

The requested install, test, and build commands were repeated in the Windows project workspace after adding the Phase 6 files. All returned exit code 0. The terminal excerpt for the pip install was truncated by the tool, so only its completion lines are recorded here.

```text
Successfully built suraksha-voice-backend
Successfully installed suraksha-voice-backend-0.1.0
```

`pytest ..\tests` output:

```text
============================= test session starts =============================
platform win32 -- Python 3.13.2, pytest-8.4.2, pluggy-1.7.0
rootdir: C:\Users\nanda\Documents\Codex\2026-11-15\files-pasted-by-the-user-you\outputs\suraksha-voice
plugins: anyio-4.16.0
collected 21 items

..\tests\backend\test_fixture_contract.py ...                            [ 14%]
..\tests\backend\test_injection.py .                                     [ 19%]
..\tests\backend\test_links.py .                                         [ 23%]
..\tests\backend\test_redaction.py ...                                   [ 38%]
..\tests\backend\test_rules.py ..........                                [ 85%]
..\tests\backend\test_ssrf.py ...                                        [100%]

============================= 21 passed in 0.13s ==============================
```

`npm install` output:

```text
up to date, audited 20 packages in 3s

8 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

`npm run build` output:

```text
> suraksha-voice-frontend@0.1.0 build
> vite build

vite v8.3.8 building client environment for production...
transforming...
✓ 16 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.76 kB │ gzip:  0.42 kB
dist/assets/index-CH92Rr66.css    1.13 kB │ gzip:  0.55 kB
dist/assets/index-DdoaLK8S.js   221.99 kB │ gzip: 69.72 kB

✓ built in 1.11s
```

### Local verification after build-day flow wiring — 2026-11-28

Commands were run in this workspace after wiring the core flow. No Docker Compose startup result is claimed: the Docker executable is not installed in this environment, so docker compose up could not be run.

backend/.venv/Scripts/python.exe -m pytest tests -q:

    .....................                                                    [100%]
    21 passed in 0.11s

npm run build from frontend:

    > suraksha-voice-frontend@0.1.0 build
    > vite build

    vite v8.3.8 building client environment for production...
    transforming...
    ✓ 28 modules transformed.
    rendering chunks...
    computing gzip size...
    dist/index.html                   0.76 kB │ gzip:  0.42 kB
    dist/assets/index-D16ThFE1.css    2.02 kB │ gzip:  0.82 kB
    dist/assets/index-DBmnZF4T.js   232.73 kB │ gzip: 73.41 kB

    ✓ built in 172ms

FastAPI TestClient smoke check:

    health 200 {'status': 'ok', 'stage': 'rules-mvp'}
    analysis 200 {'mode': 'detect', 'verdict': 'dangerous', 'category': 'credential_request', 'safe_action': 'Do not share or enter the code or PIN.', 'universal_caution': 'Never share your OTP, PIN, or CVV.'}

The smoke check emitted a Starlette deprecation warning: its TestClient currently uses httpx, and the installed Starlette recommends httpx2. Both requests returned HTTP 200.

Python yaml.safe_load parsed compose.yaml successfully. This checks YAML syntax only, not Docker Compose validation or container startup.

### Final local rerun after guardian draft and verdict copy updates — 2026-11-28

The following checks were run after the last frontend and rules changes.

backend/.venv/Scripts/python.exe -m pytest tests -q:

    .....................                                                    [100%]
    21 passed in 0.28s

npm run build from frontend:

    > suraksha-voice-frontend@0.1.0 build
    > vite build

    vite v8.3.8 building client environment for production...
    transforming...
    ✓ 28 modules transformed.
    rendering chunks...
    computing gzip size...
    dist/index.html                   0.76 kB │ gzip:  0.42 kB
    dist/assets/index-D7E3MCxu.css    2.11 kB │ gzip:  0.84 kB
    dist/assets/index-BFrE_xsb.js   233.19 kB │ gzip: 73.56 kB

    ✓ built in 399ms

Final FastAPI TestClient smoke check:

    health 200 {'status': 'ok', 'stage': 'rules-mvp'}
    analysis 200 {'mode': 'detect', 'verdict': 'dangerous', 'category': 'credential_request', 'safe_action': 'Do not share or enter the code or PIN.', 'universal_caution': 'Never share your OTP, PIN, or CVV.'}

The TestClient warning and Compose limitation are recorded in the preceding verification entry. No container startup is claimed.


### Recheck on user request — 2026-11-28

The required command was attempted from the project root:

    docker compose up

It did not start because this environment cannot find the Docker executable:

    docker:
        The term 'docker' is not recognized as a name of a cmdlet, function, script file, or executable program.

A direct local Uvicorn HTTP run also could not bind 127.0.0.1:8000 in this environment (WinError 10013). The in-process TestClient smoke check recorded above succeeds, but an HTTP/network end-to-end run remains unverified.

Latest rerun:

    backend/.venv/Scripts/python.exe -m pytest tests -q
    .....................                                                    [100%]
    21 passed in 0.14s

    npm run build
    vite v8.3.8 building client environment for production...
    ✓ 28 modules transformed.
    dist/index.html                   0.76 kB │ gzip:  0.42 kB
    dist/assets/index-D7E3MCxu.css    2.11 kB │ gzip:  0.84 kB
    dist/assets/index-BFrE_xsb.js   233.19 kB │ gzip: 73.56 kB
    ✓ built in 295ms

### Docker Compose verification — 2026-11-28

Docker Desktop 4.100.1 (x64 per-user install) was verified against Docker's published SHA-256 and Authenticode signer. Its engine started successfully.

The first Compose attempt failed because Windows denied host port 8000. The API only needs to be reachable by the web container, so the API host-port mapping was removed from compose.yaml. The API remains on the private Compose network; only the web service is published at 127.0.0.1:5173.

The exact startup command, docker compose up, then built both images, started both services, and reached healthy status:

    NAME                   IMAGE                SERVICE   STATUS                    PORTS
    suraksha-voice-api-1   suraksha-voice-api   api       Up (healthy)              8000/tcp
    suraksha-voice-web-1   suraksha-voice-web   web       Up (healthy)              127.0.0.1:5173->80/tcp

HTTP checks through the host web port:

    PAGE status=200 hasTitle=True
    ANALYZE verdict=dangerous category=credential_request action=Do not share or enter the code or PIN.

Compose startup, container health, static page delivery, and web-to-API proxy are verified. Android Chrome installation/share-target behavior and actual microphone/speech-vendor behavior were not tested on an Android phone.
