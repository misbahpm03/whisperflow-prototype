// The plan state machine of build step 5 (BIL-01, BIL-02, BIL-03, BIL-05, BIL-06, BIL-08). Pure functions:
// each takes the billing state and the demo clock's "now" and returns the next state. The UI only calls these.
// Plain module, no app imports (types only), so scripts/check-logic.mjs can run it under Node.

import type { PlanId } from "./mock/plans.ts";

export type BillingStatus = "free" | "trialing" | "active" | "past_due" | "canceling";

export type Payment = {
  id: string;
  at: string;
  description: string;
  cents: number;
  kind: "payment" | "refund";
  status: "paid" | "refunded" | "failed";
};

export type BillingState = {
  status: BillingStatus;
  plan: PlanId | null;
  trialStart: string | null;
  trialEnd: string | null;
  trialUsed: boolean;
  periodEnd: string | null;
  graceEnd: string | null;
  payments: Payment[];
  cancelReason: { reason: string; note: string } | null;
  /** why the account last dropped to Free, for the notice on /billing */
  droppedBecause: "trial" | "payment" | "canceled" | "refund" | null;
};

const DAY = 864e5;
export const TRIAL_DAYS = 14;
export const GRACE_DAYS = 7;
export const REFUND_DAYS = 14;

const iso = (d: Date) => d.toISOString();
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const addMonths = (d: Date, n: number) => {
  const x = new Date(d);
  x.setMonth(x.getMonth() + n);
  return x;
};
const id = (now: Date, kind: string) => `${kind}-${now.getTime()}-${Math.floor(Math.random() * 1e6)}`;

export const FREE: BillingState = {
  status: "free",
  plan: null,
  trialStart: null,
  trialEnd: null,
  trialUsed: false,
  periodEnd: null,
  graceEnd: null,
  payments: [],
  cancelReason: null,
  droppedBecause: null,
};

/** Whole days left until a date, rounded up (0 once it has passed). */
export const daysLeft = (end: string | null, now: Date) => (end ? Math.max(0, Math.ceil((new Date(end).getTime() - now.getTime()) / DAY)) : 0);

export const trialExpired = (b: BillingState, now: Date) => b.status === "trialing" && !!b.trialEnd && now >= new Date(b.trialEnd);

/** Pro features are on during the trial, a paid period, the grace period and until a cancel takes effect. */
export const hasPro = (b: BillingState, now: Date) =>
  (b.status === "trialing" && !trialExpired(b, now)) || b.status === "active" || b.status === "past_due" || b.status === "canceling";

export function startTrial(b: BillingState, now: Date): BillingState {
  if (b.trialUsed || b.status !== "free") return b; // one trial per account
  return { ...b, status: "trialing", plan: "pro_monthly", trialStart: iso(now), trialEnd: iso(addDays(now, TRIAL_DAYS)), trialUsed: true, droppedBecause: null };
}

export function checkout(b: BillingState, plan: PlanId, cents: number, label: string, months: number, now: Date): BillingState {
  const payment: Payment = { id: id(now, "pay"), at: iso(now), description: label, cents, kind: "payment", status: "paid" };
  return {
    ...b,
    status: "active",
    plan,
    periodEnd: iso(addMonths(now, months)),
    graceEnd: null,
    trialEnd: b.status === "trialing" ? iso(now) : b.trialEnd,
    payments: [payment, ...b.payments],
    cancelReason: null,
    droppedBecause: null,
  };
}

/** BIL-05: the renewal fails; Pro stays on while the card is retried for 7 days. */
export function failNextRenewal(b: BillingState, now: Date): BillingState {
  if (b.status !== "active" && b.status !== "canceling") return b;
  const failed: Payment = { id: id(now, "fail"), at: iso(now), description: "Renewal", cents: 0, kind: "payment", status: "failed" };
  return { ...b, status: "past_due", graceEnd: iso(addDays(now, GRACE_DAYS)), payments: [failed, ...b.payments] };
}

/** BIL-06: Pro lasts until the period ends. */
export function cancel(b: BillingState, reason: string, note: string): BillingState {
  if (b.status !== "active") return b;
  return { ...b, status: "canceling", cancelReason: { reason, note } };
}

export const reactivate = (b: BillingState): BillingState => (b.status === "canceling" ? { ...b, status: "active", cancelReason: null } : b);

export function dropToFree(b: BillingState, because: BillingState["droppedBecause"]): BillingState {
  return { ...b, status: "free", plan: null, periodEnd: null, graceEnd: null, droppedBecause: because };
}

/** BIL-08: the first payment can be refunded within 14 days of being made, once. */
export function refundCheck(b: BillingState, now: Date): { ok: true; payment: Payment } | { ok: false; why: string } {
  const paid = b.payments.filter((p) => p.kind === "payment" && p.status !== "failed");
  const first = paid[paid.length - 1];
  if (!first) return { ok: false, why: "There is no payment to refund." };
  if (b.payments.some((p) => p.kind === "refund")) return { ok: false, why: "Your first payment was already refunded." };
  const age = (now.getTime() - new Date(first.at).getTime()) / DAY;
  if (age > REFUND_DAYS) return { ok: false, why: `Your first payment was ${Math.floor(age)} days ago. Refunds are for the first 14 days.` };
  return { ok: true, payment: first };
}

export function refund(b: BillingState, now: Date): BillingState {
  const check = refundCheck(b, now);
  if (!check.ok) return b;
  const row: Payment = { id: id(now, "refund"), at: iso(now), description: `Refund: ${check.payment.description}`, cents: -check.payment.cents, kind: "refund", status: "refunded" };
  const payments = b.payments.map((p) => (p.id === check.payment.id ? { ...p, status: "refunded" as const } : p));
  return dropToFree({ ...b, payments: [row, ...payments] }, "refund");
}

/** Time-based moves the clock can cause on its own: grace runs out, or a cancel takes effect. */
export function resolve(b: BillingState, now: Date): BillingState {
  if (b.status === "past_due" && b.graceEnd && now >= new Date(b.graceEnd)) return dropToFree(b, "payment");
  if (b.status === "canceling" && b.periodEnd && now >= new Date(b.periodEnd)) return dropToFree(b, "canceled");
  return b;
}

/** The seed of the Pro account: on Pro, billed annually, first paid 20 days ago (outside the refund window). */
export function seedPro(now: Date): BillingState {
  const paidAt = addDays(now, -20);
  return {
    ...FREE,
    status: "active",
    plan: "pro_annual",
    trialUsed: true,
    periodEnd: iso(addMonths(paidAt, 12)),
    payments: [{ id: "seed-pay-1", at: iso(paidAt), description: "Pro, billed annually ($12 a month)", cents: 14400, kind: "payment", status: "paid" }],
  };
}

export const money = (cents: number) => `${cents < 0 ? "-" : ""}$${(Math.abs(cents) / 100).toFixed(2)}`;

export const longDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

/** The plan as one word, for badges and diagnostics. */
export function planName(b: BillingState, now: Date): "Free" | "Pro" | "Team" {
  if (!hasPro(b, now)) return "Free";
  return b.plan === "team" ? "Team" : "Pro";
}

/** The top bar's plan badge. */
export function badgeText(b: BillingState, now: Date): string {
  if (b.status === "trialing") {
    if (trialExpired(b, now)) return "Trial ended";
    const d = daysLeft(b.trialEnd, now);
    return `Pro trial, ${d} ${d === 1 ? "day" : "days"} left`;
  }
  if (b.status === "past_due") return "Payment failed";
  if (b.status === "canceling") return `${planName(b, now)} until ${longDate(b.periodEnd)}`;
  return planName(b, now);
}
