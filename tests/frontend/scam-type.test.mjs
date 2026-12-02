import test from "node:test";
import assert from "node:assert/strict";
import { detectScamType } from "../../frontend/src/pipeline/scam-type.js";

const likely = [
  ["This is the police. You are under digital arrest. Do not tell anyone and stay on the video call.", "digital_arrest"],
  ["We are calling from CBI. A parcel in your name has drugs. Transfer money to a safe account.", "digital_arrest"],
  ["Sir your account will be blocked, update your KYC and PAN card details today.", "bank_kyc"],
  ["Please share the OTP that you received so that we can send your refund.", "otp_upi"],
  ["Install AnyDesk and share your screen so I can fix your account.", "remote_access"],
  ["Congratulations you have won a lottery. Pay the processing fee to claim the prize.", "lottery_prize"],
  ["Hi mom this is my new number, I had an accident, please send money urgently.", "family_emergency"],
];
for (const [text, id] of likely) {
  test(`detects ${id}: ${text.slice(0, 40)}`, () => {
    const hit = detectScamType(text);
    assert.ok(hit, "expected a hint");
    assert.equal(hit.id, id);
    assert.ok(hit.cues.length > 0);
  });
}

const calm = [
  "Hi, I will reach home by seven. Please keep dinner ready.",
  "The meeting is moved to four o'clock tomorrow in the usual room.",
  "Happy birthday! Wishing you a wonderful year ahead.",
  "Your parcel will arrive tomorrow. Track it in the app you ordered from.",
];
for (const text of calm) {
  test(`stays quiet: ${text.slice(0, 40)}`, () => assert.equal(detectScamType(text), null));
}

test("too short returns null", () => assert.equal(detectScamType("hello"), null));
