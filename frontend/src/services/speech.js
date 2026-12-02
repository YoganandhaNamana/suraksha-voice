const SPEECH_LOCALES = { en: "en-IN", hi: "hi-IN", te: "te-IN" };


// Plain-language reasons for speech errors. Brave and some browsers block Google's speech service.
export function speechErrorMessage(code) {
  switch (code) {
    case "not-allowed": return "Microphone access was blocked. Allow the microphone for this page and try again.";
    case "service-not-allowed":
    case "network": return "The speech service could not connect. Use Google Chrome with internet (Brave and some browsers block it), or type instead.";
    case "audio-capture": return "No microphone was found. Check that one is connected.";
    case "no-speech": return "I did not hear anything.";
    default: return "Speech could not be recognized. You can type instead.";
  }
}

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
    recognition.onerror = (event) => { const error = new Error(speechErrorMessage(event.error)); error.code = event.error; reject(error); };
    recognition.onnomatch = () => reject(new Error("No speech was recognized. Type or paste the message instead."));
    recognition.onend = () => resolve(""); // ended with nothing heard; a result or error that came first wins
    recognition.start();
  });
}


// Continuous listening for Call Guard. Audio is never stored: only recognized text is passed back.
// Chrome stops recognition after a pause, so it restarts itself until the returned stop() is called.
export function startContinuousListening(language = "en", { onUpdate, onError }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) throw new Error("Speech input is unavailable in this browser.");
  let active = true;
  let finalText = "";
  let recognition = null;

  const begin = () => {
    recognition = new Recognition();
    recognition.lang = SPEECH_LOCALES[language] || SPEECH_LOCALES.en;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const piece = result[0]?.transcript || "";
        if (result.isFinal) finalText = (finalText + " " + piece.trim()).trim();
        else interim += piece;
      }
      onUpdate({ finalText, interim: interim.trim() });
    };
    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      active = false;
      onError(new Error(speechErrorMessage(event.error)));
    };
    recognition.onend = () => {
      if (!active) return;
      try { begin(); } catch { active = false; onError(new Error("Speech recognition stopped. Tap Start to try again.")); }
    };
    recognition.start();
  };

  begin();
  return () => {
    active = false;
    try { recognition?.stop(); } catch { /* already stopped */ }
  };
}
