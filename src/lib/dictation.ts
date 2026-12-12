// One dictation from canned clip to final text: pick the clean-up level (OUT-04), drop silence and invented
// text (CAP-09), then run the meaning guard (OUT-02). Plain module, no app imports.

import { applyGuard, type GuardResult } from "./guard.ts";
import { isSilent } from "./silence.ts";

export type Level = "off" | "light" | "standard";
export type ClipText = { raw: string; light: string; standard: string };

export type Processed =
  | { silent: true }
  | { silent: false; raw: string; cleaned: string; final: string; guard: GuardResult };

export function processClip(clip: ClipText, level: Level): Processed {
  const cleaned = level === "off" ? clip.raw : level === "light" ? clip.light : clip.standard;
  if (isSilent(clip.raw, cleaned)) return { silent: true };
  // Off inserts your words as heard: nothing to guard
  const guard = level === "off" ? { text: clip.raw, kept: [], guarded: [] } : applyGuard(clip.raw, cleaned);
  return { silent: false, raw: clip.raw, cleaned, final: guard.text, guard };
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
