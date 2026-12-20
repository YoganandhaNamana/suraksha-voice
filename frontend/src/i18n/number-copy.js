// Plain-language text for the Mobile Number Shield. Hindi and Telugu wording needs native-speaker review.
// A phone number can never be called "safe": a valid number does not prove who is calling.
import { CONTEXTS, NUMBER_COUNTRIES } from "../pipeline/number-check.js";

const L = (en, hi, te) => ({ en, hi, te });
const pick = (entry, lang) => entry[lang] || entry.en;

const KIND = {
  india_mobile: L("An ordinary Indian mobile number.", "यह एक सामान्य भारतीय मोबाइल नंबर है।", "ఇది సాధారణ భారతీయ మొబైల్ నంబర్."),
  india_landline: L("A landline-style number.", "यह लैंडलाइन जैसा नंबर है।", "ఇది ల్యాండ్‌లైన్ తరహా నంబర్."),
  toll_free: L("A toll-free number (1800 or 1860).", "यह टोल-फ्री नंबर (1800 या 1860) है।", "ఇది టోల్-ఫ్రీ నంబర్ (1800 లేదా 1860)."),
  bfsi_1600: L("A 1600-series number, meant for service and transaction calls from banks, insurers and government. You cannot call it back.", "यह 1600 सीरीज़ का नंबर है, जो बैंक, बीमा कंपनियों और सरकार के सेवा व लेन-देन वाले कॉल के लिए है। इस पर वापस कॉल नहीं हो सकती।", "ఇది 1600 సిరీస్ నంబర్, బ్యాంకులు, బీమా సంస్థలు, ప్రభుత్వం చేసే సేవా, లావాదేవీ కాల్స్ కోసం. దీనికి తిరిగి కాల్ చేయలేరు."),
  utility_1601: L("A 1601-series number, meant for service calls from utilities and delivery companies.", "यह 1601 सीरीज़ का नंबर है, जो यूटिलिटी और डिलीवरी कंपनियों के सेवा कॉल के लिए है।", "ఇది 1601 సిరీస్ నంబర్, యుటిలిటీ, డెలివరీ సంస్థల సేవా కాల్స్ కోసం."),
  promo_140: L("A 140-series number, used for sales and promotional calls.", "यह 140 सीरीज़ का नंबर है, जो बिक्री और प्रचार वाले कॉल के लिए है।", "ఇది 140 సిరీస్ నంబర్, అమ్మకాలు, ప్రచార కాల్స్ కోసం వాడతారు."),
  short_code: L("A short code, not a normal phone number.", "यह शॉर्ट कोड है, सामान्य फोन नंबर नहीं।", "ఇది షార్ట్ కోడ్, సాధారణ ఫోన్ నంబర్ కాదు."),
  invalid: L("This does not look like a valid phone number.", "यह वैध फोन नंबर नहीं लगता।", "ఇది చెల్లుబాటు అయ్యే ఫోన్ నంబర్‌లా లేదు."),
};
const INTERNATIONAL = (country) => L(`An international number from ${country}.`, `यह ${country} का अंतरराष्ट्रीय नंबर है।`, `ఇది ${country} నుంచి వచ్చిన అంతర్జాతీయ నంబర్.`);
const INTERNATIONAL_SPOKEN = L("An international number from outside India.", "यह भारत के बाहर का अंतरराष्ट्रीय नंबर है।", "ఇది భారత్ వెలుపలి అంతర్జాతీయ నంబర్.");
const INTERNATIONAL_UNKNOWN = L("An international number (the country is not recognised).", "यह अंतरराष्ट्रीय नंबर है (देश पहचाना नहीं गया)।", "ఇది అంతర్జాతీయ నంబర్ (దేశం గుర్తించబడలేదు).");

const FINDING = {
  plus91_wrong_length: L("It starts with +91 but is not a normal 10-digit number, so the caller number may be faked.", "यह +91 से शुरू होता है पर सामान्य 10 अंकों का नंबर नहीं है, इसलिए कॉलर नंबर नकली हो सकता है।", "ఇది +91తో మొదలవుతుంది కానీ సాధారణ 10 అంకెల నంబర్ కాదు, కాబట్టి కాలర్ నంబర్ నకిలీ కావచ్చు."),
  made_up_digits: L("The digits look made up (repeated or in a row).", "अंक बनावटी लगते हैं (दोहराए गए या क्रम में)।", "అంకెలు కల్పితంగా కనిపిస్తున్నాయి (పునరావృతం లేదా వరుసగా)."),
  international_number: L("It is an international number.", "यह अंतरराष्ट्रीय नंबर है।", "ఇది అంతర్జాతీయ నంబర్."),
  foreign_claims_authority: L("Real Indian banks, police and government offices do not call from foreign numbers.", "असली भारतीय बैंक, पुलिस और सरकारी दफ्तर विदेशी नंबरों से कॉल नहीं करते।", "నిజమైన భారతీయ బ్యాంకులు, పోలీసులు, ప్రభుత్వ కార్యాలయాలు విదేశీ నంబర్ల నుంచి కాల్ చేయవు."),
  bank_from_ordinary_number: L("Banks are required to use 1600-series numbers for service calls, but many still use ordinary numbers. A bank call from an ordinary number is a warning sign, not proof.", "बैंकों को सेवा कॉल के लिए 1600 सीरीज़ के नंबर इस्तेमाल करने होते हैं, पर कई अभी भी सामान्य नंबर इस्तेमाल करते हैं। सामान्य नंबर से बैंक का कॉल चेतावनी का संकेत है, सबूत नहीं।", "బ్యాంకులు సేవా కాల్స్‌కు 1600 సిరీస్ నంబర్లు వాడాలి, కానీ చాలా మంది ఇంకా సాధారణ నంబర్లు వాడుతున్నారు. సాధారణ నంబర్ నుంచి బ్యాంక్ కాల్ హెచ్చరిక సంకేతం మాత్రమే, రుజువు కాదు."),
  promo_series_claims_authority: L("A 140 number is for sales calls. It should not be telling you about your account or claiming to be an official.", "140 नंबर बिक्री वाले कॉल के लिए होता है। उसे आपके खाते के बारे में बताना या खुद को अधिकारी बताना नहीं चाहिए।", "140 నంబర్ అమ్మకాల కాల్స్ కోసం. అది మీ ఖాతా గురించి చెప్పడం లేదా అధికారినని చెప్పుకోవడం చేయకూడదు."),
  series_mismatch: L("A 1601 number is for utilities and delivery companies, not banks.", "1601 नंबर यूटिलिटी और डिलीवरी कंपनियों के लिए है, बैंकों के लिए नहीं।", "1601 నంబర్ యుటిలిటీ, డెలివరీ సంస్థల కోసం, బ్యాంకుల కోసం కాదు."),
  claims_police: L("Police, CBI and customs do not arrest or question people over a phone or video call.", "पुलिस, CBI और कस्टम फोन या वीडियो कॉल पर गिरफ्तारी या पूछताछ नहीं करते।", "పోలీసులు, CBI, కస్టమ్స్ ఫోన్ లేదా వీడియో కాల్‌లో అరెస్ట్ లేదా విచారణ చేయవు."),
  claims_courier: L("Courier companies do not need your OTP or money over a call to release a parcel.", "कूरियर कंपनियों को पार्सल छोड़ने के लिए कॉल पर आपका OTP या पैसे नहीं चाहिए होते।", "కొరియర్ సంస్థలకు పార్సెల్ విడుదల చేయడానికి కాల్‌లో మీ OTP లేదా డబ్బు అవసరం లేదు."),
  claims_utility: L("Power and gas offices do not threaten to cut service tonight unless you call a number or pay at once.", "बिजली और गैस दफ्तर यह धमकी नहीं देते कि आज रात कनेक्शन कट जाएगा जब तक आप नंबर पर कॉल न करें या तुरंत भुगतान न करें।", "విద్యుత్, గ్యాస్ కార్యాలయాలు మీరు నంబర్‌కు కాల్ చేయకపోతే లేదా వెంటనే చెల్లించకపోతే ఈ రాత్రి కనెక్షన్ కట్ చేస్తామని బెదిరించవు."),
  asks_otp: L("Asking for an OTP, PIN or CVV is the biggest red flag. No bank or office needs it.", "OTP, PIN या CVV माँगना सबसे बड़ा खतरे का संकेत है। किसी बैंक या दफ्तर को इसकी ज़रूरत नहीं होती।", "OTP, PIN లేదా CVV అడగడం అతి పెద్ద ప్రమాద సంకేతం. ఏ బ్యాంక్ లేదా కార్యాలయానికీ ఇది అవసరం లేదు."),
  asks_money: L("Asking you to send money, pay a fee or move money to a 'safe account' is a scam pattern.", "पैसे भेजने, फीस भरने या 'सुरक्षित खाते' में पैसे डालने को कहना स्कैम का तरीका है।", "డబ్బు పంపమని, రుసుము చెల్లించమని లేదా 'సురక్షిత ఖాతా'కు డబ్బు మార్చమని అడగడం స్కామ్ పద్ధతి."),
  asks_install: L("Asking you to install an app or share your screen can give the caller control of your phone.", "ऐप इंस्टॉल करने या स्क्रीन शेयर करने को कहने से कॉल करने वाला आपके फोन पर कब्ज़ा कर सकता है।", "యాప్ ఇన్‌స్టాల్ చేయమని లేదా స్క్రీన్ షేర్ చేయమని అడగడం వల్ల కాలర్ మీ ఫోన్‌ను నియంత్రించగలడు."),
  urgent_threat: L("Threats and deadlines are used to stop you from thinking.", "धमकी और समय-सीमा आपको सोचने से रोकने के लिए इस्तेमाल होती है।", "బెదిరింపులు, గడువులు మిమ్మల్ని ఆలోచించకుండా చేయడానికి వాడతారు."),
  video_arrest: L("There is no 'digital arrest'. Staying on a video call is part of the trick.", "'डिजिटल अरेस्ट' जैसी कोई चीज़ नहीं होती। वीडियो कॉल पर बने रहना चाल का हिस्सा है।", "'డిజిటల్ అరెస్ట్' అనేది లేదు. వీడియో కాల్‌లో ఉండిపోవడం ఎత్తుగడలో భాగం."),
  series_asks_secret: L("Even a real 1600 number never needs your OTP, PIN or money.", "असली 1600 नंबर को भी आपका OTP, PIN या पैसे कभी नहीं चाहिए होते।", "నిజమైన 1600 నంబర్‌కు కూడా మీ OTP, PIN లేదా డబ్బు ఎప్పుడూ అవసరం లేదు."),
};

const HEADLINE = {
  dangerous: L("Very likely a scam call. Hang up.", "बहुत संभव है कि यह स्कैम कॉल है। कॉल काट दें।", "ఇది స్కామ్ కాల్ అయ్యే అవకాశం చాలా ఎక్కువ. కాల్ కట్ చేయండి."),
  suspicious: L("Be careful. Do not share anything.", "सावधान रहें। कुछ भी साझा न करें।", "జాగ్రత్త. ఏమీ పంచుకోవద్దు."),
  unverified: L("No clear warning signs, but this does not prove the caller is genuine.", "कोई साफ चेतावनी संकेत नहीं, पर इससे यह साबित नहीं होता कि कॉल करने वाला असली है।", "స్పష్టమైన హెచ్చరిక సంకేతాలు లేవు, కానీ కాలర్ నిజమైనవాడని ఇది రుజువు చేయదు."),
  invalid: L("This is not a valid phone number.", "यह वैध फोन नंबर नहीं है।", "ఇది చెల్లుబాటు అయ్యే ఫోన్ నంబర్ కాదు."),
};
const STEPS = {
  bad: [
    L("Hang up or do not reply. Do not call back and do not press any key.", "कॉल काट दें या जवाब न दें। वापस कॉल न करें और कोई बटन न दबाएँ।", "కాల్ కట్ చేయండి లేదా సమాధానం ఇవ్వవద్దు. తిరిగి కాల్ చేయవద్దు, ఏ కీ నొక్కవద్దు."),
    L("To check, call your bank or office on the number printed on your card or in their official app.", "जाँचने के लिए अपने कार्ड पर छपे या उनके आधिकारिक ऐप के नंबर पर बैंक या दफ्तर को कॉल करें।", "నిర్ధారించుకోవడానికి మీ కార్డ్ మీద ఉన్న లేదా వారి అధికారిక యాప్‌లోని నంబర్‌కు బ్యాంక్ లేదా కార్యాలయానికి కాల్ చేయండి."),
    L("Never share an OTP, PIN or CVV, and never install an app or move money because of a call.", "OTP, PIN या CVV कभी साझा न करें, और किसी कॉल के कहने पर ऐप इंस्टॉल या पैसे ट्रांसफर न करें।", "OTP, PIN లేదా CVV ఎప్పుడూ పంచుకోవద్దు, కాల్ చెప్పింది అని యాప్ ఇన్‌స్టాల్ చేయవద్దు, డబ్బు బదిలీ చేయవద్దు."),
    L("Report it on Chakshu at sancharsaathi.gov.in, and call 1930 if money is involved.", "इसे sancharsaathi.gov.in पर Chakshu में रिपोर्ट करें, और पैसे का मामला हो तो 1930 पर कॉल करें।", "దీన్ని sancharsaathi.gov.inలో Chakshuలో రిపోర్ట్ చేయండి, డబ్బు ఉంటే 1930కు కాల్ చేయండి."),
    L("If a call from abroad showed an Indian +91 number, report it on Chakshu too.", "अगर विदेश से आए कॉल में भारतीय +91 नंबर दिखा हो, तो उसे भी Chakshu में रिपोर्ट करें।", "విదేశం నుంచి వచ్చిన కాల్‌లో భారతీయ +91 నంబర్ కనిపిస్తే, దాన్ని కూడా Chakshuలో రిపోర్ట్ చేయండి."),
  ],
  ok: [
    L("Even if the number looks normal, never share an OTP, PIN or CVV on a call.", "नंबर सामान्य लगे तब भी कॉल पर OTP, PIN या CVV कभी साझा न करें।", "నంబర్ సాధారణంగా కనిపించినా, కాల్‌లో OTP, PIN లేదా CVV ఎప్పుడూ పంచుకోవద్దు."),
    L("If they say they are from your bank or an office, hang up and call the number on your card or in the official app.", "अगर वे खुद को आपके बैंक या दफ्तर का बताएँ, तो कॉल काटकर कार्ड पर छपे या आधिकारिक ऐप के नंबर पर कॉल करें।", "వారు మీ బ్యాంక్ లేదా కార్యాలయం నుంచి అని చెబితే, కాల్ కట్ చేసి మీ కార్డ్ మీద ఉన్న లేదా అధికారిక యాప్‌లోని నంబర్‌కు కాల్ చేయండి."),
    L("Report suspicious calls on Chakshu at sancharsaathi.gov.in.", "संदिग्ध कॉल को sancharsaathi.gov.in पर Chakshu में रिपोर्ट करें।", "అనుమానాస్పద కాల్స్‌ను sancharsaathi.gov.inలో Chakshuలో రిపోర్ట్ చేయండి."),
  ],
  invalid: [L("Type the number with its country code, for example +91 98765 12345.", "नंबर देश कोड के साथ लिखें, जैसे +91 98765 12345।", "నంబర్‌ను దేశ కోడ్‌తో టైప్ చేయండి, ఉదా. +91 98765 12345.")],
};
export const NUMBER_DISCLAIMER = L("This number may be valid, but that does not prove the caller's identity or legitimacy. Caller numbers can be faked.", "यह नंबर वैध हो सकता है, पर इससे कॉल करने वाले की पहचान या असलियत साबित नहीं होती। कॉलर नंबर नकली हो सकते हैं।", "ఈ నంబర్ చెల్లుబాటు కావచ్చు, కానీ దీనివల్ల కాలర్ గుర్తింపు లేదా నిజాయితీ రుజువు కాదు. కాలర్ నంబర్లను నకిలీగా చూపించవచ్చు.");

const CONTEXT_LABEL = {
  claims_bank: L("Says they are from my bank", "खुद को मेरे बैंक का बता रहे हैं", "తాము నా బ్యాంక్ నుంచి అని చెబుతున్నారు"),
  claims_police: L("Says they are police, CBI or customs", "खुद को पुलिस, CBI या कस्टम का बता रहे हैं", "తాము పోలీసు, CBI లేదా కస్టమ్స్ అని చెబుతున్నారు"),
  claims_courier: L("Says it is about a parcel or courier", "पार्सल या कूरियर की बात कर रहे हैं", "పార్సెల్ లేదా కొరియర్ గురించి అంటున్నారు"),
  claims_utility: L("Says it is about electricity, gas or a bill", "बिजली, गैस या बिल की बात कर रहे हैं", "విద్యుత్, గ్యాస్ లేదా బిల్ గురించి అంటున్నారు"),
  asks_otp: L("Asked for an OTP, PIN or CVV", "OTP, PIN या CVV माँगा", "OTP, PIN లేదా CVV అడిగారు"),
  asks_money: L("Asked me to send or move money", "पैसे भेजने या ट्रांसफर करने को कहा", "డబ్బు పంపమని లేదా బదిలీ చేయమని అడిగారు"),
  asks_install: L("Asked me to install an app or share my screen", "ऐप इंस्टॉल करने या स्क्रीन शेयर करने को कहा", "యాప్ ఇన్‌స్టాల్ చేయమని లేదా స్క్రీన్ షేర్ చేయమని అడిగారు"),
  urgent_threat: L("Threatened me or rushed me", "धमकाया या जल्दी करने को कहा", "బెదిరించారు లేదా తొందరపెట్టారు"),
  video_call: L("Wants me to stay on a video call", "वीडियो कॉल पर बने रहने को कह रहे हैं", "వీడియో కాల్‌లో ఉండమంటున్నారు"),
};
export const contextLabel = (key, lang) => pick(CONTEXT_LABEL[key], lang);

export function explainNumber(result, lang = "en") {
  const { number, findings } = result;
  let kindShown, kindSpoken;
  if (number.kind === "international") {
    kindShown = number.country ? pick(INTERNATIONAL(number.country), lang) : pick(INTERNATIONAL_UNKNOWN, lang);
    kindSpoken = pick(number.country ? INTERNATIONAL_SPOKEN : INTERNATIONAL_UNKNOWN, lang);
  } else kindShown = kindSpoken = pick(KIND[number.kind] || KIND.invalid, lang);
  const reasons = findings.map((item) => pick(FINDING[item.code] || FINDING.international_number, lang));
  const bad = ["dangerous", "suspicious"].includes(result.status);
  const spoof = findings.some((item) => ["plus91_wrong_length", "international_number"].includes(item.code));
  const steps = (result.status === "invalid" ? STEPS.invalid : bad ? STEPS.bad.slice(0, spoof ? 5 : 4) : STEPS.ok).map((entry) => pick(entry, lang));
  const headline = pick(HEADLINE[result.status], lang);
  return { headline, kind: kindShown, reasons, steps, percent: result.percent, status: result.status, disclaimer: pick(NUMBER_DISCLAIMER, lang), spoken: [headline, ...(result.status === "invalid" ? [] : [kindSpoken]), reasons[0], steps[0]].filter(Boolean).join(" ") };
}

// Every sentence the number checker can speak, for pre-recording natural voices.
export function numberSpokenCatalog(lang) {
  const out = [];
  for (const entry of Object.values(HEADLINE)) out.push(pick(entry, lang));
  for (const entry of Object.values(KIND)) out.push(pick(entry, lang));
  out.push(pick(INTERNATIONAL_SPOKEN, lang), pick(INTERNATIONAL_UNKNOWN, lang));
  for (const entry of Object.values(FINDING)) out.push(pick(entry, lang));
  for (const group of Object.values(STEPS)) for (const entry of group) out.push(pick(entry, lang));
  return out;
}
export { CONTEXTS, NUMBER_COUNTRIES };
