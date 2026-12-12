// PRV-07: export history as Markdown or CSV, built in the browser from the store. Plain module.

export type ExportRow = { at: string; app: string; mode: string; words: number; final: string };

const date = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function toMarkdown(rows: ExportRow[], label: (app: string) => string = (a) => a): string {
  const body = rows.map((r) => `## ${date(r.at)} · ${label(r.app)} · ${r.mode} · ${r.words} words\n\n${r.final.trim()}\n`).join("\n");
  return `# WhisperFlow history\n\n${rows.length} ${rows.length === 1 ? "entry" : "entries"}, newest first.\n\n${body}`;
}

/** RFC 4180: every field quoted, quotes doubled, line breaks kept inside quotes. */
export function toCsv(rows: ExportRow[], label: (app: string) => string = (a) => a): string {
  const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((r) => [date(r.at), label(r.app), r.mode, r.words, r.final].map(q).join(","));
  return ["date,app,mode,words,text", ...lines].join("\r\n") + "\r\n";
}

export const exportName = (kind: "md" | "csv", now: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `whisperflow-history-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.${kind}`;
};
