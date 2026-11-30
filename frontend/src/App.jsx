import { useEffect, useState } from "react";
import ConsentGate from "./components/ConsentGate.jsx";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import ShareInput from "./components/ShareInput.jsx";
import VerdictCard from "./components/VerdictCard.jsx";
import GuardianAlert from "./components/GuardianAlert.jsx";
import ReplyDraft from "./components/ReplyDraft.jsx";
import { analyzePreparedInput } from "./pipeline/analysis.js";
import { prepareSharedText } from "./pipeline/input.js";
import { readShareTarget } from "./services/share-target.js";
import { recognizeSpeech, speechRecognitionAvailable } from "./services/speech.js";
import { speakExplanation, speechSynthesisAvailable } from "./pipeline/voice-output.js";
import { getVoiceSummary } from "./i18n/safety-copy.js";
import { DEMO_MESSAGES, DEMO_LABEL } from "./i18n/samples.js";

export default function App() {
  const [language, setLanguage] = useState("en");
  const [consented, setConsented] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");

  useEffect(() => {
    if (window.location.pathname !== "/share-target") return;
    const shared = readShareTarget();
    const sharedText = [shared.text, shared.url].filter(Boolean).join("\n") || shared.title;
    setMessage(sharedText.slice(0, 12000));
    window.history.replaceState({}, "", "/");
  }, []);

  // Shared by the Check button and the voice flow. Only redacted text leaves the device.
  async function runAnalysis(text, { readAloud = false } = {}) {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const prepared = prepareSharedText(text, language);
      const analysis = await analyzePreparedInput(prepared);
      setResult(analysis);
      if (readAloud && speechSynthesisAvailable()) {
        try {
          await speakExplanation(getVoiceSummary(analysis, language), language);
        } catch (cause) {
          setVoiceNotice(cause instanceof Error ? cause.message : "Read the on-screen explanation.");
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The local analysis service is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  function handleAnalyze(event) {
    event.preventDefault();
    runAnalysis(message);
  }

  // Voice-first path: speak -> check -> read the verdict aloud.
  async function handleListen() {
    setVoiceNotice("Listening… Say the message, but do not say any OTP, PIN, or password.");
    setListening(true);
    try {
      const transcript = await recognizeSpeech(language);
      if (!transcript.trim()) throw new Error("No speech was recognized. Type or paste the message instead.");
      const combined = [message.trim(), transcript.trim()].filter(Boolean).join("\n").slice(0, 12000);
      setMessage(combined);
      setVoiceNotice("Speech captured. Checking now. You can edit the text and check again.");
      setListening(false);
      await runAnalysis(combined, { readAloud: true });
    } catch (cause) {
      setVoiceNotice(cause instanceof Error ? cause.message : "Speech failed. Type or paste the message instead.");
    } finally {
      setListening(false);
    }
  }

  async function handleSpeak() {
    if (!result) return;
    setVoiceNotice("");
    try {
      await speakExplanation(getVoiceSummary(result, language), language);
    } catch (cause) {
      setVoiceNotice(cause instanceof Error ? cause.message : "Read the on-screen explanation.");
    }
  }

  function handleMessageChange(value) {
    setMessage(value);
    setResult(null);
    setError("");
  }

  function loadDemo() {
    handleMessageChange(DEMO_MESSAGES[language] || DEMO_MESSAGES.en);
    setVoiceNotice("");
  }

  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">Suraksha Voice · local prototype</p>
        <h1>Check a message before you act</h1>
        <LanguageSwitcher value={language} onChange={setLanguage} />
      </header>

      <section className="notice" aria-labelledby="consent-heading">
        <h2 id="consent-heading">Before you analyze</h2>
        <p>
          This prototype sends the message to its local rules-only API after basic on-device redaction.
          It does not call an LLM or third-party scanner, and it does not save messages.
          Redaction is best-effort; do not paste passwords or other private information.
        </p>
        <ConsentGate checked={consented} onChange={(event) => setConsented(event.target.checked)} />
      </section>

      <form onSubmit={handleAnalyze} aria-busy={loading}>
        <h2 id="message-heading">Speak, share or paste the message</h2>
        <p id="message-help" className="scaffold-note">Only the redacted text is sent to the local analysis service after consent.</p>
        <div className="button-row voice-controls">
          <button type="button" className="big-mic" disabled={!consented || listening || loading || !speechRecognitionAvailable()} onClick={handleListen}>
            {listening ? "🎙️ Listening…" : "🎙️ Speak message"}
          </button>
          <button type="button" className="secondary" onClick={loadDemo}>{DEMO_LABEL[language] || DEMO_LABEL.en}</button>
          {!speechRecognitionAvailable() && <span className="scaffold-note">Voice input unavailable here; use the text box.</span>}
        </div>
        {voiceNotice && <p className="voice-notice" role="status">{voiceNotice}</p>}
        <ShareInput value={message} onChange={handleMessageChange} />
        <button type="submit" disabled={!consented || !message.trim() || loading}>
          {loading ? "Checking…" : "Check message"}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {result && <>
        <VerdictCard result={result} language={language} />
        {speechSynthesisAvailable() && <button type="button" className="speak-result" onClick={handleSpeak}>🔊 Read explanation aloud</button>}
        {result.verdict !== "no_warning_signs" && <>
          <ReplyDraft language={language} />
          <GuardianAlert category={result.category} />
        </>}
      </>}

      <aside className="safety-card" aria-label="Safety reminder">
        <strong>Never share your OTP, PIN or CVV. Cyber-fraud help: <a href="tel:1930">call 1930</a>.</strong>
      </aside>
      <p className="scaffold-note">
        Rules are a prototype, not proof that a message is genuine. No-warning results can still miss scams.
      </p>
    </main>
  );
}
