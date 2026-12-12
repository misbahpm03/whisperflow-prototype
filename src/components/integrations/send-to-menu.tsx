"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Command } from "@/lib/integrations";
import { CHANNELS } from "@/lib/mock/integrations";

// The "Send to" menu on the latest result: the same flow as the voice commands, without speaking.
export function SendToMenu({ onPick }: { onPick: (cmd: Command) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const pick = (cmd: Command) => {
    setOpen(false);
    onPick(cmd);
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-sm font-medium text-ink"
      >
        Send to
        <svg aria-hidden viewBox="0 0 12 12" className="size-3">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul id={id} className="absolute left-0 z-20 mt-1 w-60 rounded-2xl bg-surface p-2 shadow-[0_24px_48px_-20px_#14233b59] ring-1 ring-line">
          {CHANNELS.map((c) => (
            <li key={c}>
              <button type="button" onClick={() => pick({ kind: "post", channel: c })} className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-ink hover:bg-sky">
                Team chat, #{c}
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => pick({ kind: "ticket" })} className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-ink hover:bg-sky">
              Issue tracker, new ticket
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
