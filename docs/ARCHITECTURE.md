# Architecture

The user starts from an installed Android Chrome PWA or pastes text.
Consent, initial redaction, speech, and draft actions belong on the device.
The server receives redacted text; it never executes files or renders submitted pages.

## Pipeline

Input → local consent and normalization → on-device redaction → server analysis → visible explanation and optional speech → reviewed draft action.

The analysis path is split into deterministic rules and explanation. Rules decide the verdict. If enabled later, an LLM receives only server-redacted text and may explain the result; it cannot change the verdict or initiate an action. Dangerous verdicts use local templates only.

## Device and server

| Location | Responsibilities |
|---|---|
| Android Chrome PWA | Consent, paste/share input, language choice, initial regex redaction, visible text, browser speech, guardian number in localStorage, and user-confirmed SMS/WhatsApp drafts. |
| FastAPI | Re-redaction, untrusted-input boundary, deterministic rule stub, request size validation, and later rate limiting. |
| Link modules | Interfaces exist, but outbound fetching and scanners are disabled in this scaffold. A link result is unverified. |
| External providers | None are called by this scaffold. A future notice must name the speech vendor, LLM provider, and any optional scanner before consent. |

## API scaffold

GET /healthz returns a health status. POST /api/v1/analyze accepts text up to 12,000 characters and a language code en, hi, or te. It returns a verdict, category, safe action, and universal OTP/PIN caution. This stub has no active rate-limit enforcement and must not be deployed publicly.

The future links endpoint will accept one HTTP(S) URL up to 2,048 characters and separate third-party consent. Its response must be coarse and use unverified when checks fail. Per-IP and global link limits are configurable; shared carrier and campus IPs can collide.

## Network and rendering controls

Production deployment requires HTTPS, an exact-origin CORS allowlist, security headers, and a restrictive CSP. Shared text is rendered as text, never HTML. No request body or URL is logged. The PWA service worker caches only the static shell and offline safety card, not messages.

The planned safe fetch is HEAD-only, no cookies or credentials, generic user agent, short timeout, size/redirect caps, no rendering, and validation at every redirect. DNS pinning is high effort; if validation and connection to a validated IP cannot be guaranteed, return unverified and make no request.

## Failure behavior

Unavailable analysis produces suspicious or an error; unavailable link checking produces unverified; unavailable speech leaves visible text; unavailable LLM uses a local template. No-warning results still display: “No warning signs found. Still never share your OTP or PIN.”

