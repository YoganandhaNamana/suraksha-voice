# Protection plan: review of an outside proposal, checked against sources (December 2026)

An outside document proposed a layered scam-protection system. This page records what holds up, what was wrong or missing, and what Suraksha Voice does about it.
Everything below was checked against official or primary pages, not copied.

## What holds up
- **Layers, not one big model.** Rules for safety, curated scam knowledge, reputation feeds, honest explanations. This is how Suraksha Voice is built.
- **Never show a green "safe" badge for a phone number.** A valid number does not prove who is calling. The Number Shield has no safe result.
- **Test on legitimate look-alike messages too**, separate train/validation/test sets, and measure each language on its own. Suraksha Voice keeps legitimate and hard-negative examples in `tests/fixtures`.
- **Phone numbers cannot be checked against a public scam list in India.** DoT runs Chakshu for citizen reports and shares fraud-risk data (FRI) with banks and other institutions, not as an open lookup.

## What needed correcting or adding
| Claim or gap | What the sources say | What we did |
|---|---|---|
| PhishTank offers free API access | New registrations have been closed for years and were still closed in mid-2026, so a new project cannot get a key. | Not used. |
| URLhaus is a community feed | It is free but now needs an auth key, and covers mostly malware URLs. | Not used. |
| (Missing) OpenPhish | A free community list of phishing URLs exists, but covers only exact known URLs. | Not used yet. |
| (Missing) India's number series | TRAI/RBI: **1600** numbers are for service and transaction calls from banks, insurers and government (you cannot call them back); **1601** (from Aug 2026) is for utilities and delivery firms; **140** is for sales calls. Many firms still use ordinary 10-digit numbers, so an ordinary number is a warning sign, not proof. | Built into the Number Shield. |
| (Missing) Spoofed +91 calls | DoT blocks incoming international calls that show Indian +91 numbers; people can report the rest on Chakshu. | Number Shield tells people to report these on Chakshu. |
| Use Twilio Lookup for line type | Needs an account, is mostly paid, and sends the number to a third party. | Not used. It would break the privacy promise. |
| Use libphonenumber | Good, but India's rules are simple enough to check in a few lines, and it adds download size. | Own small checker, tested. |
| Collect user feedback for training | Needs consent and redaction, and raises legal risk. | Nothing is stored. Not done. |
| Train a classifier on public data | The public data is mostly old English SMS (for example the UCI SMS Spam Collection). A model would hide mistakes behind a number. | Not done. Rules with readable reasons first. |

## Built from this review (version 11)
- **Mobile Number Shield** (Shield tile, "Phone number" tab): checks the shape of the number and what the caller said, on the device. Detects ordinary Indian mobile, landline, toll-free, 1600/1601/140 series, short codes, international numbers (with country), fake-looking +91 numbers and made-up digits. A "bank" calling from an ordinary number, a foreign number claiming to be police, and any request for an OTP, PIN, app install or money push the risk up. A plain valid number is never called safe.
- Links to Chakshu and 1930, with the sentence: a valid number does not prove the caller's identity.

## Next, in order of value (not built yet)
1. **UPI and QR checker.** Read `upi://pay` links and UPI IDs on the device; explain that a QR or link with an amount takes money out, and you never enter a PIN to receive money.
2. **Screenshot reader.** Needs on-device text recognition, which is a large download. Redact numbers locally before any analysis.
3. **Official-contact guide.** Teach people to use the number on their card or inside the bank's own app. Do not ship phone numbers unless every one is verified.
4. **Native-speaker review** of all Hindi and Telugu wording, and a **separate, never-tuned test set** for each language.
5. **Optional feeds**, only with verified terms: Google Safe Browsing (already supported with a key) and OpenPhish.

## Honest limits
Everything here is guidance from rules. It will miss new scam wording, and it can flag genuine messages. The tests were written by the team and are not a measure of real-world accuracy.
