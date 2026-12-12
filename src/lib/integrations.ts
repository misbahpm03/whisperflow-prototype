// INT-02 and INT-03: voice commands that act on your words. Parse the command, build a ticket from the text,
// number the next ticket. Plain module, no app imports.

export type Command = { kind: "post"; channel: string } | { kind: "ticket" } | null;

/** "post this to #eng" or "turn this into a ticket". The channel keeps whatever was said, checked later. */
export function parseCommand(said: string): Command {
  const s = said.toLowerCase().replace(/[.,!?]+$/g, "").trim();
  const post = s.match(/\b(?:post|send|share)\b.*\bto\s+(?:the\s+)?(?:#|hash\s*|channel\s+)?([a-z0-9][a-z0-9-]*)(?:\s+channel)?$/);
  if (post) return { kind: "post", channel: post[1] };
  if (/\b(?:ticket|issue)\b/.test(s) && /\b(?:turn|make|create|file|open)\b/.test(s)) return { kind: "ticket" };
  return null;
}

const MAX_TITLE = 60;

/** Title from the first sentence, cut at a word near 60 characters; everything else is the description, as said. */
export function ticketFromText(text: string): { title: string; description: string } {
  const t = text.trim();
  const first = t.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? t;
  let title = first;
  if (title.length > MAX_TITLE) {
    const cut = title.lastIndexOf(" ", MAX_TITLE);
    title = title.slice(0, cut > 20 ? cut : MAX_TITLE);
  }
  const description = t.slice(title.length).trim();
  return { title: title.replace(/[.!?,;:]+$/, "").trim(), description };
}

/** TIN-101 to TIN-104 are seeded; the next is one more than the highest. */
export function nextTicketId(ids: string[], prefix = "TIN"): string {
  const max = Math.max(100, ...ids.map((i) => Number(i.split("-")[1]) || 0));
  return `${prefix}-${max + 1}`;
}
