// Guards drift: every sentence the app can speak must be in the recording list (audio-sentences.json).
// If this fails, run:  node scripts/harvest_sentences.mjs   then record the new clips.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildAdvice } from "../../frontend/src/pipeline/advice.js";
import { createConversation, step, answer } from "../../frontend/src/pipeline/triage.js";
import { checkLink } from "../../frontend/src/pipeline/link-check.js";
import { explainLink } from "../../frontend/src/i18n/link-copy.js";
import { GUIDE_ORDER, guideSpoken } from "../../frontend/src/i18n/crime-guides.js";
import { splitSentences } from "../../frontend/src/pipeline/sentences.js";
import { PLAYBOOK_ORDER, playbookSpoken } from "../../frontend/src/i18n/playbook.js";

const list = JSON.parse(readFileSync(new URL("../../frontend/audio-sentences.json", import.meta.url), "utf8"));
const sets = Object.fromEntries(Object.entries(list).map(([lang, items]) => [lang, new Set(items)]));
const missing = (lang, text) => splitSentences(text).filter((sentence) => !sets[lang].has(sentence));

const stories = [
  "I got a call from my bank and they are asking for my account number",
  "bank se call aaya tha OTP maang rahe the",
  "Someone says they are police and will arrest me on a video call",
  "I won a lottery and they want a fee",
  "install AnyDesk said the caller",
  "a loan app is threatening to leak my photos",
  "mom messaged from a new number, accident, send money",
  "money was deducted from my account",
  "hello",
];
for (const lang of ["en", "hi", "te"]) {
  test(`triage replies are all recorded (${lang})`, () => {
    for (const story of stories) {
      let out = step(createConversation(), story, lang);
      assert.deepEqual(missing(lang, out.message.spoken), [], story);
      for (const id of ["ask_otp", "ask_account", "ask_money", "did_none", "did_shared", "did_sent_money", "did_clicked", "esc_shared", "esc_sent"]) {
        const next = answer(out.state, id, lang);
        assert.deepEqual(missing(lang, next.message.spoken), [], `${story} -> ${id}`);
      }
    }
  });

  test(`message advice is all recorded (${lang})`, () => {
    for (const verdict of ["dangerous", "suspicious", "unverified", "no_warning_signs"]) {
      for (const category of ["credential_request", "payment_link", "login_link", "malware", "impersonation", "link_unverified", "unrecognized_content", "informational_notice"]) {
        for (const text of ["Reply with your OTP now", "You are under digital arrest, stay on the video call", "lottery prize claim fee", "hello there friend"]) {
          assert.deepEqual(missing(lang, buildAdvice({ result: { verdict, category }, text, language: lang }).spoken), [], `${verdict}/${category}`);
        }
      }
    }
  });

  test(`link checker answers are all recorded (${lang})`, () => {
    for (const url of ["http://sbi-kyc-update.xyz/login", "https://hdfcbnak.com", "https://bit.ly/abc", "https://www.onlinesbi.sbi/", "https://example.com/a.apk", "https://www.myfriendsbakery.in", "https://sbi.gov.in", "hello", "https://facebook-login.top/x"]) {
      assert.deepEqual(missing(lang, explainLink(checkLink(url), lang).spoken), [], url);
    }
  });

  test(`playbook cards are all recorded (${lang})`, () => {
    for (const id of PLAYBOOK_ORDER) assert.deepEqual(missing(lang, playbookSpoken(id, lang)), [], id);
  });

  test(`guides are all recorded (${lang})`, () => {
    for (const id of GUIDE_ORDER) assert.deepEqual(missing(lang, guideSpoken(id, lang)), [], id);
  });
}
