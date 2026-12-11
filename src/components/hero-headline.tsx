"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Typewriter } from "@/components/typewriter";

/** Left side of the hero: a slow 80ms/char headline, then the subline. */
export function HeroHeadline() {
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">
        Hold <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">⌥ Space</kbd> and talk
      </p>
      <h1 className="font-serif text-[clamp(3rem,8vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.03em] whitespace-pre-line text-ink">
        <Typewriter text={"Speak.\nWe'll write it."} speed={80} onDone={() => setDone(true)} />
      </h1>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={done ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 max-w-md text-lg leading-relaxed text-muted-foreground"
      >
        Think out loud. Get clean text, or a prompt your agent can run.
      </motion.p>
    </div>
  );
}
