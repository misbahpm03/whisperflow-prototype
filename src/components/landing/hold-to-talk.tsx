"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useInView } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

// The clean line, in order. Each piece also appears once in the noise, in raw form.
const LINE = ["Let's move", "the release", "to Thursday", "and tell", "support", "before noon."];

type Fragment =
  | { kind: "keep"; line: number; text: string; x: number; y: number; r: number }
  | { kind: "filler"; text: string; x: number; y: number; r: number; size: string }
  | { kind: "wave"; x: number; y: number; r: number; w: number };

// x and y are percentages of the stage. The bottom middle stays clear for the button.
const FRAGMENTS: Fragment[] = [
  { kind: "filler", text: "okay so", x: 3, y: 5, r: -4, size: "text-sm" },
  { kind: "keep", line: 0, text: "let's move", x: 9, y: 19, r: -3 },
  { kind: "wave", x: 22, y: 44, r: 4, w: 120 },
  { kind: "filler", text: "so, um", x: 40, y: 6, r: 3, size: "text-xl" },
  { kind: "filler", text: "uh", x: 27, y: 12, r: -8, size: "text-2xl" },
  { kind: "keep", line: 1, text: "the release", x: 60, y: 13, r: 2 },
  { kind: "filler", text: "um", x: 89, y: 7, r: 6, size: "text-2xl" },
  { kind: "filler", text: "let's", x: 83, y: 26, r: -5, size: "text-base" },
  { kind: "wave", x: 66, y: 30, r: -6, w: 90 },
  { kind: "keep", line: 2, text: "to thursday", x: 33, y: 31, r: 4 },
  { kind: "filler", text: "uh", x: 47, y: 23, r: 5, size: "text-base" },
  { kind: "filler", text: "you know", x: 4, y: 41, r: 3, size: "text-lg" },
  { kind: "filler", text: "like,", x: 52, y: 42, r: -4, size: "text-xl" },
  { kind: "keep", line: 3, text: "and tell", x: 73, y: 46, r: -2 },
  { kind: "filler", text: "so", x: 92, y: 60, r: 8, size: "text-xl" },
  { kind: "keep", line: 4, text: "support", x: 15, y: 58, r: 5 },
  { kind: "wave", x: 36, y: 60, r: 2, w: 140 },
  { kind: "filler", text: "I mean", x: 79, y: 88, r: -3, size: "text-base" },
  { kind: "keep", line: 5, text: "before noon", x: 67, y: 71, r: -4 },
  { kind: "filler", text: "um, yeah", x: 6, y: 75, r: -6, size: "text-base" },
  { kind: "filler", text: "the, the", x: 24, y: 86, r: 3, size: "text-lg" },
  { kind: "filler", text: "wait", x: 14, y: 92, r: -2, size: "text-sm" },
  { kind: "wave", x: 76, y: 60, r: 7, w: 70 },
];
const FILLER_COUNT = FRAGMENTS.filter((f) => f.kind === "filler").length;
const STEP_MS = 110;

type Phase = "idle" | "listening" | "clean";

function Squiggle({ w }: { w: number }) {
  return (
    <svg width={w} height="24" viewBox={`0 0 ${w} 24`} aria-hidden className="overflow-visible">
      <motion.path
        d={Array.from({ length: Math.ceil(w / 12) }, (_, i) => `${i ? "" : "M0 12 "}Q ${i * 12 + 6} ${i % 2 ? 22 : 2} ${i * 12 + 12} 12`).join(" ")}
        fill="none"
        stroke="var(--wf-amber-soft)"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6 }}
      />
    </svg>
  );
}

export function HoldToTalk() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.4 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const [touched, setTouched] = useState(false);
  const holding = useRef(false);

  // With reduced motion, show the end state.
  useEffect(() => {
    if (reduce && !touched) setPhase("clean");
  }, [reduce, touched]);

  // Fragments pile up while listening.
  useEffect(() => {
    if (phase !== "listening") return;
    if (reduce) return setShown(FRAGMENTS.length);
    setShown(0);
    const id = setInterval(() => setShown((n) => (n >= FRAGMENTS.length ? n : n + 1)), STEP_MS);
    return () => clearInterval(id);
  }, [phase, reduce]);

  // Autoplay while on screen, until someone presses the button.
  useEffect(() => {
    if (touched || reduce || !inView) return;
    const wait = { idle: 700, listening: FRAGMENTS.length * STEP_MS + 900, clean: 4200 }[phase];
    const next: Phase = phase === "idle" ? "listening" : phase === "listening" ? "clean" : "idle";
    const t = setTimeout(() => setPhase(next), wait);
    return () => clearTimeout(t);
  }, [phase, touched, reduce, inView]);

  const start = () => {
    if (holding.current) return;
    holding.current = true;
    setTouched(true);
    setPhase("listening");
  };
  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    setPhase("clean");
  };

  return (
    <section id="how-it-works" aria-labelledby="hold-title" className="relative scroll-mt-16 bg-ink text-sky">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-24 sm:px-8 md:grid-cols-[1.4fr_1fr] md:items-end">
        <h2 id="hold-title" className="font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.025em]">
          Hold to talk. <span className="text-amber-soft italic">Let go to write.</span>
        </h2>
        <div className="space-y-4 text-[#c9d6e6] md:pb-2">
          <p className="text-lg leading-relaxed">
            Hold the button and talk. Everything you say lands here, ums and all. Let go, and WhisperFlow keeps your
            words in your order and drops the rest.
          </p>
          <p className="font-mono text-xs tracking-wide text-[#9fb2c8] uppercase">Demo animation, not a speed test</p>
        </div>
      </div>

      <div ref={stageRef} className="relative mt-6 h-[480px] overflow-hidden sm:h-[540px]">
        <LayoutGroup>
          {/* the noise */}
          <AnimatePresence>
            {phase === "listening" &&
              FRAGMENTS.slice(0, shown).map((f, i) =>
                f.kind === "keep" ? (
                  <motion.span
                    key={`keep-${f.line}`}
                    layoutId={`line-${f.line}`}
                    layout="position"
                    className="absolute font-mono text-base whitespace-nowrap text-sky sm:text-xl"
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                    initial={{ opacity: 0, scale: 0.85, rotate: f.r }}
                    animate={{ opacity: 1, scale: 1, rotate: f.r }}
                  >
                    {f.text}
                  </motion.span>
                ) : (
                  <motion.span
                    key={`noise-${i}`}
                    aria-hidden
                    className={cn(
                      "absolute whitespace-nowrap",
                      f.kind === "filler" && ["font-mono text-amber-soft/80 italic", f.size]
                    )}
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                    initial={{ opacity: 0, scale: 0.8, rotate: f.r }}
                    animate={{ opacity: 1, scale: 1, rotate: f.r, y: [0, -4, 0] }}
                    exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)", transition: { duration: 0.45 } }}
                    transition={{ y: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}
                  >
                    {f.kind === "filler" ? f.text : <Squiggle w={f.w} />}
                  </motion.span>
                )
              )}
          </AnimatePresence>

          {/* the clean line */}
          {phase === "clean" && (
            <div className="absolute inset-x-0 top-[12%] flex flex-col items-center gap-5 px-4 sm:top-[18%]">
              <p className="flex max-w-4xl flex-wrap justify-center gap-x-[0.3em] text-center font-sans text-[1.75rem] leading-tight font-medium sm:text-5xl">
                {LINE.map((word, i) => (
                  <motion.span
                    key={`keep-${i}`}
                    layoutId={`line-${i}`}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 140, damping: 20, mass: 0.9 }}
                  >
                    {word}
                  </motion.span>
                ))}
              </p>
              <motion.div
                className="flex flex-wrap items-center justify-center gap-3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                <span className="font-mono text-xs text-[#9fb2c8]">{FILLER_COUNT} fillers and repeats removed</span>
                <Badge variant="success" className="h-6 border-transparent bg-[#d8ecdf] px-2.5">
                  Meaning preserved
                </Badge>
              </motion.div>
            </div>
          )}
        </LayoutGroup>

        {phase === "idle" && (
          <p className="absolute inset-x-0 top-[38%] text-center font-mono text-sm text-[#9fb2c8]">
            Hold the button. The noise shows up here.
          </p>
        )}

        <p className="sr-only" aria-live="polite">
          {phase === "listening" ? "Listening." : phase === "clean" ? `Clean text: ${LINE.join(" ")}` : ""}
        </p>

        {/* the button */}
        <div className="absolute bottom-6 left-1/2 sm:bottom-8 flex -translate-x-1/2 flex-col items-center gap-3">
          <button
            type="button"
            aria-pressed={phase === "listening"}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              start();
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
              "relative grid size-28 touch-none place-items-center rounded-full bg-amber text-[#fff8ef] select-none sm:size-36",
              "shadow-[0_20px_50px_-12px_#000a] transition-transform duration-200 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-amber-soft",
              phase === "listening" && "scale-95"
            )}
          >
            {phase === "listening" && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full ring-2 ring-amber-soft"
                animate={{ scale: [1, 1.35], opacity: [0.8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <span className="font-sans text-base leading-tight font-semibold">
              {phase === "listening" ? (
                <>
                  Listening
                  <span className="block text-xs font-normal opacity-80">let go to write</span>
                </>
              ) : (
                "Hold to talk"
              )}
            </span>
          </button>
          <span className="hidden font-mono text-[11px] text-[#9fb2c8] sm:block">Keyboard: focus it and hold Space</span>
        </div>
      </div>
    </section>
  );
}
