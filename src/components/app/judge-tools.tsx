"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { failNextRenewal, hasPro, teamStatus } from "@/lib/billing";
import { addWords, weeklyWords } from "@/lib/usage";
import { weeklySummary } from "@/lib/emails";
import { useSendEmail } from "@/components/outbox/email-watch";
import { now } from "@/lib/clock";
import { cn } from "@/lib/utils";
import { notify } from "@/lib/notify";
import { useOnline } from "@/lib/online";
import { useAppStore } from "@/lib/store";

// The Judge tools drawer from docs/prototype-scope.md section 2. Buttons arrive with the steps that need them.
const LATER: { label: string; step: number }[] = [];

export function JudgeTools() {
  const dialog = useRef<HTMLDialogElement>(null);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const demoOffline = useAppStore((s) => s.demoOffline);
  const setDemoOffline = useAppStore((s) => s.setDemoOffline);
  const speechOutage = useAppStore((s) => s.speechOutage);
  const setSpeechOutage = useAppStore((s) => s.setSpeechOutage);
  const online = useOnline();
  const router = useRouter();
  const clockDays = useAppStore((s) => s.clockOffsetDays);
  const setClockOffset = useAppStore((s) => s.setClockOffset);
  const updateBilling = useAppStore((s) => s.updateBilling);
  const updateUsage = useAppStore((s) => s.updateUsage);
  const sendEmail = useSendEmail();
  const billingOf = () => {
    const st = useAppStore.getState();
    return st.session ? st.accounts[st.session]?.billing : null;
  };

  /** BIL-03: move the demo clock to the moment the trial ends. */
  const jumpToTrialEnd = () => {
    const b = billingOf();
    const st = useAppStore.getState();
    const team = st.session ? st.accounts[st.session]?.team : null;
    // the personal trial first; otherwise a team's 14-day trial (BIL-10)
    const personal = b?.status === "trialing" && b.trialEnd && new Date(b.trialEnd) > now() ? b.trialEnd : null;
    const teamEnd = team && teamStatus(team.sub, now()) === "trialing" ? team.sub.trialEnd : null;
    const end = personal ?? teamEnd;
    if (!end) {
      return notify.info("No trial running", { description: "Start the 14-day trial on Plan and billing, or create a team, first." });
    }
    const days = Math.max(0, Math.ceil((new Date(end).getTime() - now().getTime()) / 864e5));
    setClockOffset(clockDays + days);
    router.push(personal ? "/billing" : "/team");
    notify.info(personal ? "It's day 14 of the trial" : "It's day 14 of the team trial", { description: `The demo clock moved ${days} days ahead.` });
  };

  /** LIM-01: raise this week's count by 250 words (from 1,200: 1,450, 1,700, 1,950, 2,200). */
  const add250 = () => {
    updateUsage((u) => addWords(u, 250, now()));
    const st = useAppStore.getState();
    const a = st.session ? st.accounts[st.session] : null;
    if (!a) return;
    const w = weeklyWords(a.history, a.usage, now());
    notify.success("Added 250 words", { description: `${w.toLocaleString("en-US")} of 2,000 words this week.` });
  };

  /** BIL-07: move the clock to the end of the paid period, so a scheduled change (or a cancel) applies. */
  const jumpToPeriodEnd = () => {
    const b = billingOf();
    if (!b?.periodEnd || (b.status !== "active" && b.status !== "canceling")) {
      return notify.info("No paid period running", { description: "Check out a plan on Plan and billing first." });
    }
    const days = Math.max(0, Math.ceil((new Date(b.periodEnd).getTime() - now().getTime()) / 864e5));
    setClockOffset(clockDays + days);
    router.push("/billing");
    notify.info("It's the end of the billing period", { description: `The demo clock moved ${days} days ahead.` });
  };

  /** LIM-06: extreme use on a paid plan shows a calm notice and never blocks. */
  const extremeUse = () => {
    const st = useAppStore.getState();
    const a = st.session ? st.accounts[st.session] : null;
    if (!a) return;
    if (!hasPro(a.billing, now())) {
      return notify.info("Fair use is for Pro and Team", { description: "Free has its 2,000-word weekly limit instead." });
    }
    st.patchAccount(() => ({ fairUseNotice: true }));
    notify.info("Extreme use simulated", { description: "A calm notice shows. Dictation keeps working." });
  };

  /** BIL-05: the next renewal fails and the grace period starts. */
  const failRenewal = () => {
    const b = billingOf();
    if (b?.status !== "active" && b?.status !== "canceling") {
      return notify.info("Needs a paid plan", { description: "Check out with a test card first, then fail the renewal." });
    }
    updateBilling((x) => failNextRenewal(x, now()));
    notify.info("The renewal failed", { description: "You keep Pro while we retry for 7 days." });
  };

  // the drawer is modal, so close it first: then the toast and its link can be reached
  const closeThen = (fn: () => void) => {
    dialog.current?.close();
    fn();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="fixed bottom-4 left-4 z-40 flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-sky shadow-[0_12px_24px_-12px_#14233b99]"
      >
        <svg viewBox="0 0 16 16" aria-hidden className="size-4">
          <path d="M3 4h10M3 8h10M3 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="6" cy="4" r="1.6" fill="var(--wf-ink)" stroke="currentColor" />
          <circle cx="10" cy="8" r="1.6" fill="var(--wf-ink)" stroke="currentColor" />
          <circle cx="5" cy="12" r="1.6" fill="var(--wf-ink)" stroke="currentColor" />
        </svg>
        Judge tools
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="judge-title"
        className="wf-drawer m-0 h-dvh max-h-none w-[min(24rem,100vw)] max-w-none bg-surface p-0 text-ink"
      >
        <div className="flex h-full flex-col gap-6 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="judge-title" className="font-serif text-2xl">
                Judge tools
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Reach the time-based and failure states without waiting for them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--line-strong)]"
              aria-label="Close Judge tools"
            >
              <svg viewBox="0 0 12 12" aria-hidden className="size-3">
                <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <ul className="space-y-2">
            {LATER.map((t) => (
              <li key={t.label}>
                <button
                  type="button"
                  disabled
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--line-strong)] px-4 text-left text-sm text-muted-foreground"
                >
                  {t.label}
                  <span className="font-mono text-[11px] whitespace-nowrap">Comes in step {t.step}</span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => closeThen(add250)}
                className="flex min-h-12 w-full items-center rounded-xl border border-[var(--line-strong)] px-4 text-left text-sm font-medium text-ink"
              >
                Add 250 words
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => closeThen(jumpToTrialEnd)}
                className="flex min-h-12 w-full items-center rounded-xl border border-[var(--line-strong)] px-4 text-left text-sm font-medium text-ink"
              >
                Jump to day 14 of the trial
              </button>
            </li>
            <li>
              <button
                type="button"
                aria-pressed={demoOffline}
                onClick={() =>
                  closeThen(() => {
                    setDemoOffline(!demoOffline);
                    if (demoOffline) notify.success("Back online", { description: "Anything saved offline retries now." });
                    else notify.info("You're offline", { description: "Dictate on the Dictate page. It saves and retries when you're back." });
                  })
                }
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-left text-sm font-medium",
                  demoOffline ? "bg-[#f6e3c6] text-ink ring-1 ring-amber/40" : "border border-[var(--line-strong)] text-ink"
                )}
              >
                {demoOffline ? "Go back online" : "Go offline"}
                <span className="font-mono text-[11px] font-normal">{online ? "online" : "offline"}</span>
              </button>
            </li>
            <li>
              {/* SUP-04 */}
              <button
                type="button"
                aria-pressed={speechOutage}
                onClick={() =>
                  closeThen(() => {
                    setSpeechOutage(!speechOutage);
                    if (speechOutage) notify.success("Speech provider is back", { description: "Saved dictations retry now and go to History." });
                    else notify.info("Speech provider outage", { description: "Dictations are kept on this device and retried when it's back." });
                  })
                }
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-left text-sm font-medium",
                  speechOutage ? "bg-[#f6e3c6] text-ink ring-1 ring-amber/40" : "border border-[var(--line-strong)] text-ink"
                )}
              >
                {speechOutage ? "End the speech provider outage" : "Speech provider outage"}
                <span className="font-mono text-[11px] font-normal">{speechOutage ? "down" : "up"}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => closeThen(jumpToPeriodEnd)}
                className="flex min-h-12 w-full items-center rounded-xl border border-[var(--line-strong)] px-4 text-left text-sm font-medium text-ink"
              >
                Jump to period end
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => closeThen(extremeUse)}
                className="flex min-h-12 w-full items-center rounded-xl border border-[var(--line-strong)] px-4 text-left text-sm font-medium text-ink"
              >
                Simulate extreme use
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => closeThen(failRenewal)}
                className="flex min-h-12 w-full items-center rounded-xl border border-[var(--line-strong)] px-4 text-left text-sm font-medium text-ink"
              >
                Fail the next renewal
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  closeThen(() => {
                    resetDemoData();
                    notify.success("Demo data reset", {
                      description: "Both accounts are back to the starting state. You are still signed in.",
                    });
                  })
                }
                className="flex min-h-12 w-full items-center rounded-xl bg-ink px-4 text-left text-sm font-medium text-sky"
              >
                Reset demo data
              </button>
            </li>
          </ul>

          <div className="flex items-center justify-between gap-3 border-t border-line pt-5 text-sm">
            <span className="text-muted-foreground">
              Demo clock: <span className="font-mono text-ink">{clockDays === 0 ? "today" : `today + ${clockDays} days`}</span>
            </span>
            <button
              type="button"
              onClick={() => closeThen(() => setClockOffset(clockDays + 7))}
              className="m-link min-h-11 text-sm text-ink"
            >
              Move 1 week ahead
            </button>
          </div>

          {/* NOT-03 */}
          <div className="border-t border-line pt-5">
            <button
              type="button"
              onClick={() =>
                closeThen(() => {
                  const st = useAppStore.getState();
                  const a = st.session ? st.accounts[st.session] : null;
                  if (!a) return;
                  if (a.settings.notify?.emails.summary === false) return notify.info("Summary emails are off", { description: "Turn them on in Settings, Notifications." });
                  sendEmail([{ ...weeklySummary(a, now()), key: `weekly:${Date.now()}` }]);
                })
              }
              className="m-link min-h-11 text-sm font-medium text-ink"
            >
              Send this week&apos;s summary
            </button>
          </div>

          {/* ADM-05: the internal console is reached only from here */}
          <div className="border-t border-line pt-5">
            <button type="button" onClick={() => closeThen(() => router.push("/console"))} className="m-link min-h-11 text-sm font-medium text-ink">
              Support console (internal)
            </button>
          </div>

          <div className="border-t border-line pt-5">
            <p className="text-sm text-muted-foreground">See how an error toast links to its help guide.</p>
            <button
              type="button"
              onClick={() =>
                closeThen(() =>
                  notify.error("Your dictation did not paste", "pasting-fails", {
                    description: "This is a sample error. Your words are safe in History.",
                  })
                )
              }
              className="mt-3 flex min-h-12 w-full items-center rounded-xl border border-[#8f1c15]/40 px-4 text-left text-sm font-medium text-[#8f1c15]"
            >
              Show a sample error
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
