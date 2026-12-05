// Spoken output. For each sentence it tries, in order: a recorded clip, the live server voice, then the
// best installed browser voice. Sentence-by-sentence pacing sounds less robotic. If nothing can speak,
// the caller gets an honest error and the answer stays on screen as text.
import { splitSentences as cutSentences } from "./sentences.js";

const CODES = { en: ["en-in", "en"], hi: ["hi-in", "hi"], te: ["te-in", "te"] };
const NAMES = { en: "English", hi: "Hindi", te: "Telugu" };
const GOOD = /natural|neural|online|wavenet|google|swara|madhur|shruti|mohan|neerja|prabhat|heera|hemant|kalpana|ravi/i;
const CLIP_TIMEOUT_MS = 15000;
const preferred = {};
const audioCache = new Map();
let token = 0;
let currentAudio = null;
let serverFailures = 0; // after two failures in a row the live server voice is skipped for this visit
let manifestPromise = null;

const hasSynthesis = () => Boolean(typeof window !== "undefined" && window.speechSynthesis && window.SpeechSynthesisUtterance);
const hasAudio = () => typeof window !== "undefined" && typeof window.Audio !== "undefined";
const serverVoiceEnabled = () => hasAudio() && serverFailures < 2;
const serverUrl = (language, sentence) => `/api/v1/tts?lang=${language}&text=${encodeURIComponent(sentence)}`;

// True when the app can make sound in any way.
export function speechSynthesisAvailable() {
  return hasSynthesis() || hasAudio();
}

export const languageName = (language) => NAMES[language] || NAMES.en;
export const splitSentences = cutSentences;

// ---- pre-recorded clips (made once with scripts/generate_audio.py) ----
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

function getAudio(url) {
  if (!audioCache.has(url)) {
    const audio = new Audio(url);
    audio.preload = "auto";
    audioCache.set(url, audio);
  }
  return audioCache.get(url);
}

function playUrl(url) {
  return new Promise((resolve, reject) => {
    const audio = getAudio(url);
    currentAudio = audio;
    const done = (fn, value) => { clearTimeout(timer); audioCache.delete(url); fn(value); };
    const timer = setTimeout(() => { try { audio.pause(); } catch { /* ignore */ } done(reject, new Error("timeout")); }, CLIP_TIMEOUT_MS);
    audio.onended = () => done(resolve);
    audio.onerror = () => done(reject, new Error("clip failed"));
    try { audio.currentTime = 0; } catch { /* not loaded yet */ }
    Promise.resolve(audio.play()).catch((error) => done(reject, error));
  });
}

// ---- browser voices ----
const score = (voice) => (GOOD.test(voice.name) ? 3 : 0) + (voice.localService === false ? 1 : 0);

export function voicesFor(language = "en") {
  if (!hasSynthesis()) return [];
  const codes = CODES[language] || CODES.en;
  const all = window.speechSynthesis.getVoices?.() || [];
  const normal = (voice) => (voice.lang || "").toLowerCase().replace("_", "-");
  const exact = all.filter((voice) => normal(voice) === codes[0]);
  const loose = all.filter((voice) => normal(voice).startsWith(codes[1]));
  const list = exact.length ? [...exact, ...loose.filter((voice) => !exact.includes(voice))] : loose;
  return list.sort((a, b) => score(b) - score(a));
}

export function pickVoice(language = "en") {
  const list = voicesFor(language);
  return list.find((voice) => voice.voiceURI === preferred[language]) || list[0] || null;
}

export function setPreferredVoice(language, voiceURI) {
  if (voiceURI) preferred[language] = voiceURI; else delete preferred[language];
}

// Voices load late in Chrome; resolve once they are listed (or after a short wait).
let voicesWaited = false; // wait for late-loading voices only once, so a device with none is not slowed down every time
export function voicesReady() {
  if (!hasSynthesis()) return Promise.resolve([]);
  const have = window.speechSynthesis.getVoices();
  if (have.length || voicesWaited) return Promise.resolve(have);
  return new Promise((resolve) => {
    const done = () => { voicesWaited = true; resolve(window.speechSynthesis.getVoices()); };
    window.speechSynthesis.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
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

export function stopSpeaking() {
  token += 1;
  try { currentAudio?.pause(); } catch { /* already stopped */ }
  currentAudio = null;
  if (hasSynthesis()) window.speechSynthesis.cancel();
}

// Returns { sources } listing which kinds of voice were used: "recorded", "server", "browser".
export async function speakExplanation(text, language = "en") {
  if (!speechSynthesisAvailable()) throw new Error("Spoken output is unavailable. Read the on-screen explanation.");
  const [manifest] = await Promise.all([loadManifest(), voicesReady()]);
  const clips = manifest[language] || {};
  const sentences = cutSentences(text);
  const voice = hasSynthesis() ? pickVoice(language) : null;
  stopSpeaking();
  const mine = ++token;
  const sources = new Set();
  for (let index = 0; index < sentences.length; index += 1) {
    if (mine !== token) return { sources };
    const sentence = sentences[index];
    const next = sentences[index + 1];
    if (next && !clips[next] && serverVoiceEnabled()) getAudio(serverUrl(language, next)); // warm up the next sentence
    if (clips[sentence]) {
      try { await playUrl("/audio/" + clips[sentence]); sources.add("recorded"); continue; } catch { /* try the next option */ }
    }
    if (serverVoiceEnabled()) {
      try { await playUrl(serverUrl(language, sentence)); serverFailures = 0; sources.add("server"); continue; }
      catch { serverFailures += 1; }
    }
    if (hasSynthesis() && (voice || language === "en")) { await speakWithVoice(sentence, voice, language); sources.add("browser"); }
  }
  if (!sources.size) {
    throw new Error(language === "en"
      ? "Spoken output is unavailable right now. Read the on-screen explanation."
      : `No ${languageName(language)} voice could be played on this device, so the answer is shown as text. Try Chrome on an Android phone, or ask whoever runs this site to record the voices (docs/VOICES.md).`);
  }
  return { sources };
}
