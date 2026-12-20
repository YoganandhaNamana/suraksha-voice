import { useState } from "react";
import LinkShield from "./LinkShield.jsx";
import NumberShield from "./NumberShield.jsx";

const TABS = {
  en: { title: "Shield", link: "Link", number: "Phone number" },
  hi: { title: "शील्ड", link: "लिंक", number: "फोन नंबर" },
  te: { title: "షీల్డ్", link: "లింక్", number: "ఫోన్ నంబర్" },
};

// One tile with two checkers, so the page stays short: a suspicious link, or a suspicious caller.
export default function Shield({ language = "en", speakEnabled = true }) {
  const t = TABS[language] || TABS.en;
  const [tab, setTab] = useState("link");
  return (
    <section className="tile tile-link glass-solid" aria-labelledby="shield-heading">
      <div className="tile-title"><span className="step">3</span><h2 id="shield-heading">🛡️ {t.title}</h2></div>
      <div className="tabs" role="tablist" aria-label={t.title}>
        <button type="button" role="tab" id="tab-link" aria-selected={tab === "link"} aria-controls="panel-link" className={"tab" + (tab === "link" ? " on" : "")} onClick={() => setTab("link")}>🔗 {t.link}</button>
        <button type="button" role="tab" id="tab-number" aria-selected={tab === "number"} aria-controls="panel-number" className={"tab" + (tab === "number" ? " on" : "")} onClick={() => setTab("number")}>📞 {t.number}</button>
      </div>
      <div role="tabpanel" id={"panel-" + tab} aria-labelledby={"tab-" + tab}>
        {tab === "link" ? <LinkShield language={language} speakEnabled={speakEnabled} /> : <NumberShield language={language} speakEnabled={speakEnabled} />}
      </div>
    </section>
  );
}
