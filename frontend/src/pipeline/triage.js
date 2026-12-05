// A small question-and-answer engine for "something happened to me" descriptions.
// It understands English, Hindi and Telugu, mixed together, in native script or English letters,
// asks at most two clarifying questions, then gives what to do now, what NOT to do, and where to report.
// Hindi and Telugu wording needs native-speaker review. It gives guidance, never a legal or financial verdict.

// ---------- what the person said: cue patterns (no \b around Indic scripts) ----------
const ACTORS = {
  police: /\b(police|cbi|enforcement directorate|narcotics|customs|cyber ?crime|inspector|arrest(ed)?|warrant|digital arrest|court|giraft\w*)\b|पुलिस|सीबीआई|अरेस्ट|गिरफ्त|పోలీస్|పోలీసు|సీబీఐ|అరెస్ట్/i,
  tech: /\b(anydesk|teamviewer|quick ?support|ultraviewer|remote access|screen ?share|tech support)\b|एनीडेस्क|ఎనీడెస్క్/i,
  kyc: /\b(kyc|pan card update|aadhaar update)\b|केवाईसी|కేవైసీ/i,
  bank: /\b(bank|sbi|hdfc|icici|axis|pnb|canara|kotak|customer care|net ?banking|credit card|debit card)\b|बैंक|कस्टमर केयर|బ్యాంక్|బ్యాంకు|కస్టమర్ కేర్/i,
  courier: /\b(parcel|courier|fedex|dhl|delivery)\b|पार्सल|कूरियर|పార్సెల్|కొరియర్/i,
  lottery: /\b(lottery|lucky draw|prize|jackpot|kbc|you won)\b|लॉटरी|इनाम|लकी ड्रॉ|లాటరీ|బహుమతి/i,
  loan: /\b(loan|morphed?|blackmail)\b|लोन|ब्लैकमेल|రుణం|లోన్|బ్లాక్‌మెయిల్/i,
  job: /\b(job|work from home|part[- ]time|invest(ment)?|trading|crypto|profit|earn)\b|नौकरी|निवेश|मुनाफा|ఉద్యోగం|పెట్టుబడి|లాభం/i,
  utility: /\b(electricity|bijli|power cut|current bill|gas (bill|connection)|water bill)\b|बिजली|విద్యుత్|కరెంట్ బిల్/i,
  telecom: /\b(sim|trai|jio|airtel|bsnl)\b|सिम|సిమ్/i,
  family: /\b(son|daughter|mom|mother|dad|father|brother|sister|relative|friend|new number|accident|hospital|amma|nanna|beta|papa)\b|बेटा|बेटी|मम्मी|पापा|दुर्घटना|एक्सीडेंट|అమ్మ|నాన్న|ఆసుపత్రి|ప్రమాదం/i,
};
const ACTOR_PRIORITY = ["police", "tech", "kyc", "bank", "courier", "lottery", "loan", "job", "utility", "telecom", "family"];

const CHANNELS = {
  video: /video call|वीडियो कॉल|వీడియో కాల్/i,
  call: /\b(call(ed|ing|s)?|phone|rang|dial(ed)?|caller)\b|कॉल|फोन|फ़ोन|కాల్|ఫోన్/i,
  whatsapp: /whats ?app|व्हाट्सऐप|वॉट्सऐप|వాట్సాప్/i,
  sms: /\b(sms|text message|message|msg)\b|मैसेज|संदेश|మెసేజ్|సందేశం/i,
  link: /\b(link|http|www\.)|लिंक|లింక్/i,
  email: /\b(e-?mail)\b|ईमेल|ఈమెయిల్/i,
};

const ASKS = {
  otp: /\b(otp|one[- ]time password|verification code)\b|ओटीपी|ఓటీపీ/i,
  pin: /\b(pin|cvv|cvc|password|passcode)\b|पिन|पासवर्ड|పిన్|పాస్‌వర్డ్/i,
  account: /\b(account (number|no\.?|details)|acc(ount)? ?no|bank details|banking details|card (number|details)|expiry|ifsc|khata ?(number|no))\b|खाता (नंबर|संख्या|की जानकारी)|अकाउंट (नंबर|डिटेल)|कार्ड (नंबर|डिटेल)|ఖాతా (నంబర్|సంఖ్య|వివరాలు)|అకౌంట్ (నంబర్|డీటెయిల్స్)|కార్డ్ (నంబర్|వివరాలు)/i,
  id: /\b(aadhaar|aadhar|pan( card| number)?|passport|voter id)\b|आधार|पैन|ఆధార్|పాన్/i,
  money: /\b(ask(s|ed|ing)?|demand(s|ed|ing)?|want(s|ed)?|need(s|ed)?|request(s|ed|ing)?)\b.{0,20}\b(money|payment|rupees|amount|fees?|funds?|deposit|transfer)\b|\b(money|payment|rupees|amount|fees?)\b.{0,12}\b(asking|demand\w*|requested)\b|(paise|paisa|money|dabbu) (maang|mang|kavali|adig\w*)|पैसे? (माँग|मांग)|డబ్బు (అడ|కావాలి|ఇవ్వమ)|\b(send|transfer|pay|deposit|fee|charges?|recharge)\b.{0,25}\b(money|rs\.?|rupees|amount|fee|charges?|now|today)\b|\b(money|rupees|amount)\b.{0,15}\b(send|transfer|pay|deposit)\b|paise (bhej|do|jama)|dabbu (pampu|ivvu)|पैसे (भेज|दे|जमा)|रुपये (भेज|जमा)|ट्रांसफर कर|డబ్బు (పంపు|ఇవ్వ)|చెల్లించ|ట్రాన్స్‌ఫర్/i,
  install: /\b(install|download|apk|anydesk|teamviewer)\b|इंस्टॉल|डाउनलोड|ఇన్‌స్టాల్|డౌన్‌లోడ్/i,
  click: /\bclick\b|क्लिक|క్లిక్/i,
};

// Things the person says they ALREADY did.
const DID = {
  shared: /\b(shared|told them|gave (them|him|her)|read out)\b.{0,30}\b(otp|pin|cvv|code|details|number|password|aadhaar)\b|\b(otp|pin|cvv|code|details|number|password)\b.{0,25}\b(shared|told|gave|given)\b|बता दिया|बता दी|दे दिया|दे दी|बता चुका|बता चुकी|చెప్పేశాను|చెప్పాను|ఇచ్చేశాను|ఇచ్చాను|చెప్పేశా|ఇచ్చేశా|bata diya|de diya|share kar diya|share chesa|cheppesanu|cheppesa|icchesanu|icchesa|icchanu/i,
  sent_money: /\b(sent|transferred|paid|deposited)\b.{0,25}\b(money|rs\.?|rupees|amount)\b|\bmoney\b.{0,20}\b(deducted|debited|gone|lost|stolen|taken)\b|\b(lost|deducted|debited)\b.{0,15}\b(money|rs|rupees|amount)\b|पैसे (भेज दिए|भेज दिये|कट गए|चले गए|गायब)|रुपये (कट|चले)|డబ్బు (పంపాను|పంపేశాను|పోయింది|కట్ అయింది|తీసేశారు)|paise (bhej diye|kat gaye|chale gaye)|dabbu (pampesanu|pampanu|poyindi|kat ayyindi)|pampesanu/i,
  clicked: /\b(clicked|opened)\b.{0,15}\b(link|it)\b|\blink\b.{0,15}\b(clicked|opened)\b|\b(installed|downloaded)\b|क्लिक कर (दिया|लिया)|इंस्टॉल कर (लिया|दिया)|లింక్ క్లిక్ చేశాను|ఇన్‌స్టాల్ చేశాను|డౌన్‌లోడ్ చేశాను|link click chesanu|install chesanu|click kar diya|install kar liya/i,
};

const ONGOING = /\b(is|are|was|were) (asking|demanding|telling|saying|threatening)\b|\basking\b|maang (rahe|raha|rahi)|pooch (rahe|raha|rahi)|adugutunn\w*|boltey|मांग रहे|माँग रहे|पूछ रहे|बोल रहे|అడుగుతున్న\w*|చెబుతున్న\w*|బెదిరిస్తున్న\w*/i;
const NEGATION = /\b(not|never|no|didn'?t|haven'?t|hasn'?t|don'?t|without)\b|n't|नहीं|नही|nahi|nahin|లేదు|కాదు|\bledu\b|\bkaadu\b|\bkadu\b|ఇవ్వలేదు|చెప్పలేదు|ivvaledu|cheppaledu/i;

const clauses = (text) => String(text).split(/[.!?;\n।,]| but | लेकिन | కానీ /i).map((part) => part.trim()).filter(Boolean);
// A cue only counts when its clause is not negated ("I did not share my OTP").
const affirmed = (text, pattern) => clauses(text).some((clause) => pattern.test(clause) && !NEGATION.test(clause));

export function extractFacts(text) {
  const value = String(text ?? "");
  const actors = ACTOR_PRIORITY.filter((key) => ACTORS[key].test(value));
  return {
    actor: actors[0] || null,
    channels: Object.keys(CHANNELS).filter((key) => CHANNELS[key].test(value)),
    asks: Object.keys(ASKS).filter((key) => affirmed(value, ASKS[key])),
    did: Object.keys(DID).filter((key) => affirmed(value, DID[key])),
    ongoing: ONGOING.test(value),
  };
}

// ---------- copy: English, Hindi, Telugu in everyday mixed style ----------
const L = (en, hi, te) => ({ en, hi, te });
const ACTOR_TEXT = {
  bank: L("the bank", "बैंक", "బ్యాంక్"), police: L("police or a government agency", "पुलिस या सरकारी एजेंसी", "పోలీసు లేదా ప్రభుత్వ సంస్థ"),
  courier: L("a courier or parcel company", "कूरियर या पार्सल कंपनी", "కొరియర్ లేదా పార్సెల్ సంస్థ"), kyc: L("a KYC update", "KYC अपडेट", "KYC అప్‌డేట్"),
  utility: L("a bill or electricity office", "बिल या बिजली दफ्तर", "బిల్ లేదా విద్యుత్ కార్యాలయం"), lottery: L("a lottery or prize", "लॉटरी या इनाम", "లాటరీ లేదా బహుమతి"),
  job: L("a job or investment offer", "नौकरी या निवेश का ऑफर", "ఉద్యోగం లేదా పెట్టుబడి ఆఫర్"), loan: L("a loan app", "लोन ऐप", "లోన్ యాప్"),
  family: L("a family member or friend", "परिवार या दोस्त", "కుటుంబ సభ్యులు లేదా స్నేహితులు"), tech: L("a tech-support or remote app", "टेक सपोर्ट या रिमोट ऐप", "టెక్ సపోర్ట్ లేదా రిమోట్ యాప్"),
  telecom: L("a SIM or mobile company", "सिम या मोबाइल कंपनी", "సిమ్ లేదా మొబైల్ సంస్థ"),
};
const CHANNEL_TEXT = {
  call: L("a call", "कॉल", "కాల్"), video: L("a video call", "वीडियो कॉल", "వీడియో కాల్"), sms: L("a message", "संदेश", "సందేశం"),
  whatsapp: L("a WhatsApp message", "WhatsApp संदेश", "WhatsApp సందేశం"), link: L("a link", "लिंक", "లింక్"), email: L("an email", "ईमेल", "ఈమెయిల్"),
};
const ASK_TEXT = {
  otp: L("an OTP", "OTP", "OTP"), pin: L("a PIN or password", "PIN या पासवर्ड", "PIN లేదా పాస్‌వర్డ్"),
  account: L("account or card details", "खाते या कार्ड की जानकारी", "ఖాతా లేదా కార్డ్ వివరాలు"), id: L("Aadhaar or PAN", "आधार या PAN", "ఆధార్ లేదా PAN"),
  money: L("money", "पैसे", "డబ్బు"), install: L("an app install", "ऐप इंस्टॉल", "యాప్ ఇన్‌స్టాల్"), click: L("a link click", "लिंक पर क्लिक", "లింక్ క్లిక్"),
};

const TEXT = {
  thanks: L("Thanks for telling me. Please do not share anything yet.", "बताने के लिए धन्यवाद। अभी कुछ भी साझा न करें।", "చెప్పినందుకు ధన్యవాదాలు. ఇప్పుడే ఏమీ పంచుకోవద్దు."),
  open: L("I want to help. Tell me in your own words: who contacted you, how (call, message, link), and what they asked for.", "मैं मदद करना चाहता हूँ। अपने शब्दों में बताइए: किसने संपर्क किया, कैसे (कॉल, संदेश, लिंक), और क्या माँगा।", "నేను సహాయం చేయాలనుకుంటున్నాను. మీ మాటల్లో చెప్పండి: ఎవరు సంప్రదించారు, ఎలా (కాల్, సందేశం, లింక్), ఏమి అడిగారు."),
  qAsk: L("What exactly did they ask you for?", "उन्होंने आपसे ठीक-ठीक क्या माँगा?", "వారు మిమ్మల్ని సరిగ్గా ఏమి అడిగారు?"),
  qDid: L("One quick question. Have you already shared anything, clicked a link, installed an app, or sent money?", "एक सवाल और। क्या आपने कुछ बता दिया है, लिंक खोला है, ऐप इंस्टॉल किया है या पैसे भेजे हैं?", "ఒక ప్రశ్న. మీరు ఇప్పటికే ఏమైనా చెప్పారా, లింక్ క్లిక్ చేశారా, యాప్ ఇన్‌స్టాల్ చేశారా లేదా డబ్బు పంపారా?"),
  understood: L("I understood:", "मैंने समझा:", "నాకు అర్థమైంది:"),
  urgent: L("This is urgent. Act now.", "यह जरूरी है। अभी कदम उठाएँ।", "ఇది అత్యవసరం. ఇప్పుడే చర్య తీసుకోండి."),
  high: L("This is very likely a scam.", "यह स्कैम होने की बहुत संभावना है।", "ఇది స్కామ్ అయ్యే అవకాశం చాలా ఎక్కువ."),
  caution: L("Be careful. This could be a scam.", "सावधान रहें। यह स्कैम हो सकता है।", "జాగ్రత్త. ఇది స్కామ్ కావచ్చు."),
  doNow: L("Do now", "अभी करें", "ఇప్పుడు చేయండి"), avoid: L("Do not", "न करें", "చేయవద్దు"), report: L("Report", "शिकायत", "ఫిర్యాదు"),
  reportLine: L("Report at cybercrime.gov.in or call 1930.", "cybercrime.gov.in पर शिकायत करें या 1930 पर कॉल करें।", "cybercrime.gov.inలో ఫిర్యాదు చేయండి లేదా 1930కు కాల్ చేయండి."),
  moreHelp: L("If anything changes, tell me. I am here.", "कुछ बदले तो मुझे बताइए। मैं यहीं हूँ।", "ఏదైనా మారితే నాకు చెప్పండి. నేను ఇక్కడే ఉన్నాను."),
};

const STEP = {
  hangup: L("End the call or stop replying now. Do not call back the number they gave you.", "अभी कॉल काट दें या जवाब देना बंद करें। उन्होंने जो नंबर दिया उस पर वापस कॉल न करें।", "ఇప్పుడే కాల్ కట్ చేయండి లేదా సమాధానం ఇవ్వడం ఆపండి. వారు ఇచ్చిన నంబర్‌కు తిరిగి కాల్ చేయవద్దు."),
  stopReply: L("Stop replying and do not follow their instructions.", "जवाब देना बंद करें और उनके निर्देश न मानें।", "సమాధానం ఇవ్వడం ఆపండి, వారి సూచనలు పాటించవద్దు."),
  verify: L("If you want to check, call your bank on the number printed on your card or on its official website.", "जाँचना हो तो अपने कार्ड पर छपे नंबर या बैंक की आधिकारिक वेबसाइट वाले नंबर पर कॉल करें।", "నిర్ధారించుకోవాలంటే మీ కార్డ్ మీద ఉన్న నంబర్‌కు లేదా బ్యాంక్ అధికారిక వెబ్‌సైట్‌లోని నంబర్‌కు కాల్ చేయండి."),
  block: L("Block the number and keep the call log or a screenshot.", "नंबर ब्लॉक करें और कॉल लॉग या स्क्रीनशॉट सँभालकर रखें।", "నంబర్‌ను బ్లాక్ చేసి కాల్ లాగ్ లేదా స్క్రీన్‌షాట్ ఉంచుకోండి."),
  family: L("Tell a family member or a friend you trust.", "परिवार के किसी सदस्य या भरोसेमंद दोस्त को बताएँ।", "కుటుంబ సభ్యులకు లేదా నమ్మకమైన స్నేహితులకు చెప్పండి."),
  bankBlock: L("Call your bank's helpline now and ask them to block your card, UPI and net banking.", "अभी अपने बैंक की हेल्पलाइन पर कॉल करके कार्ड, UPI और नेट बैंकिंग ब्लॉक करवाएँ।", "వెంటనే మీ బ్యాంక్ హెల్ప్‌లైన్‌కు కాల్ చేసి కార్డ్, UPI, నెట్ బ్యాంకింగ్ బ్లాక్ చేయించండి."),
  call1930: L("Call 1930 right away. The first hour matters most.", "तुरंत 1930 पर कॉल करें। पहला घंटा सबसे अहम है।", "వెంటనే 1930కు కాల్ చేయండి. మొదటి గంట చాలా ముఖ్యం."),
  passwords: L("Change your banking passwords and PINs from a safe device.", "किसी सुरक्षित डिवाइस से बैंकिंग पासवर्ड और PIN बदलें।", "సురక్షిత పరికరం నుంచి బ్యాంకింగ్ పాస్‌వర్డ్‌లు, PINలు మార్చండి."),
  uninstall: L("Uninstall the app they asked for, turn off the internet, and do not open banking apps.", "उन्होंने जो ऐप बताया उसे हटाएँ, इंटरनेट बंद करें और बैंकिंग ऐप न खोलें।", "వారు చెప్పిన యాప్‌ను తొలగించండి, ఇంటర్నెట్ ఆఫ్ చేయండి, బ్యాంకింగ్ యాప్‌లు తెరవవద్దు."),
  txn: L("Write down the transaction ID, time and amount for the complaint.", "शिकायत के लिए लेन-देन का ID, समय और राशि लिख लें।", "ఫిర్యాదు కోసం లావాదేవీ ID, సమయం, మొత్తం రాసుకోండి."),
  dontEnter: L("Do not enter any detail on the link. If you already did, call your bank to block the card.", "लिंक पर कोई जानकारी न भरें। भर दी हो तो बैंक को कॉल करके कार्ड ब्लॉक करवाएँ।", "లింక్‌లో ఏ వివరాలూ నమోదు చేయవద్దు. చేసి ఉంటే బ్యాంక్‌కు కాల్ చేసి కార్డ్ బ్లాక్ చేయించండి."),
};
const AVOID = {
  otp: L("Never share an OTP, PIN or CVV with anyone, even 'bank staff'.", "OTP, PIN या CVV किसी को न बताएँ, 'बैंक वाले' को भी नहीं।", "OTP, PIN లేదా CVV ఎవరికీ చెప్పవద్దు, 'బ్యాంక్ సిబ్బంది'కి కూడా కాదు."),
  account: L("Do not give your account, card or Aadhaar details to someone who contacted you first.", "जिसने आपको पहले संपर्क किया, उसे खाता, कार्ड या आधार की जानकारी न दें।", "మిమ్మల్ని ముందుగా సంప్రదించిన వారికి ఖాతా, కార్డ్ లేదా ఆధార్ వివరాలు ఇవ్వవద్దు."),
  money: L("Do not send money to a 'safe account', to 'verify', or to claim anything.", "'सुरक्षित खाते' में, 'वेरिफिकेशन' के लिए या कुछ पाने के लिए पैसे न भेजें।", "'సురక్షిత ఖాతా'కు, 'వెరిఫికేషన్' కోసం లేదా ఏదైనా పొందడానికి డబ్బు పంపవద్దు."),
  install: L("Do not install any app or click any link they send.", "उनके भेजे किसी ऐप को इंस्टॉल न करें और किसी लिंक पर क्लिक न करें।", "వారు పంపిన ఏ యాప్‌నూ ఇన్‌స్టాల్ చేయవద్దు, ఏ లింక్‌నూ క్లిక్ చేయవద్దు."),
  secret: L("Do not keep it secret. Scammers ask for secrecy.", "इसे गुप्त न रखें। ठग गुप्त रखने को कहते हैं।", "దీన్ని రహస్యంగా ఉంచవద్దు. మోసగాళ్లు రహస్యంగా ఉంచమంటారు."),
  police: L("Remember: police, CBI or customs do not arrest anyone by phone or video call.", "याद रखें: पुलिस, CBI या कस्टम फोन या वीडियो कॉल पर गिरफ्तारी नहीं करते।", "గుర్తుంచుకోండి: పోలీసులు, CBI లేదా కస్టమ్స్ ఫోన్ లేదా వీడియో కాల్‌లో అరెస్ట్ చేయవు."),
  rush: L("Do not rush. Real banks and offices never need an instant decision on a call.", "जल्दबाज़ी न करें। असली बैंक या दफ्तर कॉल पर तुरंत फैसला नहीं माँगते।", "తొందరపడవద్దు. నిజమైన బ్యాంక్ లేదా కార్యాలయం కాల్‌లో వెంటనే నిర్ణయం అడగవు."),
};

const OPTION_TEXT = {
  ask_otp: L("OTP, PIN or CVV", "OTP, PIN या CVV", "OTP, PIN లేదా CVV"), ask_account: L("Account or card number", "खाता या कार्ड नंबर", "ఖాతా లేదా కార్డ్ నంబర్"),
  ask_money: L("Send or transfer money", "पैसे भेजना या ट्रांसफर", "డబ్బు పంపడం లేదా బదిలీ"), ask_install: L("Install an app or click a link", "ऐप इंस्टॉल या लिंक क्लिक", "యాప్ ఇన్‌స్టాల్ లేదా లింక్ క్లిక్"),
  ask_id: L("Aadhaar or PAN", "आधार या PAN", "ఆధార్ లేదా PAN"), ask_none: L("Nothing yet", "अभी कुछ नहीं", "ఇంకా ఏమీ లేదు"),
  did_shared: L("I shared a code, PIN or details", "मैंने कोड, PIN या जानकारी बता दी", "నేను కోడ్, PIN లేదా వివరాలు చెప్పేశాను"),
  did_sent_money: L("I sent money", "मैंने पैसे भेज दिए", "నేను డబ్బు పంపాను"),
  did_clicked: L("I clicked a link or installed an app", "मैंने लिंक खोला या ऐप इंस्टॉल किया", "నేను లింక్ క్లిక్ చేశాను లేదా యాప్ ఇన్‌స్టాల్ చేశాను"),
  did_none: L("No, nothing yet", "नहीं, अभी कुछ नहीं", "లేదు, ఇంకా ఏమీ చేయలేదు"),
  esc_shared: L("I already shared something", "मैंने कुछ बता दिया है", "నేను ఇప్పటికే ఏదో చెప్పేశాను"),
  esc_sent: L("I already sent money", "मैंने पैसे भेज दिए हैं", "నేను ఇప్పటికే డబ్బు పంపాను"),
  guide: L("Open the full guide", "पूरी गाइड खोलें", "పూర్తి గైడ్ తెరవండి"),
  reset: L("Start over", "फिर से शुरू करें", "మళ్లీ మొదలుపెట్టండి"),
  starter_bank: L("A bank call asking for details", "बैंक का कॉल, जानकारी माँग रहे हैं", "బ్యాంక్ కాల్, వివరాలు అడుగుతున్నారు"),
  starter_police: L("Police or arrest threat", "पुलिस या गिरफ्तारी की धमकी", "పోలీసు లేదా అరెస్ట్ బెదిరింపు"),
  starter_link: L("A link or app to install", "लिंक या इंस्टॉल करने वाला ऐप", "లింక్ లేదా ఇన్‌స్టాల్ చేయమన్న యాప్"),
};
const STARTER_TEXT = {
  starter_bank: L("I got a call from my bank and they are asking for my account number.", "मुझे बैंक से कॉल आया है और वे मेरा खाता नंबर माँग रहे हैं।", "నాకు బ్యాంక్ నుంచి కాల్ వచ్చింది, వారు నా ఖాతా నంబర్ అడుగుతున్నారు."),
  starter_police: L("Someone says they are police and will arrest me on a video call.", "कोई खुद को पुलिस बता रहा है और वीडियो कॉल पर गिरफ्तारी की धमकी दे रहा है।", "ఎవరో తాము పోలీసులమని చెప్పి వీడియో కాల్‌లో అరెస్ట్ చేస్తామని బెదిరిస్తున్నారు."),
  starter_link: L("I got a message with a link and an app to install.", "मुझे एक लिंक और इंस्टॉल करने के लिए ऐप वाला संदेश मिला है।", "నాకు లింక్ మరియు ఇన్‌స్టాల్ చేయాల్సిన యాప్‌తో సందేశం వచ్చింది."),
};
const SECTION = (key, lang) => TEXT[key][lang];
const stop = (lang) => (lang === "hi" ? "।" : ".");
const pick = (entry, lang) => entry[lang] || entry.en;
const option = (id, lang) => ({ id, label: pick(OPTION_TEXT[id], lang) });

// How the person's reply to a question is read. Order matters: the first matching option wins.
const ASK_OPTIONS = [
  ["ask_otp", /otp|\bpin\b|cvv|password|ओटीपी|पिन|पासवर्ड|ఓటీపీ|పిన్|పాస్‌వర్డ్/i],
  ["ask_account", /account|card|khata|खाता|कार्ड|ఖాతా|కార్డ్|అకౌంట్/i],
  ["ask_money", /money|transfer|pay|fee|paise|dabbu|पैसे|भुगतान|ट्रांसफर|డబ్బు|చెల్లింపు/i],
  ["ask_install", /install|app|link|apk|ऐप|लिंक|యాప్|లింక్/i],
  ["ask_id", /aadhaar|aadhar|\bpan\b|आधार|ఆధార్|పాన్/i],
  ["ask_none", /nothing|nahi|nahin|kuch nahi|कुछ नहीं|नहीं|ఏమీ లేదు|ఏమి లేదు|లేదు|ledu/i],
];
const DID_OPTIONS = [
  ["did_sent_money", /money|sent|paid|transfer|payment|paise|dabbu|पैसे|भेज|డబ్బు|పంపా|చెల్లించ/i],
  ["did_clicked", /click|link|install|app|क्लिक|लिंक|ऐप|లింక్|యాప్/i],
  ["did_shared", /shared|told|gave|otp|pin|code|details|bata|de diya|बता|दे दिया|చెప్పా|ఇచ్చా|yes|haan|हाँ|हां|అవును|avunu/i],
  ["did_none", /\bno\b|nothing|not yet|nahi|nahin|नहीं|नही|లేదు|కాదు|ledu|kaadu|inka/i],
];
const AFFIRM_YES = /\b(yes|yeah|yep|haan|han)\b|हाँ|हां|అవును|avunu/i;

// ---------- the conversation ----------
export function createConversation() {
  return { facts: { actor: null, channels: [], asks: [], did: [], ongoing: false }, asked: { ask: false, did: false }, pending: null, vague: 0, done: false };
}

const union = (a, b) => [...new Set([...a, ...b])];
function mergeFacts(base, extra) {
  return { actor: extra.actor || base.actor, channels: union(base.channels, extra.channels), asks: union(base.asks, extra.asks), did: union(base.did, extra.did), ongoing: base.ongoing || extra.ongoing };
}
const hasContext = (facts) => Boolean(facts.actor || facts.channels.length || facts.asks.length || facts.did.length);

function readOption(pending, text) {
  const table = pending === "ask" ? ASK_OPTIONS : pending === "did" ? DID_OPTIONS : [];
  for (const [id, pattern] of table) {
    if (pattern.test(text)) {
      // "I did not send money" must not count as sending money.
      if (id !== "did_none" && id !== "ask_none" && !affirmed(text, pattern) && !AFFIRM_YES.test(text)) continue;
      return id;
    }
  }
  return null;
}

function applyOption(state, id) {
  const asks = { ask_otp: ["otp", "pin"], ask_account: ["account"], ask_money: ["money"], ask_install: ["install"], ask_id: ["id"] };
  const did = { did_shared: ["shared"], did_sent_money: ["sent_money"], did_clicked: ["clicked"], did_none: ["none"] };
  if (asks[id]) state.facts.asks = union(state.facts.asks, asks[id]);
  if (id === "ask_none") state.facts.asks = union(state.facts.asks, ["none"]);
  if (did[id]) state.facts.did = union(state.facts.did, did[id]);
}

function describe(facts, lang) {
  const parts = [];
  const actor = facts.actor ? pick(ACTOR_TEXT[facts.actor], lang) : null;
  const channel = facts.channels.length ? pick(CHANNEL_TEXT[facts.channels[0]], lang) : null;
  if (lang === "hi") parts.push([actor, channel].filter(Boolean).join(" "));
  else if (lang === "te") parts.push([actor && `${actor} నుంచి`, channel].filter(Boolean).join(" "));
  else parts.push(channel && actor ? `${channel} from ${actor}` : channel || actor || "");
  const asks = facts.asks.filter((key) => ASK_TEXT[key]).map((key) => pick(ASK_TEXT[key], lang));
  if (asks.length) parts.push(lang === "hi" ? `उन्होंने ${asks.join(", ")} माँगा` : lang === "te" ? `వారు ${asks.join(", ")} అడిగారు` : `they asked for ${asks.join(", ")}`);
  return parts.filter(Boolean).join("; ");
}

function guideFor(facts) {
  if (facts.did.includes("sent_money")) return "money_lost";
  if (facts.actor === "police") return "digital_arrest";
  if (facts.actor === "tech" || facts.asks.includes("install")) return "remote_access";
  if (facts.asks.includes("otp") || facts.asks.includes("pin")) return "otp_upi";
  const map = { kyc: "bank_kyc", bank: "bank_kyc", utility: "bank_kyc", telecom: "bank_kyc", lottery: "lottery_prize", job: "job_investment", loan: "loan_blackmail", family: "family_emergency", courier: "digital_arrest" };
  return map[facts.actor] || "otp_upi";
}

function level(facts) {
  const did = facts.did;
  const installed = did.includes("clicked") && (facts.asks.includes("install") || facts.actor === "tech");
  if (did.includes("sent_money") || did.includes("shared") || installed) return "urgent";
  const risky = ["otp", "pin", "money", "install", "click", "id", "account"].some((key) => facts.asks.includes(key)) || ["police", "lottery", "job", "loan", "tech"].includes(facts.actor) || did.includes("clicked");
  return risky ? "high" : "caution";
}

function buildResult(state, lang) {
  const facts = state.facts;
  const sev = level(facts);
  const live = facts.channels.includes("call") || facts.channels.includes("video");
  const did = facts.did;
  const installed = did.includes("clicked") && (facts.asks.includes("install") || facts.actor === "tech");
  const bankish = ["bank", "kyc", "utility", "telecom"].includes(facts.actor);
  let now;
  if (did.includes("sent_money")) now = ["call1930", "bankBlock", "txn", "block"];
  else if (did.includes("shared")) now = ["bankBlock", "call1930", "passwords", "block"];
  else if (installed) now = ["uninstall", "bankBlock", "passwords", "call1930"];
  else if (did.includes("clicked")) now = ["dontEnter", "bankBlock", "block", "family"];
  else now = [live ? "hangup" : "stopReply", ...(bankish ? ["verify"] : []), "block", "family"];
  const avoid = [];
  if (facts.asks.includes("otp") || facts.asks.includes("pin")) avoid.push("otp");
  if (facts.asks.includes("account") || facts.asks.includes("id") || bankish) avoid.push("account");
  if (facts.asks.includes("money") || ["lottery", "job", "police", "family"].includes(facts.actor)) avoid.push("money");
  if (facts.asks.includes("install") || facts.asks.includes("click") || facts.channels.includes("link")) avoid.push("install");
  if (facts.actor === "police") avoid.push("police");
  if (["police", "loan", "family"].includes(facts.actor)) avoid.push("secret");
  avoid.push("rush");
  const steps = now.slice(0, 4).map((key) => pick(STEP[key], lang));
  const donts = [...new Set(avoid)].slice(0, 4).map((key) => pick(AVOID[key], lang));
  const headline = SECTION(sev, lang);
  const understood = describe(facts, lang);
  const spoken = [headline, steps[0], steps[1], donts[0], SECTION("reportLine", lang)].filter(Boolean).join(" ");
  const options = [];
  if (!did.includes("shared") && !did.includes("sent_money")) { options.push(option("esc_shared", lang), option("esc_sent", lang)); }
  options.push(option("guide", lang), option("reset", lang));
  return {
    level: sev, headline, understood, guideId: guideFor(facts), spoken, options,
    text: [headline, understood && `${SECTION("understood", lang)} ${understood}${stop(lang)}`].filter(Boolean).join(" "),
    sections: [{ title: SECTION("doNow", lang), items: steps }, { title: SECTION("avoid", lang), items: donts }, { title: SECTION("report", lang), items: [SECTION("reportLine", lang)] }],
    footer: SECTION("moreHelp", lang),
  };
}

function respond(state, lang, firstTime) {
  const facts = state.facts;
  const understood = describe(facts, lang);
  const lead = firstTime ? `${SECTION("thanks", lang)} ` : "";
  const heard = understood ? `${SECTION("understood", lang)} ${understood}${stop(lang)} ` : "";
  if (!hasContext(facts)) {
    state.vague += 1;
    const starters = ["starter_bank", "starter_police", "starter_link"].map((id) => option(id, lang));
    const text = SECTION("open", lang);
    return { state, message: { text, spoken: text, options: starters } };
  }
  if (facts.asks.length === 0 && !state.asked.ask) {
    state.asked.ask = true; state.pending = "ask";
    const text = `${lead}${heard}${SECTION("qAsk", lang)}`;
    return { state, message: { text, spoken: `${lead}${SECTION("qAsk", lang)}`, options: ["ask_otp", "ask_account", "ask_money", "ask_install", "ask_id", "ask_none"].map((id) => option(id, lang)) } };
  }
  if (facts.did.length === 0 && !state.asked.did) {
    state.asked.did = true; state.pending = "did";
    const text = `${lead}${heard}${SECTION("qDid", lang)}`;
    return { state, message: { text, spoken: `${lead}${SECTION("qDid", lang)}`, options: ["did_shared", "did_sent_money", "did_clicked", "did_none"].map((id) => option(id, lang)) } };
  }
  state.pending = null; state.done = true;
  return { state, message: buildResult(state, lang) };
}

const clone = (state) => ({ ...state, facts: { ...state.facts, channels: [...state.facts.channels], asks: [...state.facts.asks], did: [...state.facts.did] }, asked: { ...state.asked } });

// The person typed or said something.
export function step(state, text, lang = "en") {
  const next = clone(state);
  const firstTime = !hasContext(next.facts) && next.vague === 0 && !next.asked.ask && !next.asked.did;
  if (next.pending) {
    const picked = readOption(next.pending, text);
    if (picked) applyOption(next, picked);
  }
  next.facts = mergeFacts(next.facts, extractFacts(text));
  if (next.done) { next.done = false; next.asked = { ask: true, did: true }; }
  return respond(next, lang, firstTime && hasContext(next.facts));
}

// The person tapped a button.
export function answer(state, optionId, lang = "en") {
  if (optionId === "reset") return { state: createConversation(), message: { text: SECTION("open", lang), spoken: SECTION("open", lang), options: ["starter_bank", "starter_police", "starter_link"].map((id) => option(id, lang)) } };
  if (STARTER_TEXT[optionId]) return step(state, pick(STARTER_TEXT[optionId], lang), lang);
  const next = clone(state);
  if (optionId === "esc_shared") next.facts.did = union(next.facts.did.filter((key) => key !== "none"), ["shared"]);
  else if (optionId === "esc_sent") next.facts.did = union(next.facts.did.filter((key) => key !== "none"), ["sent_money"]);
  else applyOption(next, optionId);
  next.asked = { ask: true, did: true };
  next.done = false;
  return respond(next, lang, false);
}

export const starterText = (id, lang) => pick(STARTER_TEXT[id], lang);

// Every string this module can speak, for pre-recording natural voices. Keep in sync: a test checks it.
export function spokenCatalog(lang) {
  const out = [];
  for (const key of ["thanks", "open", "qAsk", "qDid", "urgent", "high", "caution", "reportLine"]) out.push(TEXT[key][lang]);
  for (const entry of Object.values(STEP)) out.push(entry[lang]);
  for (const entry of Object.values(AVOID)) out.push(entry[lang]);
  return out;
}

// People describe what happened to THEM ("I got a call...") but paste or read a forwarded message as it is.
// A message gets the full message check; a story gets the question-and-answer conversation.
const STORY = /\b(i|i'm|i've|i'd|my|me|mine|we|our|mujhe|mujhko|maine|mera|meri|mere|hamare|naaku|naku|nenu|naa)\b|मुझे|मैंने|मैं|मेरा|मेरी|मेरे|हमें|నాకు|నేను|నా |నాకు/i;
export const looksLikeStory = (text) => STORY.test(String(text ?? ""));
