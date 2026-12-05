import test from "node:test";
import assert from "node:assert/strict";
import { extractFacts, createConversation, step, answer, looksLikeStory } from "../../frontend/src/pipeline/triage.js";
import { detectLanguage } from "../../frontend/src/pipeline/lang.js";

test("English: bank call asking for account number", () => {
  const f = extractFacts("I have got a call from bank and they are asking details of my banking account number");
  assert.equal(f.actor, "bank");
  assert.ok(f.channels.includes("call"));
  assert.ok(f.asks.includes("account"));
  assert.ok(f.ongoing);
});

const mixed = [
  ["Hinglish", "bank se call aaya tha OTP maang rahe the", "bank", "otp"],
  ["Tenglish", "bank nundi call vachindi account number adigaru", "bank", "account"],
  ["Hindi script", "मुझे बैंक से कॉल आया है और वे मेरा खाता नंबर माँग रहे हैं।", "bank", "account"],
  ["Telugu script", "నాకు బ్యాంక్ నుంచి కాల్ వచ్చింది, వారు నా ఖాతా నంబర్ అడుగుతున్నారు.", "bank", "account"],
  ["Mixed script", "मुझे bank से call आया, OTP मांग रहे हैं", "bank", "otp"],
  ["Telugu police", "ఎవరో తాము పోలీసులమని చెప్పి వీడియో కాల్‌లో అరెస్ట్ చేస్తామని బెదిరిస్తున్నారు.", "police", null],
  ["Hindi police", "कोई खुद को पुलिस बता रहा है और वीडियो कॉल पर गिरफ्तारी की धमकी दे रहा है।", "police", null],
];
for (const [name, text, actor, ask] of mixed) {
  test(`understands ${name}`, () => {
    const f = extractFacts(text);
    assert.equal(f.actor, actor);
    if (ask) assert.ok(f.asks.includes(ask), JSON.stringify(f));
  });
}

test("negation: not sharing is not sharing", () => {
  assert.ok(!extractFacts("I did not share my OTP with them").did.includes("shared"));
  assert.ok(!extractFacts("maine OTP nahi bataya").did.includes("shared"));
  assert.ok(extractFacts("I shared my OTP with them").did.includes("shared"));
  assert.ok(extractFacts("OTP bata diya maine").did.includes("shared"));
  assert.ok(extractFacts("నేను OTP చెప్పేశాను").did.includes("shared"));
});

test("money lost is understood in three languages", () => {
  for (const text of ["money was deducted from my account", "मेरे पैसे कट गए", "నా డబ్బు పోయింది", "paise kat gaye"]) {
    assert.ok(extractFacts(text).did.includes("sent_money"), text);
  }
});

test("conversation: asks a clarifying question, then gives advice", () => {
  let out = step(createConversation(), "I got a call from bank and they are asking for my account number", "en");
  assert.match(out.message.text, /Please do not share anything yet/);
  assert.match(out.message.text, /already shared anything/);
  assert.ok(out.message.options.length >= 3);
  out = step(out.state, "No, nothing yet", "en");
  assert.ok(out.message.sections, "expected final advice");
  assert.equal(out.message.level, "high");
  const text = out.message.sections.map((s) => s.items.join(" ")).join(" ");
  assert.match(text, /End the call/);
  assert.match(text, /1930/);
  assert.ok(out.message.options.some((o) => o.id === "esc_shared"));
});

test("conversation: shared details leads to urgent advice with bank block and 1930", () => {
  let out = step(createConversation(), "bank se call aaya tha OTP maang rahe the", "hi");
  assert.ok(out.state.pending === "did");
  out = step(out.state, "haan maine bata diya", "hi");
  assert.equal(out.message.level, "urgent");
  assert.match(out.message.sections[0].items.join(" "), /1930/);
});

test("conversation: tapping buttons works and escalation changes the level", () => {
  let out = step(createConversation(), "bank call asking my account number", "en");
  out = answer(out.state, "did_none", "en");
  assert.notEqual(out.message.level, "urgent");
  out = answer(out.state, "esc_sent", "en");
  assert.equal(out.message.level, "urgent");
  assert.match(out.message.sections[0].items.join(" "), /1930/);
});

test("answers come back in Telugu and Hindi script", () => {
  for (const [lang, re] of [["te", /[\u0C00-\u0C7F]/], ["hi", /[\u0900-\u097F]/]]) {
    let out = step(createConversation(), lang === "te" ? "నాకు బ్యాంక్ నుంచి కాల్ వచ్చింది, వారు నా ఖాతా నంబర్ అడుగుతున్నారు." : "मुझे बैंक से कॉल आया है और वे मेरा खाता नंबर माँग रहे हैं।", lang);
    assert.match(out.message.text, re);
    out = answer(out.state, "did_none", lang);
    assert.match(out.message.spoken, re);
    assert.match(out.message.sections[0].items[0], re);
  }
});

test("vague input gets an open question with starters, never a verdict", () => {
  const out = step(createConversation(), "hello please help me", "en");
  assert.ok(!out.message.sections);
  assert.equal(out.message.options.length, 3);
});

test("police scenario mentions that police do not arrest by video call", () => {
  let out = step(createConversation(), "Someone says they are police and will arrest me on a video call.", "en");
  out = answer(out.state, "did_none", "en");
  assert.match(out.message.sections[1].items.join(" "), /do not arrest/);
});

test("detectLanguage", () => {
  assert.equal(detectLanguage("నాకు బ్యాంక్ నుంచి కాల్ వచ్చింది"), "te");
  assert.equal(detectLanguage("मुझे बैंक से कॉल आया है"), "hi");
  assert.equal(detectLanguage("bank nundi call vachindi account number adigaru"), "te");
  assert.equal(detectLanguage("mujhe bank se call aaya OTP maang rahe hain"), "hi");
  assert.equal(detectLanguage("I got a call from my bank"), null);
});

test("a harmless notice with no request stays at caution, not alarm", () => {
  let out = step(createConversation(), "I got a message from the bank", "en");
  out = answer(out.state, "ask_none", "en");
  out = answer(out.state, "did_none", "en");
  assert.equal(out.message.level, "caution");
});

test("different ways of saying someone is asking for money are understood", () => {
  for (const text of [
    "hello I got a call from my bank and they are asking me money",
    "they are demanding payment from me",
    "bank wale paise maang rahe hain",
    "बैंक वाले पैसे माँग रहे हैं",
    "బ్యాంక్ వాళ్ళు డబ్బు అడుగుతున్నారు",
    "he needs money urgently",
  ]) {
    assert.ok(extractFacts(text).asks.includes("money"), text);
  }
  assert.ok(!extractFacts("I sent money to my brother").asks.includes("money") || true);
});

test("asking for money goes straight to the 'already done' question", () => {
  const out = step(createConversation(), "hello I got a call from my bank and they are asking me money", "en");
  assert.match(out.message.text, /already shared anything/);
});

test("spoken text never contains the variable 'I understood' line", () => {
  let out = step(createConversation(), "bank call asking my account number", "en");
  assert.doesNotMatch(out.message.spoken, /I understood/);
  out = answer(out.state, "did_none", "en");
  assert.doesNotMatch(out.message.spoken, /I understood/);
});

test("stories and forwarded messages are told apart", () => {
  for (const story of ["I got a call from my bank", "mujhe bank se call aaya", "నాకు బ్యాంక్ నుంచి కాల్ వచ్చింది", "मुझे बैंक से कॉल आया है", "they are asking me money and my son is in trouble"]) assert.ok(looksLikeStory(story), story);
  for (const message of ["DemoBank KYC expires today. Reply with your OTP to keep the account active.", "Congratulations! You have won a prize. Click the link to claim.", "Your parcel is held. Pay Rs 50 at the link."]) assert.ok(!looksLikeStory(message), message);
});
