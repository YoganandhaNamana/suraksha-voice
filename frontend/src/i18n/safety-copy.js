// Hindi and Telugu safety copy needs native-speaker review before public release.
const COPY = {
  en: {
    dangerous: ["Dangerous signs found", "Pause. Do not share a code, PIN, or payment.", "Never share your OTP, PIN, or CVV."],
    suspicious: ["Suspicious — verify first", "Pause and verify using a number or app you already know.", "Never share your OTP, PIN, or CVV."],
    unverified: ["Link not verified", "Do not open it here; verify independently.", "Never share your OTP, PIN, or CVV."],
    no_warning_signs: ["No warning signs found", "Continue to protect your OTP and PIN.", "No warning signs found. Still never share your OTP or PIN."],
  },
  hi: {
    dangerous: ["खतरे के संकेत मिले", "रुकें। कोई कोड, PIN या भुगतान साझा न करें।", "अपना OTP, PIN या CVV कभी साझा न करें।"],
    suspicious: ["संदिग्ध — पहले पुष्टि करें", "रुकें और पहले से ज्ञात नंबर या ऐप से पुष्टि करें।", "अपना OTP, PIN या CVV कभी साझा न करें।"],
    unverified: ["लिंक की पुष्टि नहीं हुई", "लिंक न खोलें; किसी भरोसेमंद तरीके से अलग से पुष्टि करें।", "अपना OTP, PIN या CVV कभी साझा न करें।"],
    no_warning_signs: ["कोई चेतावनी संकेत नहीं मिले", "अपने OTP और PIN की सुरक्षा जारी रखें।", "कोई चेतावनी संकेत नहीं मिले। फिर भी OTP या PIN कभी साझा न करें।"],
  },
  te: {
    dangerous: ["ప్రమాద సూచనలు కనిపించాయి", "ఆగండి. కోడ్, PIN లేదా డబ్బును పంచుకోవద్దు.", "మీ OTP, PIN లేదా CVVను ఎప్పుడూ పంచుకోవద్దు."],
    suspicious: ["అనుమానాస్పదం — ముందుగా నిర్ధారించండి", "ఆగి, మీకు ఇప్పటికే తెలిసిన నంబర్ లేదా యాప్ ద్వారా నిర్ధారించండి.", "మీ OTP, PIN లేదా CVVను ఎప్పుడూ పంచుకోవద్దు."],
    unverified: ["లింక్ నిర్ధారించబడలేదు", "ఇక్కడ తెరవవద్దు; స్వతంత్రంగా నిర్ధారించండి.", "మీ OTP, PIN లేదా CVVను ఎప్పుడూ పంచుకోవద్దు."],
    no_warning_signs: ["హెచ్చరిక సూచనలు కనిపించలేదు", "మీ OTP, PINను రక్షించండి.", "హెచ్చరిక సూచనలు కనిపించలేదు. అయినా OTP లేదా PINను ఎప్పుడూ పంచుకోవద్దు."],
  },
};

export function getSafetyCopy(result, language = "en") {
  const [label, action, caution] = (COPY[language] || COPY.en)[result.verdict] || COPY.en.suspicious;
  return { label, action: language === "en" ? (result.safe_action || action) : action, caution };
}

// Default safe reply text; the user can speak or type their own instead.
// Hindi and Telugu wording still needs native-speaker review.
export const DEFAULT_REPLY = {
  en: "I will verify this myself. I will not share any code, PIN or payment.",
  hi: "मैं इसे खुद जाँचूँगा। मैं कोई कोड, PIN या भुगतान साझा नहीं करूँगा।",
  te: "నేను దీన్ని స్వయంగా నిర్ధారించుకుంటాను. నేను ఏ కోడ్, PIN లేదా డబ్బును పంచుకోను.",
};

export function getVoiceSummary(result, language = "en") {
  const { label, action, caution } = getSafetyCopy(result, language);
  return `${label}. ${action}. ${caution}`;
}
