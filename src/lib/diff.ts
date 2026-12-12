// OUT-03 word-level diff between what you said and the cleaned text, computed live with a small LCS.
// Words are compared without case and edge punctuation; a matched word whose spelling changed ("we" to "We")
// counts as changed. Plain module, no app imports.

export type RawWord = { text: string; status: "same" | "removed" | "changed" };
export type CleanWord = { text: string; status: "same" | "added" | "changed" };
export type WordDiff = { raw: RawWord[]; clean: CleanWord[]; removed: number; changed: number; added: number };

const key = (w: string) => w.toLowerCase().replace(/^[^\w$]+|[^\w%]+$/g, "");
const split = (s: string) => s.split(/\s+/).filter(Boolean);

export function diffWords(rawText: string, cleanText: string): WordDiff {
  const a = split(rawText);
  const b = split(cleanText);
  const A = a.map(key);
  const B = b.map(key);
  // LCS table, filled from the end
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);

  const raw: RawWord[] = [];
  const clean: CleanWord[] = [];
  let i = 0;
  let j = 0;
  // unmatched runs between two matches: pair them up as "changed", the rest are removed or added
  let ra: number[] = [];
  let cb: number[] = [];
  const flush = () => {
    const pairs = Math.min(ra.length, cb.length);
    ra.forEach((x, k) => (raw[x] = { text: a[x], status: k < pairs && A[x] && B[cb[k]] ? "changed" : "removed" }));
    cb.forEach((y, k) => (clean[y] = { text: b[y], status: k < pairs && A[ra[k]] && B[y] ? "changed" : "added" }));
    ra = [];
    cb = [];
  };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && A[i] === B[j]) {
      flush();
      const status = a[i] === b[j] ? "same" : "changed";
      raw[i] = { text: a[i], status };
      clean[j] = { text: b[j], status };
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && L[i + 1][j] >= L[i][j + 1])) {
      ra.push(i++);
    } else {
      cb.push(j++);
    }
  }
  flush();
  const count = (xs: { status: string }[], s: string) => xs.filter((x) => x.status === s).length;
  return { raw, clean, removed: count(raw, "removed"), changed: count(clean, "changed"), added: count(clean, "added") };
}
