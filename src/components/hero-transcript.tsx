"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Cursor, useTyped } from "@/components/typewriter";
import { cn } from "@/lib/utils";

type Token = { raw: string; clean?: string; kind?: "filler" | "changed" };

// Joined raw: "Um, can we ship the auth fix before, uh, 3 pm today?"
// Joined clean: "Can we ship the auth fix before 3 pm today?"
const TOKENS: Token[] = [
  { raw: "Um, ", kind: "filler" },
  { raw: "can", clean: "Can", kind: "changed" },
  { raw: " we ship the auth fix " },
  { raw: "before,", clean: "before", kind: "changed" },
  { raw: " uh,", kind: "filler" },
  { raw: " 3 pm today?" },
];
const RAW = TOKENS.map((t) => t.raw).join("");
const STREAM_MS = 20; // per char: much faster than the 80ms headline

type Phase = "listening" | "streaming" | "strike" | "clean" | "settled";
const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  listening: ["streaming", 900],
  strike: ["clean", 900],
  clean: ["settled", 600],
  settled: ["listening", 3200],
};

// Deterministic bar heights (no Math.random, so server and client render the same).
const BARS = Array.from({ length: 42 }, (_, i) => {
  const env = Math.sin((i / 41) * Math.PI); // louder in the middle
  // rounded so server and client serialise identical styles
  return Math.round((0.25 + env * (0.45 + 0.3 * Math.abs(Math.sin(i * 1.7)))) * 1000) / 1000;
});

function Waveform({ active }: { active: boolean }) {
  return (
    <div aria-hidden className="flex h-20 items-center justify-center gap-[3px]">
      {BARS.map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] h-full origin-center rounded-full bg-amber"
          initial={{ scaleY: h * 0.6 }}
          animate={
            active
              ? { scaleY: [h * 0.35, h, h * 0.55, h * 0.9, h * 0.35] }
              : { scaleY: 0.06 + h * 0.12 }
          }
          transition={
            active
              ? { duration: 0.9 + (i % 5) * 0.14, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.05 }
              : { duration: 0.6, ease: "easeOut" }
          }
          style={{ opacity: Math.round((0.45 + h * 0.55) * 100) / 100 }}
        />
      ))}
    </div>
  );
}

/** Right side of the hero: a voice wave streams raw words, then Faithful clean-up settles them. Loops. */
export function HeroTranscript({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [state, setState] = useState<Phase>("listening");
  const phase: Phase = reduce ? "settled" : state;
  const count = useTyped(RAW, STREAM_MS, phase !== "listening");

  useEffect(() => {
    if (reduce) return;
    const next = NEXT[state];
    if (!next) return;
    const t = setTimeout(() => setState(next[0]), next[1]);
    return () => clearTimeout(t);
  }, [state, reduce]);

  useEffect(() => {
    if (state !== "streaming" || count < RAW.length) return;
    const t = setTimeout(() => setState("strike"), 450);
    return () => clearTimeout(t);
  }, [state, count]);

  const cleaned = phase === "clean" || phase === "settled";

  return (
    <div className={cn("relative", className)}>
      {/* a second sheet behind, for a layered-paper feel */}
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-[2.5deg] rounded-2xl bg-surface/70 ring-1 ring-line" />
      <Card className="relative -rotate-1 gap-5">
        <div className="flex items-center justify-between px-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "size-2 rounded-full transition-colors duration-500",
                phase === "listening" || phase === "streaming" ? "bg-error" : "bg-muted-foreground/40"
              )}
            />
            {phase === "listening" || phase === "streaming" ? "Listening" : "Faithful clean-up"}
          </span>
          <span className="font-mono">#eng · Slack</span>
        </div>

        <div className="px-6">
          <Waveform active={phase === "listening" || phase === "streaming"} />
        </div>

        <div className="px-6">
          <p className="sr-only">
            Example dictation. Raw: &ldquo;{RAW}&rdquo; Cleaned: &ldquo;{TOKENS.map((t) => t.clean ?? (t.kind === "filler" ? "" : t.raw)).join("")}&rdquo;. Meaning preserved.
          </p>
          <p
            aria-hidden
            className={cn(
              "min-h-[6rem] leading-relaxed text-ink",
              cleaned ? "font-sans text-xl sm:text-[1.4rem]" : "font-mono text-[1.05rem] sm:text-lg"
            )}
          >
            {phase === "listening" ? (
              <span className="text-muted-foreground">listening<span className="wf-cursor">…</span></span>
            ) : phase === "streaming" ? (
              <>
                {RAW.slice(0, count)}
                <Cursor />
              </>
            ) : (
              <AnimatePresence initial={false}>
                {TOKENS.map((t, i) => {
                  if (t.kind === "filler") {
                    return cleaned ? null : (
                      <motion.span
                        key={i}
                        className="inline-block overflow-hidden whitespace-pre align-bottom text-amber line-through decoration-amber/70"
                        initial={{ opacity: 1, maxWidth: "6em" }}
                        animate={{ opacity: 0.55, maxWidth: "6em" }}
                        exit={{ opacity: 0, maxWidth: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {t.raw}
                      </motion.span>
                    );
                  }
                  if (t.kind === "changed") {
                    return (
                      <motion.span
                        key={i}
                        className="rounded-[0.3em] px-[0.12em]"
                        animate={{ backgroundColor: cleaned ? "var(--wf-amber-soft)" : "rgba(240,201,138,0)" }}
                        transition={{ duration: 0.4, delay: cleaned ? 0.25 : 0 }}
                      >
                        {cleaned ? t.clean : t.raw}
                      </motion.span>
                    );
                  }
                  return <span key={i}>{t.raw}</span>;
                })}
              </AnimatePresence>
            )}
          </p>
        </div>

        <div className="flex min-h-7 items-center justify-between gap-3 px-6">
          <span className="font-mono text-[11px] text-muted-foreground">
            {cleaned ? "2 fillers removed · 1 capital fixed" : "raw transcript"}
          </span>
          <AnimatePresence>
            {phase === "settled" && (
              <motion.span
                initial={reduce ? false : { opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
              >
                <Badge variant="success" className="h-6 px-2.5">
                  <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                    <path d="M2.5 6.2 5 8.5 9.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Meaning preserved
                </Badge>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}
