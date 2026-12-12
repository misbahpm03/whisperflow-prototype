// One dictation from canned clip to final text: pick the clean-up level (OUT-04), drop silence and invented
// text (CAP-09), then run the meaning guard (OUT-02). Plain module, no app imports.

import { applyGuard, type GuardResult } from "./guard.ts";
import { isSilent } from "./silence.ts";
import { applyDictionary, type DictTerm, type Replacement } from "./dictionary.ts";
import { applySnippets, type Snippet, type SnippetUse } from "./snippets.ts";
import { applyCorrections, type Correction } from "./corrections.ts";
import { applyFormatting } from "./formatting.ts";
import { crossGuard } from "./language.ts";
import { toUK } from "./spelling.ts";
import { applyScratch, voiceStop } from "./voice-commands.ts";

export type Tone = "off" | "casual" | "polished";

export type Level = "off" | "light" | "standard";
/** casual and polished: canned tone variants (OUT-08), used only when a rule turns tone on */
/** english: a canned English version of a clip in another language (CAP-11) */
export type ClipText = { raw: string; light: string; standard: string; casual?: string; polished?: string; english?: string };
/** translate (CAP-10, CAP-11) and UK spelling (SET-05) */
export type PipelineOptions = { translate?: boolean; uk?: boolean; handsFree?: boolean };

export type Processed =
  | { silent: true }
  | { silent: false; raw: string; cleaned: string; final: string; guard: GuardResult; dict: Replacement[]; snippets: SnippetUse[]; corrections: Correction[]; commands: string[]; tone: Tone;
      /** CAP-11: the English came from another language; names, times and numbers it lost */
      translated: boolean; crossMissing: string[]; uk: boolean;
      /** ACC-03: sentences removed by "scratch that", and a spoken "stop" that ended hands-free */
      scratched: string[]; voiceStopped: boolean };

/** Clean-up level (OUT-04), silence filter (CAP-09), your dictionary (DIC-01), snippets (DIC-03), then the meaning guard (OUT-02). */
/** Team terms and snippets (TEM-04) run after the personal ones, so a personal spelling wins; they're marked team. */
export function processClip(
  clip: ClipText,
  level: Level,
  terms: DictTerm[] = [],
  snippets: Snippet[] = [],
  team: { terms: DictTerm[]; snippets: Snippet[] } = { terms: [], snippets: [] },
  tone: Tone = "off",
  opts: PipelineOptions = {}
): Processed {
  // CAP-11: with translation on, a clip in another language uses its English version
  const translated = !!(opts.translate && clip.english);
  // OUT-08: a tone rule swaps in the clip's canned variant; Off keeps your words as heard
  const variant = translated || level === "off" ? undefined : tone === "casual" ? clip.casual : tone === "polished" ? clip.polished : undefined;
  const picked = translated ? clip.english! : (variant ?? (level === "off" ? clip.raw : level === "light" ? clip.light : clip.standard));
  // ACC-03: in hands-free, a closing "stop" ends it and is never inserted (any clean-up level)
  const stop = opts.handsFree ? voiceStop(picked) : { text: picked, stopped: false };
  const cleaned = stop.text;
  if (isSilent(clip.raw, translated ? clip.raw : cleaned)) return { silent: true };
  // OUT-06 then OUT-05, only when clean-up is on: Off inserts your words as heard
  // ACC-03 "scratch that", then OUT-06 corrections, only with clean-up on
  const scratch = level === "off" ? { text: cleaned, scratched: [] } : applyScratch(cleaned);
  const fixed = level === "off" ? { text: scratch.text, corrections: [] } : applyCorrections(scratch.text);
  const formatted = level === "off" ? { text: fixed.text, commands: [] } : applyFormatting(fixed.text);
  const own = applyDictionary(formatted.text, terms);
  const shared = applyDictionary(own.text, team.terms);
  const dict = { text: shared.text, replaced: [...own.replaced, ...shared.replaced.map((r) => ({ ...r, team: true }))] };
  const ownSnip = applySnippets(dict.text, snippets);
  const teamSnip = applySnippets(ownSnip.text, team.snippets);
  const snip = { text: teamSnip.text, used: [...ownSnip.used, ...teamSnip.used.map((u) => ({ ...u, team: true }))] };
  // Off inserts your words as heard (with your dictionary's spellings and snippets): nothing to guard
  // the guard checks against what you meant: your words with your own corrections applied, so a corrected word
  // ("Tuesday" in "Tuesday, no wait, Thursday") is never restored
  let intended = clip.raw;
  if (stop.stopped) intended = voiceStop(intended).text;
  // a scratched sentence is intended to go, like a self-correction
  if (scratch.scratched.length) intended = applyScratch(intended).text;
  if (fixed.corrections.length) intended = applyCorrections(intended).text;
  // across languages the guard checks names, times and numbers instead (CAP-11)
  const guard = translated || level === "off" ? { text: snip.text, kept: [], guarded: [] } : applyGuard(intended, snip.text);
  // SET-05: spelling is the last step, after the guard
  const final = opts.uk ? toUK(guard.text).text : guard.text;
  return {
    silent: false,
    raw: clip.raw,
    cleaned,
    final,
    guard,
    dict: dict.replaced,
    snippets: snip.used,
    corrections: fixed.corrections,
    commands: formatted.commands,
    tone: variant ? tone : "off",
    translated,
    crossMissing: translated ? crossGuard(clip.raw, guard.text) : [],
    uk: !!opts.uk,
    scratched: scratch.scratched,
    voiceStopped: stop.stopped,
  };
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
