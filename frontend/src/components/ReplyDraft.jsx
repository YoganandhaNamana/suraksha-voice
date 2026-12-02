import { useEffect, useState } from "react";
import { recognizeSpeech, speechRecognitionAvailable } from "../services/speech.js";
import { redactBeforeSend } from "../pipeline/input.js";
import { DEFAULT_REPLY } from "../i18n/safety-copy.js";

// Draft only: nothing is ever sent. The user speaks or types, reviews, then
// copies or shares the text themselves. Secrets are masked before display.
export default function ReplyDraft({ language = "en", suggested = "" }) {
  const [draft, setDraft] = useState(suggested);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");

  // A new result brings a new suggested reply. The user can still speak or edit their own.
  useEffect(() => { setDraft(suggested); }, [suggested]);

  function setSafeDraft(text) {
    const clean = redactBeforeSend(text);
    setDraft(clean.slice(0, 500));
    if (clean !== text) setNotice("Numbers that looked like a code, PIN or phone number were hidden.");
  }

  async function speakReply() {
    setNotice("Listening… Say what you want to reply. Do not say any OTP, PIN or password.");
    setListening(true);
    try {
      const transcript = await recognizeSpeech(language);
      if (!transcript.trim()) throw new Error("No speech was recognized. Type the reply instead.");
      setSafeDraft(transcript.trim());
      setNotice((current) => current.startsWith("Numbers") ? current : "Reply captured. Review it, then copy or share.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Speech failed. Type the reply instead.");
    } finally {
      setListening(false);
    }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setNotice("Reply copied. Paste it yourself; nothing was sent.");
    } catch {
      setNotice("Copy is unavailable here. Select the text and copy it yourself.");
    }
  }

  async function shareDraft() {
    try {
      await navigator.share({ text: draft });
    } catch { /* user cancelled or share unavailable */ }
  }

  return <section className="glass card" aria-labelledby="reply-heading">
    <h2 id="reply-heading">Suggested reply</h2>
    <p>The safest choice is not to reply, and to block and report. If you want to answer, use this draft or speak your own, then review it.</p>
    <div className="button-row">
      <button type="button" disabled={listening || !speechRecognitionAvailable()} onClick={speakReply}>
        {listening ? "Listening…" : "Speak your reply"}
      </button>
      <button type="button" className="secondary" onClick={() => { setDraft(suggested || DEFAULT_REPLY[language] || DEFAULT_REPLY.en); setNotice(""); }}>
        Use suggested reply
      </button>
    </div>
    {draft && <>
      <textarea
        value={draft}
        onChange={(event) => setSafeDraft(event.target.value)}
        rows={3}
        maxLength={500}
        aria-label="Reply draft"
      />
      <div className="button-row">
        <button type="button" onClick={copyDraft}>Copy reply</button>
        {typeof navigator !== "undefined" && navigator.share && <button type="button" className="secondary" onClick={shareDraft}>Share…</button>}
      </div>
    </>}
    {notice && <p role="status" className="voice-notice">{notice}</p>}
    <p className="scaffold-note">Nothing is sent automatically. Never include a code, PIN or personal details.</p>
  </section>;
}
