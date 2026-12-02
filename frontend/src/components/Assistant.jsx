import { useEffect, useRef, useState } from "react";
import { createConversation, step, answer } from "../pipeline/triage.js";
import { detectLanguage } from "../pipeline/lang.js";
import { isStopCommand } from "../pipeline/advice.js";
import { recognizeSpeech, speechRecognitionAvailable } from "../services/speech.js";
import { speakExplanation, stopSpeaking, speechSynthesisAvailable, voicesFor, voicesReady, pickVoice, setPreferredVoice, languageName } from "../pipeline/voice-output.js";

// "Talk to Suraksha": describe what happened in your own words (speak or type, any mix of Telugu, Hindi
// and English). It asks one or two questions, then answers in your language, aloud and on screen.
const UI = {
  en: { title: "Talk to Suraksha", sub: "Tell me what happened, in your own words. Mix Telugu, Hindi and English if you like.", placeholder: "Type here, e.g. a bank called and asked for my account number", send: "Send", speak: "Speak", listening: "Listening…", thinking: "Thinking…", speaking: "Speaking…", hands: "Hands-free", handsStop: "Stop hands-free", follow: "Reply in the language I use", voice: "Voice", test: "Test voice", needConsent: "Tick the consent box above to use the microphone.", noVoice: (name) => `No ${name} voice is installed on this device, so answers are shown as text. A phone with Google Speech Services, or Edge, often has natural ${name} voices.`, reset: "New conversation", silent: "I did not hear anything. Tap Hands-free to start again.", hello: "Hello. Tell me what happened, or read me a message, and I will help.", bye: "Okay, stopping. Stay safe.", sample: "Hello, I am Suraksha. I will help you stay safe." },
  hi: { title: "सुरक्षा से बात करें", sub: "अपने शब्दों में बताइए क्या हुआ। चाहें तो तेलुगु, हिंदी और अंग्रेज़ी मिलाकर बोलें।", placeholder: "यहाँ लिखें, जैसे बैंक से कॉल आया और खाता नंबर माँगा", send: "भेजें", speak: "बोलें", listening: "सुन रहा हूँ…", thinking: "सोच रहा हूँ…", speaking: "बोल रहा हूँ…", hands: "हैंड्स-फ्री", handsStop: "हैंड्स-फ्री रोकें", follow: "मैं जिस भाषा में बोलूँ उसी में जवाब दें", voice: "आवाज़", test: "आवाज़ सुनें", needConsent: "माइक्रोफ़ोन के लिए ऊपर सहमति का बॉक्स चुनें।", noVoice: (name) => `इस डिवाइस में ${name} आवाज़ नहीं है, इसलिए जवाब लिखकर दिखाए जाएँगे। Google Speech Services वाले फोन या Edge में अक्सर अच्छी ${name} आवाज़ें होती हैं।`, reset: "नई बातचीत", silent: "कुछ सुनाई नहीं दिया। फिर शुरू करने के लिए हैंड्स-फ्री दबाएँ।", hello: "नमस्ते। बताइए क्या हुआ, या कोई संदेश पढ़कर सुनाइए, मैं मदद करूँगा।", bye: "ठीक है, रुक रहा हूँ। सुरक्षित रहें।", sample: "नमस्ते, मैं सुरक्षा हूँ। मैं आपको सुरक्षित रहने में मदद करूँगा।" },
  te: { title: "సురక్షతో మాట్లాడండి", sub: "ఏమి జరిగిందో మీ మాటల్లో చెప్పండి. కావాలంటే తెలుగు, హిందీ, ఇంగ్లీష్ కలిపి మాట్లాడండి.", placeholder: "ఇక్కడ రాయండి, ఉదా. బ్యాంక్ నుంచి కాల్ వచ్చి ఖాతా నంబర్ అడిగారు", send: "పంపండి", speak: "మాట్లాడండి", listening: "వింటున్నాను…", thinking: "ఆలోచిస్తున్నాను…", speaking: "మాట్లాడుతున్నాను…", hands: "హ్యాండ్స్-ఫ్రీ", handsStop: "హ్యాండ్స్-ఫ్రీ ఆపండి", follow: "నేను వాడే భాషలోనే సమాధానం ఇవ్వండి", voice: "వాయిస్", test: "వాయిస్ వినండి", needConsent: "మైక్రోఫోన్ కోసం పైన సమ్మతి బాక్స్‌ను ఎంచుకోండి.", noVoice: (name) => `ఈ పరికరంలో ${name} వాయిస్ లేదు, కాబట్టి సమాధానాలు టెక్స్ట్‌గా చూపిస్తాను. Google Speech Services ఉన్న ఫోన్ లేదా Edgeలో తరచుగా మంచి ${name} వాయిస్‌లు ఉంటాయి.`, reset: "కొత్త సంభాషణ", silent: "ఏమీ వినిపించలేదు. మళ్లీ మొదలుపెట్టడానికి హ్యాండ్స్-ఫ్రీ నొక్కండి.", hello: "నమస్కారం. ఏమి జరిగిందో చెప్పండి, లేదా ఒక సందేశం చదివి వినిపించండి, నేను సహాయం చేస్తాను.", bye: "సరే, ఆపుతున్నాను. సురక్షితంగా ఉండండి.", sample: "నమస్కారం, నేను సురక్ష. మీరు సురక్షితంగా ఉండటానికి నేను సహాయం చేస్తాను." },
};
const MAX_SILENT_TURNS = 3;
const FATAL = /blocked|could not connect|No microphone/i;

export default function Assistant({ language = "en", consented, speakEnabled, onOpenGuide, onCheckText }) {
  const t = UI[language] || UI.en;
  const [log, setLog] = useState([]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState("idle");
  const [handsFree, setHandsFree] = useState(false);
  const [follow, setFollow] = useState(true);
  const [notice, setNotice] = useState("");
  const [voices, setVoices] = useState([]);
  const [voiceId, setVoiceId] = useState("");
  const convRef = useRef(createConversation());
  const activeRef = useRef(false);
  const loopId = useRef(0);
  const endRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => { voicesReady().then(() => setVoices(voicesFor(language))); }, [language]);
  useEffect(() => { setVoices(voicesFor(language)); setVoiceId(pickVoice(language)?.voiceURI || ""); }, [language]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "nearest" }); }, [log, phase]);
  useEffect(() => () => { activeRef.current = false; stopSpeaking(); }, []);

  const add = (item) => setLog((items) => [...items.slice(-14), item]);
  const replyLanguage = (text) => (follow && detectLanguage(text)) || language;

  async function speak(text, lang) {
    if (!speakEnabled || !speechSynthesisAvailable()) return;
    setPhase("speaking");
    try { await speakExplanation(text, lang); setNotice(""); }
    catch (cause) { const m = cause instanceof Error ? cause.message : ""; if (!/^No \w+ voice/.test(m)) setNotice(m); }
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
        const out = step(convRef.current, text, lang);
        // A long pasted message with no story in it: fall back to the message checker.
        if (out.message.options?.[0]?.id === "starter_bank" && text.length >= 40 && onCheckText) {
          const advice = await onCheckText(text, lang);
          if (advice) return { state: out.state, message: { text: advice.spoken, spoken: advice.spoken, options: out.message.options } };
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
  async function testVoice() { setNotice(""); try { await speakExplanation(t.sample, language); } catch (cause) { setNotice(cause.message); } }
  function onVoice(event) { setVoiceId(event.target.value); setPreferredVoice(language, event.target.value); }

  const micReady = consented && speechRecognitionAvailable();
  const lastAppIndex = log.map((item) => item.role).lastIndexOf("app");
  const noVoice = speechSynthesisAvailable() && language !== "en" && voices.length === 0;

  return (
    <div className="assistant">
      <p className="muted">{t.sub}</p>
      <div className="assistant-controls">
        <button type="button" className="primary" disabled={!micReady || phase === "listening" || handsFree} onClick={listenOnce}>🎙️ {phase === "listening" && !handsFree ? t.listening : t.speak}</button>
        <button type="button" className={handsFree ? "stop-btn" : "talk-btn"} disabled={!handsFree && !micReady} onClick={handsFree ? stopHandsFree : startHandsFree}>{handsFree ? `■ ${t.handsStop}` : `💬 ${t.hands}`}</button>
        <button type="button" className="secondary" onClick={newChat} disabled={!log.length}>{t.reset}</button>
      </div>
      {!consented && <p className="voice-notice">{t.needConsent}</p>}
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
              {item.role === "app" && index === lastAppIndex && item.options && (
                <div className="quick-replies">{item.options.map((option) => <button key={option.id} type="button" className="chip" onClick={() => choose(option, item.lang || language)}>{option.label}</button>)}</div>
              )}
            </li>
          ))}
          <li ref={endRef} aria-hidden="true" />
        </ul>
      )}

      <form className="assistant-input" onSubmit={(event) => { event.preventDefault(); const value = input; setInput(""); send(value); }}>
        <input type="text" value={input} onChange={(event) => setInput(event.target.value)} placeholder={t.placeholder} aria-label={t.title} maxLength={600} />
        <button type="submit" className="primary" disabled={!input.trim() || phase === "thinking"}>{t.send}</button>
      </form>

      <div className="assistant-settings">
        <label className="check-row compact"><input type="checkbox" checked={follow} onChange={(event) => setFollow(event.target.checked)} /><span>{t.follow}</span></label>
        {speechSynthesisAvailable() && voices.length > 0 && (
          <div className="voice-row">
            <label htmlFor="voice-select">{t.voice} ({languageName(language)})</label>
            <select id="voice-select" value={voiceId} onChange={onVoice}>{voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}</select>
            <button type="button" className="secondary" onClick={testVoice}>🔊 {t.test}</button>
          </div>
        )}
        {noVoice && <p className="voice-notice" role="status">{t.noVoice({ en: "English", hi: "हिन्दी", te: "తెలుగు" }[language])}</p>}
      </div>
    </div>
  );
}
