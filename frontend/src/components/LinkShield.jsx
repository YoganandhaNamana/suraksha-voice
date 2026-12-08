import { useEffect, useRef, useState } from "react";
import { checkLink, DIMENSIONS } from "../pipeline/link-check.js";
import { explainLink, scanFailureText, LINK_PRIVACY } from "../i18n/link-copy.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

// Link Shield: our own phishing-link checker, in three layers.
//  1. Address check: reads the text of the link on the device (instant, private, works offline).
//  2. Page check (optional): the server opens the page once, safely, WITHOUT running its code, and looks for
//     phishing behaviour such as password forms posting to another site, hidden frames and scrambled scripts.
//  3. Google list (optional, only if the site owner added a key).
const UI = {
  en: { title: "Link Shield", sub: "Paste a suspicious link. The address is checked on your device. You can also look inside the page.", placeholder: "Paste the link here, e.g. sbi-kyc-update.xyz/login", scan: "Scan", paste: "Paste", examples: "Try an example", exFake: "Fake bank", exShort: "Shortened link", exOfficial: "Official site", risk: "Risk", layers: "Checks", address: "Address", page: "Page", google: "Google list", onDevice: "done on your device", notYet: "not run", done: "done", failed: "could not run", deep: "Look inside the page", deepNote: "Sends the link to our server, which opens it safely without running its code.", scanning: "Opening the page safely…", ask: "Ask Google", askNote: "Sends the link to Google.", hear: "Hear this", copy: "Copy report", copied: "Copied ✓", report: "Report at cybercrime.gov.in", why: "Why", todo: "What to do", groups: { shape: "Address shape", where: "Where it points", who: "Who it pretends to be", page: "What the page does" }, facts: "Inside the page", forms: "forms", passwords: "password fields", frames: "frames", scripts: "scripts", links: "links", ended: "Ends at", hops: "steps", empty: "Nothing to show yet. Paste a link above." },
  hi: { title: "लिंक शील्ड", sub: "संदिग्ध लिंक चिपकाएँ। पता आपके डिवाइस पर जाँचा जाता है। आप पेज के अंदर भी देख सकते हैं।", placeholder: "लिंक यहाँ चिपकाएँ, जैसे sbi-kyc-update.xyz/login", scan: "जाँचें", paste: "चिपकाएँ", examples: "एक उदाहरण आज़माएँ", exFake: "नकली बैंक", exShort: "छोटा लिंक", exOfficial: "आधिकारिक साइट", risk: "जोखिम", layers: "जाँचें", address: "पता", page: "पेज", google: "Google सूची", onDevice: "आपके डिवाइस पर हुई", notYet: "नहीं की गई", done: "हो गई", failed: "नहीं हो सकी", deep: "पेज के अंदर देखें", deepNote: "लिंक हमारे सर्वर को भेजा जाता है, जो उसे बिना उसका कोड चलाए सुरक्षित रूप से खोलता है।", scanning: "पेज सुरक्षित रूप से खोल रहा हूँ…", ask: "Google से पूछें", askNote: "इससे लिंक Google को भेजा जाता है।", hear: "सुनें", copy: "रिपोर्ट कॉपी करें", copied: "कॉपी हुआ ✓", report: "cybercrime.gov.in पर शिकायत करें", why: "क्यों", todo: "क्या करें", groups: { shape: "पते की बनावट", where: "यह कहाँ जाता है", who: "यह किसकी नकल करता है", page: "पेज क्या करता है" }, facts: "पेज के अंदर", forms: "फ़ॉर्म", passwords: "पासवर्ड फ़ील्ड", frames: "फ्रेम", scripts: "स्क्रिप्ट", links: "लिंक", ended: "अंत में पहुँचा", hops: "चरण", empty: "अभी दिखाने को कुछ नहीं। ऊपर लिंक चिपकाएँ।" },
  te: { title: "లింక్ షీల్డ్", sub: "అనుమానాస్పద లింక్‌ను అతికించండి. చిరునామా మీ పరికరంలోనే తనిఖీ అవుతుంది. పేజీ లోపల కూడా చూడవచ్చు.", placeholder: "లింక్‌ను ఇక్కడ అతికించండి, ఉదా. sbi-kyc-update.xyz/login", scan: "తనిఖీ", paste: "అతికించండి", examples: "ఒక ఉదాహరణ ప్రయత్నించండి", exFake: "నకిలీ బ్యాంక్", exShort: "చిన్న లింక్", exOfficial: "అధికారిక సైట్", risk: "ప్రమాదం", layers: "తనిఖీలు", address: "చిరునామా", page: "పేజీ", google: "Google జాబితా", onDevice: "మీ పరికరంలో జరిగింది", notYet: "చేయలేదు", done: "పూర్తయింది", failed: "చేయలేకపోయాం", deep: "పేజీ లోపల చూడండి", deepNote: "లింక్‌ను మా సర్వర్‌కు పంపుతుంది, అది కోడ్ నడపకుండా సురక్షితంగా తెరుస్తుంది.", scanning: "పేజీని సురక్షితంగా తెరుస్తున్నాను…", ask: "Googleను అడగండి", askNote: "ఇది లింక్‌ను Googleకు పంపుతుంది.", hear: "వినండి", copy: "నివేదిక కాపీ చేయండి", copied: "కాపీ అయింది ✓", report: "cybercrime.gov.inలో ఫిర్యాదు చేయండి", why: "ఎందుకు", todo: "ఏమి చేయాలి", groups: { shape: "చిరునామా ఆకృతి", where: "ఇది ఎక్కడికి వెళ్తుంది", who: "ఇది ఎవరిని అనుకరిస్తోంది", page: "పేజీ ఏమి చేస్తుంది" }, facts: "పేజీ లోపల", forms: "ఫారమ్‌లు", passwords: "పాస్‌వర్డ్ ఫీల్డ్‌లు", frames: "ఫ్రేమ్‌లు", scripts: "స్క్రిప్ట్‌లు", links: "లింక్‌లు", ended: "చివరికి చేరింది", hops: "అడుగులు", empty: "ఇంకా చూపడానికి ఏమీ లేదు. పైన లింక్‌ను అతికించండి." },
};
const EXAMPLES = { fake: "http://sbi-kyc-update.xyz/login", short: "https://bit.ly/3kQ9xYz", official: "https://www.onlinesbi.sbi/" };
const REP = {
  en: { listed: (x) => `Google's Safe Browsing list flags this link as possibly dangerous (${x}). Do not open it.`, clear: "Not on Google's Safe Browsing list. That does not prove it is safe.", failed: "Google's list could not be reached right now.", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "phishing or a deceptive site", MALWARE: "harmful software", UNWANTED_SOFTWARE: "unwanted software", POTENTIALLY_HARMFUL_APPLICATION: "a harmful app", UNKNOWN: "unsafe" } },
  hi: { listed: (x) => `Google की Safe Browsing सूची इस लिंक को संभावित खतरनाक बताती है (${x})। इसे न खोलें।`, clear: "यह लिंक Google की Safe Browsing सूची में नहीं है। इसका मतलब यह नहीं कि यह सुरक्षित है।", failed: "अभी Google की सूची तक नहीं पहुँच पाए।", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "फिशिंग या धोखे वाली साइट", MALWARE: "हानिकारक सॉफ़्टवेयर", UNWANTED_SOFTWARE: "अनचाहा सॉफ़्टवेयर", POTENTIALLY_HARMFUL_APPLICATION: "हानिकारक ऐप", UNKNOWN: "असुरक्षित" } },
  te: { listed: (x) => `Google Safe Browsing జాబితా ఈ లింక్‌ను ప్రమాదకరమైనదిగా అనుమానిస్తోంది (${x}). దీన్ని తెరవవద్దు.`, clear: "ఈ లింక్ Google Safe Browsing జాబితాలో లేదు. అంటే ఇది సురక్షితమని కాదు.", failed: "ప్రస్తుతం Google జాబితాను చేరుకోలేకపోయాం.", credit: "Advisory provided by Google", threats: { SOCIAL_ENGINEERING: "ఫిషింగ్ లేదా మోసపు సైట్", MALWARE: "హానికర సాఫ్ట్‌వేర్", UNWANTED_SOFTWARE: "అవాంఛిత సాఫ్ట్‌వేర్", POTENTIALLY_HARMFUL_APPLICATION: "హానికర యాప్", UNKNOWN: "అసురక్షితం" } },
};
const ICON = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔎", looks_official: "✅", invalid: "❔" };
const CIRCLE = 2 * Math.PI * 52;

function Gauge({ percent, status }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now(), begin = from.current, change = percent - begin;
    let raf;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / 700);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(begin + change * eased));
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = percent;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [percent]);
  return (
    <svg className={"gauge gauge-" + status} viewBox="0 0 120 120" role="img" aria-label={`${percent}%`}>
      <circle className="gauge-track" cx="60" cy="60" r="52" />
      <circle className="gauge-bar" cx="60" cy="60" r="52" strokeDasharray={CIRCLE} strokeDashoffset={CIRCLE * (1 - percent / 100)} />
      <text x="60" y="58" textAnchor="middle" className="gauge-num">{shown}%</text>
      <text x="60" y="78" textAnchor="middle" className="gauge-icon">{ICON[status]}</text>
    </svg>
  );
}

export default function LinkShield({ language = "en", speakEnabled = true }) {
  const t = UI[language] || UI.en;
  const r = REP[language] || REP.en;
  const [value, setValue] = useState("");
  const [address, setAddress] = useState(null);
  const [scan, setScan] = useState(null);       // { state: "loading" | "done", data }
  const [repAvailable, setRepAvailable] = useState(false);
  const [rep, setRep] = useState(null);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const scanData = scan?.state === "done" ? scan.data : null;
  const explained = address ? explainLink(address, language, scanData) : null;
  const status = explained?.status;

  useEffect(() => { fetch("/api/v1/link-reputation/status").then((res) => (res.ok ? res.json() : {})).then((d) => setRepAvailable(Boolean(d.available))).catch(() => {}); }, []);

  function reset(next) { setValue(next); setAddress(null); setScan(null); setRep(null); setNotice(""); setCopied(false); }

  async function runCheck(text = value) {
    const result = checkLink(text);
    setAddress(result); setScan(null); setRep(null); setNotice(""); setCopied(false);
    if (speakEnabled && speechSynthesisAvailable()) {
      try { await speakExplanation(explainLink(result, language).spoken, language); } catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
    }
  }
  async function pasteFromClipboard() {
    try { const text = await navigator.clipboard.readText(); if (text) { reset(text.trim()); runCheck(text.trim()); } }
    catch { setNotice("…"); }
  }
  function tryExample(url) { reset(url); runCheck(url); }

  async function lookInside() {
    setScan({ state: "loading" });
    try {
      const response = await fetch("/api/v1/link-scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value.trim() }) });
      if (response.status === 429) return setScan({ state: "done", data: { ok: false, reason: "rate_limited" } });
      if (!response.ok) return setScan({ state: "done", data: { ok: false, reason: "offline" } });
      setScan({ state: "done", data: await response.json() });
    } catch { setScan({ state: "done", data: { ok: false, reason: "offline" } }); }
  }
  async function askGoogle() {
    setRep({ state: "checking" });
    try {
      const response = await fetch("/api/v1/link-reputation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value.trim() }) });
      if (!response.ok) throw new Error("failed");
      const data = await response.json();
      setRep({ state: data.listed ? "listed" : "clear", threats: data.threats || [] });
    } catch { setRep({ state: "failed" }); }
  }
  async function hear() {
    try { await speakExplanation(explained.spoken, language); setNotice(""); } catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
  }
  async function copyReport() {
    const lines = [`Suraksha Voice link report`, `Link: ${value.trim()}`, `Risk: ${explained.percent}% (${explained.headline})`, `Why:`, ...explained.reasons.map((reason) => `- ${reason}`), `Checked: address on device${scanData ? "; page inside (safe, no code run)" : ""}${rep?.state === "listed" || rep?.state === "clear" ? "; Google Safe Browsing" : ""}`, `Report scams: cybercrime.gov.in or call 1930`];
    try { await navigator.clipboard.writeText(lines.join("\n")); setCopied(true); } catch { setNotice("…"); }
  }

  // Group the reasons for the breakdown view.
  const breakdown = address && explained ? (() => {
    const out = { shape: [], where: [], who: [], page: [] };
    const addressReasons = explainLink(address, language).reasons; // same order as address.findings
    address.findings.forEach((item, index) => {
      const key = Object.keys(DIMENSIONS).find((k) => DIMENSIONS[k].includes(item.code)) || "who";
      out[key].push(addressReasons[index]);
    });
    if (scanData?.ok) {
      const pageOnly = explained.reasons.filter((reason) => !addressReasons.includes(reason));
      out.page.push(...pageOnly);
    } else if (scanData?.reason === "certificate_problem") out.page.push(...explained.reasons.filter((reason) => !addressReasons.includes(reason)));
    return out;
  })() : null;

  const layerState = { address: "done", page: scan?.state === "loading" ? "loading" : scanData ? (scanData.ok ? "done" : "failed") : "idle", google: rep ? (rep.state === "failed" ? "failed" : rep.state === "checking" ? "loading" : "done") : "idle" };
  const layerText = (state, device) => ({ idle: t.notYet, loading: "…", done: device ? t.onDevice : t.done, failed: t.failed }[state]);

  return (
    <section className="tile tile-link glass-solid" aria-labelledby="shield-heading">
      <div className="tile-title"><span className="step">3</span><h2 id="shield-heading">🛡️ {t.title}</h2></div>
      <p className="muted">{t.sub}</p>

      <form className="link-bar" role="search" onSubmit={(event) => { event.preventDefault(); if (value.trim()) runCheck(); }}>
        <input type="text" inputMode="url" autoComplete="off" spellCheck="false" value={value} onChange={(event) => reset(event.target.value)} placeholder={t.placeholder} aria-label={t.title} maxLength={2048} />
        {navigator.clipboard?.readText && <button type="button" className="secondary" onClick={pasteFromClipboard}>📋 {t.paste}</button>}
        <button type="submit" className="primary" disabled={!value.trim()}>{t.scan}</button>
      </form>

      {!address && (
        <div className="examples"><span className="muted small-text">{t.examples}:</span>
          <button type="button" className="chip" onClick={() => tryExample(EXAMPLES.fake)}>{t.exFake}</button>
          <button type="button" className="chip" onClick={() => tryExample(EXAMPLES.short)}>{t.exShort}</button>
          <button type="button" className="chip" onClick={() => tryExample(EXAMPLES.official)}>{t.exOfficial}</button>
        </div>
      )}

      {address && explained && (
        <div className={"shield-result shield-" + status} role="status" aria-live="polite">
          <div className="shield-top">
            <Gauge percent={explained.percent} status={status} />
            <div>
              <p className="eyebrow">{t.risk} · {address.host || "—"}</p>
              <h3>{explained.headline}</h3>
              <ul className="layer-list" aria-label={t.layers}>
                <li className={"layer layer-" + layerState.address}><b>{t.address}</b> {layerText("done", true)}</li>
                <li className={"layer layer-" + layerState.page}><b>{t.page}</b> {layerText(layerState.page)}</li>
                {repAvailable && <li className={"layer layer-" + layerState.google}><b>{t.google}</b> {layerText(layerState.google)}</li>}
              </ul>
            </div>
          </div>

          <div className="breakdown">
            {["shape", "where", "who", "page"].map((key) => breakdown[key].length > 0 && (
              <div key={key} className="group"><h4>{t.groups[key]} <span className="count">{breakdown[key].length}</span></h4>
                <ul className="reason-list">{breakdown[key].map((reason, index) => <li key={index}>{reason}</li>)}</ul></div>
            ))}
          </div>

          {scan?.state === "loading" && <p className="muted scanning">⏳ {t.scanning}</p>}
          {scanData && !scanData.ok && scanData.reason !== "certificate_problem" && <p className="muted">ℹ️ {scanFailureText(scanData.reason, language)}</p>}
          {scanData?.ok && (
            <div className="facts" aria-label={t.facts}>
              <span className="fact">📝 {scanData.facts.forms} {t.forms}</span>
              <span className="fact">🔑 {scanData.facts.password_fields} {t.passwords}</span>
              <span className="fact">🪟 {scanData.facts.iframes} {t.frames}</span>
              <span className="fact">⚙️ {scanData.facts.scripts} {t.scripts}</span>
              <span className="fact">🔗 {scanData.facts.links} {t.links}</span>
              {scanData.chain.length > 1 && <span className="fact wide-fact">↪ {t.ended}: {scanData.final_url} ({scanData.chain.length - 1} {t.hops})</span>}
            </div>
          )}

          <div className="shield-actions">
            {address.status !== "invalid" && !scan && <div className="action"><button type="button" className="primary" onClick={lookInside}>🔍 {t.deep}</button><span className="muted small-text">{t.deepNote}</span></div>}
            {repAvailable && address.status !== "invalid" && !rep && <div className="action"><button type="button" className="secondary" onClick={askGoogle}>🛡️ {t.ask}</button><span className="muted small-text">{t.askNote}</span></div>}
            <div className="button-row tight">
              {speechSynthesisAvailable() && <button type="button" className="secondary" onClick={hear}>🔊 {t.hear}</button>}
              <button type="button" className="secondary" onClick={copyReport}>{copied ? t.copied : `📋 ${t.copy}`}</button>
              <a className="draft-link" href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">{t.report}</a>
            </div>
          </div>

          {rep?.state === "listed" && <p className="rep-bad" role="alert">⛔ {r.listed(rep.threats.map((x) => r.threats[x] || r.threats.UNKNOWN).join(", "))}</p>}
          {rep?.state === "clear" && <p className="muted">{r.clear}</p>}
          {rep?.state === "failed" && <p className="muted">{r.failed}</p>}
          {rep && ["listed", "clear"].includes(rep.state) && <p className="scaffold-note"><a href="https://developers.google.com/safe-browsing/v4/advisory" target="_blank" rel="noopener noreferrer">{r.credit}</a></p>}

          <h4 className="todo-title">{t.todo}</h4>
          <ol className="steps-list">{explained.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          <p className="scaffold-note">{LINK_PRIVACY(language, Boolean(scan) || rep?.state === "listed" || rep?.state === "clear")}</p>
          {notice && notice !== "…" && <p className="voice-notice" role="status">{notice}</p>}
        </div>
      )}
    </section>
  );
}
