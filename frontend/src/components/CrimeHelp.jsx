import { GUIDE_ORDER, getGuide, guideSpoken } from "../i18n/crime-guides.js";
import { ui } from "../i18n/ui-copy.js";
import { speakExplanation, speechSynthesisAvailable } from "../pipeline/voice-output.js";

// "What happened to you?" chooser. Everything here is static guidance, nothing is sent anywhere.
export default function CrimeHelp({ language = "en", selected, onSelect, bare = false }) {
  const copy = ui(language);
  const guide = selected ? getGuide(selected, language) : null;

  function readAloud() {
    if (!guide) return;
    speakExplanation(guideSpoken(selected, language), language).catch(() => {});
  }

  const Wrapper = bare ? "div" : "section";
  return (
    <Wrapper className={bare ? "" : "glass card"} aria-labelledby={bare ? undefined : "help-heading"}>
      {!bare && <h2 id="help-heading"><span className="step">3</span> {copy.helpTitle}</h2>}
      <p className="muted">{copy.helpHint}</p>
      <div className="type-grid" role="group" aria-label={copy.helpTitle}>
        {GUIDE_ORDER.map((id) => {
          const item = getGuide(id, language);
          return (
            <button key={id} type="button" className={"type-chip" + (selected === id ? " type-active" : "")}
              aria-pressed={selected === id} onClick={() => onSelect(selected === id ? "" : id)}>
              <span aria-hidden="true" className="type-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      {guide && (
        <div className="guide" role="region" aria-live="polite" aria-label={guide.label}>
          <h3><span aria-hidden="true">{guide.icon}</span> {guide.label}</h3>
          <ol>{guide.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          <div className="button-row">
            <a className="draft-link danger-link" href="tel:1930">📞 {copy.call1930}</a>
            <a className="draft-link" href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>
            {speechSynthesisAvailable() && <button type="button" className="secondary" onClick={readAloud}>🔊 {copy.helpRead}</button>}
          </div>
        </div>
      )}
    </Wrapper>
  );
}
