// SET-05 English spelling: US or UK, applied as the last pipeline step, after the meaning guard. Words in
// backticks and names (a capital letter mid-sentence) never change. Plain module.

const US_UK: Record<string, string> = {
  color: "colour", colors: "colours", favorite: "favourite", favorites: "favourites",
  organize: "organise", organized: "organised", organizing: "organising", organization: "organisation",
  center: "centre", centers: "centres", license: "licence", canceled: "cancelled", canceling: "cancelling",
  analyze: "analyse", analyzed: "analysed", behavior: "behaviour", honor: "honour", labor: "labour",
  neighbor: "neighbour", prioritize: "prioritise", recognize: "recognise", realize: "realise", apologize: "apologise",
  catalog: "catalogue", defense: "defence", traveled: "travelled", modeling: "modelling", gray: "grey",
  judgment: "judgement", fulfill: "fulfil", optimize: "optimise", summarize: "summarise", customize: "customise",
};

const matchCase = (src: string, to: string) =>
  src === src.toUpperCase() && src.length > 1 ? to.toUpperCase() : /^[A-Z]/.test(src) ? to[0].toUpperCase() + to.slice(1) : to;

export function toUK(text: string): { text: string; changed: number } {
  let changed = 0;
  // keep `code` as it is: only the parts outside backticks are touched
  const out = text
    .split(/(`[^`]*`)/)
    .map((part) => {
      if (part.startsWith("`")) return part;
      return part.replace(/\b[A-Za-z]+\b/g, (w, offset: number, whole: string) => {
        const uk = US_UK[w.toLowerCase()];
        if (!uk) return w;
        // a capital letter not at the start of a sentence is a name ("Center Street")
        const before = whole.slice(0, offset);
        const sentenceStart = /(^|[.!?:\n]\s*)$/.test(before);
        if (/^[A-Z]/.test(w) && !sentenceStart) return w;
        changed++;
        return matchCase(w, uk);
      });
    })
    .join("");
  return { text: out, changed };
}

/** "Dec 12" in US English, "12 Dec" in UK English. */
export const shortDate = (d: Date, spelling: "us" | "uk") =>
  d.toLocaleDateString(spelling === "uk" ? "en-GB" : "en-US", { day: "numeric", month: "short" });
