"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

// Plans and prices from docs/customer-profiles.md section 4 and docs/prototype-scope.md flow 5.
// Every price there is a hypothesis to test.
type Billing = "monthly" | "annual";

const PLANS: { name: string; what: string; price: (b: Billing) => [string, string] }[] = [
  {
    name: "Free",
    what: "2,000 words a week, with a live meter. A dictation in progress always finishes, even at the limit.",
    price: () => ["$0", ""],
  },
  {
    name: "Pro",
    what: "No weekly word limit. Try it free for 14 days, no card needed.",
    price: (b) => (b === "monthly" ? ["$15", "a month"] : ["$12", "a month, billed annually"]),
  },
  {
    name: "Team",
    what: "A shared team dictionary and snippets. Admins see usage totals, never anyone's text. New teams get 14 days free.",
    price: () => ["$18", "per seat a month, billed annually"],
  },
];

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("annual");

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 bg-ink py-28 text-sky">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-5 font-mono text-xs tracking-wide text-[#9fb2c8] uppercase">Pricing</p>
            <h2 id="pricing-title" className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em]">
              Prices in plain numbers.
            </h2>
          </div>
          <div role="group" aria-label="Billing period" className="inline-flex self-start rounded-full bg-[#1f3352] p-1 sm:self-auto">
            {(["monthly", "annual"] as Billing[]).map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={billing === b}
                onClick={() => setBilling(b)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-soft",
                  billing === b ? "bg-sky text-ink" : "text-[#c9d6e6] hover:text-sky"
                )}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-14 border-t border-[#ffffff26]">
          {PLANS.map((p) => {
            const [amount, unit] = p.price(billing);
            return (
              <li
                key={p.name}
                className="grid gap-3 border-b border-[#ffffff26] py-8 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline sm:gap-8"
              >
                <h3 className="font-serif text-3xl">{p.name}</h3>
                <p className="max-w-md leading-relaxed text-[#c9d6e6]">{p.what}</p>
                <p className="flex items-baseline gap-2 sm:justify-end">
                  <span className="font-serif text-4xl text-amber-soft tabular-nums">{amount}</span>
                  {unit && <span className="text-sm text-[#9fb2c8] sm:max-w-[13rem]">{unit}</span>}
                </p>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 max-w-xl text-sm leading-relaxed text-[#9fb2c8]">
          These prices are hypotheses we are still testing. In this prototype, checkout uses test cards and no money moves.
        </p>
      </div>
    </section>
  );
}
