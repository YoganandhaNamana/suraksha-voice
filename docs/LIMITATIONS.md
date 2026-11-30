# Limitations

Suraksha Voice is a hackathon prototype, not a bank or telecom security product.
It detects only some patterns in shared text, URLs, and filenames.
No-warning results do not prove authenticity or absence of danger.

## Cannot detect or establish

- Whether a voice is cloned, a video is deepfake, or a caller-ID is genuine.
- Whether a SIM has been swapped or call forwarding/USSD has been manipulated.
- Whether a sender name or SMS header actually belongs to the claimed organization.
- Whether an APK is safe; the product policy treats any APK shared by chat/SMS as dangerous and never executes it.
- Whether an unknown investment or job offer is legitimate.
- Whether a URL is harmless; a checked or no-warning URL is not guaranteed safe.
- Whether names and all personal data were removed by regex.
- Screenshot OCR in the MVP; the demo shares text.

Speech recognition may rely on a browser vendor. Telugu voice quality and translation accuracy need device and native-speaker review. Free-tier provider availability, retention, and quotas can change. Rate limits in the scaffold are configuration only, not enforcement.

