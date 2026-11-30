const SECRET_WITH_VALUE = /\b(otp|one[- ]time password|pin|upi pin|cvv)\b(\s*(?:is|:|=|-)?\s*)(\d{3,8})/gi;
const LONG_NUMBER = /(?<!\d)(?:\d[ -]?){11,18}\d(?!\d)/g;
const INDIAN_PHONE = /(?<!\d)(?:\+91[ -]?)?[6-9](?:[ -]?\d){9}(?!\d)/g;

export function redactBeforeSend(text) {
  return String(text ?? "")
    .replace(SECRET_WITH_VALUE, "$1$2[REDACTED]")
    .replace(LONG_NUMBER, "[REDACTED_NUMBER]")
    .replace(INDIAN_PHONE, "[REDACTED_PHONE]");
}

export function prepareSharedText(text, language = "en") {
  const normalized = String(text ?? "").normalize("NFKC").slice(0, 12000);
  return { text: redactBeforeSend(normalized), language };
}

