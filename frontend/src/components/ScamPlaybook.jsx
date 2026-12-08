import { useEffect, useRef, useState } from "react";
import { PLAYBOOK_ORDER, getPlaybook, playbookSpoken } from "../i18n/playbook.js";
import { TIPS } from "../i18n/tips.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

const UI = {
  en: { title: "How scammers trick people", how: "How it works", flag: "Red flag", todo: "Do this", prev: "Previous", next: "Next", hear: "Hear this", tip: "Tip" },
  hi: { title: "ठग लोगों को कैसे फँसाते हैं", how: "यह कैसे होता है", flag: "खतरे का संकेत", todo: "यह करें", prev: "पिछला", next: "अगला", hear: "सुनें", tip: "सुझाव" },
  te: { title: "మోసగాళ్లు ఎలా మోసం చేస్తారు", how: "ఇది ఎలా జరుగుతుంది", flag: "ప్రమాద సంకేతం", todo: "ఇది చేయండి", prev: "మునుపటిది", next: "తర్వాతది", hear: "వినండి", tip: "చిట్కా" },
};

// One card at a time instead of a long scrolling list. It changes by itself every 14 seconds
// unless the mouse or keyboard is on it, and never moves if the person prefers reduced motion.
export default function ScamPlaybook({ language = "en", speakEnabled = true }) {
  const t = UI[language] || UI.en;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [notice, setNotice] = useState("");
  const timer = useRef(null);
  const card = getPlaybook(PLAYBOOK_ORDER[index], language);
  const tips = TIPS[language] || TIPS.en;

  useEffect(() => {
    if (paused || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    timer.current = setTimeout(() => setIndex((value) => (value + 1) % PLAYBOOK_ORDER.length), 14000);
    return () => clearTimeout(timer.current);
  }, [index, paused]);

  const go = (step) => setIndex((value) => (value + step + PLAYBOOK_ORDER.length) % PLAYBOOK_ORDER.length);
  async function hear() {
    try { await speakExplanation(playbookSpoken(card.id, language), language); setNotice(""); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
  }

  return (
    <section className="glass card playbook tilt" aria-labelledby="playbook-heading" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <h2 id="playbook-heading">🎭 {t.title}</h2>
      <div className="playbook-card" aria-live="polite">
        <p className="playbook-label"><span aria-hidden="true">{card.icon}</span> {card.label}</p>
        <h3>{t.how}</h3><p>{card.how}</p>
        <h3>{t.flag}</h3><p className="flag-text">{card.flag}</p>
        <h3>{t.todo}</h3><p>{card.todo}</p>
      </div>
      <div className="playbook-nav">
        <button type="button" className="secondary" onClick={() => go(-1)} aria-label={t.prev}>‹</button>
        <span className="dots" aria-hidden="true">{PLAYBOOK_ORDER.map((id, i) => <i key={id} className={i === index ? "dot on" : "dot"} />)}</span>
        <button type="button" className="secondary" onClick={() => go(1)} aria-label={t.next}>›</button>
        {speechSynthesisAvailable() && speakEnabled && <button type="button" className="secondary" onClick={hear}>🔊 {t.hear}</button>}
      </div>
      {notice && <p className="voice-notice" role="status">{notice}</p>}
      <p className="tip-line">💡 {t.tip}: {tips[index % tips.length]}</p>
    </section>
  );
}
