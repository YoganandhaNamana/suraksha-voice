# Fresh check and before/after numbers (v2 rules)

All messages are mock. Fixture sets are small and written by the team, so none of this is a claim about real-world accuracy.

## Before and after on the original in-sample fixtures

| Metric (scam-cases.json, legitimate-messages.json) | v1 | v2 |
|---|---|---|
| Scam recall (dangerous or suspicious) | 38/39 | 39/39 |
| Scam-verdict precision | 38/52 | 39/42 |
| Legitimate flagged dangerous/suspicious | 14/15 | 3/15 |
| Hard negatives flagged | 4/5 | 2/5 |
| Scam messages reassured as "no warning signs" | 0 | 0 |

The v2 rules were tuned while looking at these fixtures, so the v2 column is in-sample and optimistic.

## First run on a fresh set (tests/fixtures/fresh-check.json)

The 14 scam and 12 legitimate messages were written after the first tuning pass and run once, before further changes.

- First run: 4 of 14 scams were wrongly reassured ("no warning signs"): a "bank app" lock/update scam, a Telugu version of it, a Hindi "open bank app and verify" scam, and a scam that used "do not tell anyone" as if it were protective advice. 7 of 12 legitimate messages were flagged.
- Fix: protective wording now only counts when tied to a credential; threat, secrecy and ID-update words block reassurance; protective words can no longer hide a request for an OTP.
- After the fix: 0 of 14 scams reassured. 7 of 12 legitimate messages are still flagged (plain chat such as a birthday wish is flagged on purpose; the engine fails closed when it has no positive evidence).
- After the fix this set is no longer a fresh holdout. A new unseen set is needed for any further claim.

## Known weaknesses

- Short chat messages from family or friends are flagged "verify first" rather than passed.
- A real bank message that mentions KYC or an update is flagged even when genuine.
- A scam that avoids every cue word and points to a real-looking app could still pass. "No warning signs" is not proof a message is genuine.
- Hindi and Telugu wording needs native-speaker review.

## Scam-type hints (Call Guard)

`frontend/src/pipeline/scam-type.js` guesses the kind of scam from cue words, on the device. Its 12 tests in `tests/frontend/scam-type.test.mjs` (run with `npm test` in `frontend`) were written by the same people who wrote the cue lists, so they show the code works as intended, not how well it works on real calls. It has not been tested on real call audio, accents or noisy speech. Treat it as a hint, never proof.

## Conversation engine (Talk to Suraksha)

`frontend/src/pipeline/triage.js` reads a described situation (actor, channel, what was asked, what was already done) from cue words in English, Hindi and Telugu, in native script or English letters, then asks at most two questions before advising. Its 18 tests (`npm test` in `frontend`) were written by the same people who wrote the cue lists, so they show it works as designed, not how well it understands real speech. Voices depend on the device: if no Hindi or Telugu voice is installed, answers are shown as text and the app says so.
