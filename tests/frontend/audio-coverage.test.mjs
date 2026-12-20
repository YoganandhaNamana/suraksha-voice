// Guards drift: every sentence the app can speak must be in the recording list (audio-sentences.json).
// If this fails, run:  node scripts/harvest_sentences.mjs   then record the new clips.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildAdvice } from "../../frontend/src/pipeline/advice.js";
import { createConversation, step, answer } from "../../frontend/src/pipeline/triage.js";
import { checkLink } from "../../frontend/src/pipeline/link-check.js";
import { explainLink } from "../../frontend/src/i18n/link-copy.js";
import { checkNumber, CONTEXTS } from "../../frontend/src/pipeline/number-check.js";
import { explainNumber } from "../../frontend/src/i18n/number-copy.js";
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

  test(`link shield answers with page findings are all recorded (${lang})`, () => {
    const codes = ["form_posts_elsewhere", "password_over_http", "asks_secret_fields", "hidden_iframe", "many_iframes", "obfuscated_script", "hidden_page_content", "right_click_blocked", "status_bar_trick", "popup_window", "reads_cookies", "meta_refresh_elsewhere", "script_redirect", "placeholder_links", "many_outside_scripts"];
    for (const url of ["http://sbi-kyc-update.xyz/login", "https://www.myfriendsbakery.in", "https://www.onlinesbi.sbi/"]) {
      for (const code of codes) {
        const scan = { ok: true, score: 3, findings: [{ code, weight: 3, detail: "x.example" }] };
        assert.deepEqual(missing(lang, explainLink(checkLink(url), lang, scan).spoken), [], `${url} ${code}`);
      }
      for (const code of ["brand_title_mismatch", "copied_icon"]) {
        const scan = { ok: true, score: 3, findings: [{ code, weight: 3, detail: "SBI" }] };
        assert.deepEqual(missing(lang, explainLink(checkLink(url), lang, scan).spoken), [], `${url} ${code}`);
      }
      assert.deepEqual(missing(lang, explainLink(checkLink(url), lang, { ok: false, reason: "certificate_problem" }).spoken), [], url);
      assert.deepEqual(missing(lang, explainLink(checkLink(url), lang, { ok: true, score: 0, findings: [] }).spoken), [], url);
    }
  });

  test(`number shield answers are all recorded (${lang})`, () => {
    const numbers = ["9876512345", "+91 98765 123", "9999999999", "+92 300 1234567", "+999 1234567890", "1600123456", "1601234567", "1409876543", "18001234567", "04012345678", "1930", "hello"];
    const sets = [[], ...CONTEXTS.map((c) => [c]), ["claims_bank", "asks_otp"], ["claims_police", "video_call", "asks_money", "urgent_threat"]];
    for (const number of numbers) for (const picked of sets) assert.deepEqual(missing(lang, explainNumber(checkNumber(number, picked), lang).spoken), [], `${number} ${picked}`);
  });

  test(`playbook cards are all recorded (${lang})`, () => {
    for (const id of PLAYBOOK_ORDER) assert.deepEqual(missing(lang, playbookSpoken(id, lang)), [], id);
  });

  test(`guides are all recorded (${lang})`, () => {
    for (const id of GUIDE_ORDER) assert.deepEqual(missing(lang, guideSpoken(id, lang)), [], id);
  });
}
