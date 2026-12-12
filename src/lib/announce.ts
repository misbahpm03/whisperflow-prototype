"use client";

// ACC-02: one shared place that speaks to screen readers. Polite for states, assertive for errors. The same
// message twice in a row (within 2 seconds) is spoken once. In development every message is kept in a log.

export type Announcement = { id: number; text: string; assertive: boolean; at: number };
type Listener = (a: Announcement) => void;

const listeners = new Set<Listener>();
let last = { text: "", at: 0 };
let n = 0;
export const announcementLog: Announcement[] = [];
// in development the log is on window too, for checks without a screen reader
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  (window as unknown as { __wfAnnouncements: Announcement[] }).__wfAnnouncements = announcementLog;
}

export function announce(text: string, assertive = false) {
  if (!text) return;
  const at = Date.now();
  if (text === last.text && at - last.at < 2000) return;
  last = { text, at };
  const a = { id: ++n, text, assertive, at };
  if (process.env.NODE_ENV === "development") {
    announcementLog.push(a);
  }
  listeners.forEach((l) => l(a));
}

export function onAnnounce(l: Listener) {
  listeners.add(l);
  return () => void listeners.delete(l);
}
