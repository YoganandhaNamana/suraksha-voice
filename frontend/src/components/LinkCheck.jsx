import { useEffect, useState } from "react";
import { checkLink } from "../pipeline/link-check.js";
import { explainLink, LINK_PRIVACY } from "../i18n/link-copy.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

const UI = {
  en: { title: "Check a link", hint: "Paste a link you were sent. It is checked on your device and never opened.", placeholder: "https://… paste the link here", button: "Check link", listen: "Hear this", why: "Why", todo: "What to do" },
  hi: { title: "लिंक जाँचें", hint: "जो लिंक आपको भेजा गया है उसे चिपकाएँ। जाँच आपके डिवाइस पर होती है और लिंक खोला नहीं जाता।", placeholder: "https://… लिंक यहाँ चिपकाएँ", button: "लिंक जाँचें", listen: "सुनें", why: "क्यों", todo: "क्या करें" },
  te: { title: "లింక్‌ను తనిఖీ చేయండి", hint: "మీకు పంపిన లింక్‌ను అతికించండి. తనిఖీ మీ పరికరంలోనే జరుగుతుంది, లింక్ తెరవబడదు.", placeholder: "https://… లింక్‌ను ఇక్కడ అతికించండి", button: "లింక్ తనిఖీ", listen: "వినండి", why: "ఎందుకు", todo: "ఏమి చేయాలి" },
};
const REP = {
  en: { ask: "Also ask Google Safe Browsing", note: "This sends the link to Google.", checking: "Asking Google…", listed: (threat) => `Google's Safe Browsing list flags this link as possibly dangerous (${threat}). Do not open it.`, clear: "This link is not on Google's Safe Browsing list. That does not prove it is safe.", failed: "Google's list could not be reached right now.", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "phishing or a deceptive site", MALWARE: "harmful software", UNWANTED_SOFTWARE: "unwanted software", POTENTIALLY_HARMFUL_APPLICATION: "a harmful app", UNKNOWN: "unsafe" } },
  hi: { ask: "Google Safe Browsing से भी पूछें", note: "इससे लिंक Google को भेजा जाता है।", checking: "Google से पूछ रहा हूँ…", listed: (threat) => `Google की Safe Browsing सूची इस लिंक को संभावित खतरनाक बताती है (${threat})। इसे न खोलें।`, clear: "यह लिंक Google की Safe Browsing सूची में नहीं है। इसका मतलब यह नहीं कि यह सुरक्षित है।", failed: "अभी Google की सूची तक नहीं पहुँच पाए।", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "फिशिंग या धोखे वाली साइट", MALWARE: "हानिकारक सॉफ़्टवेयर", UNWANTED_SOFTWARE: "अनचाहा सॉफ़्टवेयर", POTENTIALLY_HARMFUL_APPLICATION: "हानिकारक ऐप", UNKNOWN: "असुरक्षित" } },
  te: { ask: "Google Safe Browsingను కూడా అడగండి", note: "ఇది లింక్‌ను Googleకు పంపుతుంది.", checking: "Googleను అడుగుతున్నాను…", listed: (threat) => `Google Safe Browsing జాబితా ఈ లింక్‌ను ప్రమాదకరమైనదిగా అనుమానిస్తోంది (${threat}). దీన్ని తెరవవద్దు.`, clear: "ఈ లింక్ Google Safe Browsing జాబితాలో లేదు. అంటే ఇది సురక్షితమని కాదు.", failed: "ప్రస్తుతం Google జాబితాను చేరుకోలేకపోయాం.", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "ఫిషింగ్ లేదా మోసపు సైట్", MALWARE: "హానికర సాఫ్ట్‌వేర్", UNWANTED_SOFTWARE: "అవాంఛిత సాఫ్ట్‌వేర్", POTENTIALLY_HARMFUL_APPLICATION: "హానికర యాప్", UNKNOWN: "అసురక్షితం" } },
};
const ICON = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔎", looks_official: "✅", invalid: "❔" };

// The search-bar style link checker. Everything happens in the browser: nothing is sent or opened.
export default function LinkCheck({ language = "en", speakEnabled = true }) {
  const t = UI[language] || UI.en;
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState("");
  const [repAvailable, setRepAvailable] = useState(false);
  const [rep, setRep] = useState(null);
  const r = REP[language] || REP.en;
  const explained = result ? explainLink(result, language) : null;

  // The Google lookup only appears when the server owner has set a key. It never runs by itself.
  useEffect(() => { fetch("/api/v1/link-reputation/status").then((res) => (res.ok ? res.json() : {})).then((data) => setRepAvailable(Boolean(data.available))).catch(() => {}); }, []);

  async function askGoogle() {
    setRep({ state: "checking" });
    try {
      const response = await fetch("/api/v1/link-reputation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value.trim() }) });
      if (!response.ok) throw new Error("failed");
      const data = await response.json();
      setRep({ state: data.listed ? "listed" : "clear", threats: data.threats || [] });
    } catch { setRep({ state: "failed" }); }
  }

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
        <input type="text" inputMode="url" autoComplete="off" spellCheck="false" value={value} onChange={(event) => { setValue(event.target.value); setResult(null); setRep(null); }} placeholder={t.placeholder} aria-label={t.title} maxLength={2048} />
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
          {repAvailable && result.status !== "invalid" && (
            <div className="rep-box">
              {!rep && <button type="button" className="secondary" onClick={askGoogle}>🛡️ {r.ask}</button>}
              {!rep && <span className="muted small-text"> {r.note}</span>}
              {rep?.state === "checking" && <p className="muted">{r.checking}</p>}
              {rep?.state === "listed" && <p className="rep-bad" role="alert">⛔ {r.listed(rep.threats.map((threat) => r.threats[threat] || r.threats.UNKNOWN).join(", "))}</p>}
              {rep?.state === "clear" && <p className="muted">{r.clear}</p>}
              {rep?.state === "failed" && <p className="muted">{r.failed}</p>}
              {rep && ["listed", "clear"].includes(rep.state) && <p className="scaffold-note"><a href="https://developers.google.com/safe-browsing/v4/advisory" target="_blank" rel="noopener noreferrer">{r.credit}</a></p>}
            </div>
          )}
          <p className="scaffold-note">{LINK_PRIVACY(language)}</p>
          {notice && <p className="voice-notice" role="status">{notice}</p>}
        </div>
      )}
    </section>
  );
}
