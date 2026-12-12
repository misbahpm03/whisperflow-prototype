"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { hasPro, startTrial } from "@/lib/billing";
import { now, useNow } from "@/lib/clock";
import { notify, toastOn } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { dueWarnings, FREE_LIMIT, nextReset, resetIn, thisWeek, weeklyWords } from "@/lib/usage";
import { cn } from "@/lib/utils";

// LIM-02 meter, LIM-03 warnings, LIM-04 soft landing. The counting itself lives in src/lib/usage.ts.

const fmt = (n: number) => n.toLocaleString("en-US");

/** This week's words for the signed-in account, and whether the Free limit applies. */
export function useWeekly() {
  const account = useAccount();
  const clock = useNow();
  if (!account) return { words: 0, limited: false, atLimit: false, left: FREE_LIMIT };
  const words = weeklyWords(account.history, account.usage, clock);
  const limited = !hasPro(account.billing, clock);
  return { words, limited, atLimit: limited && words >= FREE_LIMIT, left: Math.max(0, FREE_LIMIT - words) };
}

export function UsageMeter({ size = "bar" }: { size?: "bar" | "card" }) {
  const { words, limited, atLimit } = useWeekly();
  if (!limited) {
    return size === "bar" ? <span className="hidden text-sm text-muted-foreground lg:inline">No weekly limit</span> : null;
  }
  const pct = Math.min(100, (words / FREE_LIMIT) * 100);
  const label = `${fmt(words)} of ${fmt(FREE_LIMIT)} words this week`;
  const bar = (
    <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-[#dde8f3]">
      <span className={cn("absolute inset-y-0 left-0 rounded-full", atLimit ? "bg-ink" : "bg-amber")} style={{ width: `${pct}%` }} />
      {/* ticks at the two warnings */}
      <span aria-hidden className="absolute inset-y-0 left-[80%] w-px bg-ink/40" />
      <span aria-hidden className="absolute inset-y-0 left-[95%] w-px bg-ink/40" />
    </span>
  );
  const meter = (
    <span
      role="meter"
      aria-valuemin={0}
      aria-valuemax={FREE_LIMIT}
      aria-valuenow={Math.min(words, FREE_LIMIT)}
      aria-valuetext={`${label}. Resets Monday.`}
      aria-label="Weekly words"
      className="block"
    >
      {bar}
    </span>
  );

  if (size === "card") {
    return (
      <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-medium text-ink">{label}</p>
          <p className="text-sm text-muted-foreground">Resets Monday</p>
        </div>
        <div className="mt-3">{meter}</div>
        {atLimit && <p className="mt-3 text-sm text-ink">You&apos;ve used this week&apos;s free words. Upgrade or start the trial to keep going.</p>}
      </div>
    );
  }
  return (
    <span tabIndex={0} className="group relative flex w-24 flex-col gap-1 rounded-lg px-2 py-1 sm:w-48">
      <span className="text-xs font-medium whitespace-nowrap text-ink">
        <span className="sm:hidden">
          {fmt(words)} / {fmt(FREE_LIMIT)}
        </span>
        <span className="hidden sm:inline">{label}</span>
      </span>
      {meter}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-sky opacity-0 group-hover:opacity-100 group-focus:opacity-100"
      >
        Resets Monday
      </span>
    </span>
  );
}

/** LIM-03: one toast at 80% and one at 95%, once each per week, remembered across reloads. */
export function UsageWatch() {
  const account = useAccount();
  const updateUsage = useAppStore((s) => s.updateUsage);
  const { words, limited, left } = useWeekly();
  const clock = useNow();
  const usage = account?.usage;

  useEffect(() => {
    if (!usage || !limited) return;
    const due = dueWarnings(words, usage, clock);
    if (!due.length) return;
    const top = Math.max(...due);
    // NOT-04: with warning toasts off, LimitNotice shows the same warning on the page
    if (toastOn("warnings"))
      notify.info(`You've used ${Math.round(top * 100)}% of this week's free words. ${fmt(left)} left.`, {
        description: "Free words reset Monday. A dictation in progress always finishes.",
      });
    updateUsage((u) => {
      const w = thisWeek(u, now());
      return { ...w, warned: [...new Set([...w.warned, ...due])] };
    });
    // clock is a new Date each render; the words and the week key are what matter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, limited, usage, left, updateUsage]);

  return null;
}

/** NOT-04: the 80% and 95% warnings stay on the page when their toasts are off. */
export function LimitNotice() {
  const account = useAccount();
  const { words, limited, left } = useWeekly();
  const clock = useNow();
  if (!account || !limited || account.settings.notify?.toasts.warnings !== false) return null;
  const warned = thisWeek(account.usage, clock).warned;
  if (!warned.length) return null;
  return (
    <p role="status" className="mb-6 rounded-2xl bg-[#f6e3c6] px-5 py-3 text-sm text-ink ring-1 ring-amber/40">
      You&apos;ve used {Math.round((words / FREE_LIMIT) * 100)}% of this week&apos;s free words. {fmt(left)} left. Free words reset Monday.
    </p>
  );
}

/** LIM-04: shown on Dictate when a new dictation is tried at the limit. */
export function SoftLanding() {
  const account = useAccount();
  const updateBilling = useAppStore((s) => s.updateBilling);
  const clock = useNow();
  const reset = nextReset(clock);
  const when = `${reset.toLocaleDateString("en-US", { weekday: "long" })} at ${reset.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  return (
    <div role="alert" className="rounded-2xl bg-[#f6e3c6] p-5 ring-1 ring-amber/40">
      <p className="font-semibold text-ink">You&apos;ve used this week&apos;s 2,000 free words</p>
      <p className="mt-1 text-sm text-ink">
        Free words reset {when}, {resetIn(clock)}. Your last dictation finished and is in History. Paste last and History still work.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/billing" className={cn(buttonVariants(), "h-11 px-5")}>
          Upgrade
        </Link>
        {!account?.billing.trialUsed && (
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            onClick={() => {
              updateBilling((b) => startTrial(b, now()));
              notify.success("Your Pro trial has started", { description: "14 days of Pro, no weekly limit, no card needed." });
            }}
          >
            Start free trial
          </Button>
        )}
      </div>
    </div>
  );
}
