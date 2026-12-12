"use client";

import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { diffWords } from "@/lib/diff";
import type { Replacement } from "@/lib/dictionary";
import type { Guarded } from "@/lib/guard";
import { cn } from "@/lib/utils";

// OUT-03 "What AI changed": raw and cleaned side by side with a live word diff, a Raw / Cleaned toggle,
// and an editable text to re-insert. Used on Dictate and in History.

const key = (w: string) => w.toLowerCase().replace(/^[^\w$]+|[^\w%]+$/g, "");

export function ChangesPanel({
  id,
  raw,
  final,
  guarded,
  dict = [],
  snippets = [],
  corrections = [],
  scratched = [],
  translatedFrom = null,
  onReinsert,
  reinsertLabel = "Re-insert",
}: {
  id?: string;
  raw: string;
  final: string;
  guarded: Guarded[];
  /** DIC-01: words your dictionary put in, marked "From your dictionary" */
  dict?: Replacement[];
  /** DIC-03: snippet text, marked "Snippet" */
  snippets?: { cue: string; text: string; team?: boolean }[];
  /** OUT-06 */
  corrections?: { from: string; to: string }[];
  /** ACC-03: sentences removed by "scratch that" */
  scratched?: string[];
  /** CAP-11: the original was in another language; show Original and English instead of a word diff */
  translatedFrom?: string | null;
  onReinsert: (text: string) => void;
  reinsertLabel?: string;
}) {
  const [use, setUse] = useState<"raw" | "clean">("clean");
  const [text, setText] = useState(final);
  const edit = useId();
  const diff = useMemo(() => diffWords(raw, final), [raw, final]);
  const guardKeys = useMemo(
    () => new Set(guarded.flatMap((g) => g.text.split(/\s+/).map(key))),
    [guarded],
  );
  const dictKeys = useMemo(
    () =>
      new Set(
        dict.filter((d) => !d.team).flatMap((d) => d.to.split(/\s+/).map(key)),
      ),
    [dict],
  );
  // TEM-04: words that came from the team's shared terms or snippets
  const teamKeys = useMemo(
    () =>
      new Set(
        [
          ...dict.filter((d) => d.team).flatMap((d) => d.to.split(/\s+/)),
          ...snippets.filter((x) => x.team).flatMap((x) => x.text.split(/\s+/)),
        ].map(key),
      ),
    [dict, snippets],
  );
  const snipWords = useMemo(
    () =>
      new Set(
        snippets
          .filter((x) => !x.team)
          .flatMap((x) => x.text.split(/\s+/).filter(Boolean)),
      ),
    [snippets],
  );
  const isSnip = (w: string) =>
    snipWords.has(w) || snipWords.has(w.replace(/[.,!?]$/, ""));

  const pick = (v: "raw" | "clean") => {
    setUse(v);
    setText(v === "raw" ? raw : final);
  };
  const guardClass = (w: string) =>
    guardKeys.has(key(w)) &&
    "underline decoration-success decoration-dotted decoration-2 underline-offset-4";

  return (
    <div id={id} className="border-t border-line px-6 py-5">
      <p className="text-sm text-muted-foreground">
        {diff.removed} removed, {diff.changed} changed, {diff.added} added.
        Guarded words are underlined in green.
        {dict.length > 0 && " Words in blue are from your dictionary."}
        {snippets.some((x) => !x.team) &&
          " Text with a dashed outline is a snippet."}
        {teamKeys.size > 0 && " Words in green are from your team."}
      </p>
      {scratched.length > 0 && (
        <p className="mt-2 text-sm font-medium text-ink">
          Scratched: {scratched.map((x) => `\u201c${x}\u201d`).join(", ")}
        </p>
      )}
      {corrections.length > 0 && (
        <p className="mt-2 text-sm font-medium text-ink">
          {corrections.map((c) => `Corrected: ${c.from} to ${c.to}`).join(". ")}
        </p>
      )}
      {translatedFrom ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="wf-eyebrow text-[11px] text-muted-foreground">
              Original ({translatedFrom})
            </h3>
            <p className="mt-2 rounded-xl bg-sky p-4 text-[15px] leading-7 text-ink">
              {raw}
            </p>
          </div>
          <div>
            <h3 className="wf-eyebrow text-[11px] text-muted-foreground">
              English
            </h3>
            <p className="mt-2 rounded-xl bg-sky p-4 text-[15px] leading-7 whitespace-pre-wrap text-ink">
              {final}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="wf-eyebrow text-[11px] text-muted-foreground">
              What you said
            </h3>
            <p className="mt-2 rounded-xl bg-sky p-4 font-mono text-[14px] leading-7 text-ink">
              {raw ? (
                diff.raw.map((w, i) => (
                  <span key={i}>
                    <span
                      className={cn(
                        w.status === "removed" &&
                          "rounded-sm bg-amber/15 line-through decoration-amber decoration-2",
                        w.status === "changed" && "rounded-sm bg-amber-soft",
                        guardClass(w.text),
                      )}
                    >
                      {w.text}
                    </span>{" "}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">Nothing was said.</span>
              )}
            </p>
          </div>
          <div>
            <h3 className="wf-eyebrow text-[11px] text-muted-foreground">
              Cleaned
            </h3>
            <p className="mt-2 rounded-xl bg-sky p-4 text-[15px] leading-7 text-ink">
              {diff.clean.map((w, i) => (
                <span key={i}>
                  <span
                    title={
                      teamKeys.has(key(w.text))
                        ? "From your team"
                        : isSnip(w.text)
                          ? "Snippet"
                          : dictKeys.has(key(w.text))
                            ? "From your dictionary"
                            : undefined
                    }
                    className={cn(
                      (w.status === "changed" || w.status === "added") &&
                        "rounded-sm bg-amber-soft",
                      dictKeys.has(key(w.text)) &&
                        "rounded-sm bg-[#d9e8f6] px-0.5",
                      isSnip(w.text) &&
                        "rounded-sm px-0.5 outline-1 outline-ink/50 outline-dashed",
                      teamKeys.has(key(w.text)) &&
                        "rounded-sm bg-success/15 px-0.5",
                      guardClass(w.text),
                    )}
                  >
                    {w.text}
                    {teamKeys.has(key(w.text)) ? (
                      <span className="sr-only"> (from your team)</span>
                    ) : isSnip(w.text) ? (
                      <span className="sr-only"> (snippet)</span>
                    ) : (
                      dictKeys.has(key(w.text)) && (
                        <span className="sr-only"> (from your dictionary)</span>
                      )
                    )}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-ink" id={`${edit}-use`}>
          Use
        </span>
        <div
          role="group"
          aria-labelledby={`${edit}-use`}
          className="inline-flex rounded-full bg-[#dde8f3] p-1"
        >
          {(["raw", "clean"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={use === v}
              onClick={() => pick(v)}
              className={cn(
                "min-h-11 rounded-full px-5 text-sm font-medium transition-colors duration-150",
                use === v
                  ? "bg-ink text-sky"
                  : "text-muted-foreground hover:text-ink",
              )}
            >
              {v === "raw" ? "Raw" : "Cleaned"}
            </button>
          ))}
        </div>
      </div>
      <label htmlFor={edit} className="mt-4 block text-sm font-medium text-ink">
        Edit before you insert
      </label>
      <textarea
        id={edit}
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={cn(
          "mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 py-3 text-ink",
          use === "raw" ? "font-mono text-[14px]" : "text-base",
        )}
      />
      <Button
        type="button"
        size="lg"
        className="mt-3"
        onClick={() => onReinsert(text)}
        disabled={!text.trim()}
      >
        {reinsertLabel}
      </Button>
    </div>
  );
}
