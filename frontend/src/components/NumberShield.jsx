import { useState } from "react";
import Gauge from "./Gauge.jsx";
import { checkNumber, CONTEXTS } from "../pipeline/number-check.js";
import { explainNumber, contextLabel } from "../i18n/number-copy.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

// Mobile Number Shield: a cautious evidence checker. It looks at the number's shape and at what the caller said.
// It can warn, but it never says a number or caller is safe, because caller IDs can be faked.
const UI = {
  en: { sub: "Type the number that called you, then tap what the caller said or asked. Checked on your device. Nothing is sent anywhere.", placeholder: "Number, e.g. +91 98765 12345", check: "Check number", said: "What did the caller say or ask?", risk: "Risk", why: "Why", todo: "What to do", hear: "Hear this", copy: "Copy report", copied: "Copied ✓", chakshu: "Report on Chakshu", cyber: "Call 1930", example: "Try an example", exOne: "'Bank' from an ordinary number", exTwo: "Police from abroad" },
  hi: { sub: "जिस नंबर से कॉल आया वह लिखें, फिर बताएँ कि कॉल करने वाले ने क्या कहा या माँगा। जाँच आपके डिवाइस पर होती है। कहीं कुछ भेजा नहीं जाता।", placeholder: "नंबर, जैसे +91 98765 12345", check: "नंबर जाँचें", said: "कॉल करने वाले ने क्या कहा या माँगा?", risk: "जोखिम", why: "क्यों", todo: "क्या करें", hear: "सुनें", copy: "रिपोर्ट कॉपी करें", copied: "कॉपी हुआ ✓", chakshu: "Chakshu पर रिपोर्ट करें", cyber: "1930 पर कॉल करें", example: "एक उदाहरण आज़माएँ", exOne: "सामान्य नंबर से 'बैंक'", exTwo: "विदेश से पुलिस" },
  te: { sub: "మీకు కాల్ చేసిన నంబర్‌ను టైప్ చేయండి, తర్వాత కాలర్ ఏమి చెప్పారో లేదా అడిగారో నొక్కండి. తనిఖీ మీ పరికరంలోనే జరుగుతుంది. ఎక్కడికీ ఏమీ పంపబడదు.", placeholder: "నంబర్, ఉదా. +91 98765 12345", check: "నంబర్ తనిఖీ", said: "కాలర్ ఏమి చెప్పారు లేదా అడిగారు?", risk: "ప్రమాదం", why: "ఎందుకు", todo: "ఏమి చేయాలి", hear: "వినండి", copy: "నివేదిక కాపీ చేయండి", copied: "కాపీ అయింది ✓", chakshu: "Chakshuలో రిపోర్ట్ చేయండి", cyber: "1930కు కాల్ చేయండి", example: "ఒక ఉదాహరణ ప్రయత్నించండి", exOne: "సాధారణ నంబర్ నుంచి 'బ్యాంక్'", exTwo: "విదేశం నుంచి పోలీసు" },
};

export default function NumberShield({ language = "en", speakEnabled = true }) {
  const t = UI[language] || UI.en;
  const [value, setValue] = useState("");
  const [contexts, setContexts] = useState([]);
  const [shown, setShown] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = shown ? checkNumber(value, contexts) : null;
  const explained = result ? explainNumber(result, language) : null;

  const toggle = (key) => { setContexts((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key])); setCopied(false); };
  async function run(number = value, picked = contexts) {
    setShown(true); setNotice(""); setCopied(false);
    const out = explainNumber(checkNumber(number, picked), language);
    if (speakEnabled && speechSynthesisAvailable()) { try { await speakExplanation(out.spoken, language); } catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); } }
  }
  function example(number, picked) { setValue(number); setContexts(picked); run(number, picked); }
  async function hear() { try { await speakExplanation(explained.spoken, language); setNotice(""); } catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); } }
  async function copyReport() {
    const lines = ["Suraksha Voice number report", `Number: ${result.number.display}`, `Kind: ${explained.kind}`, `Risk: ${explained.percent}% (${explained.headline})`, contexts.length ? `Caller said: ${contexts.map((key) => contextLabel(key, "en")).join("; ")}` : "", "Why:", ...explained.reasons.map((reason) => `- ${reason}`), explained.disclaimer, "Report: Chakshu (sancharsaathi.gov.in) or call 1930"].filter(Boolean);
    try { await navigator.clipboard.writeText(lines.join("\n")); setCopied(true); } catch { /* clipboard blocked */ }
  }

  return (
    <div className="shield-body">
      <p className="muted">{t.sub}</p>
      <form className="link-bar" role="search" onSubmit={(event) => { event.preventDefault(); if (value.trim()) run(); }}>
        <input type="tel" inputMode="tel" autoComplete="off" value={value} onChange={(event) => { setValue(event.target.value); setShown(false); }} placeholder={t.placeholder} aria-label={t.check} maxLength={40} />
        <button type="submit" className="primary" disabled={!value.trim()}>{t.check}</button>
      </form>

      <fieldset className="context-box"><legend>{t.said}</legend>
        <div className="context-chips">{CONTEXTS.map((key) => <button key={key} type="button" className={"chip" + (contexts.includes(key) ? " chip-on" : "")} aria-pressed={contexts.includes(key)} onClick={() => { toggle(key); if (shown) setShown(false); }}>{contextLabel(key, language)}</button>)}</div>
      </fieldset>

      {!shown && <div className="examples"><span className="muted small-text">{t.example}:</span>
        <button type="button" className="chip" onClick={() => example("9876512345", ["claims_bank", "asks_otp"])}>{t.exOne}</button>
        <button type="button" className="chip" onClick={() => example("+92 300 1234567", ["claims_police", "video_call", "asks_money"])}>{t.exTwo}</button>
      </div>}

      {shown && result && explained && (
        <div className={"shield-result shield-" + explained.status} role="status" aria-live="polite">
          <div className="shield-top">
            <Gauge percent={explained.percent} status={explained.status} />
            <div>
              <p className="eyebrow">{t.risk} · {result.number.display || "—"}</p>
              <h3>{explained.headline}</h3>
              <p className="muted">{explained.kind}</p>
            </div>
          </div>
          {explained.reasons.length > 0 && <><h4 className="todo-title">{t.why}</h4><ul className="reason-list">{explained.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul></>}
          <p className="honest-note">ℹ️ {explained.disclaimer}</p>
          <h4 className="todo-title">{t.todo}</h4>
          <ol className="steps-list">{explained.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          <div className="button-row tight">
            {speechSynthesisAvailable() && <button type="button" className="secondary" onClick={hear}>🔊 {t.hear}</button>}
            <button type="button" className="secondary" onClick={copyReport}>{copied ? t.copied : `📋 ${t.copy}`}</button>
            <a className="draft-link" href="https://sancharsaathi.gov.in/" target="_blank" rel="noopener noreferrer">{t.chakshu}</a>
            <a className="draft-link danger-link" href="tel:1930">📞 {t.cyber}</a>
          </div>
          {notice && <p className="voice-notice" role="status">{notice}</p>}
        </div>
      )}
    </div>
  );
}
