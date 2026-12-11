"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Token = { raw: string; clean?: string; kind?: "removed" | "changed" | "guard" };

// Raw:   "So, um, we can't ship on Friday. The the fix needs, uh, two more days and about $400."
// Clean: "We can't ship on Friday. The fix needs two more days and about $400."
const TOKENS: Token[] = [
  { raw: "So, um, ", kind: "removed" },
  { raw: "we", clean: "We", kind: "changed" },
  { raw: " " },
  { raw: "can't", kind: "guard" },
  { raw: " ship on " },
  { raw: "Friday", kind: "guard" },
  { raw: ". " },
  { raw: "The the", clean: "The", kind: "changed" },
  { raw: " fix needs" },
  { raw: ", uh,", kind: "removed" },
  { raw: " " },
  { raw: "two more days", kind: "guard" },
  { raw: " and about " },
  { raw: "$400", kind: "guard" },
  { raw: "." },
];
const COUNT = (k: Token["kind"]) => TOKENS.filter((t) => t.kind === k).length;

type View = "raw" | "clean";

// the guarded words of this sentence and what kind each is
const GUARDED = [
  ["can't", "a not"],
  ["Friday", "a date"],
  ["two more days", "a number"],
  ["$400", "an amount"],
];

export function WhatChanged() {
  const [view, setView] = useState<View>("clean");

  return (
    <section id="faithful-mode" aria-labelledby="faithful-title" className="screen g2m">
      <div className="wrap">
        <div className="split gap-8 max-sm:contents max-md:grid">
          <div>
            <p className="wf-eyebrow mb-4 text-muted-foreground">Faithful Mode</p>
            <h2 id="faithful-title" className="wf-h2 text-ink">
              See exactly what changed.
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground sm:text-lg">
              Faithful Mode removes the ums and fixes punctuation. It keeps your words and their order. One click shows the
              raw words next to the clean ones, so you never have to guess.
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              The meaning guard covers every &ldquo;not&rdquo; and &ldquo;never&rdquo;, and every number, date, amount and
              name. If clean-up changes one, WhisperFlow keeps your original.
            </p>
          </div>

        <div className="g2m-b">
        <Card data-ui className="gap-0 py-0">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#e9f0f8] px-6 py-2 sm:px-8">
            <span className="wf-eyebrow text-[11px] text-muted-foreground">What AI changed</span>
            <div role="group" aria-label="Show text as" className="inline-flex rounded-full bg-[#dde8f3] p-1">
              {(["raw", "clean"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "min-h-11 rounded-full px-5 text-sm font-medium transition-colors duration-150",
                    view === v ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
                  )}
                >
                  {v === "raw" ? "Raw" : "Cleaned"}
                </button>
              ))}
            </div>
          </div>

          <p
            aria-live="polite"
            className={cn(
              "min-h-[10rem] px-6 py-8 text-ink sm:px-8",
              view === "raw" ? "font-mono text-[17px] leading-9 sm:text-[19px] sm:leading-10" : "font-sans text-[22px] leading-10 sm:text-[26px] sm:leading-[2.75rem]"
            )}
          >
            <AnimatePresence initial={false}>
              {TOKENS.map((t, i) => {
                if (t.kind === "removed") {
                  return view === "raw" ? (
                    <motion.span
                      key={i}
                      className="inline-block overflow-hidden rounded-sm bg-amber-soft whitespace-pre align-bottom text-ink line-through decoration-amber"
                      initial={{ opacity: 0, maxWidth: 0 }}
                      animate={{ opacity: 1, maxWidth: "8em" }}
                      exit={{ opacity: 0, maxWidth: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {t.raw}
                    </motion.span>
                  ) : null;
                }
                if (t.kind === "changed") {
                  // in the cleaned view, hover or focus shows what was said
                  return view === "clean" ? (
                    <span
                      key={i}
                      tabIndex={0}
                      data-raw={t.raw}
                      aria-label={`${t.clean}, changed from "${t.raw}"`}
                      className="wf-raw rounded-sm bg-amber-soft px-0.5"
                    >
                      {t.clean}
                    </span>
                  ) : (
                    <span key={i} className="rounded-sm bg-amber-soft px-0.5">
                      {t.raw}
                    </span>
                  );
                }
                if (t.kind === "guard") {
                  return (
                    <span key={i} className="underline decoration-success decoration-dotted decoration-2 underline-offset-[6px]">
                      {t.raw}
                    </span>
                  );
                }
                return <span key={i}>{t.raw}</span>;
              })}
            </AnimatePresence>
          </p>

          <div className="flex flex-col gap-2 px-6 pb-6 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6 sm:px-8">
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-3 w-5 rounded-sm bg-amber-soft" />
              {COUNT("removed")} fillers removed, {COUNT("changed")} words changed
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="w-5 border-b-2 border-dotted border-success" />
              {COUNT("guard")} guarded, never changed
            </span>
          </div>
        </Card>

        {/* the meaning guard on this sentence (OUT-02): what it held still */}
        <div data-ui className="mt-4 rounded-2xl bg-surface px-6 py-5 ring-1 ring-line sm:px-8">
          <p className="wf-eyebrow text-[11px] text-muted-foreground">Meaning guard</p>
          <ul className="mt-3 space-y-2.5 text-base text-ink">
            {GUARDED.map(([word, kind]) => (
              <li key={word} className="flex items-baseline justify-between gap-3">
                <span className="underline decoration-success decoration-dotted decoration-2 underline-offset-[5px]">{word}</span>
                <span className="font-mono text-xs text-muted-foreground">{kind}</span>
              </li>
            ))}
          </ul>
        </div>
        </div>
        </div>
      </div>
    </section>
  );
}
