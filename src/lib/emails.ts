// NOT-02, NOT-03: which emails are due, from the account's state. Each event has a key, so it is sent once, and a
// reload never sends it again. Plain module.

import { invoices, longDate, money, type BillingState, type TeamLine } from "./billing.ts";
import { minutesSaved } from "./usage.ts";
import { NAMES, paymentFailed, planChanged, receipt, summary, trialEnding, welcome, type EmailDraft } from "./mock/emails.ts";

const DAY = 864e5;
const COUNTED = ["inserted", "not inserted", "retried"];

type Entry = { at: string; words: number; status: string; mode: string; guardKept: boolean };
export type MailInput = {
  email: string;
  billing: BillingState;
  history: Entry[];
  teamLines: TeamLine[];
  seededAt: string;
  sentKeys: string[];
  planSig: string | null;
};

export const planSig = (b: BillingState) => `${b.status}|${b.plan}|${b.scheduled?.plan ?? ""}`;
const PLAN = { pro_monthly: "Pro monthly", pro_annual: "Pro annual", team: "Team" } as Record<string, string>;

/** Words, minutes saved, prompts and guard saves between two times (NOT-03). */
export function summaryNumbers(history: Entry[], from: Date, to: Date) {
  const inside = history.filter((h) => +new Date(h.at) >= +from && +new Date(h.at) <= +to);
  const words = inside.filter((h) => COUNTED.includes(h.status) && h.mode !== "prompt").reduce((n, h) => n + h.words, 0);
  return { words, minutes: minutesSaved(words), prompts: inside.filter((h) => h.mode === "prompt").length, guardSaves: inside.filter((h) => h.guardKept).length };
}

export const weeklySummary = (m: Pick<MailInput, "email" | "history">, now: Date) =>
  summary(NAMES[m.email] ?? "there", true, summaryNumbers(m.history, new Date(now.getTime() - 7 * DAY), now));

function describe(prev: string, b: BillingState): [string, string] | null {
  const [ps, pp] = prev.split("|");
  if (b.status === "trialing" || b.status === "past_due" || ps === "past_due") return null; // the trial and failed payments have their own emails
  if (b.status === "free") return ["Free", "You're on Free now: 2,000 words a week. Your history, dictionary and settings are kept."];
  if (b.status === "canceling") return ["canceled", `You keep ${PLAN[b.plan!]} until ${longDate(b.periodEnd)}. Reactivate any time before then.`];
  if (b.scheduled) return [`${PLAN[b.scheduled.plan]} from ${longDate(b.scheduled.at)}`, `Your plan changes to ${PLAN[b.scheduled.plan]} on ${longDate(b.scheduled.at)}. You keep everything until then.`];
  if (ps === "canceling") return ["reactivated", `${PLAN[b.plan!]} renews on ${longDate(b.periodEnd)} as before.`];
  if (pp !== String(b.plan) || ps !== "active") return [PLAN[b.plan!], `You're on ${PLAN[b.plan!]}. It renews on ${longDate(b.periodEnd)}.`];
  return null;
}

/** The emails due now, and the keys and plan signature to save. */
export function dueEmails(m: MailInput, now: Date): { emails: EmailDraft[]; keys: string[]; planSig: string } {
  const name = NAMES[m.email] ?? "there";
  const sent = new Set(m.sentKeys);
  const out: EmailDraft[] = [];
  const add = (key: string, d: EmailDraft) => {
    if (sent.has(key)) return;
    sent.add(key);
    out.push({ ...d, key });
  };
  const b = m.billing;
  const fresh = (iso: string) => iso >= m.seededAt; // seeded history isn't news

  add("welcome", welcome(name, b.status === "active" ? PLAN[b.plan!] : b.status === "trialing" ? "the Pro trial" : "Free"));

  // trial day 11: the ending notice and the summary
  if (b.trialStart && (b.status === "trialing" || b.trialEnd) && now.getTime() >= new Date(b.trialStart).getTime() + 11 * DAY) {
    add(`trialEnding:${b.trialStart}`, trialEnding(name, longDate(b.trialEnd)));
    add(`trialSummary:${b.trialStart}`, summary(name, false, summaryNumbers(m.history, new Date(b.trialStart), new Date(new Date(b.trialStart).getTime() + 11 * DAY))));
  }

  // receipts for every payment, seat charge and upgrade made since sign-in, with tax and the invoice number
  const inv = invoices(b, m.teamLines);
  for (const p of b.payments.filter((x) => x.kind === "payment" && x.status !== "failed" && fresh(x.at))) {
    const i = inv.find((x) => x.id === p.id);
    add(
      `receipt:${p.id}`,
      receipt(name, { number: i?.number ?? p.id, date: longDate(p.at), description: p.description, amount: money(p.cents - (p.taxCents ?? 0)), tax: money(p.taxCents ?? 0), taxNote: p.taxNote ?? "", total: money(p.cents) })
    );
  }
  for (const l of m.teamLines.filter((x) => x.cents > 0 && fresh(x.at))) {
    const i = inv.find((x) => x.id === l.id);
    add(`receipt:${l.id}`, receipt(name, { number: i?.number ?? l.id, date: longDate(l.at), description: l.description, amount: money(l.cents), tax: money(0), taxNote: "", total: money(l.cents) }));
  }
  for (const p of b.payments.filter((x) => x.status === "failed" && fresh(x.at))) add(`failed:${p.id}`, paymentFailed(name, longDate(b.graceEnd)));

  // plan changes: compare with the last plan we wrote about
  const sig = planSig(b);
  if (m.planSig && m.planSig !== sig) {
    const d = describe(m.planSig, b);
    if (d) add(`plan:${sig}:${now.getTime()}`, planChanged(name, d[0], d[1]));
  }
  return { emails: out, keys: [...sent], planSig: sig };
}
