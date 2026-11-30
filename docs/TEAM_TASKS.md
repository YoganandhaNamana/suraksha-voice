# Team tasks

The demo target is two people over three days.
Person A owns the Android Chrome PWA, voice, accessibility, and fallbacks.
Person B owns redaction, rules, fixtures, and security tests; a third person polishes the demo and docs.

## Day plan

| Day | Person A | Person B |
|---|---|---|
| 1 | PWA shell, consent, language selector, paste/share path | Redaction, rules interface, fixture review |
| 2 | Visible results, typed/voice fallback, draft UI | Rules, hard negatives, SSRF tests first; safe fetch only if time allows |
| 3 | Android Chrome install/share demo and offline card | Run unit/red-team checks, record metrics honestly, package demo |

## Priority order

1. Complete the Round 1 Idea activity before spending time polishing this repository; the stated Round 1 close is 26 November 2026.
2. Text-first demo, deterministic warning templates, redaction, and hard-negative review.
3. Voice and language checks with a Telugu speaker.
4. Guarded link fetch only if tests and time permit; otherwise leave links unverified and retain static checks.
5. Third-party scanners, OCR, full corpus, and Promptfoo are stretch.

If a third teammate joins, assign demo video, fixture data review, and docs polish.

