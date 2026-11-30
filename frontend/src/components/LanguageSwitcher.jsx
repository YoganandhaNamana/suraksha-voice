const options = [
  ["en", "English"],
  ["hi", "हिन्दी"],
  ["te", "తెలుగు"],
];

export default function LanguageSwitcher({ value, onChange }) {
  return (
    <div className="language-control" role="group" aria-label="Language">
      {options.map(([code, label]) => (
        <button
          key={code}
          type="button"
          className={"lang-btn" + (value === code ? " lang-active" : "")}
          aria-pressed={value === code}
          onClick={() => onChange(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
