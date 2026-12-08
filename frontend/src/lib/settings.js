// What the app remembers on THIS device: your language, theme, and that you agreed once. Never your messages.
export const SETTINGS_KEY = "suraksha-settings-v1";
export const CONSENT_VERSION = 1; // raise this number if the privacy promise ever changes, and everyone is asked again

export const defaultSettings = () => ({ consentVersion: 0, language: "en", theme: null, mic: "unknown", speak: true });

const safeStorage = () => {
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
};

export function loadSettings(storage = safeStorage()) {
  const base = defaultSettings();
  if (!storage) return base;
  try {
    const raw = JSON.parse(storage.getItem(SETTINGS_KEY) || "{}");
    return {
      consentVersion: Number.isInteger(raw.consentVersion) ? raw.consentVersion : 0,
      language: ["en", "hi", "te"].includes(raw.language) ? raw.language : base.language,
      theme: ["dark", "light"].includes(raw.theme) ? raw.theme : null,
      mic: ["unknown", "granted", "denied", "skipped", "unsupported"].includes(raw.mic) ? raw.mic : "unknown",
      speak: typeof raw.speak === "boolean" ? raw.speak : true,
    };
  } catch { return base; }
}

export function saveSettings(settings, storage = safeStorage()) {
  if (!storage) return false;
  try { storage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true; } catch { return false; }
}

export const hasConsent = (settings) => settings.consentVersion >= CONSENT_VERSION;
export const clearSettings = (storage = safeStorage()) => { try { storage?.removeItem(SETTINGS_KEY); } catch { /* ignore */ } };
