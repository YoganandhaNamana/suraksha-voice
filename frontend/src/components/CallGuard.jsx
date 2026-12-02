import { useEffect, useRef, useState } from "react";
import { startContinuousListening, speechRecognitionAvailable } from "../services/speech.js";
import { analyzePreparedInput } from "../pipeline/analysis.js";
import { prepareSharedText } from "../pipeline/input.js";
import { detectScamType } from "../pipeline/scam-type.js";
import { getGuide } from "../i18n/crime-guides.js";
import { ui } from "../i18n/ui-copy.js";

// Floating "Call Guard" bubble. A website cannot capture phone-call audio, so this listens through the
// microphone while the call is on speaker. Audio is never saved: only the recognized text is checked.
// The local API allows about 10 checks a minute, so API checks are spaced at least 8 seconds apart.
const MIN_API_GAP_MS = 8000;

export default function CallGuard({ language = "en", consented, onSeeSteps }) {
  const copy = ui(language);
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [heard, setHeard] = useState({ finalText: "", interim: "" });
  const [apiVerdict, setApiVerdict] = useState(null);
  const [error, setError] = useState("");
  const stopRef = useRef(null);
  const lastApiRef = useRef({ at: 0, text: "" });
  const timerRef = useRef(null);

  const fullText = (heard.finalText + " " + heard.interim).trim();
  const hint = detectScamType(fullText);
  const danger = apiVerdict === "dangerous" || hint?.strength === "likely";
  const warn = !danger && hint?.strength === "possible";
  const level = danger ? "danger" : warn ? "warn" : "calm";
  const guide = hint ? getGuide(hint.id, language) : null;

  useEffect(() => () => { stopRef.current?.(); clearTimeout(timerRef.current); }, []);

  // Ask the local rules service now and then, never faster than the rate limit allows.
  useEffect(() => {
    if (!running) return undefined;
    const text = heard.finalText.slice(-1500);
    if (text.length < 20 || text === lastApiRef.current.text) return undefined;
    const wait = Math.max(600, MIN_API_GAP_MS - (Date.now() - lastApiRef.current.at));
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      lastApiRef.current = { at: Date.now(), text };
      try {
        const result = await analyzePreparedInput(prepareSharedText(text, language));
        setApiVerdict(result.verdict);
      } catch { /* the on-device hint keeps working if the service is busy or offline */ }
    }, wait);
    return () => clearTimeout(timerRef.current);
  }, [heard.finalText, running, language]);

  function start() {
    setError("");
    setApiVerdict(null);
    setHeard({ finalText: "", interim: "" });
    lastApiRef.current = { at: 0, text: "" };
    try {
      stopRef.current = startContinuousListening(language, {
        onUpdate: setHeard,
        onError: (cause) => { setRunning(false); setError(cause.message); },
      });
      setRunning(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start listening.");
    }
  }

  function stop() {
    stopRef.current?.();
    stopRef.current = null;
    setRunning(false);
  }

  function clearAll() {
    setHeard({ finalText: "", interim: "" });
    setApiVerdict(null);
    setError("");
  }

  const canStart = consented && speechRecognitionAvailable();

  return (
    <div className="call-guard">
      {open && (
        <section className={"call-panel glass level-" + level} aria-label={copy.cgTitle}>
          <div className="call-head">
            <h2>{copy.cgTitle}</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <p className="muted small-text">{copy.cgIdle}</p>
          <div className="button-row tight">
            {!running
              ? <button type="button" className="primary" disabled={!canStart} onClick={start}>🎧 {copy.cgStart}</button>
              : <button type="button" className="stop-btn" onClick={stop}>■ {copy.cgStop}</button>}
            <button type="button" className="secondary" onClick={clearAll} disabled={!fullText}>{copy.cgClear}</button>
          </div>
          {!consented && <p className="voice-notice">{copy.cgNeedConsent}</p>}
          {!speechRecognitionAvailable() && <p className="voice-notice">Voice input is unavailable in this browser. Use Chrome.</p>}
          {error && <p className="error" role="alert">{error}</p>}

          {(running || fullText) && (
            <div className={"call-alert alert-" + level} role="status" aria-live="assertive">
              {level === "danger" && <>
                <strong>⛔ {copy.cgDanger}{guide ? `: ${guide.label}` : ""}</strong>
                <p>{copy.cgHangUp}</p>
              </>}
              {level === "warn" && <>
                <strong>⚠️ {copy.cgPossible}{guide ? ` ${guide.label}` : ""}</strong>
                <p>{copy.cgHangUp}</p>
              </>}
              {level === "calm" && <p>{copy.cgListening}</p>}
              {hint && <p className="cues">{copy.cgHeard}: {hint.cues.join(" · ")}</p>}
              {hint && <button type="button" className="secondary" onClick={() => onSeeSteps(hint.id)}>{copy.cgSeeSteps}</button>}
            </div>
          )}
          {fullText && <p className="transcript" aria-label="Live transcript">{fullText.slice(-420)}</p>}
          <p className="scaffold-note">
            A website cannot record phone-call audio. Call Guard listens through the microphone, so use speaker.
            Audio is not saved; only the recognized text is checked. Chrome's speech recognition may process audio.
            Use it only on calls you are part of. It gives a hint, not proof.
          </p>
        </section>
      )}
      <button type="button" className={"call-bubble" + (running ? " is-live" : "") + (level === "danger" ? " is-danger" : "")}
        aria-expanded={open} aria-label={copy.cgTitle} onClick={() => setOpen((value) => !value)}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
        </svg>
        <span className="call-label">{copy.cgTitle}</span>
      </button>
    </div>
  );
}
