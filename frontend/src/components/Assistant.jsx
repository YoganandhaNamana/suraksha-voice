import { useEffect, useRef, useState } from "react";
import { createConversation, step, answer, looksLikeStory } from "../pipeline/triage.js";
import { detectLanguage } from "../pipeline/lang.js";
import { isStopCommand } from "../pipeline/advice.js";
import { recognizeSpeech, speechRecognitionAvailable } from "../services/speech.js";
import { speakExplanation, stopSpeaking, voicesFor, voicesReady, pickVoice, setPreferredVoice, languageName, recordedVoiceAvailable } from "../pipeline/voice-output.js";
import { ASSISTANT_UI as UI } from "../i18n/assistant-copy.js";

// The one place to talk to Suraksha. Describe what happened in your own words (speak or type, any mix of
// Telugu, Hindi and English) or paste a message to check. It asks one or two questions, then answers in
// your language, on screen and aloud.
const MAX_SILENT_TURNS = 3;
const FATAL = /blocked|could not connect|No microphone/i;

export default function Assistant({ language = "en", consented, micStatus, speakEnabled, onSpeakEnabledChange, demoText, sharedText, onOpenGuide, onCheckText }) {
  const t = UI[language] || UI.en;
  const [log, setLog] = useState([]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState("idle");
  const [handsFree, setHandsFree] = useState(false);
  const [follow, setFollow] = useState(true);
  const [notice, setNotice] = useState("");
  const [voices, setVoices] = useState([]);
  const [voiceId, setVoiceId] = useState("");
  const [recorded, setRecorded] = useState(false);
  const convRef = useRef(createConversation());
  const activeRef = useRef(false);
  const loopId = useRef(0);
  const endRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => { voicesReady().then(() => { setVoices(voicesFor(language)); setVoiceId(pickVoice(language)?.voiceURI || ""); }); recordedVoiceAvailable(language).then(setRecorded); }, [language]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "nearest" }); }, [log, phase]);
  useEffect(() => () => { activeRef.current = false; stopSpeaking(); }, []);
  useEffect(() => { if (sharedText) setInput(sharedText); }, [sharedText]);

  const add = (item) => setLog((items) => [...items.slice(-14), item]);
  const replyLanguage = (text) => (follow && detectLanguage(text)) || language;

  async function speak(text, lang) {
    if (!speakEnabled || !text) return;
    setPhase("speaking");
    try { await speakExplanation(text, lang); setNotice(""); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : ""); }
  }

  async function reply(produce, lang) {
    setPhase("thinking");
    let out;
    try { out = await produce(); } catch (cause) { out = { state: convRef.current, message: { text: cause instanceof Error ? cause.message : "Something went wrong.", spoken: "" } }; }
    convRef.current = out.state;
    add({ role: "app", ...out.message, lang });
    await speak(out.message.spoken, lang);
    setPhase("idle");
    return out;
  }

  async function send(raw) {
    const text = String(raw ?? "").trim();
    if (!text || busyRef.current) return;
    busyRef.current = true;
    const lang = replyLanguage(text);
    add({ role: "you", text });
    try {
      await reply(async () => {
        const forwarded = onCheckText && text.length >= 30 && !looksLikeStory(text);
        const out = step(convRef.current, text, lang);
        // A pasted or read-out message gets the full message check; a story gets the questions.
        if (forwarded || (out.message.options?.[0]?.id === "starter_bank" && text.length >= 40 && onCheckText)) {
          const advice = await onCheckText(text, lang);
          if (advice) return { state: convRef.current, message: { text: advice.spoken, spoken: advice.spoken, options: [], lang } };
        }
        return out;
      }, lang);
    } finally { busyRef.current = false; }
  }

  async function choose(option, lang) {
    if (busyRef.current) return;
    if (option.id === "guide") { const last = [...log].reverse().find((item) => item.guideId); if (last) onOpenGuide(last.guideId); return; }
    busyRef.current = true;
    add({ role: "you", text: option.label });
    try { await reply(async () => answer(convRef.current, option.id, lang), lang); } finally { busyRef.current = false; }
  }

  async function listenOnce() {
    setNotice(""); setPhase("listening");
    try { const heard = (await recognizeSpeech(language)).trim(); setPhase("idle"); if (heard) await send(heard); else setNotice(t.silent); }
    catch (cause) { setPhase("idle"); setNotice(cause.message); }
  }

  async function loop(id) {
    let silent = 0;
    add({ role: "app", text: t.hello, spoken: t.hello });
    await speak(t.hello, language);
    while (activeRef.current && loopId.current === id) {
      setPhase("listening");
      let heard = "";
      try { heard = (await recognizeSpeech(language)).trim(); }
      catch (cause) { if (FATAL.test(cause.message)) { setNotice(cause.message); break; } }
      if (!activeRef.current || loopId.current !== id) break;
      if (!heard) { silent += 1; if (silent >= MAX_SILENT_TURNS) { setNotice(t.silent); break; } continue; }
      silent = 0;
      if (isStopCommand(heard)) { add({ role: "you", text: heard }); add({ role: "app", text: t.bye }); await speak(t.bye, language); break; }
      await send(heard);
    }
    if (loopId.current === id) { activeRef.current = false; setHandsFree(false); setPhase("idle"); }
  }

  function startHandsFree() { setNotice(""); activeRef.current = true; loopId.current += 1; setHandsFree(true); loop(loopId.current); }
  function stopHandsFree() { activeRef.current = false; loopId.current += 1; stopSpeaking(); setHandsFree(false); setPhase("idle"); }
  function newChat() { stopHandsFree(); convRef.current = createConversation(); setLog([]); setNotice(""); }

  // Shows which kind of voice actually played, so a silent device can be diagnosed in one tap.
  async function testVoice() {
    setNotice("");
    try {
      const { sources } = await speakExplanation(t.sample, language);
      const names = { recorded: t.recordedName, server: t.serverName, browser: t.browserName };
      setNotice(`🔊 ${t.played}: ${[...sources].map((source) => names[source]).join(", ")}`);
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : t.testFailed); }
  }
  function onVoice(event) { setVoiceId(event.target.value); setPreferredVoice(language, event.target.value); }

  const micReady = consented && speechRecognitionAvailable();
  const lastAppIndex = log.map((item) => item.role).lastIndexOf("app");
  const noVoice = language !== "en" && voices.length === 0 && !recorded;

  return (
    <div className="assistant">
      <p className="muted">{t.sub}</p>
      <div className="assistant-controls">
        <button type="button" className="primary" disabled={!micReady || phase === "listening" || handsFree} onClick={listenOnce}>🎙️ {phase === "listening" && !handsFree ? t.listening : t.speak}</button>
        <button type="button" className={handsFree ? "stop-btn" : "talk-btn"} disabled={!handsFree && !micReady} onClick={handsFree ? stopHandsFree : startHandsFree}>{handsFree ? `■ ${t.handsStop}` : `💬 ${t.hands}`}</button>
        <button type="button" className="secondary" onClick={() => send(demoText)} disabled={!demoText}>🧪 {t.demo}</button>
        <button type="button" className="secondary" onClick={newChat} disabled={!log.length}>{t.reset}</button>
      </div>
      {!consented && <p className="voice-notice">{t.needConsent}</p>}
      {micStatus === "denied" && <p className="voice-notice">{t.micBlocked}</p>}
      {phase !== "idle" && <p className="talk-phase" role="status">{t[phase]}</p>}
      {notice && <p className="voice-notice" role="status">{notice}</p>}

      {log.length > 0 && (
        <ul className="chat-log" aria-label="Conversation">
          {log.map((item, index) => (
            <li key={index} className={"bubble bubble-" + item.role + (item.level ? " level-" + item.level : "")}>
              <span>{item.text}</span>
              {item.sections && item.sections.map((section) => (
                <div key={section.title} className="chat-section"><strong>{section.title}</strong><ul>{section.items.map((entry, i) => <li key={i}>{entry}</li>)}</ul></div>
              ))}
              {item.footer && <em>{item.footer}</em>}
              {item.role === "app" && index === lastAppIndex && item.options && item.options.length > 0 && (
                <div className="quick-replies">{item.options.map((option) => <button key={option.id} type="button" className="chip" onClick={() => choose(option, item.lang || language)}>{option.label}</button>)}</div>
              )}
            </li>
          ))}
          <li ref={endRef} aria-hidden="true" />
        </ul>
      )}

      <form className="assistant-input" onSubmit={(event) => { event.preventDefault(); const value = input; setInput(""); send(value); }}>
        <input type="text" value={input} onChange={(event) => setInput(event.target.value)} placeholder={t.placeholder} aria-label={t.title} maxLength={2000} />
        <button type="submit" className="primary" disabled={!input.trim() || phase === "thinking"}>{t.send}</button>
      </form>

      <div className="assistant-settings">
        <label className="check-row compact"><input type="checkbox" checked={speakEnabled} onChange={(event) => onSpeakEnabledChange(event.target.checked)} /><span>🔊 {t.speakToggle}</span></label>
        <label className="check-row compact"><input type="checkbox" checked={follow} onChange={(event) => setFollow(event.target.checked)} /><span>{t.follow}</span></label>
        <div className="voice-row">
          {voices.length > 0 && <>
            <label htmlFor="voice-select">{t.voice} ({languageName(language)})</label>
            <select id="voice-select" value={voiceId} onChange={onVoice}>{voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}</select>
          </>}
          <button type="button" className="secondary" onClick={testVoice}>🔊 {t.test}</button>
        </div>
        {recorded && <p className="muted small-text">🎧 {t.recordedVoice}</p>}
        {noVoice && <p className="voice-notice" role="status">{t.noVoice({ en: "English", hi: "हिन्दी", te: "తెలుగు" }[language])}</p>}
      </div>
    </div>
  );
}
