const SPEECH_LOCALES = { en: "en-IN", hi: "hi-IN", te: "te-IN" };

export function speechSynthesisAvailable() {
  return Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
}

export function speakExplanation(text, language = "en") {
  if (!speechSynthesisAvailable()) return Promise.reject(new Error("Spoken output is unavailable. Read the on-screen explanation."));
  window.speechSynthesis.cancel();
  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALES[language] || SPEECH_LOCALES.en;
    utterance.onend = resolve;
    utterance.onerror = () => reject(new Error("Spoken output failed. Read the on-screen explanation."));
    window.speechSynthesis.speak(utterance);
  });
}

