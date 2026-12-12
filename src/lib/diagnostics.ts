// SUP-02 send diagnostics: app version, browser, plan, settings, the last 20 events and counts. Never dictated text,
// history text, dictionary terms, audio or an email address, unless the person attaches their last dictation.
// Plain module.

export const APP_VERSION = "0.1.0 (prototype)";

type Entry = { at: string; mode: string; status: string; words: number; app: string; final: string };
export type DiagInput = {
  userAgent: string;
  plan: string;
  settings: Record<string, unknown>;
  history: Entry[];
  dictionaryCount: number;
  online: boolean;
  speechOutage: boolean;
  attach: boolean;
};

const ERROR_CODE: Record<string, string> = {
  "needs retry": "INS-RETRY",
  offline: "NET-OFFLINE",
  "will retry": "SPEECH-OUTAGE",
  "not inserted": "INS-NO-FIELD",
};

export function browserAndOs(ua: string) {
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Unknown";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Unknown";
  return { browser, os };
}

const BANNED_KEYS = new Set(["email", "text", "raw", "final", "cleaned", "term", "terms", "soundsLike", "dictionary", "snippets", "note", "message"]);

/** Drop any key that can carry content, and blank any string that looks like an email address. */
export function sanitize<T>(value: T): T {
  if (Array.isArray(value)) return value.map(sanitize) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) if (!BANNED_KEYS.has(k)) out[k] = sanitize(v);
    return out as T;
  }
  if (typeof value === "string" && /\S+@\S+\.\S+/.test(value)) return "[removed]" as T;
  return value;
}

export function buildBundle(d: DiagInput) {
  const events = d.history.slice(0, 20).map((h) => ({ type: h.mode, time: h.at, status: h.status, error: ERROR_CODE[h.status] ?? null }));
  const bundle: Record<string, unknown> = sanitize({
    appVersion: APP_VERSION,
    ...browserAndOs(d.userAgent),
    plan: d.plan,
    settings: d.settings,
    events,
    counts: { historyEntries: d.history.length, dictionaryTerms: d.dictionaryCount },
    online: d.online,
    speechProvider: d.speechOutage ? "outage" : "up",
  });
  // the one thing content can travel with: the last dictation, only when the box is ticked
  const last = d.history[0];
  if (d.attach && last) bundle.attachedDictation = { time: last.at, app: last.app, words: last.words, textAttachedByUser: last.final };
  return bundle;
}

/** Any history text (or other content) found in a bundle. Used by the dev check and npm run check:logic. */
export function leaks(bundle: unknown, texts: string[]): string[] {
  const json = JSON.stringify(bundle);
  return texts.filter((t) => t.trim().length > 3 && json.includes(t));
}

export const reference = (seed = Math.random()) => `DX-${1000 + Math.floor(seed * 9000)}`;
