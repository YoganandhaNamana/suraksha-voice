// Guesses WHICH kind of scam a spoken or written text resembles, using weighted cue words.
// It runs on the device, needs no network, and only ever gives a hint with the cues it heard.
// It is not proof. A low score means "nothing alarming yet", not "safe".
const RULES = {
  digital_arrest: [
    [/digital arrest|डिजिटल अरेस्ट|డిజిటల్ అరెస్ట్/i, 5],
    [/\b(cbi|enforcement directorate|narcotics|ncb|customs|cyber ?crime (branch|police)|trai|police|inspector|crime branch)\b|पुलिस|పోలీస్/i, 1],
    [/\barrest(ed)?\b|warrant|गिरफ्त|अरेस्ट|అరెస్ట్/i, 2],
    [/stay on (the )?(video )?call|do ?n'?o?t (cut|disconnect|hang up)|video call|वीडियो कॉल|వీడియో కాల్/i, 2],
    [/do not tell (anyone|anybody)|don'?t tell (anyone|anybody)|keep (this|it) (a )?(secret|confidential)|किसी को (मत|न) बता|ఎవరికీ చెప్ప/i, 2],
    [/safe account|verification of (funds|money)|rbi account|सुरक्षित खाते|సురక్షిత ఖాతా/i, 3],
    [/parcel|courier|fedex|dhl|passport|पार्सल|कूरियर|పార్సెల్|కొరియర్/i, 1],
    [/drugs?|money laundering|मनी लॉन्ड्रिंग|మనీ లాండరింగ్/i, 2],
  ],
  otp_upi: [
    [/\botp\b|one[- ]time password|ओटीपी|ఓటీపీ/i, 2],
    [/upi pin|\bcvv\b|\bpin\b|पिन|పిన్/i, 2],
    [/(share|tell|give|send|read out|bata(o|iye)?|बताओ|बताइए|చెప్పండి|ఇవ్వండి).{0,25}(otp|pin|cvv|code|ओटीपी|పిన్|ఓటీపీ)/i, 3],
    [/collect request|scan (the |this )?qr|qr code|refund|cashback|रिफंड|రిఫండ్/i, 2],
    [/\bcode\b.{0,20}(sent|received|came)|आपके फोन पर आया/i, 1],
  ],
  bank_kyc: [
    [/\bkyc\b|केवाईसी|కేవైసీ/i, 3],
    [/account (will be |has been |is )?(blocked|suspended|frozen|closed|deactivated)|card (will be |has been |is )?blocked|खाता (बंद|ब्लॉक)|ఖాతా (బ్లాక్|క్లోజ్)/i, 3],
    [/update.{0,20}(pan|aadhaar|aadhar|kyc|details)|pan card|aadhaar|aadhar|आधार|ఆధార్/i, 2],
    [/(bank|sbi|hdfc|icici|axis|pnb) (manager|officer|customer care|executive|official)|customer care|बैंक (मैनेजर|अधिकारी)|బ్యాంక్ (మేనేజర్|అధికారి)/i, 2],
    [/(electricity|power|bijli|बिजली|విద్యుత్|కరెంట్).{0,40}(cut|disconnect|tonight|कट|కట్)/i, 3],
  ],
  job_investment: [
    [/part[- ]time|work from home|earn .{0,15}(per|a) day|daily (income|earning)|घर बैठे/i, 2],
    [/\btask\b|like (and )?subscribe|youtube (videos|likes)|telegram|whatsapp group|टास्क|టాస్క్/i, 2],
    [/invest(ment)?|trading|crypto|bitcoin|guaranteed returns?|double (your )?money|profit|मुनाफा|निवेश|పెట్టుబడి|లాభం/i, 2],
    [/registration fee|joining fee|recharge|deposit|withdraw/i, 2],
  ],
  lottery_prize: [
    [/lottery|lucky draw|you (have )?won|\bprize\b|jackpot|kbc|लॉटरी|इनाम|जीते|లాటరీ|బహుమతి/i, 3],
    [/processing fee|claim|customs fee|\bgift\b/i, 2],
  ],
  loan_blackmail: [
    [/loan app|instant loan|\bloan\b|लोन|రుణం|లోన్/i, 1],
    [/morph(ed)?|\bnude\b|leak|viral|send (it )?to (your )?(family|contacts|friends)|वायरल|లీక్/i, 3],
    [/blackmail|threat|otherwise (we|i) will|pay (now )?or|धमकी|బెదిరింపు/i, 2],
  ],
  remote_access: [
    [/anydesk|teamviewer|quick ?support|ultraviewer|screen ?share|share (your )?screen|remote (access|control)|एनीडेस्क|ఎనీడెస్క్/i, 4],
    [/(install|download) (this |the )?(app|apk)|\bapk\b|ऐप (इंस्टॉल|डाउनलोड)|యాప్ (ఇన్‌స్టాల్|డౌన్‌లోడ్)/i, 2],
  ],
  family_emergency: [
    [/(lost|changed) (my )?(phone|number)|new number|नया नंबर|కొత్త నంబర్/i, 3],
    [/accident|hospital|emergency|एक्सीडेंट|आपातकाल|ఆసుపత్రి|ప్రమాదం/i, 2],
    [/(send|transfer) (me )?(money|rs|₹|\d)|पैसे भेज|డబ్బు పంపు/i, 2],
  ],
};

// A raised voice or the word "urgent" adds a little to whichever type is leading.
const URGENCY = /\b(urgent(ly)?|immediately|right now|within \d+ (min|hour)|last chance)\b|तुरंत|अभी|వెంటనే/i;

export function detectScamType(text) {
  const value = String(text ?? "");
  if (value.trim().length < 12) return null;
  let best = null;
  for (const [id, rules] of Object.entries(RULES)) {
    let score = 0;
    const cues = [];
    for (const [pattern, weight] of rules) {
      const match = value.match(pattern);
      if (match) {
        score += weight;
        const cue = match[0].trim().toLowerCase();
        if (cue && !cues.includes(cue)) cues.push(cue);
      }
    }
    if (score > 0 && URGENCY.test(value)) score += 1;
    if (!best || score > best.score) best = { id, score, cues };
  }
  if (!best || best.score < 3) return null;
  return { ...best, strength: best.score >= 5 ? "likely" : "possible", cues: best.cues.slice(0, 4) };
}
