// Reads a phone number and what the caller said, on the device. Nothing is sent anywhere.
// It can say a number looks odd or matches a scam pattern. It can NEVER say a caller is genuine:
// a valid number does not prove who is calling, and caller IDs can be faked.
//
// India facts used (checked December 2026):
//  - Ordinary mobile numbers are 10 digits starting 6, 7, 8 or 9 (after +91).
//  - 1600-series numbers are for service and transaction calls from banks, insurers and government (TRAI/RBI rules);
//    1601 is for utilities and delivery companies; 140 is for promotional (sales) calls. Many companies still use
//    ordinary numbers, so an ordinary number is a warning sign, not proof.
//  - Calls from abroad that show a +91 number are being blocked by DoT; the rest can be reported on Chakshu.

const COUNTRIES = { 1: "USA or Canada", 7: "Russia or Kazakhstan", 20: "Egypt", 27: "South Africa", 31: "Netherlands", 32: "Belgium", 33: "France", 34: "Spain", 39: "Italy", 41: "Switzerland", 44: "United Kingdom", 45: "Denmark", 46: "Sweden", 47: "Norway", 49: "Germany", 52: "Mexico", 54: "Argentina", 55: "Brazil", 60: "Malaysia", 61: "Australia", 62: "Indonesia", 63: "Philippines", 64: "New Zealand", 65: "Singapore", 66: "Thailand", 81: "Japan", 82: "South Korea", 84: "Vietnam", 86: "China", 90: "Turkey", 91: "India", 92: "Pakistan", 93: "Afghanistan", 94: "Sri Lanka", 95: "Myanmar", 98: "Iran", 212: "Morocco", 213: "Algeria", 216: "Tunisia", 233: "Ghana", 234: "Nigeria", 249: "Sudan", 251: "Ethiopia", 254: "Kenya", 255: "Tanzania", 256: "Uganda", 263: "Zimbabwe", 351: "Portugal", 353: "Ireland", 358: "Finland", 370: "Lithuania", 380: "Ukraine", 420: "Czechia", 855: "Cambodia", 856: "Laos", 880: "Bangladesh", 960: "Maldives", 961: "Lebanon", 962: "Jordan", 964: "Iraq", 965: "Kuwait", 966: "Saudi Arabia", 968: "Oman", 971: "UAE", 972: "Israel", 973: "Bahrain", 974: "Qatar", 975: "Bhutan", 976: "Mongolia", 977: "Nepal", 992: "Tajikistan", 998: "Uzbekistan" };

const SHORT_CODES = new Set(["100", "101", "102", "108", "112", "1098", "1930", "1909"]);

function countryFor(digits) {
  for (const length of [3, 2, 1]) {
    const code = digits.slice(0, length);
    if (COUNTRIES[code]) return { code, name: COUNTRIES[code], national: digits.slice(length) };
  }
  return null;
}

const looksMadeUp = (ten) => /^(\d)\1{9}$/.test(ten) || /(\d)\1{5,}/.test(ten.slice(1)) || ten === "9876543210" || /(0123456|1234567|2345678|3456789|9876543|8765432|7654321|6543210)/.test(ten.slice(1));

// ---- the number itself ----
export function parseNumber(raw) {
  const original = String(raw ?? "").replace(/[\u200b-\u200f\u202a-\u202e\u2060]/g, "").trim();
  if (!original || original.length > 40) return { kind: "invalid", display: original.slice(0, 40), flags: [] };
  const compact = original.replace(/[\s\-().]/g, "");
  const plus = /^(\+|00)/.test(compact);
  const digits = compact.replace(/^(\+|00)/, "");
  if (!/^\d+$/.test(digits)) return { kind: "invalid", display: original, flags: [] };
  const flags = [];

  const indian = (ten, extra = []) => {
    if (looksMadeUp(ten)) flags.push("made_up_digits");
    return { kind: "india_mobile", display: `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`, country: "India", flags: [...flags, ...extra] };
  };

  if (plus) {
    const country = countryFor(digits);
    if (country && country.code === "91") {
      const national = country.national.replace(/^0/, "");
      if (/^[6-9]\d{9}$/.test(national)) return indian(national);
      if (/^[1-8]\d{9}$/.test(national)) return { kind: "india_landline", display: `+91 ${national}`, country: "India", flags: [] };
      return { kind: "invalid", display: `+${digits}`, country: "India", flags: ["wrong_length_plus91"] };
    }
    if (digits.length < 8 || digits.length > 15) return { kind: "invalid", display: `+${digits}`, flags: [] };
    return { kind: "international", display: `+${digits}`, country: country ? country.name : null, flags: country ? [] : ["country_unknown"] };
  }

  if (SHORT_CODES.has(digits)) return { kind: "short_code", display: digits, flags: [] };
  if (/^91[6-9]\d{9}$/.test(digits)) return indian(digits.slice(2));
  if (/^0[6-9]\d{9}$/.test(digits)) return indian(digits.slice(1));
  if (/^[6-9]\d{9}$/.test(digits)) return indian(digits);
  if (/^(1800|1860)\d{6,7}$/.test(digits)) return { kind: "toll_free", display: digits, flags: [] };
  if (/^1600\d{6}$/.test(digits)) return { kind: "bfsi_1600", display: digits, flags: [] };
  if (/^1601\d{6}$/.test(digits)) return { kind: "utility_1601", display: digits, flags: [] };
  if (/^140\d{7}$/.test(digits)) return { kind: "promo_140", display: digits, flags: [] };
  if (/^(1600|1601|140)/.test(digits)) return { kind: "invalid", display: digits, flags: ["series_wrong_length"] };
  if (/^0?[1-8]\d{9}$/.test(digits)) return { kind: "india_landline", display: digits, flags: [] };
  return { kind: "invalid", display: digits, flags: [] };
}

// ---- what the caller said or asked (chips the person can tap) ----
export const CONTEXTS = ["claims_bank", "claims_police", "claims_courier", "claims_utility", "asks_otp", "asks_money", "asks_install", "urgent_threat", "video_call"];

// Returns every finding with a weight, strongest first. The same shape the link checker uses.
export function checkNumber(raw, contexts = []) {
  const number = parseNumber(raw);
  const has = (key) => contexts.includes(key);
  const findings = [];
  const add = (code, weight, extra) => findings.push({ code, weight, ...extra });
  const claimsAuthority = has("claims_bank") || has("claims_police");

  if (number.kind === "invalid" && number.flags.includes("wrong_length_plus91")) add("plus91_wrong_length", 3);
  if (number.flags.includes("made_up_digits")) add("made_up_digits", 2);
  if (number.kind === "international") {
    add("international_number", 2, { country: number.country });
    if (claimsAuthority) add("foreign_claims_authority", 3);
  }
  if (number.kind === "india_mobile" && has("claims_bank")) add("bank_from_ordinary_number", 2);
  if (number.kind === "india_landline" && has("claims_bank")) add("bank_from_ordinary_number", 1);
  if (number.kind === "promo_140" && claimsAuthority) add("promo_series_claims_authority", 3);
  if (number.kind === "utility_1601" && has("claims_bank")) add("series_mismatch", 2);
  if (has("claims_police")) add("claims_police", 3);
  if (has("claims_courier")) add("claims_courier", 1);
  if (has("claims_utility")) add("claims_utility", 1);
  if (has("asks_otp")) add("asks_otp", 5);
  if (has("asks_money")) add("asks_money", 3);
  if (has("asks_install")) add("asks_install", 5);
  if (has("urgent_threat")) add("urgent_threat", 2);
  if (has("video_call") && has("claims_police")) add("video_arrest", 2);
  if (number.kind === "bfsi_1600" && (has("asks_otp") || has("asks_money"))) add("series_asks_secret", 1);

  findings.sort((a, b) => b.weight - a.weight);
  const points = findings.reduce((sum, item) => sum + item.weight, 0);
  // There is deliberately no "safe" or "genuine" result for a phone number.
  const status = number.kind === "invalid" && points === 0 ? "invalid" : points >= 5 ? "dangerous" : points >= 2 ? "suspicious" : "unverified";
  const percent = status === "invalid" ? 0 : Math.max(4, Math.round(100 * (1 - Math.exp(-points / 5))));
  return { number, findings, points, status, percent, openedNothing: true };
}

export const NUMBER_COUNTRIES = Object.values(COUNTRIES);
