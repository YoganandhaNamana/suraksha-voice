// Turns a rules verdict into a fuller answer: why it was flagged, what to do now, what to say back,
// and a short text to speak aloud. Hindi and Telugu wording needs native-speaker review.
import { detectScamType } from "./scam-type.js";
import { getGuide } from "../i18n/crime-guides.js";
import { getSafetyCopy, DEFAULT_REPLY } from "../i18n/safety-copy.js";

const REASONS = {
  en: {
    credential_request: "It asks for a secret code or PIN.",
    payment_link: "It pushes you to pay through a link.",
    login_link: "It asks you to sign in through a link.",
    malware: "It asks you to install an app file.",
    impersonation: "It pretends to be someone official.",
    link_unverified: "It contains a link that has not been checked.",
    fallback: "I could not recognise this message, so I treat it with care.",
    clean: "No common scam pattern was found.",
    looksLike: "It looks like",
    words: "Warning words:",
  },
  hi: {
    credential_request: "यह गुप्त कोड या PIN माँगता है।",
    payment_link: "यह लिंक से भुगतान करने के लिए दबाव डालता है।",
    login_link: "यह लिंक से साइन इन करने को कहता है।",
    malware: "यह ऐप फाइल इंस्टॉल करने को कहता है।",
    impersonation: "यह किसी अधिकारी होने का दिखावा करता है।",
    link_unverified: "इसमें ऐसा लिंक है जिसकी जाँच नहीं हुई।",
    fallback: "मैं इस संदेश को पहचान नहीं पाया, इसलिए सावधानी बरत रहा हूँ।",
    clean: "कोई आम स्कैम पैटर्न नहीं मिला।",
    looksLike: "यह ऐसा लगता है:",
    words: "चेतावनी वाले शब्द:",
  },
  te: {
    credential_request: "ఇది రహస్య కోడ్ లేదా PIN అడుగుతోంది.",
    payment_link: "ఇది లింక్ ద్వారా చెల్లించమని ఒత్తిడి చేస్తోంది.",
    login_link: "ఇది లింక్ ద్వారా సైన్ ఇన్ చేయమని అడుగుతోంది.",
    malware: "ఇది యాప్ ఫైల్‌ను ఇన్‌స్టాల్ చేయమని అడుగుతోంది.",
    impersonation: "ఇది అధికారిగా నటిస్తోంది.",
    link_unverified: "ఇందులో తనిఖీ చేయని లింక్ ఉంది.",
    fallback: "నేను ఈ సందేశాన్ని గుర్తించలేకపోయాను, అందుకే జాగ్రత్తగా ఉంటున్నాను.",
    clean: "సాధారణ స్కామ్ నమూనా కనిపించలేదు.",
    looksLike: "ఇది ఇలా ఉంది:",
    words: "హెచ్చరిక పదాలు:",
  },
};


// Short names used in "It looks like ...". The chooser labels are first-person, so they read badly here.
const KIND = {
  en: { otp_upi: "an OTP or PIN scam", digital_arrest: "a fake police or 'digital arrest' scam", bank_kyc: "a fake KYC or bank message", job_investment: "a fake job or investment offer", lottery_prize: "a lottery or prize scam", loan_blackmail: "loan app blackmail", remote_access: "a remote-access app scam", family_emergency: "a 'family emergency' scam" },
  hi: { otp_upi: "OTP / PIN माँगने वाला स्कैम", digital_arrest: "फर्जी पुलिस / 'डिजिटल अरेस्ट' स्कैम", bank_kyc: "फर्जी KYC या बैंक संदेश", job_investment: "फर्जी नौकरी या निवेश का ऑफर", lottery_prize: "लॉटरी या इनाम का स्कैम", loan_blackmail: "लोन ऐप की ब्लैकमेलिंग", remote_access: "रिमोट ऐप वाला स्कैम", family_emergency: "'परिवार की इमरजेंसी' वाला स्कैम" },
  te: { otp_upi: "OTP / PIN అడిగే స్కామ్", digital_arrest: "నకిలీ పోలీసు / 'డిజిటల్ అరెస్ట్' స్కామ్", bank_kyc: "నకిలీ KYC లేదా బ్యాంక్ సందేశం", job_investment: "నకిలీ ఉద్యోగం లేదా పెట్టుబడి ఆఫర్", lottery_prize: "లాటరీ లేదా బహుమతి స్కామ్", loan_blackmail: "లోన్ యాప్ బ్లాక్‌మెయిల్", remote_access: "రిమోట్ యాప్ స్కామ్", family_emergency: "'కుటుంబ అత్యవసరం' స్కామ్" },
};

const GENERIC_STEPS = {
  en: ["Do not share any code, PIN or password.", "Do not click links or pay anything.", "Check with your bank using a number you already know."],
  hi: ["कोई कोड, PIN या पासवर्ड साझा न करें।", "लिंक पर क्लिक न करें और कोई भुगतान न करें।", "अपने जाने-पहचाने नंबर से बैंक से पुष्टि करें।"],
  te: ["కోడ్, PIN లేదా పాస్‌వర్డ్ పంచుకోవద్దు.", "లింక్‌లను క్లిక్ చేయవద్దు, ఏమీ చెల్లించవద్దు.", "మీకు తెలిసిన నంబర్‌తో బ్యాంక్‌ను సంప్రదించి నిర్ధారించుకోండి."],
};
const SAFE_STEPS = {
  en: ["Still never share your OTP or PIN.", "If anything feels wrong, check with your bank on a number you know."],
  hi: ["फिर भी OTP या PIN कभी साझा न करें।", "कुछ गलत लगे तो जाने-पहचाने नंबर से बैंक से पूछें।"],
  te: ["అయినా OTP లేదా PIN ఎప్పుడూ పంచుకోవద్దు.", "ఏదైనా తప్పుగా అనిపిస్తే మీకు తెలిసిన నంబర్‌తో బ్యాంక్‌ను అడగండి."],
};

const REPLIES = {
  digital_arrest: {
    en: "I will verify this directly with my local police station. I am not making any payment.",
    hi: "मैं इसकी पुष्टि सीधे अपने स्थानीय पुलिस थाने से करूँगा। मैं कोई भुगतान नहीं कर रहा हूँ।",
    te: "నేను దీన్ని నా స్థానిక పోలీస్ స్టేషన్‌తో నేరుగా నిర్ధారించుకుంటాను. నేను ఎటువంటి చెల్లింపు చేయడం లేదు.",
  },
  otp_upi: {
    en: "I do not share OTP or PIN with anyone. I will contact my bank directly.",
    hi: "मैं OTP या PIN किसी को नहीं बताता। मैं सीधे अपने बैंक से संपर्क करूँगा।",
    te: "నేను OTP లేదా PINను ఎవరికీ చెప్పను. నేను నేరుగా నా బ్యాంక్‌ను సంప్రదిస్తాను.",
  },
  bank_kyc: {
    en: "I will visit my bank branch or use the official app for any KYC update.",
    hi: "KYC अपडेट के लिए मैं बैंक शाखा जाऊँगा या आधिकारिक ऐप इस्तेमाल करूँगा।",
    te: "KYC అప్‌డేట్ కోసం నేను బ్యాంక్ బ్రాంచ్‌కు వెళ్తాను లేదా అధికారిక యాప్ ఉపయోగిస్తాను.",
  },
  job_investment: {
    en: "I do not pay fees for jobs or investments. Please do not contact me again.",
    hi: "मैं नौकरी या निवेश के लिए फीस नहीं देता। कृपया दोबारा संपर्क न करें।",
    te: "ఉద్యోగం లేదా పెట్టుబడి కోసం నేను రుసుము చెల్లించను. దయచేసి మళ్లీ సంప్రదించవద్దు.",
  },
  lottery_prize: {
    en: "I did not enter any lottery. Please do not contact me again.",
    hi: "मैंने किसी लॉटरी में हिस्सा नहीं लिया। कृपया दोबारा संपर्क न करें।",
    te: "నేను ఏ లాటరీలోనూ పాల్గొనలేదు. దయచేసి మళ్లీ సంప్రదించవద్దు.",
  },
  loan_blackmail: {
    en: "I will not pay. I am reporting this to the cyber police on 1930.",
    hi: "मैं पैसे नहीं दूँगा। मैं इसकी शिकायत 1930 पर साइबर पुलिस को कर रहा हूँ।",
    te: "నేను చెల్లించను. దీన్ని 1930లో సైబర్ పోలీసులకు ఫిర్యాదు చేస్తున్నాను.",
  },
  remote_access: {
    en: "I will not install any app or share my screen.",
    hi: "मैं कोई ऐप इंस्टॉल नहीं करूँगा और स्क्रीन साझा नहीं करूँगा।",
    te: "నేను ఏ యాప్‌నూ ఇన్‌స్టాల్ చేయను, స్క్రీన్‌ను షేర్ చేయను.",
  },
  family_emergency: {
    en: "Please call me on my usual number. I will not send money until I speak to you.",
    hi: "कृपया मुझे मेरे सामान्य नंबर पर कॉल करें। बात करने तक मैं पैसे नहीं भेजूँगा।",
    te: "దయచేసి నా సాధారణ నంబర్‌కు కాల్ చేయండి. మాట్లాడే వరకు నేను డబ్బు పంపను.",
  },
};

// Spoken requests for help, used by hands-free talk mode ("I lost money", "my account was hacked").
const HELP_INTENTS = [
  ["money_lost", /(lost|deducted|debited|stolen|taken|gone|cut).{0,25}(money|rupees|amount|account|balance)|money (was |got |has been )?(deducted|debited|stolen|gone|taken)|पैसे (कट|चले|गायब)|డబ్బు (పోయ|కట్)/i],
  ["account_hacked", /hacked|got hack|fake profile|hack ho|हैक|హ్యాక్/i],
];
const STOP_WORDS = /^\s*(stop|exit|quit|bye|goodbye|that'?s all|रुको|बंद करो|बस|ఆపు|ఆపండి)\b/i;

const endSentence = (text) => { const t = String(text).trim(); return /[.!?।]$/.test(t) ? t : t + "."; };

export const isStopCommand = (text) => STOP_WORDS.test(String(text ?? ""));

export function detectHelpIntent(text) {
  const value = String(text ?? "");
  for (const [id, pattern] of HELP_INTENTS) if (pattern.test(value)) return id;
  return null;
}

export function buildHelpAdvice(id, language = "en") {
  const guide = getGuide(id, language);
  return { type: id, guide, reasons: [], steps: guide.steps, suggestedReply: "", spoken: `${guide.label}. ${guide.steps.join(" ")}` };
}

export function buildAdvice({ result, text, language = "en" }) {
  const lang = REASONS[language] ? language : "en";
  const words = REASONS[lang];
  const { label, action } = getSafetyCopy(result, lang);
  const safe = result.verdict === "no_warning_signs";
  const hint = safe ? null : detectScamType(text);
  // A direct request for a code or PIN is the main danger, unless the call is really about something bigger.
  const keepsOwnType = ["digital_arrest", "remote_access", "family_emergency"].includes(hint?.id);
  const typeId = safe ? null : (result.category === "credential_request" && !keepsOwnType) ? "otp_upi" : hint?.id || null;
  const guide = typeId ? getGuide(typeId, lang) : null;

  const reasons = [];
  if (safe) reasons.push(words.clean);
  else {
    if (typeId) reasons.push(`${words.looksLike} ${KIND[lang][typeId]}.`);
    reasons.push(words[result.category] || words.fallback);
    if (hint?.cues?.length) reasons.push(`${words.words} ${hint.cues.join(", ")}.`);
  }

  const steps = safe ? SAFE_STEPS[lang] : guide ? guide.steps.slice(0, 3) : GENERIC_STEPS[lang];
  const suggestedReply = safe ? "" : (typeId && REPLIES[typeId]?.[lang]) || DEFAULT_REPLY[lang];
  const spoken = [endSentence(label), ...reasons.slice(0, 2), endSentence(action), ...steps.slice(0, 2)].join(" ");
  return { type: typeId, guide, reasons, steps, suggestedReply, spoken, hint };
}
