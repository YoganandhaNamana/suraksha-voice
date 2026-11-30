import { getSafetyCopy } from "../i18n/safety-copy.js";

const ICONS = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔗", no_warning_signs: "✅" };

export default function VerdictCard({ result, language = "en" }) {
  const { label, action, caution } = getSafetyCopy(result, language);

  return (
    <section className={"result result-" + result.verdict} aria-live="polite" aria-labelledby="result-heading">
      <h2 id="result-heading"><span aria-hidden="true" className="verdict-icon">{ICONS[result.verdict] || "⚠️"}</span> {label}</h2>
      <p><strong>Suggested next step</strong></p>
      <p className="next-step">{action}</p>
      <p className="safety-line">{caution}</p>
      <p className="scaffold-note">This rules-only result is not proof that a message is genuine.</p>
    </section>
  );
}
