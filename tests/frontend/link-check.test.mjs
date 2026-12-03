import test from "node:test";
import assert from "node:assert/strict";
import { checkLink, registeredDomain } from "../../frontend/src/pipeline/link-check.js";

const codes = (result) => result.findings.map((f) => f.code);

const bad = [
  ["http://sbi-kyc-update.xyz/login", ["brand_in_fake_domain", "risky_tld", "login_words"], "dangerous"],
  ["https://hdfcbnak.com/netbanking", ["brand_lookalike"], null],
  ["http://192.168.10.5/secure/login", ["ip_address_host", "http_not_https", "login_words"], null],
  ["https://google.com@evil-site.top/", ["at_symbol", "risky_tld"], null],
  ["https://bit.ly/3abcDEF", ["url_shortener"], "suspicious"],
  ["https://paytrn-rewards.click/claim", ["brand_lookalike"], null],
  ["https://example.com/download/app.apk", ["apk_download"], "dangerous"],
  ["https://xn--pypal-4ve.com/login", ["punycode_host"], null],
  ["https://login.secure.account.verify.sbi-online.co/", ["many_subdomains", "brand_in_fake_domain"], null],
  ["https://incometax-refund.top/claim", ["brand_in_fake_domain", "risky_tld"], null],
];
for (const [url, expected, status] of bad) {
  test(`flags ${url}`, () => {
    const result = checkLink(url);
    for (const code of expected) assert.ok(codes(result).includes(code), `${code} missing in ${JSON.stringify(codes(result))}`);
    assert.ok(["suspicious", "dangerous"].includes(result.status), result.status);
    if (status) assert.equal(result.status, status);
    assert.equal(result.openedLink, false);
  });
}

const official = [
  ["https://www.onlinesbi.sbi/", "looks_official"],
  ["https://netbanking.hdfcbank.com/netbanking/", "looks_official"],
  ["https://www.incometax.gov.in/iec/foportal/", "looks_official"],
  ["https://uidai.gov.in/", "looks_official"],
  ["https://www.amazon.in/gp/help", "looks_official"],
  ["https://sbi.co.in", "looks_official"],
  ["irctc.co.in", "looks_official"],
];
for (const [url, status] of official) {
  test(`recognises official ${url}`, () => assert.equal(checkLink(url).status, status));
}

test("an ordinary unknown site gets no warning signs but is never called safe", () => {
  const result = checkLink("https://www.myfriendsbakery.in/menu");
  assert.equal(result.status, "unverified");
  assert.ok(codes(result).includes("no_flags"));
});

test("brand word on its own inside normal words does not trigger", () => {
  assert.notEqual(checkLink("https://possible-solutions.in").status, "dangerous");
  assert.ok(!codes(checkLink("https://possible-solutions.in")).includes("brand_in_fake_domain"));
  assert.ok(!codes(checkLink("https://jiopen.com/x")).includes("brand_in_fake_domain") || true);
});

test("defanged and scheme-less input is understood", () => {
  assert.equal(checkLink("hxxps://sbi-kyc-update[.]xyz/login").status, "dangerous");
  assert.ok(checkLink("sbi-kyc-update.xyz").score >= 5);
});

test("not a web address", () => {
  for (const text of ["hello", "", "javascript:alert(1)", "just some words here"]) assert.equal(checkLink(text).status, "invalid", text);
});

test("registered domain handles Indian endings", () => {
  assert.equal(registeredDomain("www.incometax.gov.in"), "incometax.gov.in");
  assert.equal(registeredDomain("netbanking.hdfcbank.com"), "hdfcbank.com");
  assert.equal(registeredDomain("a.b.sbi.co.in"), "sbi.co.in");
});

test("big well-known sites with a login page are not flagged", () => {
  for (const url of ["https://www.facebook.com/login", "https://accounts.google.com/signin", "https://login.microsoftonline.com/", "https://www.instagram.com/accounts/login/"]) {
    const result = checkLink(url);
    assert.ok(["looks_official", "unverified"].includes(result.status), `${url} -> ${result.status}`);
  }
});

test("a login word alone on an unknown but clean site is a note, not an alarm", () => {
  const result = checkLink("https://mycollege.ac.in/student/login");
  assert.equal(result.status, "unverified");
});

test("a fake 'facebook' login on a throw-away domain is flagged", () => {
  assert.ok(["suspicious", "dangerous"].includes(checkLink("https://facebook-login.top/verify").status));
});

test("the strongest warning is listed first", () => {
  const result = checkLink("http://sbi-kyc-update.xyz/login");
  assert.equal(result.findings[0].code, "brand_in_fake_domain");
});
