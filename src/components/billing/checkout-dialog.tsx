"use client";

import { useEffect, useId, useRef, useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { addTeamBilling, checkout, COUNTRIES, longDate, money, savedCard, SEAT_YEAR_CENTS, taxFor } from "@/lib/billing";
import { priceFor, REGIONAL } from "@/lib/mock/regional";
import { TAX_NOTE } from "@/lib/mock/tax";
import { seats as seatCount } from "@/lib/team";
import { formatCard, formatExpiry, outcomeFor, TEST_CARDS, validateCard, type CardErrors, type CardInput } from "@/lib/card";
import { now } from "@/lib/clock";
import { notify } from "@/lib/notify";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// BIL-02: a hosted-checkout look-alike, clearly in test mode. No money moves and no payment SDK is loaded.
// The same form updates the saved card (BIL-04) and adds billing to a team (BIL-10).

const EMPTY: CardInput = { number: "", expiry: "", cvc: "", name: "" };
const field = "h-12 w-full rounded-xl border bg-[#fbfdff] px-3 text-ink aria-invalid:border-[#8f1c15]";

export function CheckoutDialog() {
  const plan = useAppStore((s) => s.checkoutFor);
  const openCheckout = useAppStore((s) => s.openCheckout);
  const updateBilling = useAppStore((s) => s.updateBilling);
  const updateTeam = useAppStore((s) => s.updateTeam);
  const team = useAppStore((s) => (s.session ? s.accounts[s.session]?.team : null));
  const details = useAppStore((s) => (s.session ? s.accounts[s.session]?.billing.details : null));
  const country = details?.country ?? "";
  const [card, setCard] = useState<CardInput>(EMPTY);
  const [errors, setErrors] = useState<CardErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bank, setBank] = useState(false);
  const [said, setSaid] = useState("");
  const ids = { number: useId(), expiry: useId(), cvc: useId(), name: useId(), failure: useId() };
  const refs = { number: useRef<HTMLInputElement>(null), expiry: useRef<HTMLInputElement>(null), cvc: useRef<HTMLInputElement>(null), name: useRef<HTMLInputElement>(null) };

  // a fresh form each time checkout opens
  useEffect(() => {
    if (!plan) return;
    setCard(EMPTY);
    setErrors({});
    setFailure(null);
    setBusy(false);
  }, [plan]);

  if (!plan) return null;
  const teamSeats = team ? seatCount(team) : 1;
  const charge =
    plan === "card"
      ? { cents: 0, label: "Update the card for your plan", months: 0 }
      : plan === "team_billing"
        ? { cents: teamSeats * SEAT_YEAR_CENTS, label: `Team, ${teamSeats} ${teamSeats === 1 ? "seat" : "seats"} at $18 a month, billed annually`, months: 12 }
        : priceFor(plan, country);
  // BIL-11: tax for the billing country; a card update charges nothing
  const taxed = plan !== "card" && plan !== "team_billing";
  const tax = taxFor(taxed ? charge.cents : 0, country, details?.taxId ?? "");
  const total = charge.cents + tax.cents;
  const close = () => openCheckout(null);

  const succeed = () => {
    const saved = savedCard(card.number, card.expiry);
    if (plan === "card") {
      updateBilling((b) => ({ ...b, card: saved }));
      close();
      return notify.success("Card updated", { description: `${saved.brand} ending ${saved.last4} is your card now.` });
    }
    if (plan === "team_billing") {
      updateTeam((t) => (t ? { ...t, sub: addTeamBilling(t.sub, seatCount(t), now()) } : t));
      updateBilling((b) => ({ ...b, card: saved }));
      close();
      return notify.success("Team billing added", { description: `Paid ${money(charge.cents)} with a test card. Your team is on.` });
    }
    updateBilling((b) => ({ ...checkout(b, plan, charge.cents, charge.label, charge.months, now(), { cents: tax.cents, note: tax.note }), card: saved }));
    const end = useAppStore.getState();
    const b = end.session ? end.accounts[end.session]?.billing : null;
    close();
    notify.success(plan === "team" ? "You're on Team" : "You're on Pro", {
      description: `Paid ${money(total)} with a test card. ${b?.periodEnd ? `Renews on ${longDate(b.periodEnd)}.` : ""}`,
    });
  };

  const fail = (why: string) => {
    setFailure(why);
    setSaid(why);
    notify.error("Payment declined", "card-declined", { description: "Nothing was charged." });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateCard(card, now());
    setErrors(errs);
    setFailure(null);
    const first = (Object.keys(errs) as (keyof CardInput)[])[0];
    if (first) {
      setSaid(`Check the form: ${Object.values(errs).join(" ")}`);
      refs[first].current?.focus();
      return;
    }
    setBusy(true);
    setSaid("Processing");
    setTimeout(() => {
      setBusy(false);
      const outcome = outcomeFor(card.number);
      if (outcome === "success") succeed();
      else if (outcome === "3ds") setBank(true);
      else fail("Your card was declined. Nothing was charged.");
    }, 800);
  };

  const input = (k: keyof CardInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, format?: (s: string) => string) => (
    <div>
      <label htmlFor={ids[k]} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        ref={refs[k]}
        id={ids[k]}
        value={card[k]}
        onChange={(e) => setCard((c) => ({ ...c, [k]: format ? format(e.target.value) : e.target.value }))}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `${ids[k]}-err` : undefined}
        className={cn(field, errors[k] ? "border-[#8f1c15]" : "border-[var(--line-strong)]")}
        {...props}
      />
      {errors[k] && (
        <p id={`${ids[k]}-err`} className="mt-1 text-sm font-medium text-[#8f1c15]">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <>
      <Dialog open onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto bg-surface p-0 sm:max-w-lg">
          <p className="rounded-t-xl bg-[#f6e3c6] px-6 py-2 text-center text-sm font-semibold text-ink">Test mode. No money moves.</p>
          <div className="space-y-5 px-6 pt-2 pb-6">
            <DialogHeader className="text-left">
              <DialogTitle className="font-serif text-2xl text-ink">{plan === "card" ? "Update your card" : "Pay WhisperFlow"}</DialogTitle>
              <DialogDescription className="text-ink">
                {plan === "card" ? (
                  "Nothing is charged now. The next renewal uses this card."
                ) : (
                  <>
                    {charge.label}. <span className="font-semibold">{money(total)} today.</span>
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            {taxed && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="checkout-country" className="mb-1.5 block text-sm font-medium text-ink">
                    Billing country
                  </label>
                  <select
                    id="checkout-country"
                    value={country}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateBilling((b) => ({ ...b, details: { ...b.details, country: v } }));
                    }}
                    className={cn(field, "border-[var(--line-strong)]")}
                  >
                    <option value="">Choose a country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <table className="w-full text-sm">
                  <caption className="sr-only">What you pay today</caption>
                  <tbody className="divide-y divide-line text-ink">
                    <tr>
                      <th scope="row" className="py-1.5 text-left font-normal">
                        {charge.label}
                        {"regional" in charge && charge.regional && <span className="block text-xs text-muted-foreground">Regional price for {REGIONAL[country]}, a hypothesis</span>}
                      </th>
                      <td className="py-1.5 text-right font-mono tabular-nums">{money(charge.cents)}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-1.5 text-left font-normal">
                        {tax.reverseCharge ? tax.note : tax.rate ? `${tax.label} ${Math.round(tax.rate * 100)}%` : `${tax.label}: ${tax.note}`}
                      </th>
                      <td className="py-1.5 text-right font-mono tabular-nums">{money(tax.cents)}</td>
                    </tr>
                    <tr className="font-semibold">
                      <th scope="row" className="py-1.5 text-left">
                        Total today
                      </th>
                      <td className="py-1.5 text-right font-mono tabular-nums">{money(total)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-xs text-muted-foreground">{TAX_NOTE}.</p>
              </div>
            )}

            <div className="rounded-xl bg-sky p-4 text-sm">
              <p className="font-semibold text-ink">Test cards</p>
              <ul className="mt-2 space-y-1">
                {TEST_CARDS.map((t) => (
                  <li key={t.number} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="font-mono text-ink">{t.number}</span> <span className="text-muted-foreground">{t.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCard({ number: t.number, expiry: "12/30", cvc: "123", name: card.name || "Demo User" });
                        setErrors({});
                        setFailure(null);
                      }}
                      className="m-link min-h-11 text-sm text-ink"
                    >
                      Use this card
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <form noValidate onSubmit={submit} className="space-y-4">
              {input("number", "Card number", { inputMode: "numeric", autoComplete: "cc-number", placeholder: "1234 1234 1234 1234" }, formatCard)}
              <div className="grid grid-cols-2 gap-3">
                {input("expiry", "Expiry (MM/YY)", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/YY" }, formatExpiry)}
                {input("cvc", "CVC", { inputMode: "numeric", autoComplete: "cc-csc", maxLength: 4 }, (s) => s.replace(/\D/g, "").slice(0, 4))}
              </div>
              {input("name", "Name on card", { autoComplete: "cc-name" })}

              {failure && (
                <div id={ids.failure} role="alert" className="rounded-xl border border-[#8f1c15]/40 bg-[#8f1c15]/5 px-4 py-3 text-sm text-ink">
                  <p className="font-semibold text-[#8f1c15]">{failure}</p>
                  <Link href="/help/card-declined" onClick={close} className="m-link mt-1 inline-flex min-h-11 items-center text-ink">
                    How to fix
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Button type="submit" size="lg" disabled={busy}>
                  {busy ? "Processing" : plan === "card" ? "Save card" : `Pay ${money(total)}`}
                </Button>
                <Button type="button" variant="quiet" className="h-12 px-5" onClick={close}>
                  Cancel
                </Button>
              </div>
            </form>
            <p className="text-xs text-muted-foreground">In this prototype the card is checked in your browser and never stored or sent.</p>
          </div>
          <p className="sr-only" aria-live="assertive">
            {said}
          </p>
        </DialogContent>
      </Dialog>

      {/* the 3-D Secure step */}
      <AlertDialog open={bank} onOpenChange={setBank}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-sm">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Confirm with your bank</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {plan === "card" ? "Test bank. Approve or fail saving this card for WhisperFlow." : `Test bank. Approve or fail the ${money(total)} payment to WhisperFlow.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel
              variant="quiet"
              size="lg"
              onClick={() => {
                setBank(false);
                fail("Your bank didn't confirm the payment. Nothing was charged.");
              }}
            >
              Fail
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                setBank(false);
                succeed();
              }}
            >
              Approve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
