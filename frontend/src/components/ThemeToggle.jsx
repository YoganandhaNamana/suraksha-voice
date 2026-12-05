const LABELS = { en: ["Dark", "Light"], hi: ["डार्क", "लाइट"], te: ["డార్క్", "లైట్"] };

// Two-way switch between the dark and light look. The choice is remembered on this device.
export default function ThemeToggle({ theme, onChange, language = "en" }) {
  const [dark, light] = LABELS[language] || LABELS.en;
  return (
    <div className="theme-toggle" role="group" aria-label="Theme">
      <button type="button" className={theme === "dark" ? "on" : ""} aria-pressed={theme === "dark"} onClick={() => onChange("dark")}><span aria-hidden="true">🌙</span> {dark}</button>
      <button type="button" className={theme === "light" ? "on" : ""} aria-pressed={theme === "light"} onClick={() => onChange("light")}><span aria-hidden="true">☀️</span> {light}</button>
    </div>
  );
}
