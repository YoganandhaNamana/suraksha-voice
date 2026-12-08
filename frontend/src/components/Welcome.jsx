import { Fragment, useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { WELCOME } from "../i18n/welcome-copy.js";
import { ASSISTANT_UI } from "../i18n/assistant-copy.js";
import { requestMic, micState } from "../lib/mic.js";
import { speakExplanation } from "../pipeline/voice-output.js";

// The opening page. Everything that used to interrupt people later (the agreement, the microphone question,
// the voice check) happens here once. After "Enter" nothing asks again.
export default function Welcome({ settings, theme, onChange, onTheme, onEnter, returning }) {
  const t = WELCOME[settings.language] || WELCOME.en;
  const [voice, setVoice] = useState({ state: "idle", text: "" });
  const agreed = settings.consentVersion > 0;

  useEffect(() => { micState().then((state) => { if (state === "granted" || state === "denied") onChange({ mic: state }); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function allowMic() { onChange({ mic: await requestMic() }); }

  async function playSample() {
    setVoice({ state: "playing", text: "" });
    try {
      const { sources } = await speakExplanation((ASSISTANT_UI[settings.language] || ASSISTANT_UI.en).sample, settings.language);
      const names = { recorded: t.recorded, server: t.server, browser: t.browser };
      setVoice({ state: "done", text: `${t.playedWith}: ${[...sources].map((source) => names[source]).join(", ")}` });
    } catch { setVoice({ state: "failed", text: t.failed }); }
  }

  const micText = { granted: t.granted, denied: t.denied, unsupported: t.unsupported, skipped: t.skipped }[settings.mic];

  return (
    <main className="welcome">
      <div className="welcome-top">
        <LanguageSwitcher value={settings.language} onChange={(language) => onChange({ language })} />
        <ThemeToggle theme={theme} onChange={onTheme} language={settings.language} />
      </div>

      <section className="hero">
        <svg className="hero-logo" viewBox="0 0 48 48" aria-hidden="true">
          <defs><linearGradient id="hero-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#22d3ee" /><stop offset="1" stopColor="#34d399" /></linearGradient></defs>
          <path d="M24 4 L40 10 V22 C40 32 33 40 24 44 C15 40 8 32 8 22 V10 Z" fill="none" stroke="url(#hero-grad)" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17 24 l5 5 9-11" fill="none" stroke="url(#hero-grad)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="kinetic">{t.words.map((word, index) => <Fragment key={index}><span className={"kw kw" + (index + 1) + (index >= 2 ? " grad" : "")}>{word}</span>{" "}</Fragment>)}</h1>
        <p className="hero-lead">{t.lead}</p>
      </section>

      <ol className="permissions">
        <li className={"perm glass tilt" + (agreed ? " done" : "")}>
          <div className="perm-head"><span className="step">1</span><h2>{t.s1}</h2></div>
          <ul className="promise-list">{t.s1points.map((point, index) => <li key={index}>{point}</li>)}</ul>
          <button type="button" className={agreed ? "secondary" : "primary"} disabled={agreed} onClick={() => onChange({ consentVersion: 1 })}>{agreed ? t.agreed : t.agree}</button>
        </li>
        <li className={"perm glass tilt" + (["granted", "denied", "skipped", "unsupported"].includes(settings.mic) ? " done" : "")}>
          <div className="perm-head"><span className="step">2</span><h2>{t.s2}</h2></div>
          <p className="muted">{t.s2text}</p>
          {micText ? <p className={"perm-state" + (settings.mic === "granted" ? " ok" : "")} role="status">{micText}</p> : (
            <div className="button-row tight"><button type="button" className="primary" onClick={allowMic}>🎙️ {t.allow}</button><button type="button" className="secondary" onClick={() => onChange({ mic: "skipped" })}>{t.skip}</button></div>
          )}
        </li>
        <li className={"perm glass tilt" + (voice.state === "done" ? " done" : "")}>
          <div className="perm-head"><span className="step">3</span><h2>{t.s3}</h2></div>
          <p className="muted">{t.s3text}</p>
          <button type="button" className="secondary" disabled={voice.state === "playing"} onClick={playSample}>🔊 {voice.state === "playing" ? t.playing : t.play}</button>
          {voice.text && <p className={"perm-state" + (voice.state === "done" ? " ok" : "")} role="status">{voice.text}</p>}
        </li>
      </ol>

      <div className="enter-row">
        <button type="button" className="primary enter-btn" disabled={!agreed} onClick={onEnter}>{t.enter} →</button>
        <p className="muted small-text">{returning ? t.footer : t.enterHint}</p>
      </div>
      <p className="scaffold-note footnote">{t.footer}</p>
    </main>
  );
}
