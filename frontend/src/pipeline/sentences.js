// One shared way to cut text into sentences, used by the player, the recorder and the tests.
export const normalizeSentence = (text) => String(text).replace(/\s+/g, " ").trim();
export const splitSentences = (text) =>
  normalizeSentence(text).split(/(?<=[.!?।])\s+/).map((part) => part.trim()).filter(Boolean);
