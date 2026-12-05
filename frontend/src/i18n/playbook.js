// "How scammers trick people": one short story per scam type, with the red flag and the first thing to do.
// Hindi and Telugu wording needs native-speaker review.
import { getGuide } from "./crime-guides.js";

const L = (en, hi, te) => ({ en, hi, te });
export const PLAYBOOK_ORDER = ["digital_arrest", "otp_upi", "bank_kyc", "job_investment", "lottery_prize", "loan_blackmail", "remote_access", "family_emergency"];

const STORY = {
  digital_arrest: {
    how: L("A caller says they are police, CBI or customs. They claim a parcel or your Aadhaar is linked to a crime and keep you on a video call.",
      "कोई खुद को पुलिस, CBI या कस्टम का अधिकारी बताता है। वह कहता है कि आपके नाम का पार्सल या आधार किसी अपराध से जुड़ा है, और आपको वीडियो कॉल पर रोके रखता है।",
      "ఒక వ్యక్తి తాను పోలీసు, CBI లేదా కస్టమ్స్ అధికారినని చెబుతాడు. మీ పేరు మీద పార్సెల్ లేదా ఆధార్ నేరంతో ముడిపడి ఉందని చెప్పి, వీడియో కాల్‌లో మిమ్మల్ని ఆపేస్తాడు."),
    flag: L("They say you are 'under digital arrest', tell you to stay silent, and ask you to move money to a 'safe account'.",
      "वे कहते हैं कि आप 'डिजिटल अरेस्ट' में हैं, किसी को बताने से मना करते हैं और पैसे 'सुरक्षित खाते' में डालने को कहते हैं।",
      "మీరు 'డిజిటల్ అరెస్ట్'లో ఉన్నారని చెబుతారు, ఎవరికీ చెప్పవద్దంటారు, డబ్బును 'సురక్షిత ఖాతా'కు మార్చమంటారు."),
  },
  otp_upi: {
    how: L("A call or message pretends to be your bank, a delivery agent or a buyer. They ask for a code or PIN to 'fix' or 'refund' something.",
      "कोई कॉल या संदेश खुद को आपका बैंक, डिलीवरी एजेंट या खरीदार बताता है। वह कुछ 'ठीक करने' या 'रिफंड' के नाम पर कोड या PIN माँगता है।",
      "ఒక కాల్ లేదా సందేశం తాను మీ బ్యాంక్, డెలివరీ ఏజెంట్ లేదా కొనుగోలుదారునని చెబుతుంది. ఏదో 'సరిచేయడానికి' లేదా 'రిఫండ్' కోసం కోడ్ లేదా PIN అడుగుతుంది."),
    flag: L("Anyone asking for an OTP, PIN or CVV, or telling you to enter your UPI PIN to receive money.",
      "जो भी OTP, PIN या CVV माँगे, या पैसे पाने के लिए UPI PIN डालने को कहे।",
      "OTP, PIN లేదా CVV అడిగే ఎవరైనా, లేదా డబ్బు అందుకోవడానికి UPI PIN నమోదు చేయమనే వారు."),
  },
  bank_kyc: {
    how: L("A message says your account will be blocked unless you update KYC, PAN or Aadhaar now. It has a link or a number to call.",
      "संदेश कहता है कि KYC, PAN या आधार अभी अपडेट नहीं किया तो खाता बंद हो जाएगा। उसमें लिंक या कॉल करने का नंबर होता है।",
      "KYC, PAN లేదా ఆధార్ ఇప్పుడే అప్‌డేట్ చేయకపోతే ఖాతా బ్లాక్ అవుతుందని సందేశం చెబుతుంది. అందులో లింక్ లేదా కాల్ చేయాల్సిన నంబర్ ఉంటుంది."),
    flag: L("Urgent threats, a link in the message, and a request to log in or share card details.",
      "जल्दी करने की धमकी, संदेश में लिंक, और लॉगिन या कार्ड की जानकारी माँगना।",
      "తొందరపెట్టే బెదిరింపులు, సందేశంలో లింక్, లాగిన్ లేదా కార్డ్ వివరాలు అడగడం."),
  },
  job_investment: {
    how: L("You are offered easy money for liking videos or doing small online tasks. First small payments arrive, then you are asked to deposit more.",
      "वीडियो लाइक करने या छोटे ऑनलाइन टास्क करने पर आसान कमाई का ऑफर मिलता है। शुरू में छोटे भुगतान आते हैं, फिर और पैसे जमा करने को कहा जाता है।",
      "వీడియోలకు లైక్ కొట్టడం లేదా చిన్న ఆన్‌లైన్ పనులు చేస్తే సులభ సంపాదన అని ఆఫర్ ఇస్తారు. మొదట చిన్న చెల్లింపులు వస్తాయి, తర్వాత ఇంకా డబ్బు జమ చేయమంటారు."),
    flag: L("Any job or scheme that asks you to pay first, or promises high daily returns.",
      "कोई भी नौकरी या स्कीम जो पहले पैसे माँगे, या रोज़ की भारी कमाई का वादा करे।",
      "ముందుగా డబ్బు అడిగే లేదా రోజుకు భారీ సంపాదన హామీ ఇచ్చే ఏ ఉద్యోగం లేదా పథకమైనా."),
  },
  lottery_prize: {
    how: L("You are told you won a lottery or prize you never entered. To claim it you must pay a fee or tax.",
      "आपको बताया जाता है कि आपने ऐसी लॉटरी या इनाम जीता है जिसमें आपने हिस्सा ही नहीं लिया। इनाम पाने के लिए फीस या टैक्स देने को कहा जाता है।",
      "మీరు పాల్గొనని లాటరీ లేదా బహుమతి గెలిచారని చెబుతారు. అది పొందడానికి రుసుము లేదా పన్ను చెల్లించమంటారు."),
    flag: L("A prize that needs money from you before you receive it.",
      "ऐसा इनाम जिसे पाने से पहले आपसे पैसे माँगे जाएँ।",
      "అందుకునే ముందే మీ నుంచి డబ్బు అడిగే బహుమతి."),
  },
  loan_blackmail: {
    how: L("A small loan app takes access to your photos and contacts. Later they threaten to send morphed pictures to your family unless you pay.",
      "छोटा लोन ऐप आपके फोटो और कॉन्टैक्ट का एक्सेस ले लेता है। बाद में पैसे न देने पर आपके परिवार को बदली हुई तस्वीरें भेजने की धमकी देता है।",
      "చిన్న లోన్ యాప్ మీ ఫోటోలు, కాంటాక్ట్‌ల యాక్సెస్ తీసుకుంటుంది. తర్వాత డబ్బు కట్టకపోతే మీ కుటుంబానికి మార్చిన చిత్రాలు పంపిస్తామని బెదిరిస్తుంది."),
    flag: L("Threats and abuse about shared photos or contacts, and demands for more money than you borrowed.",
      "फोटो या कॉन्टैक्ट को लेकर धमकी और गाली-गलौज, और उधार से ज्यादा पैसे की माँग।",
      "ఫోటోలు లేదా కాంటాక్ట్‌ల గురించి బెదిరింపులు, తిట్లు, తీసుకున్న దానికంటే ఎక్కువ డబ్బు డిమాండ్."),
  },
  remote_access: {
    how: L("A fake support agent asks you to install AnyDesk, TeamViewer or a similar app to 'fix' a problem. Then they control your phone.",
      "नकली सपोर्ट एजेंट 'समस्या ठीक करने' के नाम पर AnyDesk, TeamViewer जैसा ऐप इंस्टॉल करवाता है। फिर वह आपका फोन अपने कंट्रोल में ले लेता है।",
      "నకిలీ సపోర్ట్ ఏజెంట్ 'సమస్య సరిచేస్తామని' చెప్పి AnyDesk, TeamViewer వంటి యాప్ ఇన్‌స్టాల్ చేయిస్తాడు. తర్వాత మీ ఫోన్‌ను తన నియంత్రణలోకి తీసుకుంటాడు."),
    flag: L("Any request to install an app or share your screen so someone can 'help'.",
      "ऐप इंस्टॉल करने या स्क्रीन शेयर करने का कोई भी अनुरोध ताकि कोई 'मदद' कर सके।",
      "ఎవరైనా 'సహాయం' చేయడానికి యాప్ ఇన్‌స్టాల్ చేయమని లేదా స్క్రీన్ షేర్ చేయమని అడగడం."),
  },
  family_emergency: {
    how: L("A message from a new number says it is your child or relative who lost a phone and is in trouble. They ask for money fast.",
      "नए नंबर से संदेश आता है कि आपका बच्चा या रिश्तेदार है, फोन खो गया है और वह मुसीबत में है। वह जल्दी पैसे माँगता है।",
      "కొత్త నంబర్ నుంచి మీ పిల్లలు లేదా బంధువునని, ఫోన్ పోయిందని, ఇబ్బందిలో ఉన్నానని సందేశం వస్తుంది. త్వరగా డబ్బు అడుగుతారు."),
    flag: L("A new number, a story about an accident or hospital, and pressure to send money before you can call.",
      "नया नंबर, एक्सीडेंट या अस्पताल की कहानी, और कॉल करने से पहले ही पैसे भेजने का दबाव।",
      "కొత్త నంబర్, ప్రమాదం లేదా ఆసుపత్రి కథ, మీరు కాల్ చేసేలోపే డబ్బు పంపమనే ఒత్తిడి."),
  },
};

const pick = (entry, lang) => entry[lang] || entry.en;

export function getPlaybook(id, lang = "en") {
  const guide = getGuide(id, lang);
  return { id, icon: guide.icon, label: guide.label, how: pick(STORY[id].how, lang), flag: pick(STORY[id].flag, lang), todo: guide.steps[0] };
}

// What "Hear this" speaks for one card. One place, so the recorded voices cover exactly these sentences.
export function playbookSpoken(id, lang = "en") {
  const card = getPlaybook(id, lang);
  const label = /[.!?।]$/.test(card.label) ? card.label : card.label + ".";
  return [label, card.how, card.flag, card.todo].join(" ");
}
