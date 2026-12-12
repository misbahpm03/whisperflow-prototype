// OUT-02 meaning guard. Negations, numbers, dates, money and names in what you said can never be changed by
// clean-up. If a cleaned sentence loses one, that sentence goes back to your original wording (fillers removed).
// Plain module, no app imports, so scripts/check-logic.mjs can run it under Node.

export type GuardKind = "negation" | "number" | "date" | "money" | "name";
export type Guarded = { text: string; kind: GuardKind };
export type GuardKept = { original: string; lost: Guarded[] };
export type GuardResult = { text: string; kept: GuardKept[]; guarded: Guarded[] };

const NEGATION = /\b(?:not|never|no|nobody|nothing|nowhere|none|neither|nor|cannot)\b|\b\w+n['’]t\b/gi;
const MONEY = /(?:[$€£]\s?\d+(?:,\d{3})*(?:\.\d+)?|\b\d+(?:,\d{3})*(?:\.\d+)?\s?(?:dollars|euros|pounds|taka)\b)/gi;
const NUMBER = /\b\d+(?:,\d{3})*(?:[.:]\d+)?(?:st|nd|rd|th)?\b/gi;
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "fifteen", "twenty", "thirty", "forty", "fifty", "hundred", "thousand", "million"];
const NUMBER_WORD = new RegExp(`\\b(?:${NUMBER_WORDS.join("|")})\\b`, "gi");
const DATE_WORDS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december",
  "today", "tomorrow", "tonight", "yesterday",
];
const DATE_WORD = new RegExp(`\\b(?:${DATE_WORDS.join("|")})\\b`, "gi");
const FILLERS = /(^|[\s,])(?:um+|uh+|er+m?|hmm+)(?=[\s,.!?]|$),?/gi;
const PRONOUN_I = /^I(?:'(?:ll|m|ve|d))?$/;

const words = (s: string) => s.toLowerCase().match(/[a-z0-9$'’:.,]+/g)?.map((w) => w.replace(/[.,:]+$/, "")) ?? [];

/** Sentences of a text: split after . ! ? and at line breaks. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** The guarded words of one sentence. Money is matched before plain numbers so "$400" counts once. */
export function findGuarded(sentence: string): Guarded[] {
  const out: Guarded[] = [];
  const taken: [number, number][] = [];
  const add = (re: RegExp, kind: GuardKind) => {
    for (const m of sentence.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (taken.some(([a, b]) => start < b && end > a)) continue;
      taken.push([start, end]);
      out.push({ text: m[0].trim(), kind });
    }
  };
  add(NEGATION, "negation");
  add(MONEY, "money");
  add(NUMBER, "number");
  add(NUMBER_WORD, "number");
  add(DATE_WORD, "date");
  // names: a capitalised word that does not start the sentence and is not "I" or a date word
  const tokens = [...sentence.matchAll(/[A-Za-z][A-Za-z'’]*/g)];
  tokens.forEach((m, i) => {
    const w = m[0];
    if (i === 0 || !/^[A-Z][a-z]/.test(w) || PRONOUN_I.test(w) || DATE_WORDS.includes(w.toLowerCase())) return;
    out.push({ text: w, kind: "name" });
  });
  return out;
}

const negationCount = (s: string) => s.match(NEGATION)?.length ?? 0;

const DIGITS: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12", fifteen: "15", twenty: "20", thirty: "30", forty: "40", fifty: "50" };

function present(g: Guarded, cleaned: string): boolean {
  const c = cleaned.toLowerCase();
  const t = g.text.toLowerCase();
  if (g.kind === "money" || (g.kind === "number" && /\d/.test(t))) return c.includes(t);
  const ws = words(cleaned);
  return ws.includes(t) || (g.kind === "number" && !!DIGITS[t] && ws.includes(DIGITS[t]));
}

/** Your sentence with only the fillers and doubled words taken out, first letter capitalised. */
export function minimalClean(sentence: string): string {
  let s = sentence.replace(FILLERS, "$1");
  s = s.replace(/\b(\w+)(?:,?\s+\1\b)+/gi, "$1");
  s = s.replace(/\s+,/g, ",").replace(/,\s*,/g, ",").replace(/\s{2,}/g, " ").replace(/^[\s,]+/, "").trim();
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

function overlap(a: string, b: string) {
  const A = new Set(words(a));
  const B = new Set(words(b));
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / Math.max(1, Math.min(A.size, B.size));
}

/** Check a cleaned text against the raw one and restore any sentence that lost a guarded word. */
export function applyGuard(raw: string, cleaned: string): GuardResult {
  const rawS = splitSentences(raw);
  const cleanS = splitSentences(cleaned);
  const guarded = rawS.flatMap(findGuarded);
  if (!rawS.length || !cleanS.length) return { text: cleaned, kept: [], guarded };

  // each cleaned sentence belongs to the raw sentence it shares most words with (a clean-up may split or join)
  const owner = cleanS.map((c, j) => {
    if (rawS.length === cleanS.length) return j;
    let best = 0;
    rawS.forEach((r, i) => {
      if (overlap(r, c) > overlap(rawS[best], c)) best = i;
    });
    return best;
  });

  let text = cleaned;
  const kept: GuardKept[] = [];
  rawS.forEach((r, i) => {
    const mine = cleanS.filter((_, j) => owner[j] === i);
    const joined = mine.join(" ");
    const lost: Guarded[] = [];
    if (negationCount(joined) < negationCount(r)) {
      lost.push(...findGuarded(r).filter((g) => g.kind === "negation"));
    }
    for (const g of findGuarded(r)) if (g.kind !== "negation" && !present(g, joined)) lost.push(g);
    if (!lost.length) return;
    kept.push({ original: r, lost });
    const restored = minimalClean(r);
    if (!mine.length) {
      text = `${text} ${restored}`.trim();
      return;
    }
    text = text.replace(mine[0], restored);
    for (const extra of mine.slice(1)) text = text.replace(extra, "").replace(/[ \t]{2,}/g, " ");
  });
  return { text: text.trim(), kept, guarded };
}
