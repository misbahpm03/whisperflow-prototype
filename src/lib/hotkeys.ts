// Hotkeys are saved as text ("Alt+Space", "Alt+Shift+V") so Settings can rebind them (SET-01, step 6).
// Matching uses KeyboardEvent.code, so Alt on a Mac (which changes the typed letter) still matches.

type Combo = { alt: boolean; shift: boolean; ctrl: boolean; meta: boolean; code: string };

export function parseHotkey(text: string): Combo {
  const parts = text.split("+").map((p) => p.trim().toLowerCase());
  const key = parts[parts.length - 1];
  const code = key === "space" ? "Space" : key.length === 1 && /[a-z]/.test(key) ? `Key${key.toUpperCase()}` : key.length === 1 ? `Digit${key}` : key;
  return { alt: parts.includes("alt"), shift: parts.includes("shift"), ctrl: parts.includes("ctrl"), meta: parts.includes("cmd") || parts.includes("meta"), code };
}

export function matchesHotkey(e: KeyboardEvent, text: string): boolean {
  const c = parseHotkey(text);
  return e.code === c.code && e.altKey === c.alt && e.shiftKey === c.shift && e.ctrlKey === c.ctrl && e.metaKey === c.meta;
}

/** True when the key let go belongs to the combo (releasing either Alt or Space ends a hold). */
export function releasesHotkey(e: KeyboardEvent, text: string): boolean {
  const c = parseHotkey(text);
  return e.code === c.code || (c.alt && e.key === "Alt") || (c.shift && e.key === "Shift") || (c.ctrl && e.key === "Control") || (c.meta && e.key === "Meta");
}
