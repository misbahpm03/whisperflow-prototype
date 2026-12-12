"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { planName } from "@/lib/billing";
import { useNow } from "@/lib/clock";
import { useAccount } from "@/lib/store";
import { SignOutDialog } from "@/components/app/sign-out-dialog";
import { cn } from "@/lib/utils";

/** The account button in the top bar: email, plan badge and Sign out (with a wipe warning). Escape or a click outside closes it. */
export function AccountMenu() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  // PRV-05: sign out warns first, because it wipes this device
  const [confirm, setConfirm] = useState(false);
  const clock = useNow();
  const panelId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!account) return null;

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] px-3 text-sm text-ink hover:bg-surface sm:px-4"
      >
        <span className="grid size-6 place-items-center rounded-full bg-ink font-mono text-[11px] text-sky uppercase" aria-hidden>
          {account.email[0]}
        </span>
        <span className="hidden max-w-[14rem] truncate sm:inline">{account.email}</span>
        <span className="sr-only sm:hidden">Account</span>
        <svg viewBox="0 0 12 12" aria-hidden className={cn("size-3 transition-transform duration-150", open && "rotate-180")}>
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-50 mt-2 w-72 rounded-2xl bg-surface p-4 shadow-[0_24px_48px_-20px_#14233b59] ring-1 ring-line"
        >
          <p className="wf-eyebrow text-[11px] text-muted-foreground">Signed in as</p>
          <p className="mt-1 truncate font-mono text-sm text-ink">{account.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant={planName(account.billing, clock) === "Free" ? "outline" : "amber"} className="h-6 px-2.5">
              {planName(account.billing, clock)} plan
            </Badge>
            {account.role === "owner" && (
              <Badge variant="outline" className="h-6 px-2.5">
                Team owner
              </Badge>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirm(true);
            }}
            className="mt-4 min-h-11 w-full rounded-full border border-[var(--line-strong)] text-sm font-medium text-ink hover:bg-sky"
          >
            Sign out
          </button>
        </div>
      )}
      <SignOutDialog open={confirm} onOpenChange={setConfirm} />
    </div>
  );
}
