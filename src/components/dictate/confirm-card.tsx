"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

// A confirm card: nothing leaves WhisperFlow until you confirm. Built for the integrations (step 14) and meant
// for Command Mode's confirm step (CMD-08, step 13) too. Focus moves to it; Esc cancels.
export function ConfirmCard({
  title,
  destination,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  children,
}: {
  title: string;
  destination: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onCancel();
        }
      }}
      className="rounded-2xl bg-surface p-5 shadow-[0_24px_48px_-28px_#14233b40] ring-2 ring-amber/50 sm:p-6"
    >
      <p className="wf-eyebrow text-[11px] text-muted-foreground">Confirm before sending</p>
      <h2 id={id} ref={heading} tabIndex={-1} className="mt-1 font-serif text-2xl text-ink">
        {title}
      </h2>
      <p className="mt-1 text-sm text-ink">
        To: <span className="font-semibold">{destination}</span>
      </p>
      <div className="mt-4">{children}</div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="button" size="lg" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button type="button" variant="quiet" size="lg" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Nothing is sent until you confirm. Esc cancels.</p>
    </section>
  );
}
