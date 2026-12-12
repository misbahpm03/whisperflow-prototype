// OUT-06 self-corrections: "meet Tuesday, no wait, Thursday" keeps only "meet Thursday". The marker must sit
// between commas. "no wait" and "I mean" always correct; "sorry" and "actually" are common words, so they only
// correct when the new word is the same kind as the old one (a day for a day, a number for a number, a name for
// a name) or repeats a word from just before. Plain module.

export type Correction = { from: string; to: string };

const MARK = /,\s*(no wait|wait no|i mean|sorry|actually),\s*/gi;
const DAYS = /^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|tonight|january|february|march|april|may|june|july|august|september|october|november|december)$/i;
const bare = (w: string) => w.replace(/[^\w'’$%:]/g, "");
const kind = (w: string) => (DAYS.test(bare(w)) ? "date" : /\d/.test(w) ? "number" : /^[A-Z]/.test(w) ? "name" : "word");

export function applyCorrections(input: string): { text: string; corrections: Correction[] } {
  const corrections: Correction[] = [];
  let text = input;
  let from = 0;
  for (let n = 0; n < 6; n++) {
    MARK.lastIndex = from;
    const m = MARK.exec(text);
    if (!m) break;
    const before = text.slice(0, m.index).split(/\s+/).filter(Boolean);
    const after = text.slice(m.index + m[0].length).split(/\s+/).filter(Boolean);
    const strong = /^(?:no wait|wait no|i mean)$/i.test(m[1]);
    if (!before.length || !after.length) {
      from = m.index + m[0].length;
      continue;
    }
    // a restart ("at 2, sorry, at 3") goes back to the repeated word; otherwise the last word is replaced
    const first = bare(after[0]).toLowerCase();
    let cut = before.length - 1;
    for (let i = before.length - 1; i >= Math.max(0, before.length - 6); i--) {
      if (bare(before[i]).toLowerCase() === first) {
        cut = i;
        break;
      }
    }
    const restart = bare(before[cut]).toLowerCase() === first;
    const sameKind = kind(before[before.length - 1]) === kind(after[0]) && kind(after[0]) !== "word";
    if (!strong && !restart && !sameKind) {
      from = m.index + m[0].length;
      continue;
    }
    const removed = before.slice(cut);
    corrections.push({ from: removed.join(" ").replace(/[.,!?]+$/, ""), to: after.slice(0, removed.length).join(" ").replace(/[.,!?]+$/, "") });
    const kept = before.slice(0, cut);
    text = [...kept, ...after].join(" ");
    // the first word of the text keeps its capital letter
    if (!kept.length && /^[A-Z]/.test(input)) text = text.charAt(0).toUpperCase() + text.slice(1);
    from = kept.join(" ").length;
  }
  return { text, corrections };
}
