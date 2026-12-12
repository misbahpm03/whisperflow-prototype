// CMD-01 Prompt Mode: a canned structured prompt (goal, context, constraints, steps) goes through file tagging
// (CMD-03) and code terms (OUT-07), and gains the editor context when the user allowed it (CMD-02, PRV-06).
// Plain module, no app imports.

import { codeTerms, type CodeTerm } from "./code-terms.ts";
import { basename, tagFiles, type FileTag } from "./file-match.ts";

export type SectionKey = "goal" | "context" | "constraints" | "steps";
export type PromptInput = { raw: string; sections: { key: SectionKey; lines: string[]; sources: string[] }[] };
export type EditorContext = { file: string; startLine: number; endLine: number; nearby: string[] };
export type PromptSection = { key: SectionKey; label: string; lines: string[]; sources: string[] };

export type BuiltPrompt = {
  sections: PromptSection[];
  tags: FileTag[];
  terms: CodeTerm[];
  context: EditorContext | null;
  /** the canned model output, before tagging and code terms */
  canned: string;
  /** what gets inserted */
  text: string;
};

const LABEL: Record<SectionKey, string> = { goal: "Goal", context: "Context", constraints: "Constraints", steps: "Steps" };
const ORDER: SectionKey[] = ["goal", "context", "constraints", "steps"];

export const contextLine = (c: EditorContext) => `@${basename(c.file)}, lines ${c.startLine} to ${c.endLine} selected`;

/** Plain text with one line per item: "Goal: ...", or a heading and a list for several items. */
export function promptText(sections: { key: SectionKey; label: string; lines: string[] }[]) {
  return sections
    .filter((s) => s.lines.length)
    .map((s) => {
      if (s.lines.length === 1) return `${s.label}: ${s.lines[0]}`;
      const items = s.lines.map((l, i) => (s.key === "steps" ? `${i + 1}. ${l}` : `- ${l}`));
      return `${s.label}:\n${items.join("\n")}`;
    })
    .join("\n");
}

export function buildPrompt(
  clip: PromptInput,
  opts: { files: string[]; openFile: string; known: string[]; context: EditorContext | null; choices?: Record<string, string> }
): BuiltPrompt {
  const tags: FileTag[] = [];
  const terms: CodeTerm[] = [];
  const convert = (line: string) => {
    const tagged = tagFiles(line, opts.files, opts.openFile, opts.choices);
    for (const t of tagged.tags) if (!tags.some((x) => x.phrase.toLowerCase() === t.phrase.toLowerCase())) tags.push(t);
    const coded = codeTerms(tagged.text, opts.known);
    terms.push(...coded.terms);
    return coded.text;
  };

  const sections: PromptSection[] = ORDER.map((key) => {
    const src = clip.sections.find((s) => s.key === key);
    let lines = (src?.lines ?? []).map(convert);
    if (key === "context") {
      // a context line that is only a file tag merges with the editor context, so a file is never listed twice
      if (opts.context) {
        const ctx = contextLine(opts.context);
        lines = [ctx, ...lines.filter((l) => !ctx.startsWith(l.replace(/\.$/, "")))];
      }
    }
    return { key, label: LABEL[key], lines, sources: src?.sources ?? [] };
  }).filter((s) => s.lines.length);

  const cannedSections = ORDER.map((key) => ({ key, label: LABEL[key], lines: clip.sections.find((s) => s.key === key)?.lines ?? [] }));
  return { sections, tags, terms, context: opts.context, canned: promptText(cannedSections), text: promptText(sections) };
}
