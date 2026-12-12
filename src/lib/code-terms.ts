// OUT-07 code-aware output. Spoken code becomes code: "camel case get user" to getUser, "snake case user id" to
// user_id, "billing dot ts" to billing.ts. In prompt and chat output, identifiers and file names are wrapped in
// backticks (an @file tag stays a tag). Plain module, no app imports.

export type CodeTerm = { from: string; to: string };

// words that end a spoken identifier: joining words ("camel case get user to ...") and the kind of thing it
// names ("snake case user id field")
const STOP =
  "to|in|and|or|the|for|of|with|from|on|at|it|is|by|as|into|field|function|method|variable|table|column|file|class|type|flag|property|param|argument|value|key|hook|component";
const WORDS = `([a-z0-9]+(?:\\s+(?!(?:${STOP})\\b)[a-z0-9]+){0,3})`;

const camel = (ws: string[]) => ws.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("");

export function codeTerms(text: string, known: string[] = []): { text: string; terms: CodeTerm[] } {
  // an @file tag (with dots or dashes, like @auth-service.ts) is left exactly as it is
  const terms: CodeTerm[] = [];
  const parts = text.split(/(@[\w.-]*\w)/g);
  const out = parts.map((part, i) => (i % 2 ? part : convert(part, known, terms))).join("");
  return { text: out, terms };
}

function convert(text: string, known: string[], terms: CodeTerm[]): string {
  let t = text;

  t = t.replace(new RegExp(`\\bcamel\\s+case\\s+${WORDS}`, "gi"), (m, ws: string) => {
    const to = camel(ws.toLowerCase().split(/\s+/));
    terms.push({ from: m, to });
    return to;
  });
  t = t.replace(new RegExp(`\\bsnake\\s+case\\s+${WORDS}`, "gi"), (m, ws: string) => {
    const to = ws.toLowerCase().split(/\s+/).join("_");
    terms.push({ from: m, to });
    return to;
  });
  t = t.replace(/\b([a-z0-9_]+)\s+dot\s+(ts|tsx|js|jsx|json|md|css)\b/gi, (m, name: string, ext: string) => {
    const to = `${name}.${ext.toLowerCase()}`;
    terms.push({ from: m, to });
    return to;
  });

  // backticks: file names, camelCase, snake_case and known identifiers; never inside an @tag or existing backticks
  const knownRe = known.length ? `|\\b(?:${known.join("|")})\\b` : "";
  const re = new RegExp(`(?<![\`@\\w.])(?:[A-Za-z_]\\w*(?:\\.[A-Za-z]\\w*)+|[a-z]+[A-Z]\\w*|[a-z0-9]+_[a-z0-9_]+${knownRe})(?![\\w\`])`, "g");
  return t.replace(re, (m) => `\`${m}\``);
}
