import { useState } from "react";
import { checkLink } from "../pipeline/link-check.js";
import { explainLink, LINK_PRIVACY } from "../i18n/link-copy.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

const UI = {
  en: { title: "Check a link", hint: "Paste a link you were sent. It is checked on your device and never opened.", placeholder: "https://… paste the link here", button: "Check link", listen: "Hear this", why: "Why", todo: "What to do" },
  hi: { title: "लिंक जाँचें", hint: "जो लिंक आपको भेजा गया है उसे चिपकाएँ। जाँच आपके डिवाइस पर होती है और लिंक खोला नहीं जाता।", placeholder: "https://… लिंक यहाँ चिपकाएँ", button: "लिंक जाँचें", listen: "सुनें", why: "क्यों", todo: "क्या करें" },
  te: { title: "లింక్‌ను తనిఖీ చేయండి", hint: "మీకు పంపిన లింక్‌ను అతికించండి. తనిఖీ మీ పరికరంలోనే జరుగుతుంది, లింక్ తెరవబడదు.", placeholder: "https://… లింక్‌ను ఇక్కడ అతికించండి", button: "లింక్ తనిఖీ", listen: "వినండి", why: "ఎందుకు", todo: "ఏమి చేయాలి" },
};
const ICON = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔎", looks_official: "✅", invalid: "❔" };

// The search-bar style link checker. Everything happens in the browser: nothing is sent or opened.
export default function LinkCheck({ language = "en", speakEnabled = true }) {
  const t = UI[language] || UI.en;
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState("");
  const explained = result ? explainLink(result, language) : null;

  async function submit(event) {
    event.preventDefault();
    const next = checkLink(value);
    setResult(next);
    setNotice("");
    if (speakEnabled && speechSynthesisAvailable()) {
      try { await speakExplanation(explainLink(next, language).spoken, language); }
      catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
    }
  }
  async function listen() {
    try { await speakExplanation(explained.spoken, language); setNotice(""); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
  }

  return (
    <section className="glass card link-check" aria-labelledby="link-heading">
      <h2 id="link-heading">🔗 {t.title}</h2>
      <p className="muted">{t.hint}</p>
      <form className="link-bar" onSubmit={submit} role="search">
        <input type="text" inputMode="url" autoComplete="off" spellCheck="false" value={value} onChange={(event) => { setValue(event.target.value); setResult(null); }} placeholder={t.placeholder} aria-label={t.title} maxLength={2048} />
        <button type="submit" className="primary" disabled={!value.trim()}>{t.button}</button>
      </form>
      {result && explained && (
        <div className={"link-result link-" + result.status} role="status" aria-live="polite">
          <div className="verdict-head">
            <span className="verdict-icon" aria-hidden="true">{ICON[result.status]}</span>
            <div><p className="eyebrow">{result.host || ""}</p><h3>{explained.headline}</h3></div>
          </div>
          <h4>{t.why}</h4>
          <ul className="reason-list">{explained.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>
          <h4>{t.todo}</h4>
          <ol className="steps-list">{explained.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          {speechSynthesisAvailable() && <button type="button" className="secondary" onClick={listen}>🔊 {t.listen}</button>}
          <p className="scaffold-note">{LINK_PRIVACY(language)}</p>
          {notice && <p className="voice-notice" role="status">{notice}</p>}
        </div>
      )}
    </section>
  );
}
