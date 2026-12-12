// Hotkeys are saved as text ("Alt+Space", "Alt+Shift+V") so Settings can rebind them (SET-01, step 6).
// Matching uses KeyboardEvent.code, so Alt on a Mac (which changes the typed letter) still matches.

type Combo = { alt: boolean; shift: boolean; ctrl: boolean; meta: boolean; code: string };

export function parseHotkey(text: string): Combo {
  const raw = text.split("+").map((p) => p.trim());
  const parts = raw.map((p) => p.toLowerCase());
  const key = parts[parts.length - 1];
  const code = key === "space" ? "Space" : key.length === 1 && /[a-z]/.test(key) ? `Key${key.toUpperCase()}` : key.length === 1 ? `Digit${key}` : raw[raw.length - 1];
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

const MODIFIER_KEYS = ["Alt", "Shift", "Control", "Meta", "AltGraph", "CapsLock", "Fn"];

/** The combo a key press makes, as saved text ("Ctrl+Shift+D"), or null while only modifiers are down. */
export function comboFromEvent(e: Pick<KeyboardEvent, "key" | "code" | "altKey" | "shiftKey" | "ctrlKey" | "metaKey">): string | null {
  if (MODIFIER_KEYS.includes(e.key)) return null;
  const key = e.code === "Space" ? "Space" : /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.code;
  return [e.ctrlKey && "Ctrl", e.metaKey && "Cmd", e.altKey && "Alt", e.shiftKey && "Shift", key].filter(Boolean).join("+");
}

// shortcuts people use all day: a WhisperFlow hotkey must never take them over
const RESERVED = [
  ...["C", "V", "X", "Z", "A", "S", "T", "W", "N", "Q", "R", "F", "P", "L", "Tab"].flatMap((k) => [`Ctrl+${k}`, `Cmd+${k}`]),
  "Ctrl+Shift+Z", "Cmd+Shift+Z", "Ctrl+Shift+T", "Cmd+Shift+T", "Alt+Tab", "Cmd+Tab", "Cmd+Space", "Ctrl+Space", "Alt+F4", "Ctrl+Alt+Delete",
];

const same = (a: string, b: string) => {
  const x = parseHotkey(a);
  const y = parseHotkey(b);
  return x.code === y.code && x.alt === y.alt && x.shift === y.shift && x.ctrl === y.ctrl && x.meta === y.meta;
};

/** Why a combo can't be used, or null if it can. `others` are the other WhisperFlow hotkeys, by name. */
export function hotkeyProblem(combo: string, others: Record<string, string>): string | null {
  const c = parseHotkey(combo);
  if (!c.alt && !c.ctrl && !c.meta) return "Add Alt, Ctrl or Cmd, so normal typing doesn't trigger it.";
  if (c.code === "Escape") return "Esc cancels a dictation. Pick another key.";
  const mine = Object.entries(others).find(([, v]) => v && same(v, combo));
  if (mine) return `${combo} is already your ${mine[0]} hotkey.`;
  if (RESERVED.some((r) => same(r, combo))) return `${combo} is a common system or browser shortcut. Pick another.`;
  return null;
}
