import test from "node:test";
import assert from "node:assert/strict";
import { buildAdvice, detectHelpIntent, isStopCommand } from "../../frontend/src/pipeline/advice.js";

const dangerous = { verdict: "dangerous", category: "credential_request", safe_action: "Pause. Do not share a code, PIN, or payment." };
const suspicious = { verdict: "suspicious", category: "unrecognized_content" };
const clean = { verdict: "no_warning_signs", category: "informational_notice" };

test("scam message gets reasons, steps, a suggested reply and spoken text", () => {
  const advice = buildAdvice({ result: dangerous, text: "Reply with your OTP to keep the account active. KYC expires today.", language: "en" });
  assert.ok(advice.reasons.length >= 2);
  assert.ok(advice.steps.length >= 3);
  assert.ok(advice.suggestedReply.length > 10);
  assert.ok(advice.spoken.includes("Dangerous"));
});

test("type-specific reply is used when the scam type is recognised", () => {
  const advice = buildAdvice({ result: suspicious, text: "You are under digital arrest. Stay on the video call and do not tell anyone. Transfer to a safe account.", language: "en" });
  assert.equal(advice.type, "digital_arrest");
  assert.match(advice.suggestedReply, /police/i);
});

test("unrecognised text still gets safe generic steps and a default reply", () => {
  const advice = buildAdvice({ result: suspicious, text: "Please check this thing for me today.", language: "en" });
  assert.equal(advice.type, null);
  assert.ok(advice.steps.length > 0);
  assert.ok(advice.suggestedReply);
});

test("no-warning result never invents a scam type or a reply", () => {
  const advice = buildAdvice({ result: clean, text: "Your parcel arrives tomorrow. Track it in the app you ordered from.", language: "en" });
  assert.equal(advice.type, null);
  assert.equal(advice.suggestedReply, "");
  assert.match(advice.steps.join(" "), /never share/i);
});

test("Hindi and Telugu advice is produced", () => {
  for (const language of ["hi", "te"]) {
    const advice = buildAdvice({ result: dangerous, text: "otp share karo", language });
    assert.ok(advice.spoken.length > 20, language);
    assert.ok(advice.suggestedReply, language);
  }
});

test("help intents and stop words", () => {
  assert.equal(detectHelpIntent("I lost money from my account"), "money_lost");
  assert.equal(detectHelpIntent("my instagram got hacked"), "account_hacked");
  assert.equal(detectHelpIntent("hello how are you"), null);
  assert.ok(isStopCommand("stop"));
  assert.ok(isStopCommand("Bye now"));
  assert.ok(!isStopCommand("please stop the scammer message"));
});

test("spoken text has no doubled punctuation", () => {
  for (const language of ["en", "hi", "te"]) {
    const advice = buildAdvice({ result: dangerous, text: "Reply with your OTP to keep the account active.", language });
    assert.ok(!/\.\.|।\.|\.।/.test(advice.spoken), language + ": " + advice.spoken);
  }
});

test("a direct OTP request is treated as an OTP scam even if KYC words appear", () => {
  const advice = buildAdvice({ result: dangerous, text: "DemoBank KYC expires today. Reply with your OTP to keep the account active.", language: "en" });
  assert.equal(advice.type, "otp_upi");
  assert.match(advice.suggestedReply, /OTP/);
  assert.match(advice.reasons[0], /OTP or PIN scam/);
});
