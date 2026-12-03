import { useEffect, useState } from "react";
import ConsentGate from "./components/ConsentGate.jsx";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import ShareInput from "./components/ShareInput.jsx";
import VerdictCard from "./components/VerdictCard.jsx";
import GuardianAlert from "./components/GuardianAlert.jsx";
import ReplyDraft from "./components/ReplyDraft.jsx";
import TipsTicker from "./components/TipsTicker.jsx";
import CrimeHelp from "./components/CrimeHelp.jsx";
import CallGuard from "./components/CallGuard.jsx";
import AdvicePanel from "./components/AdvicePanel.jsx";
import Assistant from "./components/Assistant.jsx";
import LinkCheck from "./components/LinkCheck.jsx";
import { buildAdvice, buildHelpAdvice, detectHelpIntent } from "./pipeline/advice.js";
import { analyzePreparedInput } from "./pipeline/analysis.js";
import { prepareSharedText } from "./pipeline/input.js";
import { readShareTarget } from "./services/share-target.js";
import { recognizeSpeech, speechRecognitionAvailable } from "./services/speech.js";
import { speakExplanation, speechSynthesisAvailable } from "./pipeline/voice-output.js";
import { DEMO_MESSAGES, DEMO_LABEL } from "./i18n/samples.js";

const assistantTitle = (language) => ({ en: "Talk to Suraksha", hi: "सुरक्षा से बात करें", te: "సురక్షతో మాట్లాడండి" }[language] || "Talk to Suraksha");

export default function App() {
  const [language, setLanguage] = useState("en");
  const [consented, setConsented] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");
  const [helpType, setHelpType] = useState("");
  const [advice, setAdvice] = useState(null);
  const [speakAnswers, setSpeakAnswers] = useState(true);
  const [isBrave, setIsBrave] = useState(false);

  useEffect(() => {
    if (window.location.pathname !== "/share-target") return;
    const shared = readShareTarget();
    const sharedText = [shared.text, shared.url].filter(Boolean).join("\n") || shared.title;
    setMessage(sharedText.slice(0, 12000));
    window.history.replaceState({}, "", "/");
  }, []);

  useEffect(() => { navigator.brave?.isBrave?.().then(setIsBrave).catch(() => {}); }, []);

  // One place that checks a text and builds the fuller answer. Only redacted text leaves the device.
  async function evaluate(text, lang = language) {
    const analysis = await analyzePreparedInput(prepareSharedText(text, lang));
    return { analysis, advice: buildAdvice({ result: analysis, text, language: lang }) };
  }

  async function speakAdvice(spoken) {
    if (!speechSynthesisAvailable()) return;
    try {
      await speakExplanation(spoken, language);
    } catch (cause) {
      setVoiceNotice(cause instanceof Error ? cause.message : "Read the on-screen explanation.");
    }
  }

  // Shared by the Check button and the speak-once flow.
  async function runAnalysis(text) {
    setError("");
    setResult(null);
    setAdvice(null);
    setLoading(true);
    try {
      const { analysis, advice: built } = await evaluate(text);
      setResult(analysis);
      setAdvice(built);
      if (speakAnswers) await speakAdvice(built.spoken);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The local analysis service is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  // Used by the assistant when someone pastes or says a whole message instead of describing an event.
  async function checkTextForAssistant(text, lang) {
    setMessage(text);
    const { analysis, advice: built } = await evaluate(text, lang);
    setResult(analysis);
    setAdvice(built);
    return built;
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
      await runAnalysis(combined);
    } catch (cause) {
      setVoiceNotice(cause instanceof Error ? cause.message : "Speech failed. Type or paste the message instead.");
    } finally {
      setListening(false);
    }
  }

  function handleMessageChange(value) {
    setMessage(value);
    setResult(null);
    setAdvice(null);
    setError("");
  }

  function showHelp(id) {
    setHelpType(id);
    setTimeout(() => document.getElementById("help-heading")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function loadDemo() {
    handleMessageChange(DEMO_MESSAGES[language] || DEMO_MESSAGES.en);
    setVoiceNotice("");
  }

  const micHint = !consented ? "Tick the consent box first" : listening ? "Listening… read the message aloud" : "Tap, then read the message aloud";

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <ShieldLogo />
          <div>
            <p className="eyebrow">Suraksha Voice · local prototype</p>
            <h1>Check a message <span className="grad">before you act</span></h1>
          </div>
        </div>
        <LanguageSwitcher value={language} onChange={setLanguage} />
      </header>

      {isBrave && <p className="voice-notice browser-note" role="status">You are using Brave, which blocks Google speech recognition. For the microphone, open this page in Google Chrome. Typing works here.</p>}
      <ul className="chips" aria-label="Privacy promises">
        <li>Runs locally</li>
        <li>Nothing stored</li>
        <li>Links never opened</li>
        <li>Rules only, no cloud AI</li>
      </ul>

      <div className="link-hero"><LinkCheck language={language} speakEnabled={speakAnswers} /></div>

      <div className="layout">
        <div className="col">
          <section className="glass card" aria-labelledby="consent-heading">
            <h2 id="consent-heading"><span className="step">1</span> Before you analyze</h2>
            <ConsentGate checked={consented} onChange={(event) => setConsented(event.target.checked)} />
          </section>

          <section className="glass card" aria-labelledby="assistant-heading">
            <h2 id="assistant-heading"><span className="step">2</span> {assistantTitle(language)}</h2>
            <Assistant language={language} consented={consented} speakEnabled={speakAnswers} onOpenGuide={showHelp} onCheckText={checkTextForAssistant} />
          </section>

          <form className="glass card" onSubmit={handleAnalyze} aria-busy={loading}>
            <h2 id="message-heading"><span className="step">3</span> Speak, share or paste a message</h2>
            <p id="message-help" className="muted">Only the redacted text is sent to the local analysis service after consent.</p>
            <div className="voice-controls">
              <button type="button" className={"mic-orb" + (listening ? " is-listening" : "")} aria-label="Speak message"
                disabled={!consented || listening || loading || !speechRecognitionAvailable()} onClick={handleListen}>
                <MicIcon />
              </button>
              <div className="mic-meta">
                <strong>{listening ? "Listening…" : "Speak message"}</strong>
                <span>{speechRecognitionAvailable() ? micHint : "Voice input unavailable here; use the text box."}</span>
              </div>
              <button type="button" className="secondary" onClick={loadDemo}>{DEMO_LABEL[language] || DEMO_LABEL.en}</button>
            </div>
            <label className="check-row compact">
              <input type="checkbox" checked={speakAnswers} onChange={(event) => setSpeakAnswers(event.target.checked)} />
              <span>🔊 Speak the answer aloud</span>
            </label>
            {voiceNotice && <p className="voice-notice" role="status">{voiceNotice}</p>}
            <ShareInput value={message} onChange={handleMessageChange} />
            <button type="submit" className="primary wide" disabled={!consented || !message.trim() || loading}>
              {loading ? "Scanning…" : "Check message"}
            </button>
          </form>

          <CrimeHelp language={language} selected={helpType} onSelect={setHelpType} />
        </div>

        <div className="col">
          {error && <p className="error" role="alert">{error}</p>}
          {!result && <section className={"glass card radar" + (loading ? " is-scanning" : "")} aria-live="polite">
            <div className="radar-ring" aria-hidden="true"><ShieldLogo /></div>
            <h2>{loading ? "Scanning the message…" : "Ready when you are"}</h2>
            <p className="muted">{loading ? "Checking for scam patterns on this device's local service." : "Speak, share or paste a message. The verdict and your next step appear here."}</p>
          </section>}
          {result && <>
            <VerdictCard result={result} language={language} />
            {advice && <AdvicePanel advice={advice} language={language} onNotice={setVoiceNotice} />}
            {result.verdict !== "no_warning_signs" && advice && <>
              <ReplyDraft language={language} suggested={advice.suggestedReply} />
              <GuardianAlert category={result.category} />
            </>}
          </>}
          <TipsTicker language={language} />
        </div>
      </div>

      <CallGuard language={language} consented={consented} onSeeSteps={showHelp} />

      <aside className="safety-card" aria-label="Safety reminder">
        <strong>Never share your OTP, PIN or CVV.</strong>
        <span>Cyber-fraud help: <a href="tel:1930">call 1930</a></span>
      </aside>
      <p className="scaffold-note footnote">
        Rules are a prototype, not proof that a message is genuine. No-warning results can still miss scams.
      </p>
    </main>
  );
}

function ShieldLogo() {
  return (
    <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="shield-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#34d399" />
        </linearGradient>
      </defs>
      <path d="M24 4 L40 10 V22 C40 32 33 40 24 44 C15 40 8 32 8 22 V10 Z" fill="none" stroke="url(#shield-grad)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 24 l5 5 9-11" fill="none" stroke="url(#shield-grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
