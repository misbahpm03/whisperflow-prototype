// One dictation from canned clip to final text: pick the clean-up level (OUT-04), drop silence and invented
// text (CAP-09), then run the meaning guard (OUT-02). Plain module, no app imports.

import { applyGuard, type GuardResult } from "./guard.ts";
import { isSilent } from "./silence.ts";
import { applyDictionary, type DictTerm, type Replacement } from "./dictionary.ts";
import { applySnippets, type Snippet, type SnippetUse } from "./snippets.ts";

export type Level = "off" | "light" | "standard";
export type ClipText = { raw: string; light: string; standard: string };

export type Processed =
  | { silent: true }
  | { silent: false; raw: string; cleaned: string; final: string; guard: GuardResult; dict: Replacement[]; snippets: SnippetUse[] };

/** Clean-up level (OUT-04), silence filter (CAP-09), your dictionary (DIC-01), snippets (DIC-03), then the meaning guard (OUT-02). */
/** Team terms and snippets (TEM-04) run after the personal ones, so a personal spelling wins; they're marked team. */
export function processClip(
  clip: ClipText,
  level: Level,
  terms: DictTerm[] = [],
  snippets: Snippet[] = [],
  team: { terms: DictTerm[]; snippets: Snippet[] } = { terms: [], snippets: [] }
): Processed {
  const cleaned = level === "off" ? clip.raw : level === "light" ? clip.light : clip.standard;
  if (isSilent(clip.raw, cleaned)) return { silent: true };
  const own = applyDictionary(cleaned, terms);
  const shared = applyDictionary(own.text, team.terms);
  const dict = { text: shared.text, replaced: [...own.replaced, ...shared.replaced.map((r) => ({ ...r, team: true }))] };
  const ownSnip = applySnippets(dict.text, snippets);
  const teamSnip = applySnippets(ownSnip.text, team.snippets);
  const snip = { text: teamSnip.text, used: [...ownSnip.used, ...teamSnip.used.map((u) => ({ ...u, team: true }))] };
  // Off inserts your words as heard (with your dictionary's spellings and snippets): nothing to guard
  const guard = level === "off" ? { text: snip.text, kept: [], guarded: [] } : applyGuard(clip.raw, snip.text);
  return { silent: false, raw: clip.raw, cleaned, final: guard.text, guard, dict: dict.replaced, snippets: snip.used };
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
