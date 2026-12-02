import { TIPS } from "../i18n/tips.js";
import { ui } from "../i18n/ui-copy.js";

// Slowly scrolling safety facts. Paused on hover or focus; static when the user prefers reduced motion.
export default function TipsTicker({ language = "en" }) {
  const tips = TIPS[language] || TIPS.en;
  const copy = ui(language);
  return (
    <section className="glass card tips" aria-labelledby="tips-heading">
      <h2 id="tips-heading"><span aria-hidden="true">💡</span> {copy.tipsTitle}</h2>
      <div className="tips-window" tabIndex={0}>
        <ul className="tips-track">
          {[...tips, ...tips].map((tip, index) => (
            <li key={index} aria-hidden={index >= tips.length ? "true" : undefined}>{tip}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
