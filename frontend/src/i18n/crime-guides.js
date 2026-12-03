// "What to do now" guides for common cybercrimes in India.
// Hindi and Telugu wording still needs native-speaker review.
export const GUIDE_ORDER = [
  "money_lost", "digital_arrest", "otp_upi", "bank_kyc", "job_investment",
  "lottery_prize", "loan_blackmail", "account_hacked", "remote_access", "family_emergency",
];

export const GUIDES = {
  money_lost: {
    icon: "💸",
    en: { label: "Money was taken (UPI, card, bank)", steps: [
      "Call your bank or UPI app helpline now and ask them to block the card or account.",
      "Call 1930 immediately. The first hour matters most for stopping the transfer.",
      "Report at cybercrime.gov.in. Note the transaction ID, time and amount.",
      "Save screenshots, chats and phone numbers. Do not delete anything.",
    ] },
    hi: { label: "पैसे कट गए (UPI / कार्ड / बैंक)", steps: [
      "अभी अपने बैंक या UPI ऐप की हेल्पलाइन पर कॉल करके कार्ड या खाता ब्लॉक करवाएँ।",
      "तुरंत 1930 पर कॉल करें। पहला घंटा सबसे अहम है।",
      "cybercrime.gov.in पर शिकायत करें। लेन-देन का ID, समय और राशि लिख लें।",
      "स्क्रीनशॉट, चैट और नंबर सँभालकर रखें। कुछ भी डिलीट न करें।",
    ] },
    te: { label: "డబ్బు పోయింది (UPI / కార్డ్ / బ్యాంక్)", steps: [
      "వెంటనే మీ బ్యాంక్ లేదా UPI యాప్ హెల్ప్‌లైన్‌కు కాల్ చేసి కార్డ్ లేదా ఖాతాను బ్లాక్ చేయించండి.",
      "వెంటనే 1930కు కాల్ చేయండి. మొదటి గంట చాలా ముఖ్యం.",
      "cybercrime.gov.inలో ఫిర్యాదు చేయండి. లావాదేవీ ID, సమయం, మొత్తం రాసుకోండి.",
      "స్క్రీన్‌షాట్‌లు, చాట్‌లు, నంబర్లను భద్రపరచండి. ఏదీ తొలగించవద్దు.",
    ] },
  },
  digital_arrest: {
    icon: "👮",
    en: { label: "Fake police or 'digital arrest'", steps: [
      "Hang up. Real police, CBI or customs never arrest anyone over a phone or video call.",
      "Do not pay, do not transfer money to a 'safe account', and do not share Aadhaar, card or bank details.",
      "Tell a family member right away. Scammers tell you to keep it secret.",
      "Report the number to 1930 and cybercrime.gov.in.",
    ] },
    hi: { label: "फर्जी पुलिस / डिजिटल अरेस्ट", steps: [
      "कॉल काट दें। असली पुलिस, CBI या कस्टम फोन या वीडियो कॉल पर किसी को गिरफ्तार नहीं करते।",
      "कोई पैसा न भेजें, 'सुरक्षित खाते' में ट्रांसफर न करें, और आधार, कार्ड या बैंक की जानकारी न दें।",
      "तुरंत परिवार के किसी सदस्य को बताएँ। ठग इसे गुप्त रखने को कहते हैं।",
      "नंबर की शिकायत 1930 और cybercrime.gov.in पर करें।",
    ] },
    te: { label: "నకిలీ పోలీసు / డిజిటల్ అరెస్ట్", steps: [
      "కాల్ కట్ చేయండి. నిజమైన పోలీసులు, CBI లేదా కస్టమ్స్ ఫోన్ లేదా వీడియో కాల్‌లో ఎవరినీ అరెస్ట్ చేయరు.",
      "డబ్బు పంపవద్దు, 'సురక్షిత ఖాతా'కు బదిలీ చేయవద్దు, ఆధార్, కార్డ్ లేదా బ్యాంక్ వివరాలు ఇవ్వవద్దు.",
      "వెంటనే కుటుంబ సభ్యులకు చెప్పండి. మోసగాళ్లు రహస్యంగా ఉంచమని చెబుతారు.",
      "ఆ నంబర్‌ను 1930కు, cybercrime.gov.inలో ఫిర్యాదు చేయండి.",
    ] },
  },
  otp_upi: {
    icon: "🔑",
    en: { label: "Someone asked for my OTP or PIN", steps: [
      "Never share an OTP, PIN or CVV with anyone, including 'bank staff'.",
      "Remember: you never enter your UPI PIN to receive money.",
      "If you already shared a code, call your bank to block the card or account now, then call 1930.",
      "Change your banking passwords from a safe device.",
    ] },
    hi: { label: "OTP / PIN माँगा गया", steps: [
      "OTP, PIN या CVV किसी को न बताएँ, 'बैंक वाले' को भी नहीं।",
      "याद रखें: पैसे पाने के लिए UPI PIN कभी नहीं डालना पड़ता।",
      "अगर कोड बता दिया है, तो तुरंत बैंक को कॉल करके कार्ड या खाता ब्लॉक करवाएँ, फिर 1930 पर कॉल करें।",
      "किसी सुरक्षित डिवाइस से बैंकिंग पासवर्ड बदलें।",
    ] },
    te: { label: "OTP / PIN అడిగారు", steps: [
      "OTP, PIN లేదా CVVను ఎవరికీ చెప్పవద్దు, 'బ్యాంక్ సిబ్బంది'కి కూడా కాదు.",
      "గుర్తుంచుకోండి: డబ్బు అందుకోవడానికి UPI PIN ఎప్పుడూ నమోదు చేయనవసరం లేదు.",
      "కోడ్ చెప్పేసి ఉంటే, వెంటనే బ్యాంక్‌కు కాల్ చేసి కార్డ్ లేదా ఖాతాను బ్లాక్ చేయించి, 1930కు కాల్ చేయండి.",
      "సురక్షిత పరికరం నుంచి బ్యాంకింగ్ పాస్‌వర్డ్‌లు మార్చండి.",
    ] },
  },
  bank_kyc: {
    icon: "🏦",
    en: { label: "Fake KYC, bank or bill message", steps: [
      "Do not click links in the message or call numbers it gives.",
      "Open your bank's official app, or visit the branch, to check whether a KYC update is really needed.",
      "If you entered details on a link, call your bank to block the card and change your passwords.",
      "Report to 1930 or cybercrime.gov.in.",
    ] },
    hi: { label: "फर्जी KYC, बैंक या बिल संदेश", steps: [
      "संदेश के लिंक पर क्लिक न करें और उसमें दिए नंबर पर कॉल न करें।",
      "अपने बैंक का आधिकारिक ऐप खोलें या शाखा जाएँ और जाँचें कि KYC या अपडेट सच में चाहिए या नहीं।",
      "अगर लिंक पर जानकारी भर दी है, तो बैंक को कॉल करके कार्ड ब्लॉक करवाएँ और पासवर्ड बदलें।",
      "1930 या cybercrime.gov.in पर शिकायत करें।",
    ] },
    te: { label: "నకిలీ KYC, బ్యాంక్ లేదా బిల్ సందేశం", steps: [
      "సందేశంలోని లింక్‌ను క్లిక్ చేయవద్దు, అందులోని నంబర్‌కు కాల్ చేయవద్దు.",
      "మీ బ్యాంక్ అధికారిక యాప్ తెరవండి లేదా బ్రాంచ్‌కు వెళ్లి KYC లేదా అప్‌డేట్ నిజంగా అవసరమో చూడండి.",
      "లింక్‌లో వివరాలు నింపి ఉంటే, బ్యాంక్‌కు కాల్ చేసి కార్డ్ బ్లాక్ చేయించి, పాస్‌వర్డ్‌లు మార్చండి.",
      "1930కు లేదా cybercrime.gov.inలో ఫిర్యాదు చేయండి.",
    ] },
  },
  job_investment: {
    icon: "💼",
    en: { label: "Fake job or investment offer", steps: [
      "Stop sending money. Real jobs do not ask you to pay to start or to unlock earnings.",
      "Be careful with promises of big daily income or tasks like liking videos. Small first payouts are bait.",
      "Save the chats, payment receipts and account details.",
      "Report to 1930 and cybercrime.gov.in.",
    ] },
    hi: { label: "फर्जी नौकरी / निवेश", steps: [
      "पैसे भेजना बंद करें। असली नौकरी शुरू करने या कमाई निकालने के लिए पैसे नहीं माँगती।",
      "रोज़ की भारी कमाई या वीडियो लाइक करने जैसे टास्क के वादों से सावधान रहें। शुरू के छोटे भुगतान जाल होते हैं।",
      "चैट, भुगतान की रसीदें और खाते की जानकारी सँभालकर रखें।",
      "1930 और cybercrime.gov.in पर शिकायत करें।",
    ] },
    te: { label: "నకిలీ ఉద్యోగం / పెట్టుబడి", steps: [
      "డబ్బు పంపడం ఆపండి. నిజమైన ఉద్యోగం మొదలుపెట్టడానికి లేదా సంపాదన తీసుకోవడానికి డబ్బు అడగదు.",
      "రోజుకు భారీ సంపాదన లేదా వీడియోలకు లైక్ కొట్టడం వంటి పనుల హామీలతో జాగ్రత్త. మొదటి చిన్న చెల్లింపులు ఎర మాత్రమే.",
      "చాట్‌లు, చెల్లింపు రసీదులు, ఖాతా వివరాలు భద్రపరచండి.",
      "1930కు, cybercrime.gov.inలో ఫిర్యాదు చేయండి.",
    ] },
  },
  lottery_prize: {
    icon: "🎁",
    en: { label: "Lottery or prize message", steps: [
      "You cannot win a lottery you did not enter. Do not reply.",
      "Never pay a 'tax', fee or courier charge to claim a prize.",
      "Block the number and keep a screenshot.",
      "If you already paid, call 1930.",
    ] },
    hi: { label: "लॉटरी / इनाम का संदेश", steps: [
      "जिस लॉटरी में आपने हिस्सा नहीं लिया, उसे आप जीत नहीं सकते। जवाब न दें।",
      "इनाम पाने के लिए कभी टैक्स, फीस या कूरियर चार्ज न दें।",
      "नंबर ब्लॉक करें और स्क्रीनशॉट रख लें।",
      "अगर पैसे दे दिए हैं, तो 1930 पर कॉल करें।",
    ] },
    te: { label: "లాటరీ / బహుమతి సందేశం", steps: [
      "మీరు పాల్గొనని లాటరీ మీకు రాదు. సమాధానం ఇవ్వవద్దు.",
      "బహుమతి కోసం ఎప్పుడూ పన్ను, రుసుము లేదా కొరియర్ ఛార్జీ చెల్లించవద్దు.",
      "నంబర్‌ను బ్లాక్ చేసి స్క్రీన్‌షాట్ ఉంచుకోండి.",
      "ఇప్పటికే డబ్బు చెల్లించి ఉంటే 1930కు కాల్ చేయండి.",
    ] },
  },
  loan_blackmail: {
    icon: "📵",
    en: { label: "Loan app threats or blackmail", steps: [
      "Do not pay more or send more photos or contacts. Threats are a pressure tactic.",
      "Keep all messages, numbers and screenshots as evidence.",
      "Tell a trusted person or family member. Remove the app only after saving the evidence.",
      "Report to 1930 and cybercrime.gov.in, or to your local police.",
    ] },
    hi: { label: "लोन ऐप की धमकी / ब्लैकमेल", steps: [
      "और पैसे न दें और न ही और फोटो या कॉन्टैक्ट दें। धमकी सिर्फ दबाव बनाने का तरीका है।",
      "सारे संदेश, नंबर और स्क्रीनशॉट सबूत के तौर पर रखें।",
      "किसी भरोसेमंद व्यक्ति या परिवार को बताएँ। ऐप तभी हटाएँ जब सबूत सहेज लिए हों।",
      "1930 और cybercrime.gov.in पर या स्थानीय पुलिस को शिकायत करें।",
    ] },
    te: { label: "లోన్ యాప్ బెదిరింపు / బ్లాక్‌మెయిల్", steps: [
      "ఇంకా డబ్బు ఇవ్వవద్దు, ఇంకా ఫోటోలు లేదా కాంటాక్ట్‌లు ఇవ్వవద్దు. బెదిరింపు ఒత్తిడి తెచ్చే పద్ధతి మాత్రమే.",
      "అన్ని సందేశాలు, నంబర్లు, స్క్రీన్‌షాట్‌లను సాక్ష్యంగా ఉంచండి.",
      "నమ్మకమైన వ్యక్తికి లేదా కుటుంబానికి చెప్పండి. సాక్ష్యం భద్రపరిచిన తర్వాతే యాప్‌ను తొలగించండి.",
      "1930కు, cybercrime.gov.inలో లేదా స్థానిక పోలీసులకు ఫిర్యాదు చేయండి.",
    ] },
  },
  account_hacked: {
    icon: "🔓",
    en: { label: "Account hacked or fake profile", steps: [
      "Change the password from a safe device and sign out of all devices.",
      "Turn on two-step verification.",
      "Tell your contacts not to trust money requests from your account.",
      "Report to the platform, and to cybercrime.gov.in if money was lost.",
    ] },
    hi: { label: "अकाउंट हैक / नकली प्रोफ़ाइल", steps: [
      "किसी सुरक्षित डिवाइस से पासवर्ड बदलें और सभी डिवाइस से साइन आउट करें।",
      "टू-स्टेप वेरिफिकेशन चालू करें।",
      "अपने संपर्कों को बताएँ कि आपके अकाउंट से पैसे माँगने वाले संदेशों पर भरोसा न करें।",
      "प्लेटफ़ॉर्म को रिपोर्ट करें, और पैसे गए हों तो cybercrime.gov.in पर भी।",
    ] },
    te: { label: "ఖాతా హ్యాక్ / నకిలీ ప్రొఫైల్", steps: [
      "సురక్షిత పరికరం నుంచి పాస్‌వర్డ్ మార్చి, అన్ని పరికరాల నుంచి సైన్ అవుట్ చేయండి.",
      "టూ-స్టెప్ వెరిఫికేషన్ ఆన్ చేయండి.",
      "మీ ఖాతా నుంచి డబ్బు అడిగే సందేశాలను నమ్మవద్దని మీ కాంటాక్ట్‌లకు చెప్పండి.",
      "ప్లాట్‌ఫామ్‌కు రిపోర్ట్ చేయండి; డబ్బు పోయి ఉంటే cybercrime.gov.inలో కూడా.",
    ] },
  },
  remote_access: {
    icon: "🖥️",
    en: { label: "Remote-access app (AnyDesk and similar)", steps: [
      "Close and uninstall AnyDesk, TeamViewer, QuickSupport or similar apps right now.",
      "Do not open banking apps until the remote app is removed.",
      "Call your bank to secure your accounts, and change passwords from another device.",
      "Report to 1930.",
    ] },
    hi: { label: "रिमोट ऐप (AnyDesk आदि)", steps: [
      "AnyDesk, TeamViewer या QuickSupport जैसे ऐप को अभी बंद करके हटा दें।",
      "जब तक ऐप हटा न जाए, बैंकिंग ऐप न खोलें।",
      "बैंक को कॉल करके खाते सुरक्षित करवाएँ, और किसी दूसरे डिवाइस से पासवर्ड बदलें।",
      "1930 पर शिकायत करें।",
    ] },
    te: { label: "రిమోట్ యాప్ (AnyDesk మొదలైనవి)", steps: [
      "AnyDesk, TeamViewer లేదా QuickSupport వంటి యాప్‌ను ఇప్పుడే మూసివేసి తొలగించండి.",
      "ఆ యాప్ తొలగించే వరకు బ్యాంకింగ్ యాప్‌లు తెరవవద్దు.",
      "బ్యాంక్‌కు కాల్ చేసి ఖాతాలను సురక్షితం చేయించండి; మరో పరికరం నుంచి పాస్‌వర్డ్‌లు మార్చండి.",
      "1930కు ఫిర్యాదు చేయండి.",
    ] },
  },
  family_emergency: {
    icon: "📞",
    en: { label: "'Family emergency' call or new number", steps: [
      "Do not send money yet. Hang up and call the person on their saved number.",
      "Ask a question only the real person would know.",
      "Tell another family member.",
      "If you already sent money, call your bank and 1930 right away.",
    ] },
    hi: { label: "परिवार की इमरजेंसी वाला कॉल / नया नंबर", steps: [
      "अभी पैसे न भेजें। कॉल काटकर उस व्यक्ति को उसके सेव नंबर पर कॉल करें।",
      "ऐसा सवाल पूछें जिसका जवाब सिर्फ असली व्यक्ति को पता हो।",
      "परिवार के किसी और सदस्य को बताएँ।",
      "अगर पैसे भेज दिए हैं, तो तुरंत बैंक और 1930 को कॉल करें।",
    ] },
    te: { label: "కుటుంబ అత్యవసర కాల్ / కొత్త నంబర్", steps: [
      "ఇప్పుడే డబ్బు పంపవద్దు. కాల్ కట్ చేసి ఆ వ్యక్తికి వారి సేవ్ చేసిన నంబర్‌కు కాల్ చేయండి.",
      "అసలైన వ్యక్తికి మాత్రమే తెలిసే ప్రశ్న అడగండి.",
      "కుటుంబంలోని మరొకరికి చెప్పండి.",
      "డబ్బు పంపి ఉంటే వెంటనే బ్యాంక్‌కు, 1930కు కాల్ చేయండి.",
    ] },
  },
};

export function getGuide(id, language = "en") {
  const entry = GUIDES[id];
  if (!entry) return null;
  const copy = entry[language] || entry.en;
  return { id, icon: entry.icon, label: copy.label, steps: copy.steps };
}

// What "Read aloud" speaks for a guide. One place, so the pre-recorded voices cover exactly these sentences.
export function guideSpoken(id, language = "en") {
  const guide = getGuide(id, language);
  return guide ? `${guide.label}. ${guide.steps.join(" ")}` : "";
}
