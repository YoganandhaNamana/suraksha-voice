# Threat model

The model separates threats to the application from threats to the user.
False reassurance from a missed scam is the highest product risk.
ATT&CK mappings below are approximate and must be verified at release.

## Assets and boundaries

Assets: user messages, URLs, OTP/PIN/card/Aadhaar data, guardian phone number, verdicts, provider credentials, and availability. Boundaries: device/browser, FastAPI server, model/scanner providers, and messaging/reporting apps. Shared text, OCR output, filenames, URLs, sender names, and model output are untrusted.

## STRIDE by component

| Component | STRIDE risks | Controls and residual risk |
|---|---|---|
| PWA input and consent | Spoofed sender or altered text (S/T); misunderstood consent or redaction misses (I/R). | Explicit localized notice, client and server redaction, no claim of complete anonymization. |
| Speech and output | Browser may process audio; transcription can be wrong (I/T); outage (D). | Name speech vendor, do not store audio, show text and typed fallback. |
| Service worker/localStorage | Same-origin script can read guardian number (I); tampered or stale shell (T/D). | CSP, reviewed dependencies, static-only cache, delete control; localStorage remains exposed to same-origin XSS. |
| API and rate limiting | Forwarded-IP spoofing (S); shared-IP blocking and request floods (D); permissive CORS (E). | HTTPS, trusted proxies only, exact CORS allowlist, configurable per-IP and global caps. Limits are in-process and bypassable. |
| Redaction/injection boundary | Prompt injection changes model behavior (T); PII leaks (I); expensive prompts (D). | Redact twice, mark content untrusted, no tools/secrets, length caps, fallback templates. Heuristic filtering is not a complete defense. |
| Rules and templates | Lookalike senders, language variants, and novel scripts evade rules (T); no-warning creates false reassurance. | Deterministic rules, fail uncertain cases to suspicious, universal OTP/PIN caution; false negatives remain possible. |
| LLM and output validator | Contradictory or unsafe text (T); provider retention (I); quota outage (D); prompt disclosure. | Dangerous uses templates only; other output is length/URL/reassurance checked and rendered as text; fallback on uncertainty. No verdict authority or tools. |
| URL checking | SSRF, DNS rebinding, redirect-to-internal, tracking, or slow response (S/T/I/D/E). | Allow HTTP(S) only, reject non-public destinations, validate each redirect, HEAD only, no cookies, generic UA, caps, and fail closed. DNS pinning is high effort. |
| Optional scanners | URL disclosure/public submission (I); stale results (T); quota outage (D). | Separate consent, strip query/fragment, skip personal-looking links, skip services without verified private mode. |
| Reply/recovery | Wrong recipient or injected text (S/T); raw content leaks to guardian (I); user assumes draft was sent (R). | Allowlisted local drafts, minimal guardian summary, explicit review and composer launch; never auto-send. |

## User-threat taxonomy

DETECT covers shared content in classes 1–4 and 7. VERIFY-FIRST gives behavioral guidance for classes 5, 6, and 8; the product does not authenticate voices, callers, or videos. Class 9 is stretch.

| Class | Examples | Approximate ATT&CK mapping |
|---|---|---|
| 1. Impersonation | Digital arrest, KYC/OTP, fake customer care/police/customs, boss voice note | Enterprise T1656 and T1684.001; T1566.004 for voice phishing. Newer T1684.001 needs manual verification. |
| 2. Phishing/smishing/quishing | Fake bank/courier/duty links, lookalikes, QR links | Enterprise T1566.002 and T1204.001. Mobile delivery mapping not verified. |
| 3. Malware | Fake APKs, OTP stealers, remote access apps | Enterprise T1204.002 and T1219; Mobile T1417, T1636.004, T1582, and T1407 where applicable. |
| 4. Payment-rail abuse | UPI collect, fake refunds, QR to receive, mule accounts | Enterprise T1657; mobile mapping only when malware enables credential/SMS theft. |
| 5. Telecom abuse | Caller-ID spoofing, SIM-box calls, SIM swap, call-forwarding/USSD | Mobile T1451 for SIM swap; T1582 only for SMS-control behavior. No direct mapping asserted for caller-ID spoof/USSD. |
| 6. AI-enabled | Voice clone, deepfake video, forged notices, regional-language phishing | Enterprise T1683.002 and T1566.004/T1684.001 as approximate. T1683.002 needs manual verification. |
| 7. Investment/task fraud | Task jobs, fake trading apps, crypto promises | Enterprise T1657; T1566.003 or T1204.001 where delivery fits. |
| 8. Sextortion/deepfake blackmail | Threats using intimate or manipulated images | Enterprise T1657 when payment is sought; T1683.002 if synthetic media is used. Approximate. |
| 9. Biometric/identity harvesting | Face/voice or Aadhaar collection | Stretch; Mobile T1417/T1636 only if credential/input or protected data collection occurs. Approximate. |

ATT&CK IDs are behavioral references, not proof that a particular incident uses them. Verify all mappings against the current Enterprise and Mobile matrices before publication. Current social-engineering/impersonation identifiers and synthetic-media identifiers are specifically flagged for manual review. See [MITRE T1684](https://attack.mitre.org/techniques/T1684/), [T1683.002](https://attack.mitre.org/techniques/T1683/002/), [T1451](https://attack.mitre.org/techniques/T1451/), and [T1636](https://attack.mitre.org/techniques/T1636/).

## Abuse cases

- A missed scam gets no_warning_signs and the user trusts it. Keep the OTP/PIN caution visible and never imply authenticity.
- An attacker probes the checker to tune scam messages. Return only coarse verdicts, hide rule IDs and thresholds, and retain per-IP plus global link limits.
- A scammer uses voice features to rehearse a script. Do not read shared scam content verbatim or generate impersonation scripts; use short summaries and allowlisted refusal/recovery drafts.
- A unique tracking URL reveals that a link was checked even with HEAD. Skip personal-looking links; disclose the residual risk.
- A shared-IP limit blocks judges or family members. Configure a higher demo profile and document the collision risk.

## SSRF threat cases

Reject credentials in URLs and non-HTTP(S) schemes. Block loopback, private, link-local, multicast, reserved, and metadata addresses in IPv4 and IPv6 forms. Validate every DNS result and redirect. A public URL can redirect to an internal address; DNS answers can change between validation and connection. DNS pinning is high effort. If a validated-IP connection preserving Host/TLS SNI is not available, do not fetch and return unverified. HEAD can still trigger server logging or unique tracking tokens.

## Framework mapping

- MITRE ATT&CK: T1566 phishing, T1204 user execution, T1219 remote-access tools, plus approximate class mappings above.
- OWASP Web Top 10: SSRF falls under A01 Broken Access Control in the 2025 list; relevant additional areas include security misconfiguration, injection, insecure design, supply-chain failures, and exceptional-condition handling.
- OWASP LLM Top 10: prompt injection, sensitive information disclosure, improper output handling, excessive agency, system-prompt leakage, misinformation, unbounded consumption, and provider/dependency supply chain.
- STRIDE: see component table.
- NIST CSF 2.0: govern consent/provider policy; identify data and dependencies; protect with redaction and network controls; detect with aggregate metrics; respond with reporting guidance; recover with complaint and guardian drafts.
- Cyber Kill Chain: used only as a rough scam lifecycle analogy from targeting and delivery through victim interaction and financial loss.
- DPDP Act 2023: design for clear, specific consent, purpose limitation, data minimization, withdrawal, and deletion. This mapping is not a legal compliance determination.

## Official pattern references

I4C warns about digital-arrest impersonation and says there is no digital-arrest process under Indian law. RBI warns against entering PINs or scanning QR codes to receive money. CERT-In warns about APKs distributed through messages. See [I4C](https://cybercrime.gov.in/pdf/Advisories/ADVISORYTAU-ADV-003DigitalArrest06.03.2025.pdf), [RBI](https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53185), and [CERT-In](https://www.cert-in.org.in/PDF/CSH_Booklet25.pdf). These sources support the warning patterns, not this prototype’s accuracy.

