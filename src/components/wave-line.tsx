"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const W = 1440;

/** A sine path two viewBox-widths long, so shifting it left by W loops seamlessly. */
function sine(y: number, amp: number, wavelength: number) {
  let d = `M 0 ${y}`;
  for (let x = 0; x <= W * 2; x += wavelength / 2) {
    const dir = (x / (wavelength / 2)) % 2 === 0 ? -1 : 1;
    d += ` Q ${x + wavelength / 4} ${y + dir * amp} ${x + wavelength / 2} ${y}`;
  }
  return d;
}

const LINES = [
  { y: 90, amp: 26, wl: 480, opacity: 0.55, dur: 26 },
  { y: 110, amp: 16, wl: 360, opacity: 0.3, dur: 34 },
  { y: 76, amp: 10, wl: 720, opacity: 0.2, dur: 44 },
];

/** Thin flowing amber lines: the WhisperFlow motif. Decorative only. */
export function WaveLine({ className, animated = true }: { className?: string; animated?: boolean }) {
  const reduce = useReducedMotion();
  const move = animated && !reduce;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${W} 200`}
      preserveAspectRatio="none"
      className={cn("pointer-events-none block w-full overflow-hidden", className)}
    >
      {LINES.map((l, i) => (
        <motion.path
          key={i}
          d={sine(l.y, l.amp, l.wl)}
          fill="none"
          stroke="var(--wf-amber)"
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
          opacity={l.opacity}
          animate={move ? { x: [0, -l.wl * Math.floor(W / l.wl)] } : { x: 0 }}
          transition={move ? { duration: l.dur, ease: "linear", repeat: Infinity } : undefined}
        />
      ))}
    </svg>
  );
}
