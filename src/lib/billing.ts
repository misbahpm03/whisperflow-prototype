// The plan state machine of build step 5 (BIL-01, BIL-02, BIL-03, BIL-05, BIL-06, BIL-08). Pure functions:
// each takes the billing state and the demo clock's "now" and returns the next state. The UI only calls these.
// Plain module, no app imports (types only), so scripts/check-logic.mjs can run it under Node.

import { CHARGE, type PlanId } from "./mock/plans.ts";
import { TAX_RATES } from "./mock/tax.ts";

export type BillingStatus = "free" | "trialing" | "active" | "past_due" | "canceling";

export type Payment = {
  id: string;
  at: string;
  description: string;
  cents: number;
  kind: "payment" | "refund";
  status: "paid" | "refunded" | "failed";
  /** BIL-11: tax inside cents, and its line ("VAT 20%" or "VAT reverse-charged") */
  taxCents?: number;
  taxNote?: string;
};

/** BIL-07: a downgrade waits for the period end */
export type Scheduled = { plan: PlanId; at: string; cents: number; label: string; months: number; taxCents: number; taxNote: string };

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
  /** BIL-04: the saved test card and the details printed on invoices */
  card: SavedCard | null;
  details: BillingDetails;
  /** what the current period cost before tax, for proration (BIL-07) */
  priceCents?: number;
  scheduled?: Scheduled | null;
};

export type SavedCard = { brand: string; last4: string; expiry: string };
export type BillingDetails = { company: string; address: string; country: string; taxId: string };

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
  card: null,
  details: { company: "", address: "", country: "", taxId: "" },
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

export function checkout(
  b: BillingState,
  plan: PlanId,
  cents: number,
  label: string,
  months: number,
  now: Date,
  tax: { cents: number; note: string } = { cents: 0, note: "" }
): BillingState {
  const payment: Payment = { id: id(now, "pay"), at: iso(now), description: label, cents: cents + tax.cents, kind: "payment", status: "paid", taxCents: tax.cents, taxNote: tax.note };
  return {
    ...b,
    priceCents: cents,
    scheduled: null,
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

/** BIL-08, and ADM-05 support refunds: support can refund any paid payment, outside the 14-day window. */
export function refund(b: BillingState, now: Date, opts: { paymentId?: string; support?: boolean } = {}): BillingState {
  let payment: Payment | undefined;
  if (opts.support) {
    payment = b.payments.find((p) => p.id === opts.paymentId && p.kind === "payment" && p.status === "paid");
  } else {
    const check = refundCheck(b, now);
    payment = check.ok ? check.payment : undefined;
  }
  if (!payment) return b;
  const row: Payment = {
    id: id(now, "refund"),
    at: iso(now),
    description: `${opts.support ? "Support refund" : "Refund"}: ${payment.description}`,
    cents: -payment.cents,
    kind: "refund",
    status: "refunded",
  };
  const payments = b.payments.map((p) => (p.id === payment.id ? { ...p, status: "refunded" as const } : p));
  return dropToFree({ ...b, payments: [row, ...payments] }, "refund");
}

/** ADM-05: support extends a running trial. */
export function extendTrial(b: BillingState, days: number): BillingState {
  if (b.status !== "trialing" || !b.trialEnd) return b;
  return { ...b, trialEnd: iso(addDays(new Date(b.trialEnd), days)) };
}

/** Time-based moves the clock can cause on its own: grace runs out, a cancel takes effect, or a downgrade starts. */
export function resolve(b: BillingState, now: Date): BillingState {
  if (b.status === "active" && b.scheduled && now >= new Date(b.scheduled.at)) {
    const s = b.scheduled;
    const payment: Payment = { id: id(now, "pay"), at: s.at, description: `${s.label} (scheduled change)`, cents: s.cents + s.taxCents, kind: "payment", status: "paid", taxCents: s.taxCents, taxNote: s.taxNote };
    return { ...b, plan: s.plan, priceCents: s.cents, periodEnd: iso(addMonths(new Date(s.at), s.months)), scheduled: null, payments: [payment, ...b.payments] };
  }
  if (b.status === "past_due" && b.graceEnd && now >= new Date(b.graceEnd)) return dropToFree(b, "payment");
  if (b.status === "canceling" && b.periodEnd && now >= new Date(b.periodEnd)) return dropToFree(b, "canceled");
  return b;
}

/** The seed of the Pro account: two months of Pro monthly, then Pro billed annually 20 days ago. Three invoices. */
export function seedPro(now: Date): BillingState {
  const paidAt = addDays(now, -20);
  return {
    ...FREE,
    status: "active",
    plan: "pro_annual",
    trialUsed: true,
    periodEnd: iso(addMonths(paidAt, 12)),
    card: { brand: "Visa", last4: "4242", expiry: "12/30" },
    payments: [
      { id: "seed-pay-3", at: iso(paidAt), description: "Pro, billed annually ($12 a month)", cents: 14400, kind: "payment", status: "paid" },
      { id: "seed-pay-2", at: iso(addDays(now, -50)), description: "Pro, monthly", cents: 1500, kind: "payment", status: "paid" },
      { id: "seed-pay-1", at: iso(addDays(now, -80)), description: "Pro, monthly", cents: 1500, kind: "payment", status: "paid" },
    ],
  };
}

// ---------- BIL-04: card, invoices and billing details

export const cardBrand = (number: string) => {
  const d = number.replace(/\D/g, "");
  return d.startsWith("4") ? "Visa" : /^5[1-5]/.test(d) ? "Mastercard" : /^3[47]/.test(d) ? "American Express" : "Card";
};
export const savedCard = (number: string, expiry: string): SavedCard => ({ brand: cardBrand(number), last4: number.replace(/\D/g, "").slice(-4), expiry });

export type Invoice = { id: string; number: string; at: string; description: string; cents: number; taxCents: number; taxNote: string; status: "Paid" | "Refunded" | "Credit" };

/** Every payment, refund and team line as an invoice, numbered in date order. */
export function invoices(b: BillingState, teamLines: TeamLine[] = []): Invoice[] {
  const rows = [
    ...b.payments
      .filter((p) => p.status !== "failed")
      .map((p) => ({
        id: p.id,
        at: p.at,
        description: p.description,
        cents: p.cents,
        taxCents: p.taxCents ?? 0,
        taxNote: p.taxNote ?? "",
        status: (p.kind === "refund" ? "Refunded" : p.status === "refunded" ? "Refunded" : "Paid") as Invoice["status"],
      })),
    ...teamLines.map((l) => ({ id: l.id, at: l.at, description: l.description, cents: l.cents, taxCents: 0, taxNote: "", status: (l.cents < 0 ? "Credit" : "Paid") as Invoice["status"] })),
  ].sort((x, y) => x.at.localeCompare(y.at));
  return rows.map((r, i) => ({ ...r, number: `WF-${new Date(r.at).getFullYear()}-${String(i + 1).padStart(4, "0")}` })).reverse();
}

const EU = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "EL", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];
export const COUNTRIES: { code: string; name: string }[] = [
  { code: "BD", name: "Bangladesh" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "NL", name: "Netherlands" },
  { code: "IE", name: "Ireland" },
  { code: "EL", name: "Greece" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "IN", name: "India" },
  { code: "PK", name: "Pakistan" },
  { code: "ID", name: "Indonesia" },
];

/** Why a tax ID doesn't fit the country, or null. Empty is fine: a tax ID is optional. */
export function taxIdProblem(country: string, taxId: string): string | null {
  const t = taxId.replace(/[\s.-]/g, "").toUpperCase();
  if (!t) return null;
  if (EU.includes(country)) {
    if (!/^[A-Z]{2}[0-9A-Z]{8,12}$/.test(t)) return "An EU VAT number is the country code and 8 to 12 letters or digits, like DE123456789.";
    if (t.slice(0, 2) !== country) return `A VAT number for this country starts with ${country}.`;
    return null;
  }
  if (country === "GB") return /^GB(\d{9}|\d{12})$/.test(t) ? null : "A UK VAT number is GB and 9 digits, like GB123456789.";
  if (country === "US") return /^\d{9}$/.test(t) ? null : "A US EIN is 9 digits, like 12-3456789.";
  return /^[0-9A-Z]{5,20}$/.test(t) ? null : "Use 5 to 20 letters or digits.";
}

// ---------- BIL-10: the team subscription. Seats are active members; invites are free until accepted.

export const SEAT_YEAR_CENTS = 21600; // $18 a seat a month, billed annually
export const TEAM_TRIAL_DAYS = 14;
export const TEAM_GRACE_DAYS = 3;

export type TeamLine = { id: string; at: string; description: string; cents: number };
export type TeamSub = {
  /** trialing until trialEnd, then 3 days of grace, then paused; active once billing is added */
  plan: "trial" | "paid";
  trialEnd: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  /** removed seats: money off the next invoice, never a refund */
  creditCents: number;
  lines: TeamLine[];
};
export type TeamStatus = "trialing" | "grace" | "paused" | "active";

export const newTeamSub = (now: Date): TeamSub => ({ plan: "trial", trialEnd: iso(addDays(now, TEAM_TRIAL_DAYS)), periodStart: null, periodEnd: null, creditCents: 0, lines: [] });

export function teamStatus(sub: TeamSub, now: Date): TeamStatus {
  if (sub.plan === "paid") return "active";
  const end = new Date(sub.trialEnd ?? 0).getTime();
  if (now.getTime() < end) return "trialing";
  if (now.getTime() < end + TEAM_GRACE_DAYS * DAY) return "grace";
  return "paused";
}

export const teamGraceEnd = (sub: TeamSub) => (sub.trialEnd ? iso(addDays(new Date(sub.trialEnd), TEAM_GRACE_DAYS)) : null);

/** A seat for the rest of the period: $216 times the days left over 365, rounded to cents. */
export function prorate(now: Date, periodEnd: string | null): number {
  if (!periodEnd) return 0;
  const days = Math.max(0, Math.ceil((new Date(periodEnd).getTime() - now.getTime()) / DAY));
  return Math.round((SEAT_YEAR_CENTS * days) / 365);
}

/** Add billing: the year starts now, every active seat is charged. */
export function addTeamBilling(sub: TeamSub, seats: number, now: Date): TeamSub {
  const line: TeamLine = { id: id(now, "team"), at: iso(now), description: `Team, ${seats} ${seats === 1 ? "seat" : "seats"}, billed annually`, cents: seats * SEAT_YEAR_CENTS };
  return { ...sub, plan: "paid", periodStart: iso(now), periodEnd: iso(addMonths(now, 12)), creditCents: 0, lines: [line, ...sub.lines] };
}

/** An invite accepted mid-term: a prorated charge today. Free during the team trial. */
export function seatAdded(sub: TeamSub, name: string, now: Date): TeamSub {
  if (sub.plan !== "paid") return sub;
  const cents = prorate(now, sub.periodEnd);
  const days = Math.ceil((new Date(sub.periodEnd!).getTime() - now.getTime()) / DAY);
  return { ...sub, lines: [{ id: id(now, "seat"), at: iso(now), description: `Seat added for ${name}, prorated for ${days} days`, cents }, ...sub.lines] };
}

/** A member removed or leaving mid-term: the unused part becomes a credit on the next invoice. */
export function seatRemoved(sub: TeamSub, name: string, now: Date): TeamSub {
  if (sub.plan !== "paid") return sub;
  const cents = prorate(now, sub.periodEnd);
  return { ...sub, creditCents: sub.creditCents + cents, lines: [{ id: id(now, "credit"), at: iso(now), description: `Seat removed for ${name}, credit at the next invoice`, cents: -cents }, ...sub.lines] };
}

/** What the next invoice will be: every active seat for a year, less credits. */
export const nextTeamInvoice = (sub: TeamSub, seats: number) => Math.max(0, seats * SEAT_YEAR_CENTS - sub.creditCents);

export const money = (cents: number) =>
  `${cents < 0 ? "-" : ""}$${(Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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

// ---------- BIL-11: tax per country, with reverse charge for a German business VAT number

export type Tax = { rate: number; cents: number; label: string; note: string; reverseCharge: boolean };

export function taxFor(subtotal: number, country: string, taxId: string): Tax {
  const r = TAX_RATES[country];
  if (!r) return { rate: 0, cents: 0, label: "Tax", note: "No sample rate for this country", reverseCharge: false };
  if (country === "DE" && taxId.trim() && !taxIdProblem("DE", taxId)) {
    return { rate: 0, cents: 0, label: "VAT", note: `VAT reverse-charged (${taxId.replace(/[\s.-]/g, "").toUpperCase()})`, reverseCharge: true };
  }
  const cents = subtotal > 0 ? Math.round(subtotal * r.rate) : 0;
  return { rate: r.rate, cents, label: r.label, note: r.note ?? `${r.label} ${Math.round(r.rate * 100)}%`, reverseCharge: false };
}

// ---------- BIL-07: upgrades now (prorated), downgrades at period end

const RANK: Record<PlanId, number> = { pro_monthly: 1, pro_annual: 2, team: 3 };
export const changeKind = (from: PlanId, to: PlanId) => (RANK[to] > RANK[from] ? "upgrade" : RANK[to] < RANK[from] ? "downgrade" : null);

export type Preview = { credit: number; daysLeft: number; charge: number; subtotal: number; tax: Tax; total: number };

/** Credit for the unused part of this period (what it cost, times the time left over its length), the new plan's
 * full price from today, then tax on the difference. */
export function prorationPreview(b: BillingState, price: { cents: number }, now: Date, country: string, taxId: string): Preview {
  const end = new Date(b.periodEnd ?? now);
  const months = b.plan ? CHARGE[b.plan].months : 1;
  const start = addMonths(end, -months);
  const left = Math.max(0, end.getTime() - now.getTime());
  const paid = b.priceCents ?? (b.plan ? CHARGE[b.plan].cents : 0);
  const credit = Math.round((paid * left) / (end.getTime() - start.getTime()));
  const subtotal = price.cents - credit;
  const tax = taxFor(Math.max(0, subtotal), country, taxId);
  return { credit, daysLeft: Math.ceil(left / DAY), charge: price.cents, subtotal, tax, total: Math.max(0, subtotal) + tax.cents };
}

export function upgrade(b: BillingState, to: PlanId, price: { cents: number; label: string; months: number }, p: Preview, now: Date): BillingState {
  if (b.status !== "active" || !b.plan || changeKind(b.plan, to) !== "upgrade") return b;
  const payment: Payment = {
    id: id(now, "pay"),
    at: iso(now),
    description: `Upgrade to ${price.label}: ${money(p.charge)} less ${money(p.credit)} credit for ${p.daysLeft} unused days`,
    cents: p.total,
    kind: "payment",
    status: "paid",
    taxCents: p.tax.cents,
    taxNote: p.tax.note,
  };
  return { ...b, plan: to, priceCents: price.cents, periodEnd: iso(addMonths(now, price.months)), scheduled: null, payments: [payment, ...b.payments] };
}

export function scheduleDowngrade(b: BillingState, to: PlanId, price: { cents: number; label: string; months: number }, tax: Tax): BillingState {
  if (b.status !== "active" || !b.plan || !b.periodEnd || changeKind(b.plan, to) !== "downgrade") return b;
  return { ...b, scheduled: { plan: to, at: b.periodEnd, cents: price.cents, label: price.label, months: price.months, taxCents: tax.cents, taxNote: tax.note } };
}

export const keepCurrentPlan = (b: BillingState): BillingState => ({ ...b, scheduled: null });
