# Rules engine

The MVP has deterministic DETECT and behavioral VERIFY-FIRST modes.
Only the rules engine may assign a verdict; the LLM only explains.
Fixtures are synthetic and are not accuracy evidence until evaluated.

## Modes and scope

DETECT analyzes shared text, link strings, and filenames for user-threat classes 1–4 and 7. Any APK received from chat/SMS is treated as dangerous; never upload or execute it. VERIFY-FIRST offers advice for telecom abuse, AI-enabled voice/video, and sextortion/deepfake blackmail. It does not claim to detect voice clones, caller-ID spoofing, or SIM swaps. Biometric/identity harvesting is stretch.

## Verdict and fail-safe behavior

The verdicts are dangerous, suspicious, and no_warning_signs. A link result may additionally be unverified. Empty, one-word, emoji-only, mixed-script, oversized, unsupported, or unparsable input must never produce no_warning_signs. Return suspicious or unverified. Always display: “No warning signs found. Still never share your OTP or PIN.”

## Rules and scoring

Hard triggers override score stacking: an APK filename/install request; a directional request for OTP/PIN/CVV/card secrets; UPI PIN or QR required to receive money; digital-arrest threats combined with payment/isolation; or remote-access/screen-sharing requested for banking/refund/KYC. These produce dangerous.

Other signals: urgency/account threat +2; claimed authority or brand mismatch +2; lookalike/punycode or suspicious host +3; secrecy/isolation +2; new recipient/crypto/gift-card payment +3. Count each signal family once. Score 7+ with two independent families is dangerous; 2–6 is suspicious; 0–1 can be no_warning_signs. Inconclusive parsing and failed checks are suspicious/unverified. Scores and rule IDs are internal and not returned by the API.

Negation matters: “Never share your OTP” is not a request. Match directional asks, not mere occurrence of the words OTP/PIN. A message plus payment demand and suspicious URL is dangerous; a URL alone is unverified or suspicious, never proof of fraud.

## Romanized input

Rules must cover English, Devanagari Hindi, Telugu script, and common Latin-script Hindi/Telugu (for example, “aapka account block ho jayega, OTP bataiye”). Use language/script-specific phrase lists and transliteration patterns. Mixed scripts that cannot be parsed confidently fail to suspicious. Native speakers must review translated rules and templates.

## Response templates

Schema fields: mode, language, verdict (null for VERIFY-FIRST), category, heading, explanation, safe_action, universal_caution, and optional reply_draft. Reply drafts are allowlisted, read back, and require explicit confirmation before opening a composer. Guardian drafts contain only threat type and “Please call them”; the phone number stays in device localStorage.

Dangerous results use local templates only. Other verdicts may use the configured LLM only for simple-language explanation after redaction. Treat model output as untrusted: reject links, HTML, reassurance, credential requests, or output that conflicts with the rule verdict; render as text and fall back to a local template.

Translated advice and rules in tests/fixtures/advice-scenarios.json are marked needs native-speaker review. Verify-first guidance includes callback to a previously known number, family code word, “no agency does a digital arrest,” never pay/install because of a call, and reporting guidance through 1930, cybercrime.gov.in, or Chakshu on Sanchar Saathi.

## Fixture plan

The MVP fixture set has 39 synthetic scam cases across classes 1–4 and 7, 15 legitimate messages including five hard negatives, six romanized Hindi/Telugu cases, and three advice scenarios in each of English, Hindi, and Telugu. Expected labels are hypotheses to review, not measured results. Full 70 + 20 coverage and Promptfoo remain stretch.

Fixture files: tests/fixtures/scam-cases.json, legitimate-messages.json, and advice-scenarios.json. All links use reserved example.invalid domains. Translated entries are marked needs native-speaker review.

