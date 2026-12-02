import { useEffect, useRef, useState } from "react";
import { recognizeSpeech, speechRecognitionAvailable } from "../services/speech.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";
import { isStopCommand } from "../pipeline/advice.js";

// Hands-free conversation: listen -> check -> speak the answer -> listen again, until Stop.
// The app only listens AFTER it has finished speaking, so it never hears itself.
const COPY = {
  en: { start: "Talk mode", stop: "Stop talking", listening: "Listening… say a message, or ask for help", thinking: "Checking…", speaking: "Answering…", greeting: "Hello. Read me a message, or tell me what happened, and I will answer.", bye: "Okay, stopping. Stay safe.", silent: "I did not hear anything. Tap Talk mode to start again.", you: "You", app: "Suraksha" },
  hi: { start: "बातचीत मोड", stop: "बातचीत रोकें", listening: "सुन रहा हूँ… संदेश बोलें, या मदद माँगें", thinking: "जाँच रहा हूँ…", speaking: "जवाब दे रहा हूँ…", greeting: "नमस्ते। मुझे संदेश पढ़कर सुनाइए, या बताइए क्या हुआ, मैं जवाब दूँगा।", bye: "ठीक है, रुक रहा हूँ। सुरक्षित रहें।", silent: "कुछ सुनाई नहीं दिया। फिर शुरू करने के लिए बातचीत मोड दबाएँ।", you: "आप", app: "सुरक्षा" },
  te: { start: "మాట్లాడే మోడ్", stop: "మాట్లాడటం ఆపండి", listening: "వింటున్నాను… సందేశం చెప్పండి, లేదా సహాయం అడగండి", thinking: "తనిఖీ చేస్తున్నాను…", speaking: "సమాధానం ఇస్తున్నాను…", greeting: "నమస్కారం. సందేశం చదివి వినిపించండి, లేదా ఏమి జరిగిందో చెప్పండి, నేను సమాధానం ఇస్తాను.", bye: "సరే, ఆపుతున్నాను. సురక్షితంగా ఉండండి.", silent: "ఏమీ వినిపించలేదు. మళ్లీ మొదలుపెట్టడానికి మాట్లాడే మోడ్ నొక్కండి.", you: "మీరు", app: "సురక్షా" },
};
const MAX_SILENT_TURNS = 3;

export default function TalkMode({ language = "en", consented, busy, onUtterance }) {
  const copy = COPY[language] || COPY.en;
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [log, setLog] = useState([]);
  const [notice, setNotice] = useState("");
  const activeRef = useRef(false);
  const logEndRef = useRef(null);
  const loopId = useRef(0);

  useEffect(() => () => { activeRef.current = false; window.speechSynthesis?.cancel(); }, []);
  useEffect(() => { logEndRef.current?.scrollIntoView?.({ block: "nearest" }); }, [log, phase]);

  const speak = async (text) => {
    if (!speechSynthesisAvailable()) return;
    setPhase("speaking");
    try { await speakExplanation(text, language); } catch { /* spoken output is a bonus; the text is on screen */ }
  };
  const add = (role, text) => setLog((items) => [...items.slice(-9), { role, text }]);

  async function loop(id) {
    let silent = 0;
    add("app", copy.greeting);
    await speak(copy.greeting);
    while (activeRef.current && loopId.current === id) {
      setPhase("listening");
      let heard = "";
      try {
        heard = (await recognizeSpeech(language)).trim();
      } catch (cause) {
        if (/blocked/i.test(cause.message)) { setNotice(cause.message); break; }
      }
      if (!activeRef.current || loopId.current !== id) break;
      if (!heard) {
        silent += 1;
        if (silent >= MAX_SILENT_TURNS) { setNotice(copy.silent); break; }
        continue;
      }
      silent = 0;
      add("you", heard);
      if (isStopCommand(heard)) { add("app", copy.bye); await speak(copy.bye); break; }
      setPhase("thinking");
      let reply;
      try { reply = await onUtterance(heard); }
      catch (cause) { reply = cause instanceof Error ? cause.message : "Something went wrong."; }
      if (!activeRef.current || loopId.current !== id) break;
      add("app", reply);
      await speak(reply);
    }
    if (loopId.current === id) { activeRef.current = false; setActive(false); setPhase("idle"); }
  }

  function start() {
    setNotice("");
    setLog([]);
    activeRef.current = true;
    loopId.current += 1;
    setActive(true);
    loop(loopId.current);
  }

  function stop() {
    activeRef.current = false;
    loopId.current += 1;
    window.speechSynthesis?.cancel();
    setActive(false);
    setPhase("idle");
  }

  const ready = consented && speechRecognitionAvailable();
  return (
    <div className="talk">
      <button type="button" className={active ? "stop-btn" : "talk-btn"} disabled={!active && (!ready || busy)} onClick={active ? stop : start}>
        {active ? `■ ${copy.stop}` : `💬 ${copy.start}`}
      </button>
      {active && <p className="talk-phase" role="status">{copy[phase] || ""}</p>}
      {notice && <p className="voice-notice" role="status">{notice}</p>}
      {log.length > 0 && (
        <ul className="chat-log" aria-label="Conversation">
          {log.map((item, index) => (
            <li key={index} className={"bubble bubble-" + item.role}><strong>{item.role === "you" ? copy.you : copy.app}</strong><span>{item.text}</span></li>
          ))}
          <li ref={logEndRef} aria-hidden="true" />
        </ul>
      )}
    </div>
  );
}
