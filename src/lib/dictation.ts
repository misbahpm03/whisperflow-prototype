// One dictation from canned clip to final text: pick the clean-up level (OUT-04), drop silence and invented
// text (CAP-09), then run the meaning guard (OUT-02). Plain module, no app imports.

import { applyGuard, type GuardResult } from "./guard.ts";
import { isSilent } from "./silence.ts";
import { applyDictionary, type DictTerm, type Replacement } from "./dictionary.ts";

export type Level = "off" | "light" | "standard";
export type ClipText = { raw: string; light: string; standard: string };

export type Processed =
  | { silent: true }
  | { silent: false; raw: string; cleaned: string; final: string; guard: GuardResult; dict: Replacement[] };

/** Clean-up level (OUT-04), silence filter (CAP-09), your dictionary (DIC-01), then the meaning guard (OUT-02). */
export function processClip(clip: ClipText, level: Level, terms: DictTerm[] = []): Processed {
  const cleaned = level === "off" ? clip.raw : level === "light" ? clip.light : clip.standard;
  if (isSilent(clip.raw, cleaned)) return { silent: true };
  const dict = applyDictionary(cleaned, terms);
  // Off inserts your words as heard (with your dictionary's spellings): nothing to guard
  const guard = level === "off" ? { text: dict.text, kept: [], guarded: [] } : applyGuard(clip.raw, dict.text);
  return { silent: false, raw: clip.raw, cleaned, final: guard.text, guard, dict: dict.replaced };
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
