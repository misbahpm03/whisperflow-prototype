// LIM-01 to LIM-04: the Free plan's weekly word counter. Plain module, no app imports.
// The week starts Monday 00:00 in the user's local time; `now` is the demo clock.

export const FREE_LIMIT = 2000;
export const WARN_AT = [0.8, 0.95] as const;

type Entry = { at: string; words: number; status: string };
/** week: the Monday it belongs to (local date), adjust: the seed and Judge tools words, warned: thresholds shown */
export type Usage = { week: string; adjust: number; warned: number[] };

// delivered text counts: inserted, kept in History because nothing could take it, or inserted late after a retry
const COUNTED = ["inserted", "not inserted", "retried"];

export function weekStart(now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export const nextReset = (now: Date) => {
  const d = weekStart(now);
  d.setDate(d.getDate() + 7);
  return d;
};

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const weekKey = (now: Date) => key(weekStart(now));

export function historyWords(history: Entry[], now: Date): number {
  const from = weekStart(now).getTime();
  const to = now.getTime();
  return history.filter((h) => COUNTED.includes(h.status) && +new Date(h.at) >= from && +new Date(h.at) <= to).reduce((n, h) => n + h.words, 0);
}

/** This week's words: History plus the adjustment, which only counts in the week it was made for. */
export const weeklyWords = (history: Entry[], u: Usage, now: Date) =>
  Math.max(0, historyWords(history, now) + (u.week === weekKey(now) ? u.adjust : 0));

/** The seed: an adjustment that puts this week at exactly `target` words. */
export const seedUsage = (history: Entry[], now: Date, target: number): Usage => ({ week: weekKey(now), adjust: target - historyWords(history, now), warned: [] });

/** A usage record for the current week: a new week starts with no adjustment and no warnings. */
export const thisWeek = (u: Usage, now: Date): Usage => (u.week === weekKey(now) ? u : { week: weekKey(now), adjust: 0, warned: [] });

export const addWords = (u: Usage, n: number, now: Date): Usage => {
  const w = thisWeek(u, now);
  return { ...w, adjust: w.adjust + n };
};

/** The warnings due now: thresholds reached and not shown this week. Only the highest is worth a toast. */
export function dueWarnings(words: number, u: Usage, now: Date): number[] {
  const shown = u.week === weekKey(now) ? u.warned : [];
  return WARN_AT.filter((t) => words >= t * FREE_LIMIT && !shown.includes(t));
}

/** "in 3 days" or "in 5 hours" until the next reset. */
export function resetIn(now: Date): string {
  const ms = nextReset(now).getTime() - now.getTime();
  const hours = Math.ceil(ms / 36e5);
  if (hours < 24) return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.ceil(ms / 864e5);
  return `in ${days} ${days === 1 ? "day" : "days"}`;
}

/** Typing at about 40 words a minute against speaking at about 150. */
export const minutesSaved = (words: number) => Math.round(words / 40 - words / 150);
