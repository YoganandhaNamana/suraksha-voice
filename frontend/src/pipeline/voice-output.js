// Spoken output with an actual voice chosen for the language (not just a language label),
// sentence-by-sentence pacing so it sounds less robotic, and honest errors when no voice exists.
const CODES = { en: ["en-in", "en"], hi: ["hi-in", "hi"], te: ["te-in", "te"] };
const NAMES = { en: "English", hi: "Hindi", te: "Telugu" };
const GOOD = /natural|neural|online|wavenet|google|swara|madhur|shruti|mohan|neerja|prabhat|heera|hemant|kalpana|ravi/i;
const preferred = {};
let token = 0;

export function speechSynthesisAvailable() {
  return Boolean(typeof window !== "undefined" && window.speechSynthesis && window.SpeechSynthesisUtterance);
}

export function voicesFor(language = "en") {
  if (!speechSynthesisAvailable()) return [];
  const codes = CODES[language] || CODES.en;
  const all = window.speechSynthesis.getVoices?.() || [];
  const exact = all.filter((voice) => (voice.lang || "").toLowerCase().replace("_", "-") === codes[0]);
  const loose = all.filter((voice) => (voice.lang || "").toLowerCase().replace("_", "-").startsWith(codes[1]));
  const list = exact.length ? [...exact, ...loose.filter((voice) => !exact.includes(voice))] : loose;
  return list.sort((a, b) => score(b) - score(a));
}

const score = (voice) => (GOOD.test(voice.name) ? 3 : 0) + (voice.localService === false ? 1 : 0);

export function pickVoice(language = "en") {
  const list = voicesFor(language);
  const chosen = list.find((voice) => voice.voiceURI === preferred[language]);
  return chosen || list[0] || null;
}

export function setPreferredVoice(language, voiceURI) {
  if (voiceURI) preferred[language] = voiceURI; else delete preferred[language];
}

export const languageName = (language) => NAMES[language] || NAMES.en;

// Voices load late in Chrome; resolve once they are listed (or after a short wait).
export function voicesReady() {
  if (!speechSynthesisAvailable()) return Promise.resolve([]);
  const have = window.speechSynthesis.getVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export const splitSentences = (text) =>
  String(text).replace(/\s+/g, " ").trim().split(/(?<=[.!?।])\s+/).map((part) => part.trim()).filter(Boolean);

export function stopSpeaking() {
  token += 1;
  if (speechSynthesisAvailable()) window.speechSynthesis.cancel();
}

export async function speakExplanation(text, language = "en") {
  if (!speechSynthesisAvailable()) throw new Error("Spoken output is unavailable. Read the on-screen explanation.");
  await voicesReady();
  const voice = pickVoice(language);
  if (!voice && language !== "en") {
    throw new Error(`No ${languageName(language)} voice is installed on this device, so the answer is shown as text. Try Chrome on an Android phone, or install a ${languageName(language)} voice in your system settings.`);
  }
  window.speechSynthesis.cancel();
  const mine = ++token;
  for (const sentence of splitSentences(text)) {
    if (mine !== token) return;
    await new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || (CODES[language] || CODES.en)[0];
      utterance.rate = 0.94;
      utterance.pitch = 1;
      utterance.onend = resolve;
      utterance.onerror = (event) => (event.error === "canceled" || event.error === "interrupted") ? resolve() : reject(new Error("Spoken output failed. Read the on-screen explanation."));
      window.speechSynthesis.speak(utterance);
    });
  }
}
