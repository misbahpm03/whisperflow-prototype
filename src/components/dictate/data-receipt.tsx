"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PROVIDERS } from "@/lib/mock/settings";
import { useAccount } from "@/lib/store";
import { effectiveSettings } from "@/lib/policy";
import { cn } from "@/lib/utils";

// PRV-03: one dictation's data receipt: where it went, what was kept, and whether it was used for training.
export function DataReceipt({ mode, className }: { mode: "dictation" | "prompt" | "file"; className?: string }) {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  // ADM-03: a team can lock training off
  const training = account ? effectiveSettings(account).settings.training : false;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [open]);

  return (
    <div className={cn("relative", className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="m-link inline-flex min-h-11 items-center text-sm text-ink"
      >
        Data receipt
      </button>
      {open && (
        <div id={id} role="note" className="absolute left-0 z-20 mt-1 w-[min(22rem,80vw)] rounded-2xl bg-surface p-4 text-sm shadow-[0_24px_48px_-20px_#14233b59] ring-1 ring-line">
          <p className="font-semibold text-ink">Data receipt</p>
          <dl className="mt-2 space-y-2 text-ink">
            <div>
              <dt className="text-xs text-muted-foreground">Where it went</dt>
              <dd>
                Speech: {PROVIDERS.speech.name}, {PROVIDERS.speech.region}
                <br />
                Clean-up{mode === "prompt" ? " and prompt" : ""}: {PROVIDERS.cleanup.name}, {PROVIDERS.cleanup.region}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">What was kept</dt>
              <dd>
                Text: on this device, in History
                <br />
                Audio: on this device only, for 7 days
                <br />
                In the cloud: nothing
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Used for training</dt>
              <dd>{training ? "Yes. You turned on \"Help improve WhisperFlow\" in Settings." : "No. We never train on your words unless you turn it on."}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
