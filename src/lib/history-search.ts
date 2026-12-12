// HIS-01 grouping and HIS-02 search for the History page. Plain module (type imports only), so
// scripts/check-logic.mjs can run it under Node.

import type { HistoryEntry } from "@/lib/store";

export type Range = "all" | "today" | "7d" | "14d";
export type Filters = { query: string; app: string; range: Range; notInApp: boolean };

/** An entry whose text never reached an app: not inserted, waiting to retry, or kept in History after a retry. */
export const didNotInsert = (h: HistoryEntry) => h.status !== "inserted";

export const queryWords = (q: string) =>
  q
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}$'-]/gu, ""))
    .filter(Boolean);

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Every query word must appear in the cleaned or the raw text; app, date and "didn't insert" filters stack. */
export function filterHistory(entries: HistoryEntry[], f: Filters, now = new Date()): HistoryEntry[] {
  const words = queryWords(f.query);
  const today = startOfDay(now).getTime();
  const since = f.range === "today" ? today : f.range === "7d" ? today - 6 * 864e5 : f.range === "14d" ? today - 13 * 864e5 : -Infinity;
  return entries.filter((h) => {
    if (f.notInApp && !didNotInsert(h)) return false;
    if (f.app !== "all" && h.app !== f.app) return false;
    if (new Date(h.at).getTime() < since) return false;
    if (!words.length) return true;
    const text = `${h.final} ${h.raw}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** "Today", "Yesterday", then a date like "Tue 3 Dec". */
/** SET-05: UK gives "Mon 8 Dec", US gives "Mon, Dec 8". */
export function dayLabel(iso: string, now = new Date(), spelling: "us" | "uk" = "uk") {
  const d = startOfDay(new Date(iso)).getTime();
  const t = startOfDay(now).getTime();
  if (d === t) return "Today";
  if (d === t - 864e5) return "Yesterday";
  return new Date(iso).toLocaleDateString(spelling === "us" ? "en-US" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
}

/** Newest first, in groups of one day. */
export function groupByDay(entries: HistoryEntry[], now = new Date(), spelling: "us" | "uk" = "uk") {
  const groups: { label: string; entries: HistoryEntry[] }[] = [];
  for (const h of [...entries].sort((a, b) => b.at.localeCompare(a.at))) {
    const label = dayLabel(h.at, now, spelling);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.entries.push(h);
    else groups.push({ label, entries: [h] });
  }
  return groups;
}

/** Split text into pieces, marking the parts that match a query word (for highlighting). */
export function highlight(text: string, query: string): { text: string; hit: boolean }[] {
  const words = queryWords(query);
  if (!words.length) return [{ text, hit: false }];
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text
    .split(re)
    .filter(Boolean)
    .map((part) => ({ text: part, hit: words.includes(part.toLowerCase()) }));
}
