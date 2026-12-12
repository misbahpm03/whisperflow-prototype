"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { badgeText, hasPro, longDate, resolve, trialExpired } from "@/lib/billing";
import { now, useNow } from "@/lib/clock";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// The parts of billing that live in the app shell: the plan badge, the failed-payment banner, and the watcher
// that applies what the demo clock causes on its own (grace runs out, a cancel takes effect).

export function PlanBadge() {
  const account = useAccount();
  const clock = useNow();
  if (!account) return null;
  const b = account.billing;
  const text = badgeText(b, clock);
  const warn = b.status === "past_due" || trialExpired(b, clock);
  return (
    <Link
      href="/billing"
      aria-label={`Plan: ${text}. Open Plan and billing.`}
      className={cn(
        "hidden min-h-11 items-center rounded-full px-3 text-xs font-semibold whitespace-nowrap sm:inline-flex",
        warn ? "bg-[#f6e3c6] text-ink ring-1 ring-amber/40" : hasPro(b, clock) ? "bg-amber-soft/50 text-ink" : "bg-[#dde8f3] text-ink"
      )}
    >
      {text}
    </Link>
  );
}

/** BIL-05: shown on every app page while a renewal is failing. */
/** LIM-06: extreme use on a paid plan gets a calm note, never a block. */
export function FairUseNotice() {
  const account = useAccount();
  const patchAccount = useAppStore((s) => s.patchAccount);
  if (!account?.fairUseNotice) return null;
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-5 py-4 text-sm text-ink ring-1 ring-line">
      <p className="max-w-2xl">
        <span className="font-semibold">You dictated over 200,000 words this week.</span> That&apos;s fine: Pro has no weekly limit, and nothing is
        blocked. We may email you to check it&apos;s you.
      </p>
      <button type="button" className="m-link min-h-11 text-sm" onClick={() => patchAccount(() => ({ fairUseNotice: false }))}>
        Dismiss
      </button>
    </div>
  );
}

export function PastDueBanner() {
  const account = useAccount();
  const openCheckout = useAppStore((s) => s.openCheckout);
  const b = account?.billing;
  if (!b || b.status !== "past_due") return null;
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink ring-1 ring-amber/40">
      <p>
        <span className="font-semibold">We couldn&apos;t charge your card.</span> You keep Pro while we retry for 7 days, until{" "}
        {longDate(b.graceEnd)}.
      </p>
      <Button type="button" className="h-11 px-5" onClick={() => openCheckout(b.plan ?? "pro_monthly")}>
        Update card
      </Button>
    </div>
  );
}

/** Applies resolve() when the clock or the plan changes, and says what happened. */
export function BillingWatch() {
  const account = useAccount();
  const offset = useAppStore((s) => s.clockOffsetDays);
  const updateBilling = useAppStore((s) => s.updateBilling);
  const billing = account?.billing;

  useEffect(() => {
    if (!billing) return;
    const next = resolve(billing, now());
    if (next === billing) return;
    updateBilling(() => next);
    // BIL-07: a scheduled downgrade started at the period end
    if (billing.scheduled && !next.scheduled && next.status === "active") {
      notify.info("Your plan changed", { description: `${billing.scheduled.label} starts today, as scheduled.` });
    } else if (next.droppedBecause === "payment") {
      notify.info("You're on Free now", { description: "We couldn't charge your card for 7 days. Your history, dictionary and settings are kept." });
    } else if (next.droppedBecause === "canceled") {
      notify.info("Your plan has ended", { description: "You're on Free now. Nothing was deleted." });
    }
  }, [billing, offset, updateBilling]);

  return null;
}
