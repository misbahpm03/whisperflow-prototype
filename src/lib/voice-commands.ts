// ACC-03 voice stop and correct. "scratch that" said as its own sentence removes the sentence before it; "stop"
// said as its own last clause ends hands-free mode. Inside a normal sentence ("scratch that line", "don't stop the
// build") neither does anything. Plain module.

const SENTENCES = /[^.!?]+[.!?]*\s*/g;
const SCRATCH = /^\s*scratch that[.!]?\s*$/i;

/** Remove every "scratch that" sentence and the sentence right before it. */
export function applyScratch(text: string): { text: string; scratched: string[] } {
  const parts = text.match(SENTENCES) ?? [];
  if (!parts.some((s) => SCRATCH.test(s))) return { text, scratched: [] };
  const kept: string[] = [];
  const scratched: string[] = [];
  for (const s of parts) {
    if (SCRATCH.test(s)) {
      const gone = kept.pop();
      if (gone) scratched.push(gone.trim());
      continue;
    }
    kept.push(s);
  }
  return { text: kept.join("").trim(), scratched };
}

const STOP = /(^|[,.!?;]\s*)stop[.!]?\s*$/i;

/** A clip that ends with a spoken "stop" as its own clause: the word is dropped and hands-free ends. */
export function voiceStop(text: string): { text: string; stopped: boolean } {
  const m = text.match(STOP);
  if (!m) return { text, stopped: false };
  const rest = text.slice(0, m.index).replace(/[\s,;]+$/, "").trim();
  return { text: rest && !/[.!?]$/.test(rest) ? `${rest}.` : rest, stopped: true };
}
