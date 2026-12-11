"use client";

import { motion } from "framer-motion";
import { Cursor, useTyped } from "@/components/typewriter";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const LEAD = "Speak.\nWe'll ";
const MARK = "write it.";
const TEXT = LEAD + MARK;

/** The hero h1: the category line, then "Speak. We'll write it." typed slowly (80ms a letter), and a pen stroke under "write it.". */
export function HeroHeadline() {
  const reduce = useReducedMotion();
  const count = useTyped(TEXT, 80);
  const done = count >= TEXT.length;
  const a = Math.min(count, LEAD.length);
  const b = Math.max(0, count - LEAD.length);

  return (
    <h1
      id="hero-title"
      data-enter-whole
      className="font-serif text-[clamp(3rem,7.6vw,6.5rem)] leading-[0.98] font-normal tracking-[-0.03em] text-ink"
    >
      <span className="mb-5 block font-mono sm:mb-7 text-xs leading-normal font-normal tracking-wide text-muted-foreground uppercase">
        Voice dictation for developers and PMs
      </span>
      <span className="sr-only">{TEXT}</span>
      <span aria-hidden className="whitespace-pre-line">
        {LEAD.slice(0, a)}
        {!done && a < LEAD.length && <Cursor />}
        <span className="invisible">{LEAD.slice(a)}</span>
        <span className="relative inline-block">
          {MARK.slice(0, b)}
          {(done || b > 0) && <Cursor />}
          <span className="invisible">{MARK.slice(b)}</span>
          {/* the pen stroke: drawn once the line is typed */}
          <svg
            viewBox="0 0 300 24"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-[0.14em] left-0 h-[0.22em] w-[96%] overflow-visible"
          >
            <motion.path
              d="M4 15 C 60 7, 120 19, 180 11 S 270 8, 296 13"
              fill="none"
              stroke="var(--wf-amber)"
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { pathLength: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.1 } }}
            />
          </svg>
        </span>
      </span>
    </h1>
  );
}
