import { getSafetyCopy } from "../i18n/safety-copy.js";

const ICONS = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔗", no_warning_signs: "✅" };

export default function VerdictCard({ result, language = "en" }) {
  const { label, action, caution } = getSafetyCopy(result, language);

  return (
    <section className={"glass card result result-" + result.verdict} aria-live="polite" aria-labelledby="result-heading">
      <div className="verdict-head">
        <span aria-hidden="true" className="verdict-icon">{ICONS[result.verdict] || "⚠️"}</span>
        <div>
          <p className="eyebrow">Result</p>
          <h2 id="result-heading">{label}</h2>
        </div>
      </div>
      <div className="next-box">
        <p className="eyebrow">Suggested next step</p>
        <p className="next-step">{action}</p>
      </div>
      <p className="safety-line">{caution}</p>
      <p className="scaffold-note">This rules-only result is not proof that a message is genuine.</p>
    </section>
  );
}
