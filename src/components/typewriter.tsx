"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** How many characters of `text` are visible, growing by one every `speed` ms. Reduced motion: all at once. */
export function useTyped(text: string, speed: number, run = true) {
  const reduce = useReducedMotion();
  // the server renders the whole text, so the words read without script; the client restarts it
  const [count, setCount] = useState(run ? text.length : 0);

  useEffect(() => {
    if (!run) return setCount(0);
    if (reduce) return setCount(text.length);
    setCount(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, run, reduce]);

  return count;
}

export function Cursor({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "wf-cursor ml-[0.04em] inline-block h-[0.85em] w-[0.07em] translate-y-[0.08em] rounded-full bg-amber",
        className
      )}
    />
  );
}

type TypewriterProps = {
  text: string;
  /** ms per character */
  speed?: number;
  cursor?: boolean;
  onDone?: () => void;
  className?: string;
};

/** Types `text` out. Untyped characters stay invisible so the layout never jumps. */
export function Typewriter({ text, speed = 80, cursor = true, onDone, className }: TypewriterProps) {
  const count = useTyped(text, speed);
  const done = count >= text.length;

  useEffect(() => {
    if (done) onDone?.();
  }, [done, onDone]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, count)}
        {cursor && <Cursor />}
        <span className="invisible">{text.slice(count)}</span>
      </span>
    </span>
  );
}
