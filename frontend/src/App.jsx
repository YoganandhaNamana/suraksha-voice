import { useEffect, useState } from "react";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import Welcome from "./components/Welcome.jsx";
import InteractiveBackground from "./components/InteractiveBackground.jsx";
import Assistant from "./components/Assistant.jsx";
import LinkShield from "./components/LinkShield.jsx";
import VerdictCard from "./components/VerdictCard.jsx";
import AdvicePanel from "./components/AdvicePanel.jsx";
import ReplyDraft from "./components/ReplyDraft.jsx";
import GuardianAlert from "./components/GuardianAlert.jsx";
import ScamPlaybook from "./components/ScamPlaybook.jsx";
import CrimeHelp from "./components/CrimeHelp.jsx";
import CallGuard from "./components/CallGuard.jsx";
import Sheet from "./components/Sheet.jsx";
import { analyzePreparedInput } from "./pipeline/analysis.js";
import { prepareSharedText } from "./pipeline/input.js";
import { buildAdvice } from "./pipeline/advice.js";
import { readShareTarget } from "./services/share-target.js";
import { DEMO_MESSAGES } from "./i18n/samples.js";
import { ui } from "./i18n/ui-copy.js";
import { loadSettings, saveSettings, hasConsent } from "./lib/settings.js";
import { APP_VERSION } from "./version.js";

const TITLES = { en: "Talk to Suraksha", hi: "सुरक्षा से बात करें", te: "సురక్షతో మాట్లాడండి" };
const SOS = { en: "Lost money? Get help now", hi: "पैसे गए? अभी मदद पाएँ", te: "డబ్బు పోయిందా? ఇప్పుడే సహాయం" };
const READY = { en: ["Ready when you are", "Describe what happened, or paste a message. The verdict and your next step appear here."], hi: ["जब आप तैयार हों", "बताइए क्या हुआ, या कोई संदेश चिपकाएँ। नतीजा और अगला कदम यहाँ दिखेगा।"], te: ["మీరు సిద్ధంగా ఉన్నప్పుడు", "ఏమి జరిగిందో చెప్పండి, లేదా సందేశాన్ని అతికించండి. ఫలితం, తదుపరి అడుగు ఇక్కడ కనిపిస్తాయి."] };
const NEWER = { en: ["A new version is ready.", "Refresh"], hi: ["नया संस्करण तैयार है।", "रिफ्रेश करें"], te: ["కొత్త వెర్షన్ సిద్ధంగా ఉంది.", "రిఫ్రెష్ చేయండి"] };

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [showWelcome, setShowWelcome] = useState(() => !hasConsent(loadSettings()));
  const [systemLight, setSystemLight] = useState(() => Boolean(window.matchMedia?.("(prefers-color-scheme: light)").matches));
  const [result, setResult] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [error, setError] = useState("");
  const [helpType, setHelpType] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isBrave, setIsBrave] = useState(false);
  const [sharedText, setSharedText] = useState("");
  const [newer, setNewer] = useState(false);

  const language = settings.language;
  const theme = settings.theme || (systemLight ? "light" : "dark");
  // Only choices are remembered, and only after the person agreed on the opening page.
  const update = (patch) => setSettings((previous) => { const next = { ...previous, ...patch }; if (hasConsent(next)) saveSettings(next); return next; });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#eaf3fb" : "#050a14");
    const slow = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
    document.documentElement.classList.toggle("low-power", slow);
  }, [theme]);
  useEffect(() => { const query = window.matchMedia?.("(prefers-color-scheme: light)"); const on = (event) => setSystemLight(event.matches); query?.addEventListener?.("change", on); return () => query?.removeEventListener?.("change", on); }, []);

  useEffect(() => {
    if (window.location.pathname !== "/share-target") return;
    const shared = readShareTarget();
    setSharedText([shared.text, shared.url].filter(Boolean).join("\n").slice(0, 2000) || shared.title || "");
    window.history.replaceState({}, "", "/");
  }, []);
  useEffect(() => { navigator.brave?.isBrave?.().then(setIsBrave).catch(() => {}); }, []);
  useEffect(() => { fetch("/api/v1/version").then((response) => (response.ok ? response.json() : null)).then((data) => { if (data && data.version && data.version !== APP_VERSION) setNewer(true); }).catch(() => {}); }, []);

  // Cards lean slightly toward the pointer on mouse devices. Phones and reduced-motion users get a still page.
  useEffect(() => {
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let active = null;
    const move = (event) => {
      const card = event.target.closest?.(".tilt");
      if (active && active !== card) { active.style.setProperty("--rx", "0deg"); active.style.setProperty("--ry", "0deg"); }
      active = card;
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
      card.style.setProperty("--rx", `${(-y * 2.2).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 2.2).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(0)}%`);
      card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(0)}%`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);

  // The assistant calls this for a pasted or read-out message. Only redacted text leaves the device.
  async function checkTextForAssistant(text, lang) {
    setError("");
    try {
      const analysis = await analyzePreparedInput(prepareSharedText(text, lang));
      const built = buildAdvice({ result: analysis, text, language: lang });
      setResult(analysis); setAdvice(built);
      return built;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The local analysis service is unavailable.");
      throw cause;
    }
  }
  function showHelp(id) { setHelpType(id); setSheetOpen(true); }

  if (showWelcome) {
    return (
      <>
        <InteractiveBackground />
        <Welcome settings={settings} theme={theme} onChange={update} onTheme={(value) => update({ theme: value })} onEnter={() => setShowWelcome(false)} returning={hasConsent(settings)} />
      </>
    );
  }

  const ready = READY[language] || READY.en;
  const newerText = NEWER[language] || NEWER.en;
  return (
    <>
      <InteractiveBackground />
      <main className="app-shell">
        {newer && <div className="update-banner" role="status">{newerText[0]} <button type="button" className="primary" onClick={() => window.location.reload()}>{newerText[1]}</button></div>}
        <header className="topbar">
          <div className="brand">
            <ShieldLogo />
            <div><p className="eyebrow">Suraksha Voice</p><h1>Check <span className="grad">before you act</span></h1></div>
          </div>
          <div className="top-actions">
            <LanguageSwitcher value={language} onChange={(value) => update({ language: value })} />
            <ThemeToggle theme={theme} onChange={(value) => update({ theme: value })} language={language} />
            <button type="button" className="icon-btn" aria-label="Settings" title="Settings" onClick={() => setShowWelcome(true)}>⚙️</button>
          </div>
        </header>

        {isBrave && <p className="voice-notice browser-note" role="status">You are using Brave, which blocks Google speech recognition. For the microphone, open this page in Google Chrome. Typing works here.</p>}

        <div className="bento">
          <section className="tile tile-assistant glass-solid" aria-labelledby="assistant-heading">
            <div className="tile-title"><span className="step">1</span><h2 id="assistant-heading">{TITLES[language] || TITLES.en}</h2></div>
            <Assistant language={language} consented micStatus={settings.mic} speakEnabled={settings.speak} onSpeakEnabledChange={(value) => update({ speak: value })}
              demoText={DEMO_MESSAGES[language] || DEMO_MESSAGES.en} sharedText={sharedText} onOpenGuide={showHelp} onCheckText={checkTextForAssistant} />
          </section>

          <div className="tile-stack">
            {error && <p className="error" role="alert">{error}</p>}
            {!result && <section className="tile radar glass-solid" aria-live="polite">
              <div className="radar-ring" aria-hidden="true"><ShieldLogo /></div>
              <h2><span className="step">2</span> {ready[0]}</h2>
              <p className="muted">{ready[1]}</p>
            </section>}
            {result && <>
              <VerdictCard result={result} language={language} />
              {advice && <AdvicePanel advice={advice} language={language} />}
              {result.verdict !== "no_warning_signs" && advice && <>
                <ReplyDraft language={language} suggested={advice.suggestedReply} />
                <GuardianAlert category={result.category} />
              </>}
            </>}
            <LinkShield language={language} speakEnabled={settings.speak} />
          </div>

          <div className="tile-wide"><ScamPlaybook language={language} speakEnabled={settings.speak} /></div>
        </div>

        <footer className="page-foot">
          <ul className="chips" aria-label="Privacy promises">
            <li>Nothing you say is saved</li><li>Your device never opens links</li><li>Rules only, no cloud AI</li>
          </ul>
          <p className="scaffold-note">Rules are a prototype, not proof that a message is genuine. Cyber-fraud help: <a href="tel:1930">call 1930</a>. · Version {APP_VERSION}</p>
        </footer>
      </main>

      <button type="button" className="sos-btn" onClick={() => setSheetOpen(true)}>🚨 {SOS[language] || SOS.en}</button>
      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={ui(language).helpTitle}>
        <CrimeHelp bare language={language} selected={helpType} onSelect={setHelpType} />
      </Sheet>
      <CallGuard language={language} consented onSeeSteps={showHelp} />
    </>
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
