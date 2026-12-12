// DIC-03 snippets: a spoken cue ("my calendar link") becomes saved text. Runs after the dictionary and before
// the meaning guard. Only the whole cue, word-bounded, expands, so "calendar" alone never does. Plain module.

export type Snippet = { cue: string; text: string };
export type SnippetUse = { cue: string; text: string; team?: boolean };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function applySnippets(input: string, snippets: Snippet[]): { text: string; used: SnippetUse[] } {
  const used: SnippetUse[] = [];
  let text = input;
  // longer cues first, so "my work address" wins over "my address"
  for (const s of [...snippets].filter((x) => x.cue.trim()).sort((a, b) => b.cue.length - a.cue.length)) {
    const words = s.cue.trim().split(/\s+/).map(escape).join("[\\s-]+");
    text = text.replace(new RegExp(`(?<![\\w])${words}(?![\\w])`, "gi"), () => {
      used.push({ cue: s.cue, text: s.text });
      return s.text;
    });
  }
  return { text, used };
}
