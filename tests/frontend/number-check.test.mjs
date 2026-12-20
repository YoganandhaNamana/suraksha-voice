import test from "node:test";
import assert from "node:assert/strict";
import { parseNumber, checkNumber, CONTEXTS } from "../../frontend/src/pipeline/number-check.js";

const kind = (text) => parseNumber(text).kind;
const codes = (result) => result.findings.map((f) => f.code);

test("ordinary Indian mobile numbers in every common way of writing", () => {
  for (const text of ["9876512345", "+91 98765 12345", "+91-9876512345", "919876512345", "09876512345", "0091 98765 12345", "(+91) 98765.12345", "+91 0 9876512345"]) {
    const n = parseNumber(text);
    assert.equal(n.kind, "india_mobile", text);
    assert.equal(n.display, "+91 98765 12345", text);
  }
});

test("wrong or impossible numbers are not accepted", () => {
  for (const text of ["", "hello", "12345", "98765123", "98765123456789", "+91 98765", "+91 9876"]) assert.equal(kind(text), "invalid", `${text} -> ${kind(text)}`);
  assert.equal(kind("+91 522 1234567"), "india_landline");
});

test("service series, toll-free, landline, short codes", () => {
  assert.equal(kind("1600123456"), "bfsi_1600");
  assert.equal(kind("1601234567"), "utility_1601");
  assert.equal(kind("1409876543"), "promo_140");
  assert.equal(kind("18001234567"), "toll_free");
  assert.equal(kind("1860123456"), "toll_free");
  assert.equal(kind("04012345678"), "india_landline");
  assert.equal(kind("011 23456789"), "india_landline");
  assert.equal(kind("1930"), "short_code");
  assert.equal(kind("112"), "short_code");
  assert.equal(kind("16001234"), "invalid");
});

test("international numbers name the country", () => {
  assert.equal(parseNumber("+92 300 1234567").country, "Pakistan");
  assert.equal(parseNumber("+84 912345678").country, "Vietnam");
  assert.equal(parseNumber("+44 7911 123456").country, "United Kingdom");
  assert.equal(parseNumber("+971 50 123 4567").country, "UAE");
  assert.equal(parseNumber("+1 202 555 0143").country, "USA or Canada");
  assert.ok(parseNumber("+999 1234567890").flags.includes("country_unknown"));
});

test("a fake +91 with the wrong length is flagged as possible spoofing", () => {
  const r = checkNumber("+91 98765 123", []);
  assert.ok(codes(r).includes("plus91_wrong_length"));
  assert.equal(r.status, "suspicious");
});

test("made-up looking digits are noticed", () => {
  assert.ok(codes(checkNumber("9999999999")).includes("made_up_digits"));
  assert.ok(codes(checkNumber("9876543210")).includes("made_up_digits"));
  assert.ok(!codes(checkNumber("9876512345")).includes("made_up_digits"));
});

test("a plain valid number is NEVER called safe or genuine", () => {
  const r = checkNumber("9876512345", []);
  assert.equal(r.status, "unverified");
  assert.notEqual(r.status, "safe");
  assert.notEqual(r.status, "looks_official");
  assert.ok(r.percent >= 4);
});

test("a 1600 number is not called genuine either", () => {
  const r = checkNumber("1600123456", ["claims_bank"]);
  assert.equal(r.status, "unverified");
  assert.ok(!codes(r).includes("bank_from_ordinary_number"));
});

test("a 'bank' calling from an ordinary mobile number is a warning sign, not a verdict", () => {
  const r = checkNumber("9876512345", ["claims_bank"]);
  assert.ok(codes(r).includes("bank_from_ordinary_number"));
  assert.equal(r.status, "suspicious");
});

test("asking for an OTP or installing an app makes it dangerous whatever the number is", () => {
  assert.equal(checkNumber("1600123456", ["asks_otp"]).status, "dangerous");
  assert.equal(checkNumber("9876512345", ["asks_otp"]).status, "dangerous");
  assert.equal(checkNumber("9876512345", ["asks_install"]).status, "dangerous");
  assert.equal(checkNumber("9876512345", ["claims_police", "video_call", "asks_money"]).status, "dangerous");
});

test("foreign number claiming to be a bank or the police", () => {
  const r = checkNumber("+92 300 1234567", ["claims_police"]);
  assert.ok(codes(r).includes("foreign_claims_authority"));
  assert.equal(r.status, "dangerous");
});

test("a sales (140) number claiming your account is blocked does not add up", () => {
  assert.ok(codes(checkNumber("1409876543", ["claims_bank"])).includes("promo_series_claims_authority"));
});

test("findings come strongest first and points add up", () => {
  const r = checkNumber("9876512345", ["asks_otp", "urgent_threat", "claims_police"]);
  assert.deepEqual(r.findings.map((f) => f.weight), [...r.findings.map((f) => f.weight)].sort((a, b) => b - a));
  assert.equal(r.points, r.findings.reduce((s, f) => s + f.weight, 0));
});

test("junk input never crashes", () => {
  for (const text of [null, undefined, "   ", "😀", "+", "++91", "9".repeat(60), "<script>", "+91" + "9".repeat(30)]) assert.doesNotThrow(() => checkNumber(text, CONTEXTS));
});
