"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Cursor } from "@/components/typewriter";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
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
const CLEAN = TOKENS.map((t) => t.clean ?? (t.kind === "filler" ? "" : t.raw)).join("");
const STREAM_MS = 20; // per letter: four times faster than the 80ms headline

// How the words stream: like live speech, with a pause and one word heard wrong and fixed.
type Op = { type: string } | { pause: number } | { del: number };
const STREAM: Op[] = [
  { type: "Um, can we ship the off" },
  { pause: 260 },
  { del: 3 },
  { type: "auth fix before," },
  { pause: 420 },
  { type: " uh, 3 pm today?" },
];

type Phase = "listening" | "streaming" | "strike" | "clean" | "settled";
const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  listening: ["streaming", 900],
  strike: ["clean", 900],
  clean: ["settled", 600],
  settled: ["listening", 3400],
};

// Deterministic bar heights, rounded so server and client write identical styles.
const BARS = Array.from({ length: 42 }, (_, i) => {
  const env = Math.sin((i / 41) * Math.PI);
  return Math.round((0.25 + env * (0.45 + 0.3 * Math.abs(Math.sin(i * 1.7)))) * 1000) / 1000;
});

function Waveform({ active }: { active: boolean }) {
  return (
    <div aria-hidden className="flex h-12 items-center justify-center gap-[3px] sm:h-24">
      {BARS.map((h, i) => (
        <motion.span
          key={i}
          className="h-full w-[3px] origin-center rounded-full bg-amber"
          initial={{ scaleY: 0.06 + h * 0.12 }}
          animate={active ? { scaleY: [h * 0.35, h, h * 0.55, h * 0.9, h * 0.35] } : { scaleY: 0.06 + h * 0.12 }}
          transition={
            active
              ? { duration: 0.9 + (i % 5) * 0.14, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.05 }
              : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ opacity: Math.round((0.45 + h * 0.55) * 100) / 100 }}
        />
      ))}
    </div>
  );
}

/** Plays STREAM into a string while `run` is true. */
function useStream(run: boolean) {
  const [text, setText] = useState("");
  const [pausing, setPausing] = useState(false);
  useEffect(() => {
    if (!run) return setText("");
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      let s = "";
      for (const op of STREAM) {
        if ("type" in op)
          for (const ch of op.type) {
            if (!alive) return;
            s += ch;
            setText(s);
            await wait(STREAM_MS);
          }
        if ("pause" in op) {
          setPausing(true);
          await wait(op.pause);
          setPausing(false);
        }
        if ("del" in op)
          for (let i = 0; i < op.del; i++) {
            if (!alive) return;
            await wait(70);
            s = s.slice(0, -1);
            setText(s);
          }
      }
    })();
    return () => {
      alive = false;
    };
  }, [run]);
  return { text, pausing, done: text === RAW };
}

/** Right side of the hero: a voice wave streams raw words, then Faithful clean-up settles them. The page's one timed loop. */
export function HeroTranscript({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [state, setState] = useState<Phase>("settled");
  const [paused, setPaused] = useState(false);
  const started = useRef(false);
  const phase: Phase = reduce ? "settled" : state;
  const stream = useStream(phase === "streaming");

  // the server and a still page show the finished card; the loop starts once on the client
  useEffect(() => {
    if (reduce || started.current) return;
    started.current = true;
    setState("listening");
  }, [reduce]);

  useEffect(() => {
    if (reduce || paused) return;
    const next = NEXT[state];
    if (!next) return;
    const t = setTimeout(() => setState(next[0]), next[1]);
    return () => clearTimeout(t);
  }, [state, reduce, paused]);

  useEffect(() => {
    if (state !== "streaming" || !stream.done || paused) return;
    const t = setTimeout(() => setState("strike"), 450);
    return () => clearTimeout(t);
  }, [state, stream.done, paused]);

  const hearing = phase === "listening" || phase === "streaming";
  const cleaned = phase === "clean" || phase === "settled";

  return (
    <div className={cn("relative", className)} data-enter-media>
      {/* a second sheet behind, offset, for a layered-paper feel */}
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-surface/70 ring-1 ring-line" />
      <Card className="relative gap-3 sm:gap-6 sm:py-8">
        <div className="flex items-center justify-between px-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "size-2 rounded-full transition-colors duration-500",
                hearing && !paused ? "bg-error" : "bg-muted-foreground/40"
              )}
            />
            {hearing ? "Listening" : "Faithful clean-up"}
          </span>
          <span className="hidden font-mono sm:inline">#eng · Slack</span>
        </div>

        <div className="px-6">
          <Waveform active={hearing && !stream.pausing && !paused} />
        </div>

        <div className="px-6">
          <p className="sr-only">
            Example dictation. Raw: &ldquo;{RAW}&rdquo; Cleaned: &ldquo;{CLEAN}&rdquo;. Meaning preserved.
          </p>
          <p
            aria-hidden
            className={cn(
              "min-h-[4.5rem] leading-relaxed text-ink sm:min-h-[7.5rem]",
              cleaned ? "font-sans text-lg sm:text-[1.65rem]" : "font-mono text-[15px] sm:text-xl"
            )}
          >
            {phase === "listening" ? (
              <span className="text-muted-foreground">
                listening<span className="wf-cursor">…</span>
              </span>
            ) : phase === "streaming" ? (
              <>
                {stream.text}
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
                        animate={{ opacity: 0.7, maxWidth: "6em" }}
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
                        data-raw={t.raw}
                        className={cn("rounded-[0.3em] px-[0.12em]", cleaned && "wf-raw")}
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

        <div className="flex min-h-8 items-center gap-3 pr-14 pl-6">
          <span className="font-mono text-[11px] text-muted-foreground">
            {cleaned ? "2 fillers removed · 1 capital fixed" : "raw transcript"}
          </span>
          <AnimatePresence>
            {phase === "settled" && (
              <motion.span
                className="ml-auto"
                initial={reduce ? false : { opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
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

        <button
          type="button"
          className="loop-pause"
          aria-label={paused ? "Play the demo" : "Pause the demo"}
          onClick={() => setPaused((p) => !p)}
        >
          <svg viewBox="0 0 14 14" aria-hidden>
            {paused ? <path d="M4 2l8 5-8 5z" /> : <path d="M3 2h3v10H3zM8 2h3v10H8z" />}
          </svg>
        </button>
      </Card>
    </div>
  );
}
