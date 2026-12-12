// OUT-05 spoken formatting: "new line", "new paragraph", "bullet" and "number one, number two" become line
// breaks, paragraphs and lists. "bullet" is a command only at the start of a line or inside a list it started,
// and never in "bullet point", so normal speech keeps the word. Plain module.

const NOT_A_BULLET = "(?!\\s+(?:point|points|proof|train|journal)\\b)";
const NUMS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const item = (s: string) => cap(s.trim().replace(/^[,;:\s]+|[,;.\s]+$/g, ""));

function formatLine(line: string, commands: string[]): string {
  const l = line.trim();
  if (new RegExp(`^bullet\\b${NOT_A_BULLET}`, "i").test(l)) {
    const items = l.split(new RegExp(`\\s*[,;]?\\s*\\bbullet\\b${NOT_A_BULLET}\\s*`, "i")).map(item).filter(Boolean);
    commands.push(...items.map(() => "bullet"));
    return items.map((x) => `- ${x}`).join("\n");
  }
  if (/^number one\b/i.test(l)) {
    const items = l.split(new RegExp(`\\s*[,;]?\\s*\\bnumber (?:${NUMS.join("|")})\\b\\s*`, "i")).map(item).filter(Boolean);
    commands.push(...items.map((_, i) => `number ${NUMS[i]}`));
    return items.map((x, i) => `${i + 1}. ${x}`).join("\n");
  }
  return l;
}

export function applyFormatting(text: string): { text: string; commands: string[] } {
  const commands: string[] = [];
  if (!/\b(?:new line|new paragraph|bullet|number one)\b/i.test(text)) return { text, commands };
  let t = text.replace(/\s*[,.]?\s*\bnew paragraph\b[,.:]?\s*/gi, () => {
    commands.push("new paragraph");
    return "\n\n";
  });
  t = t.replace(/\s*[,.]?\s*\bnew line\b[,.:]?\s*/gi, () => {
    commands.push("new line");
    return "\n";
  });
  const out = t
    .split("\n")
    .map((line) => (line.trim() ? cap(formatLine(line, commands)) : ""))
    .join("\n")
    .trim();
  return commands.length ? { text: out, commands } : { text, commands };
}
