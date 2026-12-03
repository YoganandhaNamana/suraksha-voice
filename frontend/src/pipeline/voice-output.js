// Spoken output with an actual voice chosen for the language (not just a language label),
// sentence-by-sentence pacing so it sounds less robotic, and honest errors when no voice exists.
import { splitSentences as cutSentences } from "./sentences.js";

const CODES = { en: ["en-in", "en"], hi: ["hi-in", "hi"], te: ["te-in", "te"] };
const NAMES = { en: "English", hi: "Hindi", te: "Telugu" };
const GOOD = /natural|neural|online|wavenet|google|swara|madhur|shruti|mohan|neerja|prabhat|heera|hemant|kalpana|ravi/i;
const preferred = {};
let token = 0;

const hasSynthesis = () => Boolean(typeof window !== "undefined" && window.speechSynthesis && window.SpeechSynthesisUtterance);

// True when the app can make sound in any way: recorded clips or the browser's own voices.
export function speechSynthesisAvailable() {
  return hasSynthesis() || Boolean(typeof window !== "undefined" && window.Audio);
}

// Pre-recorded natural voices (made once with scripts/generate_audio.py) live in /audio/manifest.json.
let manifestPromise = null;
export function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch("/audio/manifest.json")
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}))
      .then((data) => (data && typeof data === "object" && !Array.isArray(data) ? data : {}));
  }
  return manifestPromise;
}
export async function recordedVoiceAvailable(language = "en") {
  const manifest = await loadManifest();
  return Object.keys(manifest[language] || {}).length > 0;
}
let currentAudio = null;
function playClip(file) {
  return new Promise((resolve, reject) => {
    const audio = new Audio("/audio/" + file);
    currentAudio = audio;
    audio.onended = resolve;
    audio.onerror = () => reject(new Error("clip failed"));
    audio.play().catch(reject);
  });
}

export function voicesFor(language = "en") {
  if (!hasSynthesis()) return [];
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
  if (!hasSynthesis()) return Promise.resolve([]);
  const have = window.speechSynthesis.getVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export const splitSentences = cutSentences;

export function stopSpeaking() {
  token += 1;
  try { currentAudio?.pause(); } catch { /* already stopped */ }
  currentAudio = null;
  if (hasSynthesis()) window.speechSynthesis.cancel();
}

function speakWithVoice(sentence, voice, language) {
  return new Promise((resolve, reject) => {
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

// Speaks sentence by sentence. A recorded natural clip is used when one exists; otherwise the best
// installed browser voice. If neither exists for Hindi or Telugu the caller gets an honest error.
export async function speakExplanation(text, language = "en") {
  if (!speechSynthesisAvailable()) throw new Error("Spoken output is unavailable. Read the on-screen explanation.");
  const [manifest] = await Promise.all([loadManifest(), voicesReady()]);
  const clips = manifest[language] || {};
  const sentences = cutSentences(text);
  const voice = hasSynthesis() ? pickVoice(language) : null;
  if (!sentences.some((sentence) => clips[sentence]) && !voice && language !== "en") {
    throw new Error(`No ${languageName(language)} voice is available on this device, so the answer is shown as text. Try Chrome on an Android phone, or install a ${languageName(language)} voice in your system settings.`);
  }
  stopSpeaking();
  const mine = ++token;
  for (const sentence of sentences) {
    if (mine !== token) return;
    const clip = clips[sentence];
    if (clip) {
      try { await playClip(clip); continue; } catch { /* fall back to the browser voice below */ }
    }
    if (hasSynthesis() && (voice || language === "en")) await speakWithVoice(sentence, voice, language);
  }
}
