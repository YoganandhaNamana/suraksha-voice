import { useEffect, useState } from "react";
import ConsentGate from "./components/ConsentGate.jsx";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import VerdictCard from "./components/VerdictCard.jsx";
import GuardianAlert from "./components/GuardianAlert.jsx";
import ReplyDraft from "./components/ReplyDraft.jsx";
import ScamPlaybook from "./components/ScamPlaybook.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import CrimeHelp from "./components/CrimeHelp.jsx";
import CallGuard from "./components/CallGuard.jsx";
import AdvicePanel from "./components/AdvicePanel.jsx";
import Assistant from "./components/Assistant.jsx";
import LinkCheck from "./components/LinkCheck.jsx";
import { buildAdvice } from "./pipeline/advice.js";
import { analyzePreparedInput } from "./pipeline/analysis.js";
import { prepareSharedText } from "./pipeline/input.js";
import { readShareTarget } from "./services/share-target.js";
import { DEMO_MESSAGES } from "./i18n/samples.js";

const assistantTitle = (language) => ({ en: "Talk to Suraksha", hi: "सुरक्षा से बात करें", te: "సురక్షతో మాట్లాడండి" }[language] || "Talk to Suraksha");

export default function App() {
  const [language, setLanguage] = useState("en");
  const [consented, setConsented] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [helpType, setHelpType] = useState("");
  const [advice, setAdvice] = useState(null);
  const [speakAnswers, setSpeakAnswers] = useState(true);
  const [isBrave, setIsBrave] = useState(false);
  const [sharedText, setSharedText] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("suraksha-theme") || (window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark");
    } catch { return "dark"; }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#eaf3fb" : "#050a14");
    try { localStorage.setItem("suraksha-theme", theme); } catch { /* private mode: the choice just is not remembered */ }
  }, [theme]);

  useEffect(() => {
    if (window.location.pathname !== "/share-target") return;
    const shared = readShareTarget();
    setSharedText([shared.text, shared.url].filter(Boolean).join("\n").slice(0, 2000) || shared.title || "");
    window.history.replaceState({}, "", "/");
  }, []);

  useEffect(() => { navigator.brave?.isBrave?.().then(setIsBrave).catch(() => {}); }, []);

  // The assistant calls this for a pasted or read-out message. Only redacted text leaves the device.
  async function checkTextForAssistant(text, lang) {
    setError("");
    try {
      const analysis = await analyzePreparedInput(prepareSharedText(text, lang));
      const built = buildAdvice({ result: analysis, text, language: lang });
      setResult(analysis);
      setAdvice(built);
      return built;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The local analysis service is unavailable.");
      throw cause;
    }
  }

  function showHelp(id) {
    setHelpType(id);
    setTimeout(() => document.getElementById("help-heading")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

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
        <div className="top-actions">
          <ThemeToggle theme={theme} onChange={setTheme} language={language} />
          <LanguageSwitcher value={language} onChange={setLanguage} />
        </div>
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
          <section className="glass card consent" aria-labelledby="consent-heading">
            <h2 id="consent-heading"><span className="step">1</span> Before you start</h2>
            <ConsentGate checked={consented} onChange={(event) => setConsented(event.target.checked)} />
          </section>

          <section className="glass card" aria-labelledby="assistant-heading">
            <h2 id="assistant-heading"><span className="step">2</span> {assistantTitle(language)}</h2>
            <Assistant language={language} consented={consented} speakEnabled={speakAnswers} onSpeakEnabledChange={setSpeakAnswers}
              demoText={DEMO_MESSAGES[language] || DEMO_MESSAGES.en} sharedText={sharedText} onOpenGuide={showHelp} onCheckText={checkTextForAssistant} />
          </section>

          <CrimeHelp language={language} selected={helpType} onSelect={setHelpType} />
        </div>

        <div className="col">
          {error && <p className="error" role="alert">{error}</p>}
          {!result && <section className="glass card radar" aria-live="polite">
            <div className="radar-ring" aria-hidden="true"><ShieldLogo /></div>
            <h2>Ready when you are</h2>
            <p className="muted">Describe what happened, or paste a message. The verdict and your next step appear here.</p>
          </section>}
          {result && <>
            <VerdictCard result={result} language={language} />
            {advice && <AdvicePanel advice={advice} language={language} />}
            {result.verdict !== "no_warning_signs" && advice && <>
              <ReplyDraft language={language} suggested={advice.suggestedReply} />
              <GuardianAlert category={result.category} />
            </>}
          </>}
          <ScamPlaybook language={language} speakEnabled={speakAnswers} />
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
