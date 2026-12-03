// Plain-language text for the link checker. Hindi and Telugu wording needs native-speaker review.
import { LINK_BRANDS, LINK_RISKY_TLDS } from "../pipeline/link-check.js";

const L = (en, hi, te) => ({ en, hi, te });
const REASONS = {
  invalid_url: L("This does not look like a web address.", "यह वेब पता नहीं लगता।", "ఇది వెబ్ చిరునామాలా లేదు."),
  ip_address_host: L("The address is a number (an IP address), not a normal website name.", "यह पता वेबसाइट के नाम की जगह एक नंबर (IP address) है।", "ఈ చిరునామా సాధారణ వెబ్‌సైట్ పేరు కాకుండా ఒక నంబర్ (IP address)."),
  at_symbol: L("It contains an @ sign. Browsers ignore what comes before it, which hides the real site.", "इसमें @ चिह्न है। ब्राउज़र उससे पहले का हिस्सा अनदेखा करता है, जिससे असली साइट छिप जाती है।", "ఇందులో @ గుర్తు ఉంది. బ్రౌజర్ దానికి ముందు భాగాన్ని పట్టించుకోదు, దాంతో అసలు సైట్ దాగిపోతుంది."),
  punycode_host: L("The name uses look-alike letters from other alphabets.", "नाम में दूसरी वर्णमाला के मिलते-जुलते अक्षर इस्तेमाल हुए हैं।", "పేరులో ఇతర వర్ణమాలల నుంచి పోలిన అక్షరాలు వాడారు."),
  non_ascii_host: L("The name uses unusual characters that can imitate normal letters.", "नाम में ऐसे असामान्य अक्षर हैं जो सामान्य अक्षरों की नकल कर सकते हैं।", "పేరులో సాధారణ అక్షరాలను అనుకరించగల అసాధారణ అక్షరాలు ఉన్నాయి."),
  url_shortener: L("It is a shortened link, so you cannot see where it really goes.", "यह छोटा किया गया लिंक है, इसलिए पता नहीं चलता कि यह असल में कहाँ जाता है।", "ఇది చిన్నగా చేసిన లింక్, కాబట్టి ఇది నిజంగా ఎక్కడికి వెళ్తుందో తెలియదు."),
  http_not_https: L("It does not use a secure (https) connection.", "यह सुरक्षित (https) कनेक्शन इस्तेमाल नहीं करता।", "ఇది సురక్షిత (https) కనెక్షన్ వాడదు."),
  many_subdomains: L("The address has many parts before the main name, a common trick to look official.", "मुख्य नाम से पहले कई हिस्से हैं, जो असली दिखाने की आम चाल है।", "ప్రధాన పేరుకు ముందు చాలా భాగాలు ఉన్నాయి, ఇది అసలైనదిగా కనిపించేందుకు వాడే సాధారణ ఎత్తుగడ."),
  long_url: L("The address is unusually long.", "पता असामान्य रूप से लंबा है।", "చిరునామా అసాధారణంగా పొడవుగా ఉంది."),
  hyphens_in_host: L("The site name has several hyphens, which is common in fake sites.", "साइट के नाम में कई हाइफ़न हैं, जो नकली साइटों में आम है।", "సైట్ పేరులో చాలా హైఫన్లు ఉన్నాయి, ఇది నకిలీ సైట్లలో సాధారణం."),
  login_words: L("It uses words like login, verify, KYC or refund to push you to act.", "इसमें login, verify, KYC या refund जैसे शब्द हैं जो आपको जल्दी करने को उकसाते हैं।", "ఇందులో login, verify, KYC లేదా refund వంటి పదాలు ఉన్నాయి, ఇవి మిమ్మల్ని తొందరపెడతాయి."),
  double_slash_path: L("There is a second // inside the address, which is a redirect trick.", "पते के अंदर दूसरा // है, जो रीडायरेक्ट की चाल है।", "చిరునామా లోపల రెండవ // ఉంది, ఇది దారి మళ్లించే ఎత్తుగడ."),
  non_standard_port: L("It uses an unusual port number.", "यह असामान्य पोर्ट नंबर इस्तेमाल करता है।", "ఇది అసాధారణ పోర్ట్ నంబర్ వాడుతోంది."),
  https_word_in_host: L("The word https appears inside the site name to fake security.", "सुरक्षा का भ्रम देने के लिए साइट के नाम में https शब्द है।", "భద్రత ఉన్నట్లు నటించేందుకు సైట్ పేరులో https అనే పదం ఉంది."),
  apk_download: L("It points to an app or program file, such as an APK, that could take over your phone.", "यह ऐप या प्रोग्राम फ़ाइल (जैसे APK) की ओर ले जाता है, जो आपका फोन कब्ज़े में ले सकती है।", "ఇది యాప్ లేదా ప్రోగ్రామ్ ఫైల్ (APK వంటిది) వైపు తీసుకెళ్తుంది, ఇది మీ ఫోన్‌ను నియంత్రణలోకి తీసుకోవచ్చు."),
  free_hosting: L("It is on a free website host that scammers often use.", "यह मुफ़्त वेबसाइट होस्टिंग पर है जिसे ठग अक्सर इस्तेमाल करते हैं।", "ఇది మోసగాళ్లు తరచుగా వాడే ఉచిత వెబ్‌సైట్ హోస్ట్‌లో ఉంది."),
  google_form: L("It is a form page. Banks and offices do not collect your details through such forms.", "यह फ़ॉर्म पेज है। बैंक और दफ्तर ऐसे फ़ॉर्म से आपकी जानकारी नहीं लेते।", "ఇది ఫారమ్ పేజీ. బ్యాంకులు, కార్యాలయాలు ఇలాంటి ఫారమ్‌ల ద్వారా మీ వివరాలు తీసుకోవు."),
  gov_domain: L("This ending is only given to government bodies and banks, so scammers cannot register it.", "यह अंत सिर्फ सरकारी संस्थाओं और बैंकों को मिलता है, इसलिए ठग इसे रजिस्टर नहीं कर सकते।", "ఈ ముగింపు ప్రభుత్వ సంస్థలకు, బ్యాంకులకు మాత్రమే ఇస్తారు, కాబట్టి మోసగాళ్లు దీన్ని నమోదు చేయలేరు."),
  no_flags: L("No warning signs were found in the address itself.", "पते में खुद कोई चेतावनी के संकेत नहीं मिले।", "చిరునామాలోనే ఎలాంటి హెచ్చరిక సంకేతాలు కనిపించలేదు."),
};
const WITH_BRAND = {
  brand_in_fake_domain: (b) => L(`It uses the name ${b} but is not an official ${b} address we know.`, `इसमें ${b} का नाम है, लेकिन यह हमें ज्ञात ${b} का आधिकारिक पता नहीं है।`, `ఇందులో ${b} పేరు ఉంది, కానీ ఇది మాకు తెలిసిన ${b} అధికారిక చిరునామా కాదు.`),
  brand_lookalike: (b) => L(`The name looks like ${b} with letters changed.`, `नाम ${b} जैसा दिखता है, पर अक्षर बदले हुए हैं।`, `పేరు ${b} లాగే ఉంది, కానీ అక్షరాలు మార్చారు.`),
  official_domain: (b) => L(`The main address matches an official ${b} address we know.`, `मुख्य पता हमें ज्ञात आधिकारिक ${b} पते से मेल खाता है।`, `ప్రధాన చిరునామా మాకు తెలిసిన ${b} అధికారిక చిరునామాతో సరిపోతుంది.`),
};
const risky_tld = (t) => L(`The ending (${t}) is often used by throw-away scam sites.`, `इसका अंत (${t}) अक्सर फेंक दिए जाने वाले स्कैम साइटों में मिलता है।`, `దీని ముగింపు (${t}) తరచుగా తాత్కాలిక స్కామ్ సైట్లలో కనిపిస్తుంది.`);

const HEADLINE = {
  dangerous: L("Likely fake. Do not open it or enter anything.", "संभवतः नकली। इसे न खोलें और कुछ भी न भरें।", "నకిలీ అయ్యే అవకాశం ఎక్కువ. దీన్ని తెరవవద్దు, ఏమీ నమోదు చేయవద్దు."),
  suspicious: L("Be careful. Do not enter any details.", "सावधान रहें। कोई जानकारी न भरें।", "జాగ్రత్త. ఏ వివరాలూ నమోదు చేయవద్దు."),
  unverified: L("No strong warning signs, but this cannot be confirmed.", "कोई बड़ा चेतावनी संकेत नहीं मिला, पर इसकी पुष्टि नहीं हो सकती।", "పెద్ద హెచ్చరిక సంకేతాలు కనిపించలేదు, కానీ దీన్ని నిర్ధారించలేము."),
  looks_official: L("Looks like an official address.", "यह आधिकारिक पता लगता है।", "ఇది అధికారిక చిరునామాలా ఉంది."),
  invalid: L("This is not a web address.", "यह वेब पता नहीं है।", "ఇది వెబ్ చిరునామా కాదు."),
};
const STEPS = {
  bad: [
    L("Do not open the link or enter any detail.", "लिंक न खोलें और कोई जानकारी न भरें।", "లింక్‌ను తెరవవద్దు, ఏ వివరాలూ నమోదు చేయవద్దు."),
    L("If it says it is from your bank or an office, open their official app or type their address yourself.", "अगर यह बैंक या दफ्तर का बताया गया है, तो उनका आधिकारिक ऐप खोलें या पता खुद टाइप करें।", "ఇది బ్యాంక్ లేదా కార్యాలయం నుంచి అని చెబితే, వారి అధికారిక యాప్ తెరవండి లేదా చిరునామా మీరే టైప్ చేయండి."),
    L("Do not install any file it offers.", "वह जो भी फ़ाइल दे, उसे इंस्टॉल न करें।", "అది ఇచ్చే ఏ ఫైల్‌నూ ఇన్‌స్టాల్ చేయవద్దు."),
    L("Report it at cybercrime.gov.in or call 1930.", "cybercrime.gov.in पर शिकायत करें या 1930 पर कॉल करें।", "cybercrime.gov.inలో ఫిర్యాదు చేయండి లేదా 1930కు కాల్ చేయండి."),
  ],
  ok: [
    L("Even so, type the address yourself or use the official app before entering any detail.", "फिर भी कोई जानकारी भरने से पहले पता खुद टाइप करें या आधिकारिक ऐप इस्तेमाल करें।", "అయినా ఏ వివరాలు నమోదు చేసే ముందు చిరునామా మీరే టైప్ చేయండి లేదా అధికారిక యాప్ వాడండి."),
    L("Never share an OTP, PIN or CVV on a website you reached through a message.", "संदेश से पहुँची किसी वेबसाइट पर OTP, PIN या CVV कभी न दें।", "సందేశం ద్వారా చేరిన వెబ్‌సైట్‌లో OTP, PIN లేదా CVV ఎప్పుడూ ఇవ్వవద్దు."),
  ],
  invalid: [L("Paste the full address, for example https://example.com/page.", "पूरा पता चिपकाएँ, जैसे https://example.com/page।", "పూర్తి చిరునామాను అతికించండి, ఉదా. https://example.com/page.")],
};
const PRIVACY = L("Checked on your device. The link is never opened or sent anywhere.", "आपके डिवाइस पर जाँचा गया। लिंक को कभी खोला या कहीं भेजा नहीं जाता।", "మీ పరికరంలోనే తనిఖీ చేశాం. లింక్‌ను ఎప్పుడూ తెరవము, ఎక్కడికీ పంపము.");

const pick = (entry, lang) => entry[lang] || entry.en;
export const LINK_PRIVACY = (lang) => pick(PRIVACY, lang);

export function explainLink(result, lang = "en") {
  const reasons = result.findings.map((item) => {
    if (WITH_BRAND[item.code]) return pick(WITH_BRAND[item.code](item.brand), lang);
    if (item.code === "risky_tld") return pick(risky_tld(item.tld), lang);
    return pick(REASONS[item.code] || REASONS.no_flags, lang);
  });
  const steps = (result.status === "invalid" ? STEPS.invalid : ["dangerous", "suspicious"].includes(result.status) ? STEPS.bad : STEPS.ok).map((entry) => pick(entry, lang));
  const headline = pick(HEADLINE[result.status] || HEADLINE.unverified, lang);
  return { headline, reasons, steps, spoken: [headline, ...reasons.slice(0, 2), steps[0]].join(" ") };
}

// Every sentence this checker can speak, for pre-recording natural voices.
export function linkSpokenCatalog(lang) {
  const out = [];
  for (const entry of Object.values(HEADLINE)) out.push(pick(entry, lang));
  for (const entry of Object.values(REASONS)) out.push(pick(entry, lang));
  for (const brand of LINK_BRANDS) for (const make of Object.values(WITH_BRAND)) out.push(pick(make(brand), lang));
  for (const tld of LINK_RISKY_TLDS) out.push(pick(risky_tld("." + tld), lang));
  for (const group of Object.values(STEPS)) for (const entry of group) out.push(pick(entry, lang));
  return out;
}
