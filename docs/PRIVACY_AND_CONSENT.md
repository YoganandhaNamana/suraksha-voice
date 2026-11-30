# Privacy and consent

The user chooses each message before sharing it.
The prototype stores no messages, screenshots, URLs, or audio on a server.
The saved guardian phone number stays in device localStorage and is deletable.

## Data handling

| Data | Handling |
|---|---|
| Shared text | Consent first; redact on-device and again on server; request body is not logged or retained. |
| OTP/PIN/card/Aadhaar/phone patterns | Regex redaction is best effort and may miss names, formats, or sensitive context. Never promise full anonymization. |
| URL | Separate link-check flow. Strip query and fragment before any external scanner; skip personal-looking URLs. Network checking may reveal that a unique link was opened. |
| Speech | Browser speech provider must be named in the notice. Audio is not sent to Suraksha's backend or stored by this app; browser-provider handling depends on that provider. |
| LLM | Future provider receives redacted text only, after clear notice. It cannot decide verdicts or actions. Dangerous verdicts use templates without an LLM call. |
| Guardian number | On-device localStorage only. Never sent to server. Provide an obvious delete control. Same-origin XSS or device access can expose it. |
| Drafts and reports | Built locally and shown for review. No automatic send or server storage. |

The consent screen must name the configured speech vendor, LLM provider, and optional URL scanners, explain what each receives, and let the user decline each external check. If a scanner does not provide a verified private/unlisted mode, skip it. Do not run a demo on real private messages.

This is a privacy design, not a legal compliance assessment. The DPDP Act mapping is to clear, specific, informed consent and processing limited to necessary data, with withdrawal/deletion considered in product design.

