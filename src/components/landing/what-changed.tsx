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

export function WhatChanged() {
  const [view, setView] = useState<View>("clean");

  return (
    <section id="faithful-mode" aria-labelledby="faithful-title" className="scroll-mt-16 py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="max-w-2xl md:ml-[8%]">
          <p className="mb-5 font-mono text-xs tracking-wide text-muted-foreground uppercase">Faithful Mode</p>
          <h2 id="faithful-title" className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-ink">
            See exactly what changed.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Faithful Mode removes the ums and fixes punctuation. It keeps your words and their order. One click shows the
            raw words next to the clean ones, so you never have to guess.
          </p>

          <Card className="mt-10 gap-0 py-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3">
              <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">What AI changed</span>
              <div role="group" aria-label="Show text as" className="inline-flex rounded-full bg-[#dde8f3] p-1">
                {(["raw", "clean"] as View[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber",
                      view === v ? "bg-surface text-ink shadow-sm" : "text-muted-foreground hover:text-ink"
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
                "min-h-[9rem] px-6 py-7 text-ink",
                view === "raw" ? "font-mono text-[17px] leading-9" : "font-sans text-[22px] leading-10"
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
                        transition={{ duration: 0.35 }}
                      >
                        {t.raw}
                      </motion.span>
                    ) : null;
                  }
                  if (t.kind === "changed") {
                    return (
                      <span key={i} className="rounded-sm bg-amber-soft px-0.5">
                        {view === "raw" ? t.raw : t.clean}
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

            <div className="flex flex-col gap-2 border-t border-line px-6 py-4 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6">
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

          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            The meaning guard covers every &ldquo;not&rdquo; and &ldquo;never&rdquo;, and every number, date, amount and
            name. If clean-up changes one, WhisperFlow keeps your original.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-6xl px-4 sm:px-8">
        <div className="grid gap-8 border-t border-amber/40 pt-10 md:grid-cols-[auto_1fr_1fr] md:gap-12">
          <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase md:pt-2">Privacy</p>
          <p className="font-serif text-2xl leading-snug text-ink sm:text-3xl">
            We never train on your words unless you opt in.
          </p>
          <p className="font-serif text-2xl leading-snug text-ink sm:text-3xl">
            Nothing kept in the cloud. Your history stays on your device.
          </p>
        </div>
      </div>
    </section>
  );
}
