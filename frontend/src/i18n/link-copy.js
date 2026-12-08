// Plain-language text for the link checker. Hindi and Telugu wording needs native-speaker review.
import { LINK_BRANDS, LINK_RISKY_TLDS, combineRisk } from "../pipeline/link-check.js";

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

// What the optional page check can find. `generic` is what is spoken (no variable parts).
const CONTENT = {
  form_posts_elsewhere: L("The login form on this page sends what you type to a different website.", "इस पेज का लॉगिन फ़ॉर्म आपके टाइप किए हुए को किसी दूसरी वेबसाइट पर भेजता है।", "ఈ పేజీలోని లాగిన్ ఫారమ్ మీరు టైప్ చేసినదాన్ని వేరే వెబ్‌సైట్‌కు పంపుతుంది."),
  password_over_http: L("It asks for a password without a secure connection.", "यह बिना सुरक्षित कनेक्शन के पासवर्ड माँगता है।", "ఇది సురక్షిత కనెక్షన్ లేకుండా పాస్‌వర్డ్ అడుగుతుంది."),
  asks_secret_fields: L("The page asks for an OTP, PIN, CVV or card details. Real banks do not collect these on a web page you reached by a link.", "पेज OTP, PIN, CVV या कार्ड की जानकारी माँगता है। असली बैंक लिंक से पहुँचे वेब पेज पर यह नहीं माँगते।", "పేజీ OTP, PIN, CVV లేదా కార్డ్ వివరాలు అడుగుతోంది. నిజమైన బ్యాంకులు లింక్ ద్వారా చేరిన వెబ్ పేజీలో వీటిని అడగవు."),
  hidden_iframe: L("It hides a tiny or invisible frame inside the page, a common way to load other content secretly.", "इसमें एक बहुत छोटा या अदृश्य फ्रेम छिपा है, जो चुपके से दूसरी सामग्री लोड करने का आम तरीका है।", "ఇందులో చాలా చిన్న లేదా కనిపించని ఫ్రేమ్ దాచారు, ఇది రహస్యంగా వేరే కంటెంట్ లోడ్ చేసే సాధారణ పద్ధతి."),
  many_iframes: L("The page has several frames inside it.", "पेज के अंदर कई फ्रेम हैं।", "పేజీ లోపల చాలా ఫ్రేమ్‌లు ఉన్నాయి."),
  obfuscated_script: L("It uses scrambled code (eval, unescape or hex codes) to hide what it does.", "यह अपना काम छिपाने के लिए उलझा हुआ कोड (eval, unescape या हेक्स कोड) इस्तेमाल करता है।", "ఇది తన పనిని దాచడానికి గందరగోళ కోడ్ (eval, unescape లేదా హెక్స్ కోడ్లు) వాడుతోంది."),
  hidden_page_content: L("It writes hidden content into the page with code.", "यह कोड से पेज में छिपी सामग्री लिखता है।", "ఇది కోడ్‌తో పేజీలో దాచిన కంటెంట్‌ను రాస్తోంది."),
  right_click_blocked: L("It blocks right-click so you cannot inspect it.", "यह राइट-क्लिक रोकता है ताकि आप इसे जाँच न सकें।", "మీరు పరిశీలించకుండా ఇది రైట్-క్లిక్‌ను అడ్డుకుంటుంది."),
  status_bar_trick: L("It changes what the browser's status bar shows to hide the real link.", "यह असली लिंक छिपाने के लिए ब्राउज़र की स्टेटस बार में दिखने वाला बदलता है।", "అసలు లింక్‌ను దాచడానికి ఇది బ్రౌజర్ స్టేటస్ బార్‌లో కనిపించేదాన్ని మారుస్తుంది."),
  popup_window: L("It tries to open extra pop-up windows.", "यह अतिरिक्त पॉप-अप विंडो खोलने की कोशिश करता है।", "ఇది అదనపు పాప్-అప్ విండోలను తెరవడానికి ప్రయత్నిస్తుంది."),
  reads_cookies: L("Its code reads cookies on a page that asks for a password.", "पासवर्ड माँगने वाले इस पेज का कोड कुकीज़ पढ़ता है।", "పాస్‌వర్డ్ అడిగే ఈ పేజీ కోడ్ కుకీలను చదువుతోంది."),
  meta_refresh_elsewhere: L("The page sends you on to a different website automatically.", "पेज आपको अपने आप किसी दूसरी वेबसाइट पर भेज देता है।", "పేజీ మిమ్మల్ని ఆటోమేటిక్‌గా వేరే వెబ్‌సైట్‌కు పంపుతుంది."),
  script_redirect: L("It is a tiny page whose only job is to send you to another site.", "यह एक छोटा पेज है जिसका काम सिर्फ आपको दूसरी साइट पर भेजना है।", "మిమ్మల్ని వేరే సైట్‌కు పంపడమే పనిగా ఉన్న చిన్న పేజీ ఇది."),
  placeholder_links: L("Most links on the page go nowhere, which is typical of a fake copy.", "पेज के ज़्यादातर लिंक कहीं नहीं जाते, जो नकली कॉपी की निशानी है।", "పేజీలోని చాలా లింక్‌లు ఎక్కడికీ వెళ్లవు, ఇది నకిలీ కాపీకి సంకేతం."),
  many_outside_scripts: L("It loads code from many other websites.", "यह कई दूसरी वेबसाइटों से कोड लोड करता है।", "ఇది చాలా ఇతర వెబ్‌సైట్ల నుంచి కోడ్ లోడ్ చేస్తుంది."),
  bad_certificate: L("The site's security certificate is not valid.", "साइट का सुरक्षा प्रमाणपत्र मान्य नहीं है।", "సైట్ భద్రతా సర్టిఫికెట్ చెల్లుబాటులో లేదు."),
  page_clean: L("Nothing suspicious was found inside the page.", "पेज के अंदर कुछ संदिग्ध नहीं मिला।", "పేజీ లోపల అనుమానాస్పదమైనది ఏదీ కనిపించలేదు."),
};
const CONTENT_BRAND = {
  brand_title_mismatch: (b) => L(`The page calls itself ${b} but is not an official ${b} address.`, `पेज खुद को ${b} बताता है, पर यह ${b} का आधिकारिक पता नहीं है।`, `పేజీ తనను తాను ${b} అని చెప్పుకుంటోంది, కానీ ఇది ${b} అధికారిక చిరునామా కాదు.`),
  copied_icon: (b) => L(`It borrows the ${b} icon from the real site.`, `यह असली साइट से ${b} का आइकन उधार लेता है।`, `ఇది అసలు సైట్ నుంచి ${b} ఐకాన్‌ను అరువు తీసుకుంటుంది.`),
};
const SCAN_FAILED = {
  blocked_address: L("The checker will not open this kind of address (private or unusual).", "चेकर इस तरह का पता (निजी या असामान्य) नहीं खोलेगा।", "చెకర్ ఈ రకమైన చిరునామాను (ప్రైవేట్ లేదా అసాధారణం) తెరవదు."),
  unreachable: L("The page could not be reached. Many scam pages are taken down quickly.", "पेज तक पहुँच नहीं हो सकी। कई स्कैम पेज जल्दी हटा दिए जाते हैं।", "పేజీని చేరుకోలేకపోయాం. చాలా స్కామ్ పేజీలను త్వరగా తొలగిస్తారు."),
  timeout: L("The page took too long to answer.", "पेज ने जवाब देने में बहुत समय लिया।", "పేజీ స్పందించడానికి చాలా సమయం తీసుకుంది."),
  too_large: L("The page is too large to check.", "पेज जाँचने के लिए बहुत बड़ा है।", "పేజీ తనిఖీ చేయడానికి చాలా పెద్దది."),
  not_a_web_page: L("The link is not a normal web page. It may be a file download.", "यह लिंक सामान्य वेब पेज नहीं है। यह फ़ाइल डाउनलोड हो सकती है।", "ఈ లింక్ సాధారణ వెబ్ పేజీ కాదు. ఇది ఫైల్ డౌన్‌లోడ్ కావచ్చు."),
  http_error: L("The site answered with an error page.", "साइट ने एरर पेज के साथ जवाब दिया।", "సైట్ ఎర్రర్ పేజీతో స్పందించింది."),
  too_many_redirects: L("The link bounces through too many redirects.", "लिंक बहुत सारे रीडायरेक्ट से होकर गुज़रता है।", "లింక్ చాలా రీడైరెక్ట్‌ల గుండా వెళ్తోంది."),
  rate_limited: L("Too many page checks. Try again in a minute.", "बहुत सारी पेज जाँचें हो गईं। एक मिनट बाद फिर कोशिश करें।", "చాలా పేజీ తనిఖీలు జరిగాయి. ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి."),
  offline: L("The page check is not available right now.", "पेज जाँच अभी उपलब्ध नहीं है।", "పేజీ తనిఖీ ప్రస్తుతం అందుబాటులో లేదు."),
};
export const scanFailureText = (reason, lang) => pick(SCAN_FAILED[reason] || SCAN_FAILED[reason === "blocked_port" || reason === "bad_url" ? "blocked_address" : "offline"], lang);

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
const PRIVACY_SCANNED = L("Page check: the link was sent to our server, which opened it safely without running its code. Nothing is saved.", "पेज जाँच: लिंक हमारे सर्वर को भेजा गया, जिसने उसे बिना उसका कोड चलाए सुरक्षित रूप से खोला। कुछ भी सहेजा नहीं जाता।", "పేజీ తనిఖీ: లింక్‌ను మా సర్వర్‌కు పంపాం, అది కోడ్ నడపకుండా సురక్షితంగా తెరిచింది. ఏదీ సేవ్ చేయబడదు.");
export const LINK_PRIVACY = (lang, scanned = false) => pick(scanned ? PRIVACY_SCANNED : PRIVACY, lang);

export function explainLink(result, lang = "en", scan = null) {
  const combined = combineRisk(result, scan);
  const parts = result.findings.map((item) => ({ weight: item.weight ?? 0, code: item.code, shown: reasonText(item, lang), spoken: reasonText(item, lang) }));
  if (scan && scan.ok) {
    for (const item of scan.findings) {
      const base = CONTENT_BRAND[item.code] ? pick(CONTENT_BRAND[item.code](item.detail), lang) : pick(CONTENT[item.code] || CONTENT.page_clean, lang);
      const shown = item.code === "form_posts_elsewhere" && item.detail ? `${base} (${item.detail})` : base;
      parts.push({ weight: item.weight, code: item.code, shown, spoken: base });
    }
    if (!scan.findings.length) parts.push({ weight: 0, code: "page_clean", shown: pick(CONTENT.page_clean, lang), spoken: pick(CONTENT.page_clean, lang) });
  } else if (scan && scan.reason === "certificate_problem") {
    parts.push({ weight: 2, code: "bad_certificate", shown: pick(CONTENT.bad_certificate, lang), spoken: pick(CONTENT.bad_certificate, lang) });
  }
  parts.sort((x, y) => y.weight - x.weight);
  const reasons = parts.map((item) => item.shown);
  const steps = (combined.status === "invalid" ? STEPS.invalid : ["dangerous", "suspicious"].includes(combined.status) ? STEPS.bad : STEPS.ok).map((entry) => pick(entry, lang));
  const headline = pick(HEADLINE[combined.status] || HEADLINE.unverified, lang);
  return { headline, reasons, steps, status: combined.status, percent: combined.percent, points: combined.points, spoken: [headline, ...parts.slice(0, 2).map((item) => item.spoken), steps[0]].join(" ") };
}

const reasonText = (item, lang) => {
  if (WITH_BRAND[item.code]) return pick(WITH_BRAND[item.code](item.brand), lang);
  if (item.code === "risky_tld") return pick(risky_tld(item.tld), lang);
  return pick(REASONS[item.code] || REASONS.no_flags, lang);
};

// Every sentence this checker can speak, for pre-recording natural voices.
export function linkSpokenCatalog(lang) {
  const out = [];
  for (const entry of Object.values(HEADLINE)) out.push(pick(entry, lang));
  for (const entry of Object.values(REASONS)) out.push(pick(entry, lang));
  for (const brand of LINK_BRANDS) for (const make of Object.values(WITH_BRAND)) out.push(pick(make(brand), lang));
  for (const tld of LINK_RISKY_TLDS) out.push(pick(risky_tld("." + tld), lang));
  for (const entry of Object.values(CONTENT)) out.push(pick(entry, lang));
  for (const brand of LINK_BRANDS) for (const make of Object.values(CONTENT_BRAND)) out.push(pick(make(brand), lang));
  for (const group of Object.values(STEPS)) for (const entry of group) out.push(pick(entry, lang));
  return out;
}
