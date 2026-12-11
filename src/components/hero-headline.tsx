"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useState } from "react";
import { motion } from "framer-motion";
import { Typewriter } from "@/components/typewriter";

/** Left side of the hero: a slow 80ms/char headline, then the subline. */
export function HeroHeadline() {
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();

  return (
    <div>
      <p className="mb-6 font-mono text-xs tracking-wide text-muted-foreground uppercase">
        Voice dictation for developers and PMs
      </p>
      <h1 id="hero-title" className="font-serif text-[clamp(3rem,8vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.03em] whitespace-pre-line text-ink">
        <Typewriter text={"Speak.\nWe'll write it."} speed={80} onDone={() => setDone(true)} />
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={done || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 max-w-md text-lg leading-relaxed text-muted-foreground"
      >
        Think out loud. Get clean text, or a prompt your agent can run.
      </motion.p>
    </div>
  );
}
