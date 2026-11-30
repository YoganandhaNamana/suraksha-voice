const SPEECH_LOCALES = { en: "en-IN", hi: "hi-IN", te: "te-IN" };

export function speechRecognitionAvailable() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function recognizeSpeech(language = "en") {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return Promise.reject(new Error("Speech input is unavailable in this browser. Type or paste the message instead."));
  return new Promise((resolve, reject) => {
    const recognition = new Recognition();
    recognition.lang = SPEECH_LOCALES[language] || SPEECH_LOCALES.en;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => resolve(event.results?.[0]?.[0]?.transcript || "");
    recognition.onerror = (event) => reject(new Error(event.error === "not-allowed"
      ? "Microphone access was blocked. Type or paste the message instead."
      : "Speech could not be recognized. Type or paste the message instead."));
    recognition.onnomatch = () => reject(new Error("No speech was recognized. Type or paste the message instead."));
    recognition.start();
  });
}

