import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

// Shows WHY the message was flagged and WHAT to do now, with an audio button.
const TITLES = {
  en: { why: "Why", todo: "What to do now", listen: "Hear this advice" },
  hi: { why: "क्यों", todo: "अभी क्या करें", listen: "सलाह सुनें" },
  te: { why: "ఎందుకు", todo: "ఇప్పుడు ఏమి చేయాలి", listen: "సలహా వినండి" },
};

export default function AdvicePanel({ advice, language = "en", onNotice }) {
  const t = TITLES[language] || TITLES.en;

  async function listen() {
    try { await speakExplanation(advice.spoken, language); }
    catch (cause) { onNotice?.(cause instanceof Error ? cause.message : "Read the on-screen advice."); }
  }

  return (
    <section className="glass card advice" aria-labelledby="advice-heading">
      <h2 id="advice-heading">💬 Suraksha says</h2>
      <h3>{t.why}</h3>
      <ul className="reason-list">{advice.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>
      <h3>{t.todo}</h3>
      <ol className="steps-list">{advice.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      {speechSynthesisAvailable() && <button type="button" className="secondary" onClick={listen}>🔊 {t.listen}</button>}
    </section>
  );
}
