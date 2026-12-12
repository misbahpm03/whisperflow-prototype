"use client";

import { UsageMeter } from "@/components/usage/usage";
import { TeamBilling } from "@/components/team/team-billing";
import { useId, useState } from "react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  cancel,
  changeKind,
  COUNTRIES,
  daysLeft,
  keepCurrentPlan,
  dropToFree,
  hasPro,
  longDate,
  money,
  reactivate,
  refund,
  refundCheck,
  startTrial,
  trialExpired,
} from "@/lib/billing";
import { now, useNow } from "@/lib/clock";
import { PLANS, PRICES_NOTE, type Billing, type PlanId } from "@/lib/mock/plans";
import { priceFor, REGIONAL } from "@/lib/mock/regional";
import { PLAN_NAME, PlanChangeDialog } from "@/components/billing/plan-change";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// Plan and billing (build step 5): BIL-01 plans, BIL-02 checkout, BIL-03 trial, BIL-05 grace, BIL-06 cancel and
// come back, BIL-08 refund. Every transaction is fake. Manage billing (BIL-04) and team seats (BIL-10) come later.

const REASONS = ["Too expensive", "Not using it enough", "Missing a feature", "Switching tools"];
const PLAN_LABEL = { pro_monthly: "Pro, monthly", pro_annual: "Pro, billed annually", team: "Team, billed annually" } as const;
// LIM-06: paid plans have no weekly limit, and fair use never blocks
const FAIR_USE =
  "Pro has no weekly word limit. If use is extreme (for example 200,000 words a week) we may reach out to check it is you. We never block you.";

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function BillingScreen() {
  const account = useAccount();
  const clock = useNow();
  const updateBilling = useAppStore((s) => s.updateBilling);
  const openCheckout = useAppStore((s) => s.openCheckout);
  const [period, setPeriod] = useState<Billing>("annual");
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  // BIL-07: the plan the change dialog is for
  const [changeTo, setChangeTo] = useState<PlanId | null>(null);
  const ids = { note: useId(), reason: useId() };

  if (!account) return null;
  const b = account.billing;
  const ownsTeam = account.team?.members.find((m) => m.you)?.role === "owner";
  const pro = hasPro(b, clock);
  const expired = trialExpired(b, clock);
  const refundable = refundCheck(b, clock);
  const proPlan = period === "monthly" ? "pro_monthly" : "pro_annual";
  const say = (s: string) => setAnnounce(s);

  const beginTrial = () => {
    updateBilling((x) => startTrial(x, now()));
    say("Your 14-day Pro trial has started.");
    notify.success("Your Pro trial has started", { description: "14 days of Pro, no card needed." });
  };

  const continueFree = () => {
    updateBilling((x) => dropToFree(x, "trial"));
    say("You're on Free. Nothing was deleted.");
    notify.info("You're on Free", { description: "Nothing was deleted. Upgrade any time." });
  };

  const confirmCancel = () => {
    if (!reason) {
      setReasonError(true);
      say("Pick a reason first.");
      return;
    }
    updateBilling((x) => cancel(x, reason, note.trim()));
    setSurveyOpen(false);
    say(`Canceled. You keep Pro until ${longDate(b.periodEnd)}.`);
    notify.success("Plan canceled", { description: `You keep Pro until ${longDate(b.periodEnd)}. Reactivate any time before then.` });
  };

  const doReactivate = () => {
    updateBilling(reactivate);
    say("Reactivated. Your plan renews as before.");
    notify.success("Welcome back", { description: `Your plan renews on ${longDate(b.periodEnd)}.` });
  };

  const doRefund = () => {
    if (!refundable.ok) return;
    const amount = money(refundable.payment.cents);
    updateBilling((x) => refund(x, now()));
    setRefundOpen(false);
    say(`Refunded ${amount}. You're on Free.`);
    notify.success("Refund on its way", { description: `${amount} back to your test card. You're on Free now. Nothing was deleted.` });
  };

  // the current plan in one sentence
  const status = (() => {
    if (b.status === "trialing" && !expired) {
      const d = daysLeft(b.trialEnd, clock);
      return `${d} ${d === 1 ? "day" : "days"} left in your trial. Pro is on until ${longDate(b.trialEnd)}.`;
    }
    if (b.status === "active") return `${PLAN_LABEL[b.plan!]}. Renews on ${longDate(b.periodEnd)}.`;
    if (b.status === "canceling") return `Canceled. ${b.plan === "team" ? "Team" : "Pro"} until ${longDate(b.periodEnd)}.`;
    if (b.status === "past_due") return `Payment failed. You keep Pro while we retry until ${longDate(b.graceEnd)}.`;
    if (expired) return "Your trial has ended.";
    return "Free: 2,000 words a week.";
  })();

  const dropped = b.status === "free" && b.droppedBecause;
  const droppedText = {
    trial: "Your trial ended and you're on Free. Nothing was deleted.",
    payment: "We couldn't charge your card for 7 days, so you're on Free now. Your history, dictionary and settings are kept.",
    canceled: "Your plan ended and you're on Free. Nothing was deleted.",
    refund: "Your first payment was refunded and you're on Free. Nothing was deleted.",
  };

  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-4xl text-ink">Plan and billing</h1>
      {/* LIM-02: the Free plan's weekly meter */}
      {!pro && (
        <div className="mt-6">
          <UsageMeter size="card" />
        </div>
      )}

      {/* BIL-10: the owner pays for the team */}
      {ownsTeam && (
        <div className="mt-8">
          <TeamBilling team={account.team!} canPay />
        </div>
      )}

      {expired && (
        <Card className="mt-8 gap-3 border-0 bg-[#f6e3c6] px-6 py-6 ring-1 ring-amber/40 sm:px-8">
          <h2 className="font-serif text-2xl text-ink">Your 14-day trial has ended</h2>
          <p className="leading-relaxed text-ink">
            Pick a plan to keep Pro, or continue on Free. Nothing is deleted, and any dictation in progress finishes.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button type="button" size="lg" onClick={() => openCheckout(proPlan)}>
              Choose Pro
            </Button>
            <Button type="button" variant="quiet" className="h-12 px-5" onClick={continueFree}>
              Continue on Free
            </Button>
          </div>
        </Card>
      )}

      <Card className="mt-8 gap-4 px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="wf-eyebrow text-muted-foreground">Your plan</h2>
          <span className="font-serif text-2xl text-ink">{pro ? (b.plan === "team" ? "Team" : "Pro") : "Free"}</span>
        </div>
        <p className="text-lg leading-relaxed text-ink">{status}</p>
        {dropped && <p className="rounded-xl bg-sky px-4 py-3 text-sm text-ink">{droppedText[dropped]}</p>}
        {/* BIL-07: a downgrade waiting for the period end */}
        {b.scheduled && b.status === "active" && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink">
            <span>
              Changes to {PLAN_NAME[b.scheduled.plan]} on {longDate(b.scheduled.at)}. You keep everything until then.
            </span>
            <Button
              type="button"
              variant="quiet"
              className="h-11 px-4"
              onClick={() => {
                updateBilling(keepCurrentPlan);
                say(`Kept ${PLAN_NAME[b.plan!]}. Nothing changes on ${longDate(b.periodEnd)}.`);
                notify.success("Kept your current plan", { description: "The scheduled change is off." });
              }}
            >
              Keep my current plan
            </Button>
          </div>
        )}
        {/* LIM-06 */}
        {pro && <p className="text-sm text-muted-foreground">{FAIR_USE}</p>}

        <div className="flex flex-wrap gap-3">
          {b.status === "free" && !b.trialUsed && (
            <Button type="button" size="lg" onClick={beginTrial}>
              Try Pro free for 14 days, no card needed
            </Button>
          )}
          {b.status === "trialing" && !expired && (
            <Button type="button" size="lg" onClick={() => openCheckout(proPlan)}>
              Choose a plan now
            </Button>
          )}
          {b.status === "active" && (
            <Button type="button" variant="quiet" className="h-12 px-5" onClick={() => setSurveyOpen(true)}>
              Cancel plan
            </Button>
          )}
          {b.status === "canceling" && (
            <Button type="button" size="lg" onClick={doReactivate}>
              Reactivate
            </Button>
          )}
          {b.status === "past_due" && (
            <Button type="button" size="lg" onClick={() => openCheckout(b.plan ?? "pro_monthly")}>
              Update card
            </Button>
          )}
          {/* BIL-04 */}
          {(b.card || b.payments.length > 0 || ownsTeam) && (
            <Link href="/billing/portal" className={cn(buttonVariants({ variant: "quiet" }), "h-12 px-5")}>
              Manage billing
            </Link>
          )}
        </div>
        {b.status === "free" && b.trialUsed && !expired && <p className="text-sm text-muted-foreground">Your free trial is used. Pick a plan below to get Pro.</p>}

        {b.payments.length > 0 && (
          <div className="border-t border-line pt-4">
            <h3 className="text-sm font-semibold text-ink">Refund</h3>
            {refundable.ok ? (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  You can get your first payment back within 14 days of paying, no questions asked.
                </p>
                <Button type="button" variant="quiet" className="mt-3 h-11 px-5" onClick={() => setRefundOpen(true)}>
                  Refund my first payment
                </Button>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">{refundable.why}</p>
            )}
          </div>
        )}
      </Card>

      <section aria-labelledby="plans-title" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="plans-title" className="font-serif text-2xl text-ink">
            Plans
          </h2>
          {/* BIL-12: prices for the billing country; the same saved country checkout and the portal use */}
          <div className="flex items-center gap-2">
            <label htmlFor="plans-country" className="text-sm font-medium text-ink">
              Billing country
            </label>
            <select
              id="plans-country"
              value={b.details.country}
              onChange={(e) => {
                const v = e.target.value;
                updateBilling((x) => ({ ...x, details: { ...x.details, country: v } }));
                say(REGIONAL[v] ? `Regional price for ${REGIONAL[v]}: Pro is $6 a month.` : "Prices updated.");
              }}
              className="h-11 rounded-lg border border-[var(--line-strong)] bg-[#fbfdff] px-2 text-sm text-ink"
            >
              <option value="">Choose a country</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full bg-[#dde8f3] p-1">
            {(["monthly", "annual"] as Billing[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "min-h-11 rounded-full px-5 text-sm font-medium capitalize transition-colors duration-150",
                  period === p ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-4 space-y-3">
          {PLANS.map((p) => {
            const regional = p.name === "Pro" && !!REGIONAL[b.details.country];
            const [amount, unit] = regional ? (period === "monthly" ? ["$6", "a month"] : ["$5", "a month, billed annually"]) : p.price(period);
            // on a paid plan, Pro monthly and Pro annual are different plans; during a trial Pro is current
            const current =
              p.name === "Free" ? !pro : p.name === "Team" ? pro && b.plan === "team" : pro && b.plan !== "team" && (b.status !== "active" || b.plan === proPlan);
            const target: PlanId = p.name === "Team" ? "team" : proPlan;
            const change = b.status === "active" && b.plan && p.name !== "Free" && !current ? changeKind(b.plan, target) : null;
            const canBuy = p.name !== "Free" && !current && b.status !== "past_due" && b.status !== "active";
            return (
              <li
                key={p.name}
                className={cn("grid gap-3 rounded-2xl bg-surface px-5 py-5 ring-1 sm:grid-cols-[7rem_1fr_auto] sm:items-center", current ? "ring-2 ring-amber" : "ring-line")}
              >
                <div>
                  <h3 className="font-serif text-2xl text-ink">{p.name}</h3>
                  {current && <span className="mt-1 inline-block rounded-full bg-amber-soft/60 px-2 py-0.5 text-xs font-semibold text-ink">Current plan</span>}
                </div>
                <div>
                  <p className="text-sm leading-relaxed text-ink">{p.what}</p>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="font-serif text-2xl text-ink tabular-nums">{amount}</span>
                    {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
                  </p>
                  {regional && <p className="mt-1 text-sm text-ink">Regional price for {REGIONAL[b.details.country]}. A price hypothesis we are testing.</p>}
                </div>
                {canBuy && (
                  <Button type="button" className="h-11 px-5" onClick={() => openCheckout(target)}>
                    Choose {p.name}
                    <span className="sr-only">
                      , {money(priceFor(target, b.details.country).cents)} today
                    </span>
                  </Button>
                )}
                {change && (
                  <Button type="button" variant={change === "upgrade" ? "default" : "quiet"} className="h-11 px-5" onClick={() => setChangeTo(target)}>
                    {change === "upgrade" ? `Upgrade to ${PLAN_NAME[target]}` : `Switch to ${PLAN_NAME[target]}`}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">{PRICES_NOTE}</p>
        <p className="mt-2 text-sm text-muted-foreground">{FAIR_USE}</p>
        <PlanChangeDialog to={changeTo} onClose={() => setChangeTo(null)} onSay={say} />
      </section>

      <section aria-labelledby="payments-title" className="mt-10">
        <h2 id="payments-title" className="font-serif text-2xl text-ink">
          Payments
        </h2>
        {b.payments.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No payments yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl bg-surface ring-1 ring-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Payments and refunds, newest first</caption>
              <thead className="bg-[#e9f0f8] text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Date</th>
                  <th scope="col" className="px-4 py-3 font-medium">Description</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
                {b.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 whitespace-nowrap">{shortDate(p.at)}</td>
                    <td className="px-4 py-3">{p.description}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{p.status === "failed" ? "" : money(p.cents)}</td>
                    <td className="px-4 py-3 capitalize">{p.status === "paid" ? "Paid" : p.status === "refunded" ? "Refunded" : "Failed"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {/* BIL-06: a one-question survey */}
      <Dialog open={surveyOpen} onOpenChange={setSurveyOpen}>
        <DialogContent className="bg-surface p-6 sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-2xl text-ink">Cancel your plan?</DialogTitle>
            <DialogDescription className="text-muted-foreground">You keep Pro until {longDate(b.periodEnd)}. One question first.</DialogDescription>
          </DialogHeader>
          <fieldset aria-describedby={reasonError ? ids.reason : undefined}>
            <legend className="mb-2 text-sm font-semibold text-ink">Why are you canceling?</legend>
            <div className="space-y-1">
              {REASONS.map((r) => (
                <label key={r} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-ink hover:bg-sky">
                  <input
                    type="radio"
                    name="cancel-reason"
                    value={r}
                    checked={reason === r}
                    onChange={() => {
                      setReason(r);
                      setReasonError(false);
                    }}
                    className="size-4 accent-[var(--wf-amber)]"
                  />
                  {r}
                </label>
              ))}
            </div>
            {reasonError && (
              <p id={ids.reason} role="alert" className="mt-2 text-sm font-medium text-[#8f1c15]">
                Pick a reason first.
              </p>
            )}
          </fieldset>
          <div>
            <label htmlFor={ids.note} className="mb-1.5 block text-sm font-medium text-ink">
              Anything else? (optional)
            </label>
            <textarea
              id={ids.note}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink"
            />
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="quiet" className="h-12 px-5" onClick={() => setSurveyOpen(false)}>
              Keep my plan
            </Button>
            <Button type="button" size="lg" onClick={confirmCancel}>
              Cancel plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* BIL-08 */}
      <AlertDialog open={refundOpen} onOpenChange={setRefundOpen}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Refund your first payment?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {refundable.ok ? `${money(refundable.payment.cents)} goes back to your test card.` : ""} Your plan moves to Free right away. Nothing is deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Keep my plan
            </AlertDialogCancel>
            <AlertDialogAction size="lg" onClick={doRefund}>
              Refund
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
