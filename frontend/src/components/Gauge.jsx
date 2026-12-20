import { useEffect, useRef, useState } from "react";

const ICON = { dangerous: "⛔", suspicious: "⚠️", unverified: "🔎", looks_official: "✅", invalid: "❔" };
const CIRCLE = 2 * Math.PI * 52;

export default function Gauge({ percent, status }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now(), begin = from.current, change = percent - begin;
    let raf;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / 700);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(begin + change * eased));
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = percent;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [percent]);
  return (
    <svg className={"gauge gauge-" + status} viewBox="0 0 120 120" role="img" aria-label={`${percent}%`}>
      <circle className="gauge-track" cx="60" cy="60" r="52" />
      <circle className="gauge-bar" cx="60" cy="60" r="52" strokeDasharray={CIRCLE} strokeDashoffset={CIRCLE * (1 - percent / 100)} />
      <text x="60" y="58" textAnchor="middle" className="gauge-num">{shown}%</text>
      <text x="60" y="78" textAnchor="middle" className="gauge-icon">{ICON[status]}</text>
    </svg>
  );
}

