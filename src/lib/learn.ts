// DIC-02 learn from my fixes: when an edit replaces one word or a short phrase, offer it to the dictionary.
// Plain module.

const MAX_WORDS = 3;
const bare = (w: string) => w.replace(/^[^\w$#@.-]+|[^\w$%.-]+$|\.$/g, "");

/** The one replaced stretch between the old and new text ("cube cuttle" to "kubectl"), or null. */
export function replacedPhrase(before: string, after: string): { from: string; to: string } | null {
  const a = before.trim().split(/\s+/);
  const b = after.trim().split(/\s+/);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length - 1;
  let endB = b.length - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--;
    endB--;
  }
  const from = a.slice(start, endA + 1).map(bare).filter(Boolean).join(" ");
  const to = b.slice(start, endB + 1).map(bare).filter(Boolean).join(" ");
  if (!from || !to || from.toLowerCase() === to.toLowerCase()) return null;
  if (from.split(" ").length > MAX_WORDS || to.split(" ").length > MAX_WORDS) return null;
  return { from, to };
}

export const pairKey = (p: { from: string; to: string }) => `${p.from.toLowerCase()}→${p.to.toLowerCase()}`;

/** ONB-07: a pasted list split by line or comma, trimmed, without duplicates (first spelling kept) or known terms. */
export function parseTermList(text: string, existing: string[]) {
  const known = new Set(existing.map((t) => t.toLowerCase()));
  const seen = new Set<string>();
  const add: string[] = [];
  let skipped = 0;
  for (const raw of text.split(/[\n,]+/)) {
    const term = raw.trim();
    if (!term) continue;
    const k = term.toLowerCase();
    if (seen.has(k) || known.has(k)) {
      skipped++;
      continue;
    }
    seen.add(k);
    add.push(term);
  }
  return { add, skipped };
}
