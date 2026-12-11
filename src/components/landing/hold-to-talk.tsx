"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

// The clean line, in order. Each piece also appears once in the noise, in raw form.
const LINE = ["Let's move", "the release", "to Thursday", "and tell", "support", "before noon."];

// x, y: percentages of the word field on a tablet or desktop; m: the same on a phone (no m: hidden there).
// The button sits under the field, never inside it, so no word can land on it.
type Pos = { x: number; y: number; m?: [number, number] };
type Fragment =
  | (Pos & { kind: "keep"; line: number; text: string })
  | (Pos & { kind: "filler"; text: string; size: string })
  | (Pos & { kind: "wave"; w: number });

const FRAGMENTS: Fragment[] = [
  { kind: "filler", text: "okay so", x: 3, y: 4, m: [3, 2], size: "text-sm" },
  { kind: "keep", line: 0, text: "let's move", x: 9, y: 20, m: [5, 16] },
  { kind: "wave", x: 22, y: 48, w: 120 },
  { kind: "filler", text: "so, um", x: 40, y: 5, m: [52, 13], size: "text-xl" },
  { kind: "filler", text: "uh", x: 27, y: 11, m: [36, 2], size: "text-2xl" },
  { kind: "keep", line: 1, text: "the release", x: 60, y: 14, m: [58, 28] },
  { kind: "filler", text: "um", x: 89, y: 6, m: [84, 3], size: "text-2xl" },
  { kind: "filler", text: "let's", x: 83, y: 30, m: [82, 41], size: "text-base" },
  { kind: "wave", x: 66, y: 32, w: 90 },
  { kind: "keep", line: 2, text: "to thursday", x: 33, y: 33, m: [6, 42] },
  { kind: "filler", text: "uh", x: 47, y: 24, m: [40, 28], size: "text-base" },
  { kind: "filler", text: "you know", x: 4, y: 47, m: [58, 67], size: "text-lg" },
  { kind: "filler", text: "like,", x: 52, y: 47, m: [40, 54], size: "text-xl" },
  { kind: "keep", line: 3, text: "and tell", x: 73, y: 52, m: [60, 54] },
  { kind: "filler", text: "so", x: 92, y: 68, m: [88, 67], size: "text-xl" },
  { kind: "keep", line: 4, text: "support", x: 15, y: 65, m: [10, 67] },
  { kind: "wave", x: 33, y: 66, w: 140 },
  { kind: "filler", text: "I mean", x: 80, y: 85, m: [70, 92], size: "text-base" },
  { kind: "keep", line: 5, text: "before noon", x: 62, y: 74, m: [52, 80] },
  { kind: "filler", text: "um, yeah", x: 5, y: 78, m: [4, 80], size: "text-base" },
  { kind: "filler", text: "the, the", x: 30, y: 85, m: [22, 92], size: "text-lg" },
  { kind: "wave", x: 77, y: 68, w: 70 },
];

/** Where a fragment sits: phone coordinates under 640px, the wide ones above; hidden on a phone without them. */
function place(f: Pos) {
  return {
    className: f.m ? "left-[var(--mx)] top-[var(--my)] sm:left-[var(--x)] sm:top-[var(--y)]" : "max-sm:hidden sm:left-[var(--x)] sm:top-[var(--y)]",
    style: { "--x": `${f.x}%`, "--y": `${f.y}%`, "--mx": `${f.m?.[0] ?? 0}%`, "--my": `${f.m?.[1] ?? 0}%` } as React.CSSProperties,
  };
}
const FILLER_COUNT = FRAGMENTS.filter((f) => f.kind === "filler").length;

// noise: at rest, the words lie still · listening: held, they stir · clean: let go, one line
type Phase = "noise" | "listening" | "clean";

function Squiggle({ w, live }: { w: number; live: boolean }) {
  const d = Array.from({ length: Math.ceil(w / 12) }, (_, i) => `${i ? "" : "M0 12 "}Q ${i * 12 + 6} ${i % 2 ? 22 : 2} ${i * 12 + 12} 12`).join(" ");
  return (
    <svg width={w} height="24" viewBox={`0 0 ${w} 24`} aria-hidden className="overflow-visible">
      <motion.path
        d={d}
        fill="none"
        stroke="var(--wf-amber-soft)"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 1, pathOffset: 0 }}
        animate={live ? { pathOffset: [0, 1] } : { pathOffset: 0 }}
        transition={live ? { duration: 1.6, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      />
    </svg>
  );
}

type Ripple = { id: number; x: number; y: number };

export function HoldToTalk() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("noise");
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const holding = useRef(false);
  const touched = useRef(false);

  // with reduced motion, show the end state until someone presses
  useEffect(() => {
    if (reduce && !touched.current) setPhase("clean");
  }, [reduce]);

  const start = (x = 0.5, y = 0.5) => {
    if (holding.current) return;
    holding.current = true;
    touched.current = true;
    setPhase("listening");
    if (!reduce) {
      const id = Date.now();
      setRipples((r) => [...r, { id, x, y }]);
      setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 700);
    }
  };
  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    setPhase("clean");
  };

  const stirring = phase === "listening" && !reduce;

  return (
    <section
      id="how-it-works"
      aria-labelledby="hold-title"
      className="screen on-ink flex flex-col bg-ink text-sky"
      
    >
      <div className="wrap flex flex-1 flex-col">
      <div className="split gap-5 max-md:grid">
        <h2 id="hold-title" className="wf-h2">
          Hold to talk. <span className="text-amber-soft italic">Let go to write.</span>
        </h2>
        <div className="space-y-3 text-[#d3deeb]">
          <p className="text-base leading-relaxed sm:text-lg">
            Hold the button and talk. Everything you say lands here, ums and all. Let go, and WhisperFlow keeps your
            words in your order and drops the rest.
          </p>
          <p className="wf-eyebrow text-[#aebfd2]">Demo animation, not a speed test</p>
        </div>
      </div>

      <div data-ui className="mt-6 flex flex-1 flex-col">
        <div className="relative min-h-[312px] flex-1 sm:min-h-[200px]">
        <LayoutGroup>
          {/* the noise */}
          <AnimatePresence>
            {phase !== "clean" &&
              FRAGMENTS.map((f, i) =>
                f.kind === "keep" ? (
                  <motion.span
                    key={`keep-${f.line}`}
                    layoutId={`line-${f.line}`}
                    layout="position"
                    className={cn("absolute font-mono text-sm whitespace-nowrap text-sky sm:text-xl", place(f).className)}
                    style={place(f).style}
                    initial={false}
                    animate={{ opacity: stirring ? 1 : 0.75, y: stirring ? [0, -3, 0] : 0 }}
                    transition={{ y: stirring ? { duration: 1.4 + (i % 4) * 0.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 } }}
                  >
                    {f.text}
                  </motion.span>
                ) : (
                  <motion.span
                    key={`noise-${i}`}
                    aria-hidden
                    className={cn(
                      "absolute whitespace-nowrap",
                      place(f).className,
                      f.kind === "filler" && ["font-mono text-amber-soft italic max-sm:text-sm", f.size]
                    )}
                    style={place(f).style}
                    initial={false}
                    animate={{ opacity: stirring ? 0.95 : 0.45, scale: stirring ? 1.04 : 1, y: stirring ? [0, -5, 0] : 0 }}
                    exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)", transition: { duration: 0.45 } }}
                    transition={{ y: stirring ? { duration: 1.1 + (i % 5) * 0.25, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 } }}
                  >
                    {f.kind === "filler" ? f.text : <Squiggle w={f.w} live={stirring} />}
                  </motion.span>
                )
              )}
          </AnimatePresence>

          {/* the clean line, with the page's amber stroke drawn under it */}
          {phase === "clean" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-4">
              <p className="relative flex max-w-4xl flex-wrap justify-center gap-x-[0.3em] pb-3 text-center font-sans text-[1.6rem] leading-tight font-medium sm:text-5xl">
                {LINE.map((word, i) => (
                  <motion.span
                    key={`keep-${i}`}
                    layoutId={`line-${i}`}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: "spring", stiffness: 140, damping: 20, mass: 0.9 }}
                  >
                    {word}
                  </motion.span>
                ))}
                <svg viewBox="0 0 600 16" preserveAspectRatio="none" aria-hidden className="absolute inset-x-[6%] -bottom-1 h-3 w-[88%] overflow-visible">
                  <motion.path
                    d="M4 9 C 120 3, 240 13, 360 7 S 540 6, 596 9"
                    fill="none"
                    stroke="var(--wf-amber)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: reduce ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: reduce ? 0 : 0.55, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </p>
              <motion.div
                className="flex flex-wrap items-center justify-center gap-3"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="font-mono text-xs text-[#aebfd2]">{FILLER_COUNT} fillers and repeats removed</span>
                <Badge variant="success" className="h-6 border-transparent bg-[#d8ecdf] px-2.5">
                  Meaning preserved
                </Badge>
              </motion.div>
            </div>
          )}
        </LayoutGroup>

        <p className="sr-only" aria-live="polite">
          {phase === "listening" ? "Listening." : phase === "clean" ? `Clean text: ${LINE.join(" ")}` : ""}
        </p>

        </div>

        {/* the button, under the word field: it sinks when pressed, a ring spreads from the finger, and it springs back */}
        <div className="flex flex-col items-center gap-3 pt-5">
          <button
            type="button"
            aria-pressed={phase === "listening"}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              start((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                start();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === " " || e.key === "Enter") stop();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={cn(
              "relative grid size-28 touch-none place-items-center overflow-hidden rounded-full focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-amber-soft bg-amber text-[#fff8ef] select-none sm:size-36 sm:[@media(max-height:800px)]:size-28",
              "shadow-[0_20px_50px_-12px_#000a,inset_0_1px_0_#ffffff30] transition-[transform,box-shadow] ease-[cubic-bezier(.22,1,.36,1)]",
              phase === "listening"
                ? "scale-[.94] shadow-[0_8px_20px_-10px_#000a,inset_0_2px_6px_#0000003d] duration-100"
                : "duration-500"
            )}
          >
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                aria-hidden
                className="pointer-events-none absolute size-full rounded-full bg-[#fff8ef]"
                style={{ left: `${r.x * 100 - 50}%`, top: `${r.y * 100 - 50}%` }}
                initial={{ scale: 0, opacity: 0.35 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
            {phase === "listening" && !reduce && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full ring-2 ring-amber-soft"
                animate={{ scale: [1, 1.3], opacity: [0.7, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <span className="relative font-sans text-base leading-tight font-semibold">
              {phase === "listening" ? (
                <>
                  Listening
                  <span className="block text-xs font-medium">let go to write</span>
                </>
              ) : (
                "Hold to talk"
              )}
            </span>
          </button>
          <span className="hidden font-mono text-[11px] text-[#aebfd2] sm:block [@media(max-height:800px)]:hidden">Keyboard: focus it and hold Space</span>
        </div>
      </div>
      </div>
    </section>
  );
}
