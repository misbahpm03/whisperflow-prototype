// CAP-10 and CAP-11: is this English? And across a translation, did the names, times and numbers survive?
// Plain module.

const BANGLA = /[ঀ-৿]/g;
const DEVANAGARI = /[ऀ-ॿ]/g;
const LATIN = /[A-Za-z]/g;
// common words of Bangla and Hindi written in Latin script
const ROMANIZED = new Set(
  (
    "ami tumi apni ache achhe hobe kore koro korbo korte kal aaj ta te e ke er na ki keno kothay ekhon pore rakho dao jao bolo shob kintu " +
    "hai hain nahi kya ko ki ka mein aur karo kar kal aaj abhi bhi woh yeh hum tum aap rakhna bhejo"
).split(" ").filter(Boolean)
);

export type Detected = { other: boolean; label: string };

export function detectLanguage(text: string): Detected {
  const bn = text.match(BANGLA)?.length ?? 0;
  const hi = text.match(DEVANAGARI)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  if (bn + hi > latin) return { other: true, label: bn >= hi ? "Bangla" : "Hindi" };
  // Latin script: count words from the list, leaving out numbers and names
  const words = text
    .split(/[^\p{L}\p{N}']+/u)
    .filter(Boolean)
    .filter((w) => !/^\d/.test(w) && !/^[A-Z]/.test(w));
  if (!words.length) return { other: false, label: "English" };
  const foreign = words.filter((w) => ROMANIZED.has(w.toLowerCase())).length;
  return foreign / words.length > 0.5 ? { other: true, label: "Bangla and English" } : { other: false, label: "English" };
}

/** Names (Latin capitals) and numbers or times in the original that the English is missing. */
export function crossGuard(original: string, english: string): string[] {
  const names = original.match(/\b[A-Z][a-z]+\b/g) ?? [];
  const numbers = original.match(/\d+(?:[,:.]\d+)*/g) ?? [];
  const e = english.toLowerCase();
  return [...new Set([...names, ...numbers])].filter((x) => !e.includes(x.toLowerCase()));
}
