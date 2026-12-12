"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

// CAP-03: a small pill that shows recording (timer and level), processing, done or cancelled. Drag it
// anywhere on screen (or focus it and use the arrow keys); its place is saved per account.

export type PillPhase = "idle" | "recording" | "processing" | "done" | "cancelled" | "silent" | "short";

type Props = {
  phase: PillPhase;
  elapsedMs: number;
  doneText: string;
  hotkey: string;
  pos: { x: number; y: number } | null;
  /** Prompt Mode: the pill says "Prompt" while recording */
  prompt?: boolean;
  /** CAP-02: hands-free shows its own label, so it isn't forgotten */
  handsFree?: boolean;
  /** CAP-08: 30 seconds before the 5 minute limit */
  warn?: boolean;
  /** SET-02: the active mic */
  mic?: string;
  /** ACC-02: about 1.5 times larger with a high-contrast outline, and the state in words beside it */
  large?: boolean;
  textStatus?: boolean;
  onMove: (pos: { x: number; y: number }) => void;
};

const BARS = [0.55, 0.9, 0.7, 1, 0.6, 0.85, 0.5];
const time = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

export function OverlayPill({ phase, elapsedMs, doneText, hotkey, pos, prompt, handsFree, warn, mic, large, textStatus, onMove }: Props) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null);

  // the saved spot, or bottom centre; always kept inside the window
  useEffect(() => {
    const fit = () => {
      const w = pill.current?.offsetWidth ?? 240;
      const h = pill.current?.offsetHeight ?? 44;
      // default: bottom centre on a wide screen; on a phone the bottom-right corner, clear of the content column
      const phone = innerWidth < 768;
      const base = pos ?? (phone ? { x: innerWidth - w - 12, y: innerHeight - h - 16 } : { x: (innerWidth - w) / 2, y: innerHeight - h - 88 });
      setPlace({ x: Math.min(Math.max(8, base.x), innerWidth - w - 8), y: Math.min(Math.max(72, base.y), innerHeight - h - 8) });
    };
    // after paint, so the width of the new state (recording is wider) is measured
    const raf = requestAnimationFrame(fit);
    addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit);
    };
  }, [pos, phase, large, textStatus]);

  const commit = () => {
    const r = pill.current?.getBoundingClientRect();
    if (!r) return;
    x.set(0);
    y.set(0);
    onMove({ x: Math.round(r.left), y: Math.round(r.top) });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 48 : 16;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d || !place) return;
    e.preventDefault();
    onMove({ x: place.x + d[0], y: place.y + d[1] });
  };

  const label = {
    idle: `Ready`,
    recording: "Recording",
    processing: "Processing",
    done: doneText,
    cancelled: "Cancelled",
    silent: "Didn't hear anything",
    short: "Hold a little longer",
  }[phase];

  return (
    <div ref={box} aria-hidden={false} className="pointer-events-none fixed inset-0 z-40">
      <motion.div
        ref={pill}
        drag
        dragMomentum={false}
        dragElastic={0}
        dragConstraints={box}
        onDragEnd={commit}
        style={{ x, y, left: place?.x ?? -9999, top: place?.y ?? -9999 }}
        tabIndex={0}
        role="group"
        aria-label="Dictation status. Drag it, or use the arrow keys to move it."
        onKeyDown={onKey}
        className={cn(
          "pointer-events-auto absolute flex cursor-grab touch-none items-center rounded-full font-medium shadow-[0_16px_32px_-12px_#14233b80] select-none active:cursor-grabbing",
          large ? "h-16 gap-4 px-6 text-lg outline-3 outline-offset-2 outline-ink" : "h-11 gap-3 px-4 text-sm",
          phase === "recording" ? "bg-ink text-sky" : "bg-surface text-ink ring-1 ring-[var(--line-strong)]",
          large && phase === "recording" && "outline-amber-soft"
        )}
      >
        {phase === "recording" && (
          <>
            <span aria-hidden className={cn("rounded-full bg-[#e25b52]", large ? "size-4" : "size-2.5")} />
            {prompt && <span className="rounded-full bg-amber-soft px-2 py-0.5 text-xs font-semibold text-ink">Prompt</span>}
            {handsFree && <span className="rounded-full bg-amber-soft px-2 py-0.5 text-xs font-semibold text-ink">Hands-free</span>}
            {warn && <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-semibold text-[#fff8ef]">30 seconds left</span>}
            <span className="font-mono tabular-nums">{time(elapsedMs)}</span>
            <span aria-hidden className="flex h-5 items-center gap-[3px]">
              {BARS.map((b, i) => {
                const h = reduce ? b : 0.25 + 0.75 * Math.abs(Math.sin(elapsedMs / (140 + i * 23) + i));
                return <span key={i} className={cn("rounded-full bg-amber-soft", large ? "w-[5px]" : "w-[3px]")} style={{ height: `${Math.round(h * (large ? 30 : 20))}px` }} />;
              })}
            </span>
            {mic && <span className="hidden text-xs font-normal text-sky/80 sm:inline">{mic}</span>}
          </>
        )}
        {phase === "processing" && (
          <>
            <span aria-hidden className={cn("rounded-full border-2 border-amber border-t-transparent", large ? "size-5" : "size-3", !reduce && "animate-spin")} />
            Processing
          </>
        )}
        {phase !== "recording" && phase !== "processing" && (
          <>
            <span
              aria-hidden
              className={cn(
                "size-2.5 rounded-full",
                phase === "done" ? "bg-success" : phase === "idle" ? "bg-[var(--line-strong)]" : "bg-amber"
              )}
            />
            <span className="whitespace-nowrap">{label}</span>
            {phase === "idle" && <span className="hidden font-mono text-xs text-muted-foreground md:inline">hold {hotkey}</span>}
          </>
        )}
        {/* ACC-02: the state in words, for anyone who doesn't rely on colour or icons */}
        {textStatus && (phase === "recording" || phase === "processing") && (
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-ink ring-1 ring-ink">
            {phase === "recording" ? (handsFree ? "Hands-free on" : prompt ? "Recording a prompt" : "Recording") : "Processing"}
          </span>
        )}
      </motion.div>
    </div>
  );
}
