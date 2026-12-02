// Guesses which language a person is speaking or typing, including Telugu and Hindi written in
// English letters ("bank nundi call vachindi"). Returns null when unsure, so the chosen language stays.
const ROMAN_TE = /\b(nenu|naaku|naku|nuvvu|meeru|vachindi|vacchindi|vachaadu|adigaru|adigaaru|adugutunnaru|adugutunnadu|cheppanu|cheppesanu|cheppesaanu|icchanu|icchesanu|ivvaledu|cheppaledu|ledu|kaadu|avunu|enti|nundi|nunchi|pampanu|pampesanu|dabbu|poyindi|chesanu|chesaanu|undi|unnaru|ayyindi|cheyyandi|emi|ela)\b/gi;
const ROMAN_HI = /\b(mujhe|mujhko|maine|mera|meri|mere|aaya|aayi|aaye|raha|rahe|rahi|bataya|bata|diya|liya|kya|kaise|kyun|paise|haan|nahi|nahin|aap|hum|bhejo|bhej|maang|mangna|pooch|dhamki|khata|hain|tha|thi)\b/gi;

const count = (text, pattern) => (text.match(pattern) || []).length;

export function detectLanguage(text) {
  const value = String(text ?? "");
  const telugu = count(value, /[\u0C00-\u0C7F]/g);
  const hindi = count(value, /[\u0900-\u097F]/g);
  if (telugu >= 3 && telugu >= hindi) return "te";
  if (hindi >= 3) return "hi";
  const romanTe = count(value, ROMAN_TE);
  const romanHi = count(value, ROMAN_HI);
  if (romanTe >= 2 && romanTe > romanHi) return "te";
  if (romanHi >= 2 && romanHi > romanTe) return "hi";
  return null;
}
