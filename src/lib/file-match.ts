// CMD-03 voice file tagging. A spoken file phrase ("the auth service file", "user service dot ts") is matched
// against the workspace: names are normalised (dots, dashes, underscores, camel case and spaces all become
// word breaks), then compared word for word. One match becomes an @tag; with two, the open file wins and the
// other stays one click away; with none, the words stay as spoken. Plain module, no app imports.

export type FileTag = {
  phrase: string;
  candidates: string[];
  chosen: string;
  pickedOpen: boolean;
};

const EXT_WORDS: Record<string, string> = { ts: ".ts", tsx: ".tsx", js: ".js", json: ".json" };

export const basename = (path: string) => path.split("/").pop() ?? path;

/** The words of a file name without its extension: "authService.ts" and "auth-service.ts" both give auth service. */
export function fileWords(path: string): string[] {
  const name = basename(path).replace(/\.[a-z]+$/i, "");
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[.\-_\s]+/)
    .map((w) => w.toLowerCase())
    .filter(Boolean);
}

type Hit = { start: number; end: number; phrase: string; words: string; ext: string | null };

/** Find spoken file phrases and match them. `choices` maps a phrase to the file the user picked instead. */
export function tagFiles(
  text: string,
  files: string[],
  openFile: string,
  choices: Record<string, string> = {}
): { text: string; tags: FileTag[] } {
  // one pattern per distinct word sequence, longest first, so "auth service test" beats "auth service"
  const seqs = [...new Set(files.map((f) => fileWords(f).join(" ")))].sort((a, b) => b.split(" ").length - a.split(" ").length);
  const hits: Hit[] = [];
  for (const seq of seqs) {
    const body = seq.split(" ").join("[\\s-]+");
    const re = new RegExp(`\\b(?:the\\s+)?(${body})(?:\\s+(?:file|dot\\s+(ts|tsx|js|json)))?\\b`, "gi");
    for (const m of text.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (hits.some((h) => start < h.end && end > h.start)) continue;
      hits.push({ start, end, phrase: m[0], words: seq, ext: m[2] ? EXT_WORDS[m[2].toLowerCase()] : null });
    }
  }
  hits.sort((a, b) => a.start - b.start);

  const tags: FileTag[] = [];
  let out = "";
  let at = 0;
  for (const h of hits) {
    let candidates = files.filter((f) => fileWords(f).join(" ") === h.words);
    if (h.ext) candidates = candidates.filter((f) => f.endsWith(h.ext!));
    if (!candidates.length) continue;
    const key = h.phrase.toLowerCase();
    const picked = choices[key] && candidates.includes(choices[key]) ? choices[key] : null;
    const open = candidates.includes(openFile) ? openFile : null;
    const chosen = picked ?? (candidates.length === 1 ? candidates[0] : (open ?? candidates[0]));
    if (!tags.some((t) => t.phrase.toLowerCase() === key)) {
      tags.push({ phrase: h.phrase, candidates, chosen, pickedOpen: !picked && candidates.length > 1 && chosen === openFile });
    }
    out += text.slice(at, h.start) + `@${basename(chosen)}`;
    at = h.end;
  }
  return { text: out + text.slice(at), tags };
}
