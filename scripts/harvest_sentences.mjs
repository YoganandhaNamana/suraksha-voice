// Lists every sentence the app can speak, per language, so natural voices can be recorded once.
// Run from the project folder:  node scripts/harvest_sentences.mjs
// Output: frontend/audio-sentences.json (the recorder script reads it).
import { readFileSync, writeFileSync } from "node:fs";
import { buildAdvice } from "../frontend/src/pipeline/advice.js";
import { spokenCatalog } from "../frontend/src/pipeline/triage.js";
import { linkSpokenCatalog } from "../frontend/src/i18n/link-copy.js";
import { numberSpokenCatalog } from "../frontend/src/i18n/number-copy.js";
import { GUIDE_ORDER, guideSpoken } from "../frontend/src/i18n/crime-guides.js";
import { ASSISTANT_UI } from "../frontend/src/i18n/assistant-copy.js";
import { splitSentences } from "../frontend/src/pipeline/sentences.js";
import { PLAYBOOK_ORDER, playbookSpoken } from "../frontend/src/i18n/playbook.js";

const LANGS = ["en", "hi", "te"];
const engine = readFileSync(new URL("../backend/app/rules/engine.py", import.meta.url), "utf8");
const results = [...engine.matchAll(/_result\(\s*"([a-z_]+)"\s*,\s*"([a-z_]+)"\s*,\s*"([^"]+)"/g)].map((m) => ({ verdict: m[1], category: m[2], safe_action: m[3] }));
for (const verdict of ["dangerous", "suspicious", "unverified", "no_warning_signs"]) results.push({ verdict, category: "uncovered" });

// Sample texts that make the advice engine pick each scam type.
const SAMPLES = [
  "", "Please check this thing for me today.",
  "This is the police. You are under digital arrest. Do not tell anyone and stay on the video call. Transfer money to a safe account.",
  "Reply with your OTP to keep the account active. KYC expires today.",
  "Sir your account will be blocked, update your KYC and PAN card details today.",
  "Install AnyDesk and share your screen so I can fix your account.",
  "Congratulations you have won a lottery. Pay the processing fee to claim the prize.",
  "Hi mom this is my new number, I had an accident, please send money urgently.",
  "Earn per day part time work from home task, pay registration fee and deposit to withdraw.",
  "Your loan app photos will be leaked and sent to your contacts, this is blackmail.",
];

const out = {};
for (const lang of LANGS) {
  const lines = [];
  for (const result of results) for (const text of SAMPLES) lines.push(buildAdvice({ result, text, language: lang }).spoken);
  lines.push(...spokenCatalog(lang), ...linkSpokenCatalog(lang), ...numberSpokenCatalog(lang));
  for (const id of GUIDE_ORDER) lines.push(guideSpoken(id, lang));
  for (const id of PLAYBOOK_ORDER) lines.push(playbookSpoken(id, lang));
  const ui = ASSISTANT_UI[lang];
  lines.push(ui.hello, ui.bye, ui.sample);
  out[lang] = [...new Set(lines.flatMap((line) => splitSentences(line)))].sort();
}
const json = JSON.stringify(out, null, 1) + "\n";
writeFileSync(new URL("../frontend/audio-sentences.json", import.meta.url), json, "utf8");
writeFileSync(new URL("../backend/app/data/audio-sentences.json", import.meta.url), json, "utf8"); // the live server only speaks sentences from this list
for (const lang of LANGS) console.log(lang, out[lang].length, "sentences,", out[lang].join(" ").length, "characters");
