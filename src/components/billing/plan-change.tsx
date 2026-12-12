"use client";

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
import { changeKind, longDate, money, prorationPreview, scheduleDowngrade, taxFor, upgrade } from "@/lib/billing";
import { now } from "@/lib/clock";
import type { PlanId } from "@/lib/mock/plans";
import { priceFor } from "@/lib/mock/regional";
import { TAX_NOTE } from "@/lib/mock/tax";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";

// BIL-07: an upgrade shows the prorated preview and charges the saved test card now; a downgrade waits for the
// period end and can be undone until then.

export const PLAN_NAME: Record<PlanId, string> = { pro_monthly: "Pro monthly", pro_annual: "Pro annual", team: "Team" };

export function PlanChangeDialog({ to, onClose, onSay }: { to: PlanId | null; onClose: () => void; onSay: (s: string) => void }) {
  const account = useAccount();
  const updateBilling = useAppStore((s) => s.updateBilling);
  const openCheckout = useAppStore((s) => s.openCheckout);
  if (!account || !to || !account.billing.plan) return null;
  const b = account.billing;
  const { country, taxId } = b.details;
  const price = priceFor(to, country);
  const kind = changeKind(b.plan!, to);
  const t = now();

  if (kind === "downgrade") {
    const tax = taxFor(price.cents, country, taxId);
    return (
      <AlertDialog open onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Switch to {PLAN_NAME[to]}?</AlertDialogTitle>
            <AlertDialogDescription className="text-ink">
              Changes to {PLAN_NAME[to]} on {longDate(b.periodEnd)}. You keep everything until then. Then you pay {money(price.cents + tax.cents)}
              {tax.cents ? ` including ${tax.note}` : ""}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Not now
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                updateBilling((x) => scheduleDowngrade(x, to, price, tax));
                onSay(`Scheduled. Changes to ${PLAN_NAME[to]} on ${longDate(b.periodEnd)}.`);
                notify.success("Change scheduled", { description: `Changes to ${PLAN_NAME[to]} on ${longDate(b.periodEnd)}. You keep everything until then.` });
                onClose();
              }}
            >
              Schedule the change
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  const p = prorationPreview(b, price, t, country, taxId);
  const rows: [string, number][] = [
    [`Credit for ${p.daysLeft} unused ${p.daysLeft === 1 ? "day" : "days"} of ${PLAN_NAME[b.plan!]}`, -p.credit],
    [`${price.label}, from today`, p.charge],
    ["Subtotal", Math.max(0, p.subtotal)],
    [p.tax.reverseCharge ? p.tax.note : p.tax.rate ? `${p.tax.label} ${Math.round(p.tax.rate * 100)}%` : `${p.tax.label}: ${p.tax.note}`, p.tax.cents],
  ];
  return (
    <AlertDialog open onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent className="bg-surface p-6 sm:max-w-lg">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="font-serif text-2xl text-ink">Upgrade to {PLAN_NAME[to]}</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">Takes effect now. Unused days of your current plan count as credit.</AlertDialogDescription>
        </AlertDialogHeader>
        <table className="w-full text-sm">
          <caption className="sr-only">Prorated preview</caption>
          <thead>
            <tr className="border-b border-line text-left text-muted-foreground">
              <th scope="col" className="py-2 font-medium">
                Item
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink">
            {rows.map(([label, cents]) => (
              <tr key={label}>
                <th scope="row" className="py-2 text-left font-normal">
                  {label}
                </th>
                <td className="py-2 text-right font-mono tabular-nums">{money(cents)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink/20">
              <th scope="row" className="py-2 text-left font-semibold">
                Total due today
              </th>
              <td className="py-2 text-right font-mono font-semibold tabular-nums">{money(p.total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="text-xs text-muted-foreground">
          {TAX_NOTE}. New period ends {longDate(new Date(new Date(t).setMonth(t.getMonth() + price.months)).toISOString())}.
        </p>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel variant="quiet" size="lg">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            onClick={() => {
              onClose();
              if (!b.card) return openCheckout(to);
              updateBilling((x) => upgrade(x, to, price, p, now()));
              onSay(`Upgraded to ${PLAN_NAME[to]}. Charged ${money(p.total)}.`);
              notify.success(`You're on ${PLAN_NAME[to]}`, { description: `Charged ${money(p.total)} to ${b.card.brand} ending ${b.card.last4}, a test card.` });
            }}
          >
            {b.card ? `Pay ${money(p.total)} with ${b.card.brand} ${b.card.last4}` : "Pay with a test card"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
