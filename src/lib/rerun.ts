// HIS-04 re-run an entry as Raw, Clean or Prompt. Audio is kept 7 days; after that only the text is left.
// Plain module, no app imports.

import { promptText } from "./prompt.ts";

export const AUDIO_DAYS = 7;
export type RerunKind = "raw" | "clean" | "prompt";

/** CAP-06: audio is kept for the chosen days (7 by default), unless it was all deleted after the entry was made. */
export const audioKept = (at: string, now: Date, days: number = AUDIO_DAYS, clearedAt: string | null = null) =>
  now.getTime() - new Date(at).getTime() <= days * 864e5 && !(clearedAt && new Date(at) <= new Date(clearedAt));

/** A prompt with only a Goal, from the cleaned words. It adds nothing the speaker didn't say. */
export const goalOnlyPrompt = (cleaned: string) => promptText([{ key: "goal", label: "Goal", lines: [cleaned.trim()] }]);
