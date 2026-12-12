// CAP-09 no hallucinated text. Empty or noise-only audio inserts nothing, and the lines speech models are known
// to invent on silence (most learned from video subtitles) are filtered out. Plain module, no app imports.

export const HALLUCINATIONS = [
  "thanks for watching",
  "thank you for watching",
  "thanks for listening",
  "thank you for listening",
  "subscribe",
  "please subscribe",
  "like and subscribe",
  "don't forget to subscribe",
  "see you next time",
  "thank you",
  "bye",
  "you",
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** True when there was no speech, or the model's text is one of the known invented lines. */
export function isSilent(raw: string, output: string): boolean {
  if (!norm(raw)) return true;
  const o = norm(output);
  return !o || HALLUCINATIONS.includes(o);
}
