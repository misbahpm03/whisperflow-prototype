"use client";

import { Cursor, useTyped } from "@/components/typewriter";

const LEAD = "Speak.\nWe'll ";
const MARK = "write it.";
const TEXT = LEAD + MARK;

/** The hero h1: the category line, then "Speak. We'll write it." typed slowly (80ms a letter), and a pen stroke under "write it.". */
export function HeroHeadline() {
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
        <span className={done ? "wf-stroke is-drawn" : "wf-stroke"}>
          {MARK.slice(0, b)}
          <span className="invisible">{MARK.slice(b)}</span>
        </span>
        {(done || b > 0) && <Cursor />}
      </span>
    </h1>
  );
}
