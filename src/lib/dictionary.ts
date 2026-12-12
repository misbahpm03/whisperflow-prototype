// DIC-01 personal dictionary. After clean-up and before the meaning guard, each "sounds like" phrase and each
// case-insensitive match of a term becomes the term, spelled exactly as saved ("ios" to iOS, "cube cuttle" to
// kubectl). Plain module, no app imports.

export type DictTerm = { term: string; soundsLike: string };
export type Replacement = { from: string; to: string; team?: boolean };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// a word boundary that also works next to dots and other punctuation in terms like "Next.js"
const bounded = (s: string) => `(?<![\\w.])${s}(?![\\w])`;

export function applyDictionary(text: string, terms: DictTerm[]): { text: string; replaced: Replacement[] } {
  const replaced: Replacement[] = [];
  let t = text;
  // longer phrases first, so "graph q l" wins over a shorter overlapping one
  const rules = terms
    .flatMap((d) => [
      ...(d.soundsLike.trim() ? [{ find: d.soundsLike.trim(), to: d.term }] : []),
      { find: d.term, to: d.term },
    ])
    .filter((r) => r.find)
    .sort((a, b) => b.find.length - a.find.length);
  for (const r of rules) {
    const words = r.find.split(/\s+/).map(escape).join("[\\s-]+");
    t = t.replace(new RegExp(bounded(words), "gi"), (m) => {
      if (m !== r.to) replaced.push({ from: m, to: r.to });
      return r.to;
    });
  }
  return { text: t, replaced };
}
